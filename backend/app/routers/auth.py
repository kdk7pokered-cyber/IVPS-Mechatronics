import json
import base64
import secrets
import urllib.request
import urllib.error
import urllib.parse
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token, decode_access_token
from app.core.deps import get_current_user
from app.core.config import settings
from app.models.models import User
from app.schemas.schemas import (
    UserRegisterRequest, VerifyOtpRequest, ResendOtpRequest,
    UserLoginRequest, ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest,
    UserResponse, Token, UserProfileUpdate,
    GoogleAuthRequest, GoogleCompleteRegistrationRequest, GoogleAuthResponse,
    OAuthAuthorizeResponse, OAuthCallbackRequest, OAuthCompleteRegistrationRequest, OAuthAuthResponse
)

router = APIRouter(prefix="/auth", tags=["Authentication & OAuth Providers (Google & Yahoo)"])

def generate_otp() -> str:
    """Generate a secure 6-digit verification OTP."""
    return f"{secrets.randbelow(900000) + 100000}"

def _is_trusted_redirect_uri(candidate: str) -> bool:
    """Ensure OAuth redirect URIs target an authorized local or production origin."""
    try:
        parsed = urllib.parse.urlparse(candidate)
    except Exception:
        return False
    if parsed.path.rstrip("/") != "/auth/callback":
        return False
    hostname = (parsed.hostname or "").lower()
    if parsed.scheme == "http" and hostname in {"localhost", "127.0.0.1"}:
        return True
    if parsed.scheme == "https" and (
        hostname == "ivps-mechatronics.vercel.app"
        or hostname.endswith(".vercel.app")
        or hostname == "ivps-mechatronics.go.altare.global"
        or hostname.endswith(".go.altare.global")
        or hostname == (urllib.parse.urlparse(settings.FRONTEND_URL).hostname or "").lower()
    ):
        return True
    return False

def resolve_oauth_redirect_uri(provider: str, requested_uri: Optional[str], request: Optional[Request] = None) -> str:
    """Resolve and validate the OAuth redirect_uri across localhost and Vercel production."""
    if requested_uri:
        cleaned = requested_uri.strip()
        if not _is_trusted_redirect_uri(cleaned):
            raise HTTPException(
                status_code=400,
                detail="Untrusted OAuth redirect_uri. Must target an authorized localhost or production /auth/callback URL."
            )
        return cleaned

    if request is not None:
        origin = request.headers.get("origin")
        if origin:
            derived = f"{origin.rstrip('/')}/auth/callback"
            if _is_trusted_redirect_uri(derived):
                return derived
        forwarded_host = request.headers.get("x-forwarded-host") or request.headers.get("host")
        forwarded_proto = request.headers.get("x-forwarded-proto") or request.url.scheme
        if forwarded_host:
            derived = f"{forwarded_proto}://{forwarded_host}/auth/callback"
            if _is_trusted_redirect_uri(derived):
                return derived

    return settings.GOOGLE_REDIRECT_URI if provider == "google" else settings.YAHOO_REDIRECT_URI

def _create_onboarding_token(id_info: dict) -> str:
    """Issue a short-lived signed JWT binding verified OAuth claims for role selection."""
    return create_access_token(
        data={
            "purpose": "oauth_onboarding",
            "provider": id_info["provider"],
            "provider_user_id": id_info["provider_user_id"],
            "email": id_info["email"],
            "name": id_info.get("name") or id_info["email"].split("@")[0],
            "picture": id_info.get("picture"),
        },
        expires_delta=timedelta(minutes=15),
    )

def _verify_onboarding_token(token: str, expected_provider: Optional[str] = None) -> dict:
    payload = decode_access_token(token)
    if not payload or payload.get("purpose") != "oauth_onboarding":
        raise HTTPException(
            status_code=401,
            detail="OAuth onboarding session expired or invalid. Please sign in with Google again."
        )
    if expected_provider and payload.get("provider") != expected_provider:
        raise HTTPException(status_code=400, detail="OAuth onboarding provider mismatch.")
    return payload

def verify_google_id_token(id_token: str, expected_nonce: Optional[str] = None) -> dict:
    """
    Cryptographically validate a Google OpenID Connect ID token via Google's official tokeninfo endpoint.
    """
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID)."
        )

    tokeninfo_url = f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token, safe='')}"
    try:
        req = urllib.request.Request(tokeninfo_url, headers={"User-Agent": "IVPS-Mechatronics-Backend"})
        with urllib.request.urlopen(req, timeout=10) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_msg = e.read().decode("utf-8", errors="ignore")
        raise HTTPException(status_code=401, detail=f"Invalid or expired Google ID token: {err_msg}")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Could not contact Google token verification servers: {str(e)}")

    google_sub = payload.get("sub")
    email = payload.get("email")
    email_verified = payload.get("email_verified")
    issuer = payload.get("iss")

    if not google_sub or not email:
        raise HTTPException(status_code=400, detail="Google token payload is missing required identity claims (sub, email).")

    if issuer not in {"accounts.google.com", "https://accounts.google.com"}:
        raise HTTPException(status_code=401, detail="Invalid Google token issuer.")

    if str(email_verified).lower() != "true" and email_verified is not True:
        raise HTTPException(status_code=403, detail="Your Google account email address is not verified.")

    if payload.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=401, detail="Google token audience (aud) does not match configured GOOGLE_CLIENT_ID.")

    if expected_nonce and payload.get("nonce") and payload.get("nonce") != expected_nonce:
        raise HTTPException(status_code=401, detail="Google ID token nonce mismatch.")

    return {
        "sub": str(google_sub),
        "email": str(email).lower().strip(),
        "email_verified": True,
        "name": (payload.get("name") or str(email).split("@")[0]).strip(),
        "picture": payload.get("picture"),
    }

def verify_google_identity(
    id_token: Optional[str] = None,
    code: Optional[str] = None,
    redirect_uri: Optional[str] = None
) -> dict:
    """
    Validate a real Google ID token or exchange a real Google authorization code with Google OAuth servers.
    """
    if not id_token and not code:
        raise HTTPException(status_code=400, detail="Google ID token or authorization code is required.")

    token_to_verify = id_token

    if code:
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise HTTPException(
                status_code=503,
                detail="Google OAuth credentials (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET) are not configured on server."
            )
        effective_redirect = resolve_oauth_redirect_uri("google", redirect_uri)
        data = urllib.parse.urlencode({
            "code": code,
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": effective_redirect,
            "grant_type": "authorization_code"
        }).encode("utf-8")
        req = urllib.request.Request(
            settings.GOOGLE_TOKEN_URL,
            data=data,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                token_data = json.loads(resp.read().decode("utf-8"))
                token_to_verify = token_data.get("id_token")
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            raise HTTPException(status_code=400, detail=f"Google rejected authorization code exchange: {err_body}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Failed to contact Google OAuth token server: {str(e)}")

    if not token_to_verify:
        raise HTTPException(status_code=400, detail="Google OAuth response did not include an id_token.")

    return verify_google_id_token(token_to_verify)

# ==============================================================================
# UNIFIED OAUTH 2.0 / OPENID CONNECT (GOOGLE & YAHOO)
# ==============================================================================

@router.get("/oauth/authorize", response_model=OAuthAuthorizeResponse)
def oauth_authorize(
    provider: str,
    request: Request,
    role: Optional[str] = None,
    redirect_uri: Optional[str] = None,
):
    """
    Generate official OAuth 2.0 / OpenID Connect Authorization URL with stateless HMAC-signed JWT state.
    Compatible with multi-instance serverless Vercel deployments and local development.
    """
    provider_clean = provider.lower().strip()
    if provider_clean not in ["google", "yahoo"]:
        raise HTTPException(status_code=400, detail="Unsupported OAuth provider. Supported: 'google', 'yahoo'.")

    if role and role not in ["buyer", "broker"]:
        raise HTTPException(status_code=400, detail="Invalid role. Only 'buyer' or 'broker' allowed.")

    effective_redirect_uri = resolve_oauth_redirect_uri(provider_clean, redirect_uri, request)

    if provider_clean == "google":
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise HTTPException(
                status_code=503,
                detail="Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET."
            )
    else:
        if not settings.YAHOO_CLIENT_ID or not settings.YAHOO_CLIENT_SECRET:
            raise HTTPException(
                status_code=503,
                detail="Yahoo OAuth is not configured on this server. Set YAHOO_CLIENT_ID and YAHOO_CLIENT_SECRET."
            )

    nonce = secrets.token_urlsafe(16)
    state = create_access_token(
        data={
            "purpose": "oauth_state",
            "provider": provider_clean,
            "role": role,
            "nonce": nonce,
            "redirect_uri": effective_redirect_uri,
            "jti": secrets.token_urlsafe(12),
        },
        expires_delta=timedelta(minutes=10),
    )

    if provider_clean == "google":
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": effective_redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
            "access_type": "offline",
            "prompt": "select_account consent",
        }
        auth_url = f"{settings.GOOGLE_AUTH_URL}?{urllib.parse.urlencode(params)}"
    else:
        params = {
            "client_id": settings.YAHOO_CLIENT_ID,
            "redirect_uri": effective_redirect_uri,
            "response_type": "code",
            "scope": "openid email profile",
            "state": state,
            "nonce": nonce,
        }
        auth_url = f"{settings.YAHOO_AUTH_URL}?{urllib.parse.urlencode(params)}"

    return {
        "authorization_url": auth_url,
        "state": state,
        "provider": provider_clean,
        "redirect_uri": effective_redirect_uri,
    }

def exchange_and_verify_oauth_code(
    provider: str,
    code: str,
    state: str,
    redirect_uri: Optional[str] = None,
) -> dict:
    """
    Validate signed OAuth CSRF state, exchange authorization code with provider OAuth servers,
    and verify returned OpenID Connect identity tokens.
    """
    state_data = decode_access_token(state)
    if (
        not state_data
        or state_data.get("purpose") != "oauth_state"
        or state_data.get("provider") != provider
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid, expired, or mismatched OAuth state token. Please try signing in again."
        )

    effective_redirect_uri = state_data.get("redirect_uri") or resolve_oauth_redirect_uri(provider, redirect_uri)
    if redirect_uri and state_data.get("redirect_uri") and redirect_uri.strip() != state_data["redirect_uri"]:
        raise HTTPException(status_code=400, detail="OAuth redirect_uri mismatch with initial authorization request.")

    if provider == "google":
        if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
            raise HTTPException(status_code=503, detail="Google OAuth client credentials are not configured on server.")

        token_data = urllib.parse.urlencode({
            "code": code,
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": effective_redirect_uri,
            "grant_type": "authorization_code"
        }).encode("utf-8")
        req = urllib.request.Request(
            settings.GOOGLE_TOKEN_URL,
            data=token_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                token_res = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            raise HTTPException(status_code=400, detail=f"Google rejected authorization code exchange: {err_body}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Failed to exchange Google authorization code: {str(e)}")

        id_token = token_res.get("id_token")
        if not id_token:
            raise HTTPException(status_code=400, detail="Google token response did not contain an OpenID id_token.")

        verified_claims = verify_google_id_token(id_token, expected_nonce=state_data.get("nonce"))

        sub = verified_claims["sub"]
        email = verified_claims["email"]
        name = verified_claims["name"]
        picture = verified_claims.get("picture")

        # Enrich name/picture from Google OpenID userinfo if present
        access_token = token_res.get("access_token")
        if access_token and (not picture or not name):
            try:
                userinfo_req = urllib.request.Request(
                    settings.GOOGLE_USERINFO_URL,
                    headers={"Authorization": f"Bearer {access_token}"}
                )
                with urllib.request.urlopen(userinfo_req, timeout=8) as resp:
                    userinfo = json.loads(resp.read().decode("utf-8"))
                name = userinfo.get("name") or name
                picture = userinfo.get("picture") or picture
            except Exception:
                pass

    else:  # Yahoo
        if not settings.YAHOO_CLIENT_ID or not settings.YAHOO_CLIENT_SECRET:
            raise HTTPException(status_code=503, detail="Yahoo OAuth client credentials are not configured on server.")

        auth_header = base64.b64encode(f"{settings.YAHOO_CLIENT_ID}:{settings.YAHOO_CLIENT_SECRET}".encode("utf-8")).decode("utf-8")
        token_data = urllib.parse.urlencode({
            "code": code,
            "redirect_uri": effective_redirect_uri,
            "grant_type": "authorization_code"
        }).encode("utf-8")
        req = urllib.request.Request(
            settings.YAHOO_TOKEN_URL,
            data=token_data,
            headers={
                "Authorization": f"Basic {auth_header}",
                "Content-Type": "application/x-www-form-urlencoded"
            },
            method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                token_res = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            raise HTTPException(status_code=400, detail=f"Yahoo rejected authorization code exchange: {err_body}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Failed to exchange Yahoo authorization code: {str(e)}")

        access_token = token_res.get("access_token")
        userinfo_req = urllib.request.Request(
            settings.YAHOO_USERINFO_URL,
            headers={"Authorization": f"Bearer {access_token}"}
        )
        try:
            with urllib.request.urlopen(userinfo_req, timeout=10) as resp:
                userinfo = json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Failed to fetch Yahoo userinfo: {str(e)}")

        sub = userinfo.get("sub")
        email = userinfo.get("email")
        if not email:
            raise HTTPException(status_code=400, detail="No email associated with Yahoo identity.")
        name = userinfo.get("name") or userinfo.get("nickname") or email.split("@")[0]
        picture = userinfo.get("picture")

    if not sub or not email:
        raise HTTPException(status_code=400, detail=f"Incomplete {provider.title()} OpenID identity response.")

    return {
        "provider": provider,
        "provider_user_id": str(sub),
        "email": str(email).lower().strip(),
        "name": name,
        "picture": picture,
        "preset_role": state_data.get("role"),
    }

def _sync_verified_oauth_user(user: User, provider: str, provider_user_id: str, email: str, name: Optional[str], picture: Optional[str], db: Session) -> User:
    """Keep linked OAuth user metadata, verification flags, and profile image up to date."""
    user.provider = provider
    user.provider_user_id = provider_user_id
    user.verified_email = email
    user.is_provider_verified = True
    user.is_verified = True
    if provider == "google":
        user.google_sub = provider_user_id
        user.is_google_verified = True
    if picture:
        user.profile_image = picture
    if name and (not user.name or user.name == email.split("@")[0]):
        user.name = name
    db.commit()
    db.refresh(user)
    return user

@router.post("/oauth/callback", response_model=OAuthAuthResponse)
def oauth_callback(req: OAuthCallbackRequest, db: Session = Depends(get_db)):
    """
    Handle OAuth 2.0 / OpenID Connect callback for Google or Yahoo.
    Verifies CSRF state, exchanges code against provider OAuth servers, verifies ID token,
    and resolves or prepares IVPS account onboarding.
    """
    id_info = exchange_and_verify_oauth_code(
        provider=req.provider,
        code=req.code,
        state=req.state,
        redirect_uri=req.redirect_uri,
    )
    provider = id_info["provider"]
    provider_user_id = id_info["provider_user_id"]
    email = id_info["email"]

    # 1. Check if user already linked by provider & provider_user_id
    user = db.query(User).filter(
        User.provider == provider,
        User.provider_user_id == provider_user_id
    ).first()

    # Backwards compatibility check for google_sub
    if not user and provider == "google":
        user = db.query(User).filter(User.google_sub == provider_user_id).first()

    # 2. Check if user exists by verified email -> securely link account
    if not user:
        user = db.query(User).filter(User.email == email).first()

    # 3. Existing user signed in -> sync profile info and issue JWT
    if user:
        if not user.is_active:
            raise HTTPException(status_code=403, detail="Your account has been deactivated. Please contact support.")

        user = _sync_verified_oauth_user(
            user=user,
            provider=provider,
            provider_user_id=provider_user_id,
            email=email,
            name=id_info.get("name"),
            picture=id_info.get("picture"),
            db=db,
        )
        token = create_access_token(data={"sub": str(user.id), "role": user.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": user,
            "needs_role_selection": False,
            "provider": provider,
            "provider_user_id": provider_user_id
        }

    # 4. New user: check if role was preset in state or request
    effective_role = id_info.get("preset_role") or req.role
    if effective_role:
        if effective_role not in ["buyer", "broker"]:
            raise HTTPException(status_code=400, detail="Invalid role. Only 'buyer' or 'broker' allowed. Admin cannot be registered.")

        new_user = User(
            provider=provider,
            provider_user_id=provider_user_id,
            google_sub=provider_user_id if provider == "google" else None,
            name=id_info.get("name") or email.split("@")[0],
            email=email,
            verified_email=email,
            hashed_password=get_password_hash(secrets.token_urlsafe(32)),
            role=effective_role,
            profile_image=id_info.get("picture"),
            is_verified=True,
            is_provider_verified=True,
            is_google_verified=(provider == "google"),
            is_active=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": new_user,
            "needs_role_selection": False,
            "provider": provider,
            "provider_user_id": provider_user_id
        }

    # 5. Prompt user to select Buyer or Broker role with signed onboarding_token
    onboarding_token = _create_onboarding_token(id_info)
    return {
        "success": True,
        "needs_role_selection": True,
        "onboarding_token": onboarding_token,
        "provider": provider,
        "provider_user_id": provider_user_id,
        "email": email,
        "name": id_info.get("name") or email.split("@")[0],
        "picture": id_info.get("picture"),
        "message": f"Authenticated with {provider.title()}. Please choose your marketplace role (Buyer or Broker) to complete registration."
    }

@router.post("/oauth/complete-registration", response_model=OAuthAuthResponse)
def oauth_complete_registration(req: OAuthCompleteRegistrationRequest, db: Session = Depends(get_db)):
    """
    Complete onboarding using server-signed onboarding_token containing verified Google/Yahoo claims.
    Strictly enforces Buyer or Broker role. Admin is strictly rejected.
    """
    if req.role not in ["buyer", "broker"]:
        raise HTTPException(status_code=400, detail="Forbidden: Only 'buyer' or 'broker' roles can be selected. Admin cannot be registered.")

    verified = _verify_onboarding_token(req.onboarding_token, expected_provider=req.provider)
    provider = verified["provider"]
    provider_user_id = verified["provider_user_id"]
    email = verified["email"].lower().strip()
    verified_name = (req.name or verified.get("name") or email.split("@")[0]).strip()
    verified_picture = verified.get("picture") or req.profile_image

    # Check if provider_user_id already registered
    existing = db.query(User).filter(
        User.provider == provider,
        User.provider_user_id == provider_user_id
    ).first()
    if existing:
        existing = _sync_verified_oauth_user(existing, provider, provider_user_id, email, verified_name, verified_picture, db)
        token = create_access_token(data={"sub": str(existing.id), "role": existing.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": existing,
            "needs_role_selection": False
        }

    # Check if email exists
    existing_email = db.query(User).filter(User.email == email).first()
    if existing_email:
        if req.phone:
            existing_email.phone = req.phone.strip()
        if req.company:
            existing_email.company = req.company.strip()
        existing_email = _sync_verified_oauth_user(existing_email, provider, provider_user_id, email, verified_name, verified_picture, db)
        token = create_access_token(data={"sub": str(existing_email.id), "role": existing_email.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": existing_email,
            "needs_role_selection": False
        }

    # Create new verified account
    new_user = User(
        provider=provider,
        provider_user_id=provider_user_id,
        google_sub=provider_user_id if provider == "google" else None,
        name=verified_name,
        email=email,
        verified_email=email,
        hashed_password=get_password_hash(secrets.token_urlsafe(32)),
        role=req.role,
        phone=req.phone.strip() if req.phone else None,
        company=req.company.strip() if req.company else None,
        business_description=req.business_description.strip() if req.business_description else None,
        profile_image=verified_picture,
        is_verified=True,
        is_provider_verified=True,
        is_google_verified=(provider == "google"),
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
    return {
        "success": True,
        "access_token": token,
        "token_type": "bearer",
        "user": new_user,
        "needs_role_selection": False,
        "provider": provider,
        "provider_user_id": provider_user_id
    }

# ----------------- Google Identity Services (Direct ID Token Verification) -----------------
@router.post("/google", response_model=GoogleAuthResponse)
def google_authenticate(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    """
    Authenticate a user with Google Identity Services ID Token or Authorization Code.
    Cryptographically verifies Google identity against Google servers and links/creates the account.
    """
    google_info = verify_google_identity(
        id_token=req.id_token,
        code=req.code,
        redirect_uri=req.redirect_uri
    )
    google_sub = google_info["sub"]
    google_email = google_info["email"]

    user = db.query(User).filter(User.google_sub == google_sub).first()
    if not user:
        user = db.query(User).filter(User.email == google_email).first()

    if user:
        if not user.is_active:
            raise HTTPException(status_code=403, detail="Your account has been deactivated. Please contact support.")

        user = _sync_verified_oauth_user(
            user=user,
            provider="google",
            provider_user_id=google_sub,
            email=google_email,
            name=google_info.get("name"),
            picture=google_info.get("picture"),
            db=db,
        )
        token = create_access_token(data={"sub": str(user.id), "role": user.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": user,
            "needs_role_selection": False
        }

    if req.role:
        if req.role not in ["buyer", "broker"]:
            raise HTTPException(
                status_code=400,
                detail="Invalid account role. Only 'buyer' or 'broker' roles are allowed during registration."
            )

        new_user = User(
            provider="google",
            provider_user_id=google_sub,
            google_sub=google_sub,
            name=google_info.get("name") or google_email.split("@")[0],
            email=google_email,
            verified_email=google_email,
            hashed_password=get_password_hash(secrets.token_urlsafe(32)),
            role=req.role,
            phone=req.phone.strip() if req.phone else None,
            company=req.company.strip() if req.company else None,
            profile_image=google_info.get("picture"),
            is_verified=True,
            is_provider_verified=True,
            is_google_verified=True,
            is_active=True
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": new_user,
            "needs_role_selection": False
        }

    onboarding_token = _create_onboarding_token({
        "provider": "google",
        "provider_user_id": google_sub,
        "email": google_email,
        "name": google_info.get("name") or google_email.split("@")[0],
        "picture": google_info.get("picture"),
    })
    return {
        "success": True,
        "needs_role_selection": True,
        "onboarding_token": onboarding_token,
        "google_sub": google_sub,
        "email": google_email,
        "name": google_info.get("name") or google_email.split("@")[0],
        "picture": google_info.get("picture"),
        "message": "New Google account detected. Please select your account role (Buyer or Broker) to complete registration."
    }

@router.post("/google/complete-registration", response_model=GoogleAuthResponse)
def complete_google_registration(req: GoogleCompleteRegistrationRequest, db: Session = Depends(get_db)):
    """
    Complete registration for a new Google-verified identity using the server-signed onboarding token.
    Strictly enforces role selection: only 'buyer' or 'broker' allowed.
    """
    if req.role not in ["buyer", "broker"]:
        raise HTTPException(
            status_code=400,
            detail="Forbidden: Only 'buyer' or 'broker' roles can be selected. Admin cannot be selected."
        )

    verified = _verify_onboarding_token(req.onboarding_token, expected_provider="google")
    google_sub = verified["provider_user_id"]
    google_email = verified["email"].lower().strip()
    verified_name = (req.name or verified.get("name") or google_email.split("@")[0]).strip()
    verified_picture = verified.get("picture") or req.profile_image

    existing = db.query(User).filter(User.google_sub == google_sub).first()
    if existing:
        existing = _sync_verified_oauth_user(existing, "google", google_sub, google_email, verified_name, verified_picture, db)
        token = create_access_token(data={"sub": str(existing.id), "role": existing.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": existing,
            "needs_role_selection": False
        }

    existing_email = db.query(User).filter(User.email == google_email).first()
    if existing_email:
        if req.phone:
            existing_email.phone = req.phone.strip()
        if req.company:
            existing_email.company = req.company.strip()
        existing_email = _sync_verified_oauth_user(existing_email, "google", google_sub, google_email, verified_name, verified_picture, db)
        token = create_access_token(data={"sub": str(existing_email.id), "role": existing_email.role})
        return {
            "success": True,
            "access_token": token,
            "token_type": "bearer",
            "user": existing_email,
            "needs_role_selection": False
        }

    new_user = User(
        provider="google",
        provider_user_id=google_sub,
        google_sub=google_sub,
        name=verified_name,
        email=google_email,
        verified_email=google_email,
        hashed_password=get_password_hash(secrets.token_urlsafe(32)),
        role=req.role,
        phone=req.phone.strip() if req.phone else None,
        company=req.company.strip() if req.company else None,
        business_description=req.business_description.strip() if req.business_description else None,
        profile_image=verified_picture,
        is_verified=True,
        is_provider_verified=True,
        is_google_verified=True,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
    return {
        "success": True,
        "access_token": token,
        "token_type": "bearer",
        "user": new_user,
        "needs_role_selection": False
    }

# ----------------- Standard Email/Password Auth & OTP -----------------
@router.post("/register")
def register(user_in: UserRegisterRequest, db: Session = Depends(get_db)):
    if user_in.password != user_in.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match. Please re-enter your password carefully."
        )

    existing_user = db.query(User).filter(User.email == user_in.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists."
        )

    otp = generate_otp()
    otp_expiry = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    hashed_pwd = get_password_hash(user_in.password)

    db_user = User(
        name=user_in.name.strip(),
        email=user_in.email.lower().strip(),
        phone=user_in.phone.strip(),
        whatsapp=user_in.phone.strip(),
        hashed_password=hashed_pwd,
        company=user_in.company.strip() if user_in.company else None,
        role=user_in.role,
        business_description=user_in.business_description,
        is_verified=False,
        verification_otp=otp,
        otp_expires_at=otp_expiry,
        is_active=True
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    print(f"\n=======================================================")
    print(f"[IVPS MECHATRONICS EMAIL VERIFICATION DISPATCH]")
    print(f"To: {db_user.email}")
    print(f"Recipient Name: {db_user.name}")
    print(f"Your 6-Digit Email Verification OTP: {otp}")
    print(f"Expires In: {settings.OTP_EXPIRE_MINUTES} Minutes")
    print(f"=======================================================\n")

    return {
        "success": True,
        "requires_verification": True,
        "email": db_user.email,
        "role": db_user.role,
        "message": f"Verification OTP sent to {db_user.email}. Enter the 6-digit code to activate your account.",
        "dev_otp": otp
    }

@router.post("/verify-otp", response_model=Token)
def verify_otp(req: VerifyOtpRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email address.")

    if user.is_verified:
        token = create_access_token(data={"sub": str(user.id), "role": user.role})
        return {"access_token": token, "token_type": "bearer", "user": user}

    if not user.verification_otp or user.verification_otp != req.otp.strip():
        raise HTTPException(status_code=400, detail="Invalid verification code. Please check your OTP and try again.")

    if user.otp_expires_at and datetime.utcnow() > user.otp_expires_at:
        raise HTTPException(status_code=400, detail="Verification code has expired. Please request a new OTP.")

    user.is_verified = True
    user.verification_otp = None
    user.otp_expires_at = None
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/resend-otp")
def resend_otp(req: ResendOtpRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account registered with this email address.")

    if user.is_verified:
        return {"success": True, "message": "Your email is already verified. You can sign in immediately."}

    otp = generate_otp()
    user.verification_otp = otp
    user.otp_expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    db.commit()

    print(f"\n[IVPS MECHATRONICS RESENT OTP] To: {user.email} | OTP: {otp}\n")

    return {
        "success": True,
        "email": user.email,
        "message": f"A new 6-digit verification code has been dispatched to {user.email}.",
        "dev_otp": otp
    }

@router.post("/login", response_model=Token)
def login(login_data: UserLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email.lower()).first()
    if not user or not user.hashed_password or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been deactivated. Please contact support.")

    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email address not verified. Please verify your email OTP to activate your account."
        )

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.get("/providers")
def get_auth_providers():
    """Report configured OAuth providers (public Client ID only; never Client Secret) and OTP policy."""
    google_configured = bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)
    return {
        "google": {
            "configured": google_configured,
            "client_id": settings.GOOGLE_CLIENT_ID if google_configured else None,
        },
        "yahoo": {
            "configured": bool(settings.YAHOO_CLIENT_ID and settings.YAHOO_CLIENT_SECRET),
        },
        "otp_expire_minutes": settings.OTP_EXPIRE_MINUTES
    }

@router.post("/logout")
def logout_session():
    """Acknowledge client session termination cleanly."""
    return {"success": True, "message": "Signed out successfully."}

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account registered with this email address.")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been deactivated. Please contact support.")

    otp = generate_otp()
    user.verification_otp = otp
    user.otp_expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
    db.commit()

    print(f"\n[IVPS MECHATRONICS PASSWORD RESET OTP] To: {user.email} | OTP: {otp}\n")

    return {
        "success": True,
        "email": user.email,
        "message": f"Password reset code sent to {user.email}. Valid for {settings.OTP_EXPIRE_MINUTES} minutes.",
        "dev_otp": otp
    }

@router.post("/reset-password", response_model=Token)
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    if req.new_password != req.confirm_password:
        raise HTTPException(status_code=400, detail="New passwords do not match.")

    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with this email address.")
    if not user.verification_otp or user.verification_otp != req.otp.strip():
        raise HTTPException(status_code=400, detail="Invalid password reset code.")
    if user.otp_expires_at and datetime.utcnow() > user.otp_expires_at:
        raise HTTPException(status_code=400, detail="Reset code has expired. Please request a new one.")

    user.hashed_password = get_password_hash(req.new_password)
    user.verification_otp = None
    user.otp_expires_at = None
    user.is_verified = True
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if req.new_password != req.confirm_password:
        raise HTTPException(status_code=400, detail="New passwords do not match.")
    if not current_user.hashed_password or not verify_password(req.current_password, current_user.hashed_password):
        raise HTTPException(status_code=401, detail="Current password is incorrect.")

    current_user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    return {"success": True, "message": "Password updated successfully."}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if profile_data.name is not None and profile_data.name.strip():
        current_user.name = profile_data.name.strip()
    if profile_data.phone is not None and profile_data.phone.strip():
        current_user.phone = profile_data.phone.strip()
    if profile_data.whatsapp is not None:
        current_user.whatsapp = profile_data.whatsapp.strip()
    if profile_data.company is not None:
        current_user.company = profile_data.company.strip()
    if profile_data.business_description is not None:
        current_user.business_description = profile_data.business_description.strip()
    if profile_data.profile_image is not None:
        current_user.profile_image = profile_data.profile_image
        
    db.commit()
    db.refresh(current_user)
    return current_user
