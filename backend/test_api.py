import atexit
from fastapi.testclient import TestClient
from app.main import app

_client_ctx = TestClient(app)
client = _client_ctx.__enter__()
atexit.register(lambda: _client_ctx.__exit__(None, None, None))

print("Starting IVPS Mechatronics Verification Suite...")

# 1. Real User Registration (Buyer)
import time

test_email = f"karthik_{int(time.time())}@procurement.com"

reg_payload = {
    "name": "Karthik Nambiar",
    "email": test_email,
    "phone": "+919876543210",
    "password": "Password@123",
    "confirm_password": "Password@123",
    "role": "buyer",
    "company": "Nambiar Heavy Tooling Ltd."
}
r = client.post('/api/auth/register', json=reg_payload)
assert r.status_code == 200, f"Register failed: {r.text}"
reg_res = r.json()
assert reg_res["requires_verification"] == True, "Registration must require OTP verification"
otp = reg_res["dev_otp"]
print(f"Test 1 Passed: User registration created unverified account with OTP: {otp}")

# 2. Duplicate Email Prevention
r_dup = client.post('/api/auth/register', json=reg_payload)
assert r_dup.status_code == 400, "Duplicate email should be rejected"
assert "already exists" in r_dup.json()["detail"], "Expected duplicate email message"
print("Test 2 Passed: Duplicate email was strictly rejected.")

# 3. Login Attempt Before Verification Fails
r_login_unverified = client.post('/api/auth/login', json={
    "email": reg_payload["email"],
    "password": reg_payload["password"]
})
assert r_login_unverified.status_code == 403, "Unverified account should not be allowed to log in"
print("Test 3 Passed: Unverified login was prevented (HTTP 403).")

# 4. OTP Email Verification
r_verify = client.post('/api/auth/verify-otp', json={
    "email": reg_payload["email"],
    "otp": otp
})
assert r_verify.status_code == 200, f"OTP verification failed: {r_verify.text}"
buyer_token = r_verify.json()["access_token"]
buyer_headers = {"Authorization": f"Bearer {buyer_token}"}
print("Test 4 Passed: Account verified via 6-digit OTP, JWT issued.")

# 5. Buyer CANNOT post machine (Only Brokers can!)
r_post_buyer = client.post('/api/machines', json={
    "title": "Unauthorized Listing Test",
    "category": "CNC Machines",
    "listing_type": "new",
    "manufacturer": "Test",
    "model": "Test",
    "year": 2024,
    "price": 500000.0,
    "description": "Test description"
}, headers=buyer_headers)
assert r_post_buyer.status_code == 403, "Buyer should be forbidden from posting machines"
print("Test 5 Passed: Buyer was forbidden from listing machinery (HTTP 403).")

# 6. Public Visitor Access to Machine #1 (Contact is Locked)
r_public_mach = client.get('/api/machines/1')
assert r_public_mach.status_code == 200
mach_data = r_public_mach.json()
assert mach_data["is_contact_unlocked"] == False, "Contact must be locked for public"
assert mach_data["unlocked_contact"] is None, "Broker phone/email must NEVER be returned publicly"
assert mach_data["contact_unlock_fee"] > 0, "Contact unlock fee must be present"
initial_fee = mach_data["contact_unlock_fee"]
print(f"Test 6 Passed: Public contact protection verified. Fee: INR {initial_fee}")

# 7. Admin Login & Fee Control
r_admin_login = client.post('/api/auth/login', json={
    "email": "admin@ivpsmechatronics.com",
    "password": "admin123"
})
assert r_admin_login.status_code == 200, "Admin login failed"
admin_token = r_admin_login.json()["access_token"]
admin_headers = {"Authorization": f"Bearer {admin_token}"}

# Admin changes platform default fee to ₹149
r_update_fee = client.put('/api/admin/settings/fee', json={"default_fee": 149.0}, headers=admin_headers)
assert r_update_fee.status_code == 200
print("Test 7 Passed: Admin updated platform default fee to INR 149.")

# Admin sets custom machine fee on machine #1 to INR 1490
r_custom_fee = client.put('/api/admin/machines/1/fee', json={"contact_unlock_fee": 1490.0}, headers=admin_headers)
assert r_custom_fee.status_code == 200
mach_custom = client.get('/api/machines/1').json()
assert mach_custom["contact_unlock_fee"] == 1490.0, f"Expected custom fee 1490, got {mach_custom['contact_unlock_fee']}"
print("Test 7.1 Passed: Machine-specific custom fee verified as INR 1490.")

# 8. Real Razorpay Payment Flow (503 unconfigured guard, HMAC signature, verify & webhook)
import hmac, hashlib, json as _json
from unittest.mock import patch as _patch
from app.core.config import settings as _settings

# 8.0 Unconfigured gateway must return 503 honestly (no fake/simulated order allowed)
r_unconf = client.post('/api/unlock/initiate', json={"machine_id": 1, "payment_method": "upi"}, headers=buyer_headers)
assert r_unconf.status_code == 503, f"Expected 503 when Razorpay unconfigured, got {r_unconf.status_code}"

r_pay_cfg = client.get('/api/payments/config')
assert r_pay_cfg.status_code == 200 and r_pay_cfg.json()["configured"] == False

_test_key_id = "rzp_test_unit_123456"
_test_key_secret = "unit_secret_abcdef"
_test_webhook_secret = "unit_whsec_999"
_order_id = f"order_unit_{int(time.time())}"
_pay_id = f"pay_unit_{int(time.time())}"

with _patch.object(_settings, "RAZORPAY_KEY_ID", _test_key_id), \
     _patch.object(_settings, "RAZORPAY_KEY_SECRET", _test_key_secret), \
     _patch.object(_settings, "RAZORPAY_WEBHOOK_SECRET", _test_webhook_secret):
    with _patch("app.services.payment_service.razorpay_gateway.create_order", return_value={
        "order_id": _order_id,
        "amount_paise": 149000,
        "amount": 1490.0,
        "currency": "INR",
        "status": "pending",
        "provider": "razorpay",
        "key_id": _test_key_id
    }):
        r_unlock_init = client.post('/api/unlock/initiate', json={"machine_id": 1, "payment_method": "upi"}, headers=buyer_headers)
        assert r_unlock_init.status_code == 200, f"Unlock initiation failed: {r_unlock_init.text}"
        pay_info = r_unlock_init.json()
        assert pay_info["amount"] == 1490.0
        assert pay_info["order_id"] == _order_id
        assert pay_info["provider"] == "razorpay"
        payment_id = pay_info["payment_id"]

    # 8.1 Tampered HMAC signature must be strictly rejected
    r_bad_sig = client.post('/api/unlock/verify', json={
        "payment_id": payment_id,
        "razorpay_order_id": _order_id,
        "razorpay_payment_id": _pay_id,
        "razorpay_signature": "forged_bad_signature"
    }, headers=buyer_headers)
    assert r_bad_sig.status_code == 200 and r_bad_sig.json()["success"] == False

    # 8.2 Valid HMAC-SHA256 signature + captured Razorpay payment unlocks contact
    valid_sig = hmac.new(
        _test_key_secret.encode("utf-8"),
        f"{_order_id}|{_pay_id}".encode("utf-8"),
        hashlib.sha256
    ).hexdigest()

    with _patch("app.services.payment_service.razorpay_gateway.fetch_payment", return_value={
        "id": _pay_id,
        "order_id": _order_id,
        "amount": 149000,
        "currency": "INR",
        "status": "captured",
        "method": "upi"
    }):
        r_unlock_verify = client.post('/api/unlock/verify', json={
            "payment_id": payment_id,
            "razorpay_order_id": _order_id,
            "razorpay_payment_id": _pay_id,
            "razorpay_signature": valid_sig
        }, headers=buyer_headers)
        assert r_unlock_verify.status_code == 200
        verify_res = r_unlock_verify.json()
        assert verify_res["success"] == True, f"Verify failed: {verify_res}"
        broker_contact = verify_res["contact"]
        assert broker_contact["phone"] is not None and len(broker_contact["phone"]) > 0

    # 8.3 Webhook signature check & idempotent confirmation
    wh_body = _json.dumps({
        "event": "payment.captured",
        "payload": {
            "payment": {"entity": {"id": _pay_id, "order_id": _order_id, "amount": 149000, "method": "upi"}}
        }
    }).encode("utf-8")
    wh_sig = hmac.new(_test_webhook_secret.encode("utf-8"), wh_body, hashlib.sha256).hexdigest()

    assert client.post('/api/payments/webhook', content=wh_body, headers={"X-Razorpay-Signature": "bad"}).status_code == 400
    r_wh_ok = client.post('/api/payments/webhook', content=wh_body, headers={"X-Razorpay-Signature": wh_sig})
    assert r_wh_ok.status_code == 200 and r_wh_ok.json()["handled"] == True

print(f"Test 8 Passed: Razorpay order, HMAC verification, webhook & unlock succeeded! Broker Mobile: {broker_contact['phone']}")

# 9. Verify authenticated machine view now shows unlocked contact
r_mach_unlocked = client.get('/api/machines/1', headers=buyer_headers)
assert r_mach_unlocked.status_code == 200
unlocked_data = r_mach_unlocked.json()
assert unlocked_data["is_contact_unlocked"] == True
assert unlocked_data["unlocked_contact"]["phone"] == broker_contact["phone"]
print("Test 9 Passed: Machine profile returns unlocked contact to authorized buyer.")

# ==============================================================================
# GOOGLE OAUTH 2.0 / OPENID CONNECT AUTHENTICATION TEST SUITE
# ==============================================================================
from unittest.mock import patch
from app.core.config import settings

# 9.1 Security Check: Ensure forged/mock tokens are strictly rejected without bypassing Google verification
r_fake = client.post('/api/auth/google', json={"id_token": "test_google_999_evil@fake.com_Hacker"})
assert r_fake.status_code in (400, 401, 503), f"Forged token must be rejected, got {r_fake.status_code}"

# 9.2 Untrusted OAuth redirect_uri rejection & stateless JWT state generation (with mocked credentials)
with patch.object(settings, "GOOGLE_CLIENT_ID", "test-google-client-id.apps.googleusercontent.com"), \
     patch.object(settings, "GOOGLE_CLIENT_SECRET", "test-google-client-secret"):
    r_bad_redir = client.get('/api/auth/oauth/authorize', params={
        "provider": "google",
        "redirect_uri": "https://evil.example.com/auth/callback"
    })
    assert r_bad_redir.status_code == 400, "Untrusted redirect_uri must be rejected"

    r_good_redir = client.get('/api/auth/oauth/authorize', params={
        "provider": "google",
        "redirect_uri": "https://ivps-mechatronics.vercel.app/auth/callback"
    })
    assert r_good_redir.status_code == 200, f"Valid Vercel redirect failed: {r_good_redir.text}"
    assert "accounts.google.com/o/oauth2/v2/auth" in r_good_redir.json()["authorization_url"]
    assert "prompt=select_account" in r_good_redir.json()["authorization_url"]

# 10. First-Time Google Sign-In Without Role -> Prompts Role Selection + Signed onboarding_token
g_sub_1 = f"goog_sub_{int(time.time())}_1"
g_email_1 = f"alex.buyer.{int(time.time())}@gmail.com"
g_name_1 = "Alex Buyer Google"
g_pic_1 = "https://lh3.googleusercontent.com/a/alex-real-avatar=s96-c"

def _fake_google_verify(id_token=None, code=None, redirect_uri=None):
    mapping = {
        "tok_1": {"sub": g_sub_1, "email": g_email_1, "email_verified": True, "name": g_name_1, "picture": g_pic_1},
    }
    return mapping[id_token]

with patch("app.routers.auth.verify_google_identity", side_effect=_fake_google_verify):
    r_g1 = client.post('/api/auth/google', json={"id_token": "tok_1"})
    assert r_g1.status_code == 200, f"Google auth failed: {r_g1.text}"
    res_g1 = r_g1.json()
    assert res_g1["needs_role_selection"] == True, "First time Google login must prompt role selection"
    assert res_g1["google_sub"] == g_sub_1
    assert res_g1["email"] == g_email_1
    assert res_g1["onboarding_token"], "Server must issue signed onboarding_token"
    g1_onboarding_token = res_g1["onboarding_token"]
print("Test 10 Passed: First-time Google user prompted for role selection with signed onboarding_token.")

# 10.1 Tampered onboarding_token must be rejected
r_tampered = client.post('/api/auth/google/complete-registration', json={
    "onboarding_token": "tampered.jwt.token",
    "role": "buyer"
})
assert r_tampered.status_code == 401, "Tampered onboarding_token must be rejected"

# 11. Complete Google Registration as Industrial Buyer
r_g1_complete = client.post('/api/auth/google/complete-registration', json={
    "onboarding_token": g1_onboarding_token,
    "google_sub": g_sub_1,
    "email": g_email_1,
    "name": g_name_1,
    "role": "buyer",
    "phone": "+919811122233",
    "company": "Buyer Dynamics Pvt Ltd"
})
assert r_g1_complete.status_code == 200, f"Complete registration failed: {r_g1_complete.text}"
g1_user = r_g1_complete.json()["user"]
g1_token = r_g1_complete.json()["access_token"]
assert g1_user["is_google_verified"] == True, "User must be marked as Google verified"
assert g1_user["verified_email"] == g_email_1, "Verified email must equal Google email"
assert g1_user["google_sub"] == g_sub_1, "Permanent Google sub must be stored"
assert g1_user["profile_image"] == g_pic_1, "Google profile picture must be persisted"
assert g1_user["role"] == "buyer", "Role must be buyer"
assert g1_user["is_verified"] == True, "Google accounts are pre-verified without OTP"
print("Test 11 Passed: Google account registration completed as Industrial Buyer with picture & verified claims.")

# 12. Subsequent Sign-In with the Same Google Account -> Signs in immediately
with patch("app.routers.auth.verify_google_identity", side_effect=_fake_google_verify):
    r_g1_login = client.post('/api/auth/google', json={"id_token": "tok_1"})
    assert r_g1_login.status_code == 200
    res_g1_login = r_g1_login.json()
    assert res_g1_login["needs_role_selection"] == False, "Existing Google user must NOT prompt role selection"
    assert res_g1_login["access_token"] is not None, "Access token must be returned immediately"
    assert res_g1_login["user"]["email"] == g_email_1
print("Test 12 Passed: Subsequent Google login signs in immediately without role selection.")

# 13. First-Time Google Sign-In Directly with Role (from Register Page) as Broker
g_sub_2 = f"goog_sub_{int(time.time())}_2"
g_email_2 = f"vikram.broker.{int(time.time())}@gmail.com"
g_name_2 = "Vikram Broker Machinery"

with patch("app.routers.auth.verify_google_identity", return_value={
    "sub": g_sub_2, "email": g_email_2, "email_verified": True, "name": g_name_2, "picture": g_pic_1
}):
    r_g2 = client.post('/api/auth/google', json={
        "id_token": "tok_2",
        "role": "broker",
        "phone": "+919844455566",
        "company": "Vikram Machinery Exchange"
    })
    assert r_g2.status_code == 200, f"Google broker registration failed: {r_g2.text}"
    res_g2 = r_g2.json()
    assert res_g2["needs_role_selection"] == False
    assert res_g2["user"]["role"] == "broker"
    assert res_g2["user"]["is_google_verified"] == True
    assert res_g2["user"]["verified_email"] == g_email_2
print("Test 13 Passed: Google registration with preset role 'broker' succeeded in one step.")

# 14. Strict Rejection of 'admin' Role During Google Onboarding
g_sub_3 = f"goog_sub_{int(time.time())}_3"
g_email_3 = f"hacker.{int(time.time())}@gmail.com"

with patch("app.routers.auth.verify_google_identity", return_value={
    "sub": g_sub_3, "email": g_email_3, "email_verified": True, "name": "Hacker", "picture": None
}):
    r_g3_illegal = client.post('/api/auth/google', json={
        "id_token": "tok_3",
        "role": "admin"
    })
    assert r_g3_illegal.status_code == 400, "Admin role in Google login must be rejected"
    assert "buyer" in r_g3_illegal.json()["detail"].lower() and "broker" in r_g3_illegal.json()["detail"].lower()

r_g3_illegal_complete = client.post('/api/auth/google/complete-registration', json={
    "onboarding_token": g1_onboarding_token,
    "role": "admin"
})
assert r_g3_illegal_complete.status_code in (400, 422), "Admin role in complete-registration must be rejected"
print("Test 14 Passed: Attempting to claim 'admin' role via Google auth was strictly rejected (HTTP 400/422).")

# 15. Link Existing Email Account to Google Identity
existing_email = test_email # created in Test 1
g_sub_4 = f"goog_sub_{int(time.time())}_4"

with patch("app.routers.auth.verify_google_identity", return_value={
    "sub": g_sub_4, "email": existing_email, "email_verified": True, "name": "Karthik Linked", "picture": g_pic_1
}):
    r_g4 = client.post('/api/auth/google', json={"id_token": "tok_4"})
    assert r_g4.status_code == 200, f"Account linking failed: {r_g4.text}"
    res_g4 = r_g4.json()
    assert res_g4["user"]["email"] == existing_email
    assert res_g4["user"]["google_sub"] == g_sub_4
    assert res_g4["user"]["is_google_verified"] == True
    assert res_g4["user"]["verified_email"] == existing_email
print("Test 15 Passed: Existing email account successfully linked to Google Identity via google_sub.")

# 16. Google Verified Email Immutability & Logout / Unauthorized Guard
g1_headers = {"Authorization": f"Bearer {g1_token}"}
r_change_email = client.put('/api/auth/profile', json={
    "email": "tampered_email@fake.com",
    "name": "Alex Updated"
}, headers=g1_headers)
r_me = client.get('/api/auth/me', headers=g1_headers)
assert r_me.status_code == 200
assert r_me.json()["email"] == g_email_1, "Google verified email must not be altered via regular profile update"
assert r_me.json()["verified_email"] == g_email_1
assert client.post('/api/auth/logout').status_code == 200
assert client.get('/api/auth/me').status_code == 401
print("Test 16 Passed: Google verified email remains immutable, logout & 401 guard verified.")

# 17. Auth Providers & Forgot / Reset Password OTP Flow
r_prov = client.get('/api/auth/providers')
assert r_prov.status_code == 200
assert "google" in r_prov.json() and "yahoo" in r_prov.json()

r_forgot = client.post('/api/auth/forgot-password', json={"email": test_email})
assert r_forgot.status_code == 200, f"Forgot password failed: {r_forgot.text}"
reset_otp = r_forgot.json()["dev_otp"]

r_reset = client.post('/api/auth/reset-password', json={
    "email": test_email,
    "otp": reset_otp,
    "new_password": "NewPassword@456",
    "confirm_password": "NewPassword@456"
})
assert r_reset.status_code == 200, f"Reset password failed: {r_reset.text}"
reset_token = r_reset.json()["access_token"]
print("Test 17 Passed: Forgot password & 6-digit OTP password reset succeeded.")

# 18. Authenticated Password Change
r_chg = client.post('/api/auth/change-password', json={
    "current_password": "NewPassword@456",
    "new_password": "FinalPassword@789",
    "confirm_password": "FinalPassword@789"
}, headers={"Authorization": f"Bearer {reset_token}"})
assert r_chg.status_code == 200, f"Change password failed: {r_chg.text}"
r_relogin = client.post('/api/auth/login', json={
    "email": test_email,
    "password": "FinalPassword@789"
})
assert r_relogin.status_code == 200
print("Test 18 Passed: Authenticated password change & re-login verified.")

# 19. Public Corporate Contact Inquiry & Admin Retrieval
r_contact = client.post('/api/enquiries/contact', json={
    "name": "Suresh Deshmukh",
    "email": "suresh@deshmukhengg.in",
    "phone": "+919823011224",
    "company": "Deshmukh Precision Engineering",
    "subject": "5-Axis CNC Procurement Consultation",
    "industry": "Automotive & Precision Manufacturing",
    "message": "Looking to procure two 5-axis machining centers for our Chakan MIDC plant."
})
assert r_contact.status_code == 200, f"Contact inquiry failed: {r_contact.text}"
assert r_contact.json()["status"] == "new"
r_contact_list = client.get('/api/enquiries/contact', headers=admin_headers)
assert r_contact_list.status_code == 200
assert any(item["email"] == "suresh@deshmukhengg.in" for item in r_contact_list.json())
print("Test 19 Passed: Corporate contact inquiry persisted & visible to Admin.")

print("\nALL 19 VERIFICATION TESTS COMPLETED WITH 100% SUCCESS!")
