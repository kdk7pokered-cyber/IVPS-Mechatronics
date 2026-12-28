import json
from typing import List
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user, require_admin
from app.models.models import Machine, Payment, User
from app.schemas.schemas import PaymentResponse
from app.services.payment_service import (
    get_platform_default_fee,
    process_razorpay_webhook_event,
    razorpay_gateway,
)

router = APIRouter(prefix="/payments", tags=["Payments & Razorpay Webhooks"])


@router.get("/config")
def get_payment_config(db: Session = Depends(get_db)):
    """Public gateway status (exposes public Key ID only; NEVER exposes secrets)."""
    configured = razorpay_gateway.is_configured()
    return {
        "provider": "razorpay",
        "configured": configured,
        "mode": razorpay_gateway.mode(),
        "key_id": settings.RAZORPAY_KEY_ID if configured else None,
        "webhook_configured": bool(settings.RAZORPAY_WEBHOOK_SECRET),
        "currency": "INR",
        "currency_symbol": "₹",
        "default_fee": get_platform_default_fee(db),
        "supported_methods": ["google_pay", "upi", "card", "netbanking", "wallet"],
    }


@router.post("/webhook")
async def razorpay_webhook(
    request: Request,
    x_razorpay_signature: str = Header(default="", alias="X-Razorpay-Signature"),
    db: Session = Depends(get_db),
):
    """
    Official Razorpay Webhook receiver.
    Verifies HMAC-SHA256 X-Razorpay-Signature over raw body before processing events.
    """
    if not settings.RAZORPAY_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=503,
            detail="RAZORPAY_WEBHOOK_SECRET is not configured on the server.",
        )

    raw_body = await request.body()
    if not razorpay_gateway.verify_webhook_signature(raw_body, x_razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid Razorpay webhook signature.")

    try:
        event_payload = json.loads(raw_body.decode("utf-8"))
    except Exception:
        raise HTTPException(status_code=400, detail="Malformed webhook JSON payload.")

    result = process_razorpay_webhook_event(db, event_payload)
    return {"received": True, **result}


def _serialize_payment(p: Payment, db: Session) -> PaymentResponse:
    machine_title = None
    if p.machine_id:
        m = db.query(Machine).filter(Machine.id == p.machine_id).first()
        if m:
            machine_title = m.title
    return PaymentResponse(
        id=p.id,
        amount=p.amount,
        currency=p.currency,
        provider=p.provider,
        payment_method=p.payment_method,
        transaction_id=p.transaction_id,
        gateway_order_id=p.gateway_order_id,
        gateway_payment_id=p.gateway_payment_id,
        settlement_status=p.settlement_status or "pending",
        webhook_verified=bool(p.webhook_verified),
        customer_name=p.customer_name,
        customer_email=p.customer_email,
        customer_phone=p.customer_phone,
        status=p.status,
        failure_reason=p.failure_reason,
        paid_at=p.paid_at,
        created_at=p.created_at,
        machine_id=p.machine_id,
        machine_title=machine_title,
    )


@router.get("/my-payments", response_model=List[PaymentResponse])
def get_my_payments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    payments = (
        db.query(Payment)
        .filter(Payment.user_id == current_user.id)
        .order_by(Payment.created_at.desc())
        .all()
    )
    return [_serialize_payment(p, db) for p in payments]


@router.get("/history", response_model=List[PaymentResponse])
def get_all_payments_admin(
    current_admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    payments = db.query(Payment).order_by(Payment.created_at.desc()).limit(200).all()
    return [_serialize_payment(p, db) for p in payments]
