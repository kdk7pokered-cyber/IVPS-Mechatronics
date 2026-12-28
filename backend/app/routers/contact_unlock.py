from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.deps import get_current_user
from app.core.config import settings
from app.models.models import User, Machine, ContactUnlock
from app.schemas.schemas import (
    ContactUnlockOrderRequest,
    PaymentInitiateResponse,
    PaymentVerifyRequest,
    UnlockedBrokerContact,
)
from app.services.payment_service import (
    initiate_contact_unlock_payment,
    verify_and_unlock_contact,
)

router = APIRouter(prefix="/unlock", tags=["Broker Contact Unlock & Protection"])


@router.post("/initiate", response_model=PaymentInitiateResponse)
def initiate_unlock(
    request: ContactUnlockOrderRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    machine = db.query(Machine).filter(Machine.id == request.machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine listing not found")

    if machine.broker_id == current_user.id:
        raise HTTPException(status_code=400, detail="You are the listing broker for this machine")

    result = initiate_contact_unlock_payment(
        db=db,
        buyer=current_user,
        machine=machine,
        payment_method=request.payment_method,
        customer_name=request.customer_name,
        customer_email=request.customer_email,
        customer_phone=request.customer_phone,
    )
    payment = result["payment"]
    already_unlocked = bool(result["already_unlocked"])

    broker_name = machine.broker.name if machine.broker else "IVPS Verified Broker"

    return PaymentInitiateResponse(
        payment_id=payment.id,
        transaction_id=payment.transaction_id,
        order_id=payment.gateway_order_id,
        key_id=settings.RAZORPAY_KEY_ID if settings.RAZORPAY_KEY_ID else None,
        amount=payment.amount,
        amount_paise=int(round(payment.amount * 100)),
        currency="INR",
        status=payment.status,
        already_unlocked=already_unlocked,
        machine_id=machine.id,
        machine_title=machine.title,
        broker_name=broker_name,
        provider=payment.provider,
        customer_name=payment.customer_name or current_user.name,
        customer_email=payment.customer_email or current_user.email,
        customer_phone=payment.customer_phone or current_user.phone,
    )


@router.post("/verify")
def verify_unlock(
    request: PaymentVerifyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    result = verify_and_unlock_contact(
        db=db,
        payment_id=request.payment_id,
        buyer_id=current_user.id,
        razorpay_order_id=request.razorpay_order_id,
        razorpay_payment_id=request.razorpay_payment_id,
        razorpay_signature=request.razorpay_signature,
    )

    if not result.get("success"):
        return {
            "success": False,
            "status": result.get("status", "failed"),
            "message": result.get("message", "Payment verification could not be completed"),
            "contact": None,
        }

    payment = result["payment"]
    machine = db.query(Machine).filter(Machine.id == payment.machine_id).first()
    broker = machine.broker

    contact_data = UnlockedBrokerContact(
        broker_id=broker.id,
        broker_name=broker.name,
        company=broker.company,
        phone=broker.phone,
        whatsapp=broker.whatsapp or broker.phone,
        email=broker.email,
        city=machine.city,
        state=machine.state,
        country=machine.country,
        address=machine.address,
        is_verified=broker.is_verified,
    )

    return {
        "success": True,
        "status": "success",
        "transaction_id": payment.transaction_id,
        "gateway_payment_id": payment.gateway_payment_id,
        "settlement_status": payment.settlement_status,
        "message": "Payment verified and broker contact details unlocked!",
        "contact": contact_data,
    }


@router.get("/status/{machine_id}")
def check_unlock_status(
    machine_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    machine = db.query(Machine).filter(Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")

    is_broker_owner = machine.broker_id == current_user.id
    is_admin = current_user.role == "admin"

    unlock = db.query(ContactUnlock).filter(
        ContactUnlock.buyer_id == current_user.id,
        ContactUnlock.machine_id == machine_id,
        ContactUnlock.status == "active",
    ).first()

    return {
        "is_unlocked": bool(unlock or is_broker_owner or is_admin),
        "is_owner": is_broker_owner,
        "unlocked_at": unlock.unlocked_at if unlock else None,
    }
