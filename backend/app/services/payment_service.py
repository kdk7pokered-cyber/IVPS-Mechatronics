import base64
import hashlib
import hmac
import json
import urllib.error
import urllib.request
import uuid
from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.models import ContactUnlock, Machine, Payment, SystemSetting, User


def get_platform_default_fee(db: Session) -> float:
    setting = db.query(SystemSetting).filter(SystemSetting.key == "default_contact_unlock_fee").first()
    if setting:
        try:
            return float(setting.value)
        except Exception:
            pass
    return settings.DEFAULT_CONTACT_UNLOCK_FEE


def get_effective_machine_fee(db: Session, machine: Machine) -> float:
    if machine.contact_unlock_fee is not None and machine.contact_unlock_fee > 0:
        return float(machine.contact_unlock_fee)
    return get_platform_default_fee(db)


class RazorpayGateway:
    BASE_URL = "https://api.razorpay.com/v1"

    def is_configured(self) -> bool:
        return bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)

    def mode(self) -> str:
        if not self.is_configured():
            return "unconfigured"
        if settings.RAZORPAY_KEY_ID.startswith("rzp_live_"):
            return "live"
        return "test"

    def _auth_header(self) -> str:
        raw = f"{settings.RAZORPAY_KEY_ID}:{settings.RAZORPAY_KEY_SECRET}".encode("utf-8")
        return f"Basic {base64.b64encode(raw).decode('utf-8')}"

    def create_order(
        self,
        amount_inr: float,
        currency: str,
        receipt: str,
        notes: Dict[str, Any],
    ) -> Dict[str, Any]:
        if not self.is_configured():
            raise HTTPException(
                status_code=503,
                detail=(
                    "Razorpay payment gateway is not configured yet. "
                    "Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment variables."
                ),
            )

        amount_paise = int(round(amount_inr * 100))
        if amount_paise < 100:
            raise HTTPException(status_code=400, detail="Minimum Razorpay payment amount is ₹1 (100 paise).")

        payload = json.dumps(
            {
                "amount": amount_paise,
                "currency": currency,
                "receipt": receipt[:40],
                "payment_capture": 1,
                "notes": {k: str(v) for k, v in notes.items()},
            }
        ).encode("utf-8")

        req = urllib.request.Request(
            f"{self.BASE_URL}/orders",
            data=payload,
            headers={
                "Authorization": self._auth_header(),
                "Content-Type": "application/json",
                "User-Agent": "IVPS-Mechatronics-Backend/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                order = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            raise HTTPException(
                status_code=502,
                detail=f"Razorpay order creation failed: {err_body}",
            )
        except Exception as e:
            raise HTTPException(
                status_code=502,
                detail=f"Unable to reach Razorpay servers: {str(e)}",
            )

        order_id = order.get("id")
        if not order_id:
            raise HTTPException(status_code=502, detail="Razorpay did not return a valid order ID.")

        return {
            "order_id": order_id,
            "amount_paise": order.get("amount", amount_paise),
            "amount": amount_inr,
            "currency": order.get("currency", currency),
            "status": "pending",
            "provider": "razorpay",
            "key_id": settings.RAZORPAY_KEY_ID,
        }

    def fetch_payment(self, razorpay_payment_id: str) -> Dict[str, Any]:
        if not self.is_configured():
            raise HTTPException(
                status_code=503,
                detail="Razorpay credentials are not configured on the server.",
            )

        req = urllib.request.Request(
            f"{self.BASE_URL}/payments/{razorpay_payment_id}",
            headers={
                "Authorization": self._auth_header(),
                "User-Agent": "IVPS-Mechatronics-Backend/1.0",
            },
            method="GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            raise HTTPException(status_code=400, detail=f"Razorpay payment lookup failed: {err_body}")
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Unable to verify payment with Razorpay: {str(e)}")

    def verify_payment_signature(
        self,
        razorpay_order_id: str,
        razorpay_payment_id: str,
        razorpay_signature: str,
    ) -> bool:
        if not self.is_configured() or not razorpay_order_id or not razorpay_payment_id or not razorpay_signature:
            return False
        message = f"{razorpay_order_id}|{razorpay_payment_id}".encode("utf-8")
        expected = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode("utf-8"),
            message,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, razorpay_signature)

    def verify_webhook_signature(self, raw_body: bytes, received_signature: str) -> bool:
        if not settings.RAZORPAY_WEBHOOK_SECRET or not received_signature:
            return False
        expected = hmac.new(
            settings.RAZORPAY_WEBHOOK_SECRET.encode("utf-8"),
            raw_body,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, received_signature)


razorpay_gateway = RazorpayGateway()


def _ensure_contact_unlock(db: Session, payment: Payment) -> Optional[ContactUnlock]:
    machine = db.query(Machine).filter(Machine.id == payment.machine_id).first()
    if not machine:
        return None
    unlock = db.query(ContactUnlock).filter(
        ContactUnlock.buyer_id == payment.user_id,
        ContactUnlock.machine_id == machine.id,
    ).first()
    if not unlock:
        unlock = ContactUnlock(
            buyer_id=payment.user_id,
            broker_id=machine.broker_id,
            machine_id=machine.id,
            payment_id=payment.id,
            amount=payment.amount,
            currency="INR",
            status="active",
            unlocked_at=datetime.utcnow(),
        )
        db.add(unlock)
        db.commit()
        db.refresh(unlock)
    elif unlock.status != "active":
        unlock.status = "active"
        unlock.payment_id = payment.id
        db.commit()
        db.refresh(unlock)
    return unlock


def initiate_contact_unlock_payment(
    db: Session,
    buyer: User,
    machine: Machine,
    payment_method: str = "upi",
    customer_name: Optional[str] = None,
    customer_email: Optional[str] = None,
    customer_phone: Optional[str] = None,
) -> Dict[str, Any]:
    # 1. Prevent duplicate payment if already unlocked
    existing_unlock = db.query(ContactUnlock).filter(
        ContactUnlock.buyer_id == buyer.id,
        ContactUnlock.machine_id == machine.id,
        ContactUnlock.status == "active",
    ).first()
    if existing_unlock:
        existing_pay = db.query(Payment).filter(Payment.id == existing_unlock.payment_id).first()
        if existing_pay:
            return {"payment": existing_pay, "already_unlocked": True}

    fee = get_effective_machine_fee(db, machine)

    # 2. Reuse existing pending Razorpay order for same buyer/machine/amount to avoid duplicate orders
    pending = (
        db.query(Payment)
        .filter(
            Payment.user_id == buyer.id,
            Payment.machine_id == machine.id,
            Payment.provider == "razorpay",
            Payment.status == "pending",
            Payment.amount == fee,
            Payment.gateway_order_id.isnot(None),
        )
        .order_by(Payment.created_at.desc())
        .first()
    )
    if pending and razorpay_gateway.is_configured():
        return {"payment": pending, "already_unlocked": False}

    # 3. Create real Razorpay order
    receipt = f"ivps_m{machine.id}_u{buyer.id}_{uuid.uuid4().hex[:8]}"
    order = razorpay_gateway.create_order(
        amount_inr=fee,
        currency="INR",
        receipt=receipt,
        notes={
            "buyer_id": buyer.id,
            "buyer_email": customer_email or buyer.email,
            "machine_id": machine.id,
            "broker_id": machine.broker_id,
            "purpose": "broker_contact_unlock",
        },
    )

    payment = Payment(
        user_id=buyer.id,
        machine_id=machine.id,
        amount=order["amount"],
        currency="INR",
        provider="razorpay",
        payment_method=payment_method or "upi",
        transaction_id=order["order_id"],
        gateway_order_id=order["order_id"],
        settlement_status="pending",
        customer_name=(customer_name or buyer.name or "").strip(),
        customer_email=(customer_email or buyer.email or "").strip().lower(),
        customer_phone=(customer_phone or buyer.phone or "").strip() or None,
        status="pending",
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return {"payment": payment, "already_unlocked": False}


def verify_and_unlock_contact(
    db: Session,
    payment_id: int,
    buyer_id: int,
    razorpay_order_id: str,
    razorpay_payment_id: str,
    razorpay_signature: str,
) -> Dict[str, Any]:
    payment = db.query(Payment).filter(Payment.id == payment_id, Payment.user_id == buyer_id).first()
    if not payment:
        return {"success": False, "status": "failed", "message": "Payment record not found."}

    # Idempotency: already verified & unlocked
    if payment.status == "success":
        unlock = _ensure_contact_unlock(db, payment)
        return {"success": True, "status": "success", "unlock_id": unlock.id if unlock else None, "payment": payment}

    # Ensure order_id matches the stored server-created order
    if not payment.gateway_order_id or payment.gateway_order_id != razorpay_order_id:
        payment.status = "failed"
        payment.settlement_status = "failed"
        payment.failure_reason = "Order ID mismatch during payment verification."
        db.commit()
        return {"success": False, "status": "failed", "message": payment.failure_reason, "payment": payment}

    # Prevent replay of an already-used Razorpay payment_id on a different record
    duplicate_pid = (
        db.query(Payment)
        .filter(Payment.gateway_payment_id == razorpay_payment_id, Payment.id != payment.id)
        .first()
    )
    if duplicate_pid:
        return {
            "success": False,
            "status": "failed",
            "message": "Duplicate gateway payment ID detected and rejected.",
            "payment": payment,
        }

    # 1. Verify HMAC-SHA256 signature from Razorpay Checkout
    if not razorpay_gateway.verify_payment_signature(
        razorpay_order_id=razorpay_order_id,
        razorpay_payment_id=razorpay_payment_id,
        razorpay_signature=razorpay_signature,
    ):
        payment.status = "failed"
        payment.settlement_status = "failed"
        payment.failure_reason = "Invalid Razorpay payment signature."
        db.commit()
        return {"success": False, "status": "failed", "message": payment.failure_reason, "payment": payment}

    # 2. Confirm authoritative payment status, amount & currency directly with Razorpay servers
    remote = razorpay_gateway.fetch_payment(razorpay_payment_id)
    expected_paise = int(round(payment.amount * 100))

    if remote.get("order_id") != razorpay_order_id:
        return {"success": False, "status": "failed", "message": "Gateway order mismatch.", "payment": payment}
    if int(remote.get("amount", 0)) != expected_paise or remote.get("currency") != "INR":
        return {"success": False, "status": "failed", "message": "Payment amount or currency mismatch.", "payment": payment}

    remote_status = remote.get("status")
    if remote_status not in ("captured", "authorized"):
        reason = remote.get("error_description") or f"Payment is not captured yet (status: {remote_status})."
        payment.status = "failed" if remote_status == "failed" else "pending"
        payment.failure_reason = reason
        db.commit()
        return {"success": False, "status": payment.status, "message": reason, "payment": payment}

    # 3. Record verified transaction & unlock broker contact
    payment.gateway_payment_id = razorpay_payment_id
    payment.gateway_signature = razorpay_signature
    payment.transaction_id = razorpay_payment_id
    payment.payment_method = remote.get("method") or payment.payment_method
    payment.status = "success"
    payment.settlement_status = "captured" if remote_status == "captured" else "pending"
    payment.failure_reason = None
    payment.paid_at = datetime.utcnow()
    db.commit()
    db.refresh(payment)

    unlock = _ensure_contact_unlock(db, payment)
    return {
        "success": True,
        "status": "success",
        "unlock_id": unlock.id if unlock else None,
        "payment": payment,
    }


def process_razorpay_webhook_event(db: Session, event_payload: Dict[str, Any]) -> Dict[str, Any]:
    event_type = event_payload.get("event", "")
    payment_entity = event_payload.get("payload", {}).get("payment", {}).get("entity", {})
    order_entity = event_payload.get("payload", {}).get("order", {}).get("entity", {})

    order_id = payment_entity.get("order_id") or order_entity.get("id")
    payment_id = payment_entity.get("id")

    if not order_id:
        return {"handled": False, "reason": "No order_id in webhook payload"}

    payment = db.query(Payment).filter(Payment.gateway_order_id == order_id).first()
    if not payment:
        return {"handled": False, "reason": f"Order {order_id} not found"}

    if event_type in ("payment.captured", "order.paid"):
        expected_paise = int(round(payment.amount * 100))
        actual_paise = payment_entity.get("amount") or order_entity.get("amount_paid")
        if actual_paise is not None and int(actual_paise) != expected_paise:
            return {"handled": False, "reason": "Webhook amount mismatch"}

        if payment_id:
            payment.gateway_payment_id = payment_id
            payment.transaction_id = payment_id
        if payment_entity.get("method"):
            payment.payment_method = payment_entity["method"]
        payment.status = "success"
        payment.settlement_status = "captured"
        payment.webhook_verified = True
        payment.failure_reason = None
        if not payment.paid_at:
            payment.paid_at = datetime.utcnow()
        db.commit()
        db.refresh(payment)
        _ensure_contact_unlock(db, payment)
        return {"handled": True, "event": event_type, "payment_id": payment.id, "status": "success"}

    if event_type == "payment.failed":
        if payment.status != "success":
            payment.status = "failed"
            payment.settlement_status = "failed"
            payment.webhook_verified = True
            payment.failure_reason = payment_entity.get("error_description") or "Payment failed at gateway."
            db.commit()
        return {"handled": True, "event": event_type, "payment_id": payment.id, "status": "failed"}

    return {"handled": False, "reason": f"Ignored event {event_type}"}
