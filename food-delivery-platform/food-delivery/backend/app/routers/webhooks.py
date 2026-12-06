from fastapi import APIRouter, Request, HTTPException, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.models.user import Order, Payment, PaymentStatus, OrderStatus
import stripe

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])
stripe.api_key = settings.STRIPE_SECRET_KEY

@router.post("/stripe")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except Exception as e:
        raise HTTPException(400, str(e))
    
    if event["type"] == "payment_intent.succeeded":
        intent = event["data"]["object"]
        payment = db.query(Payment).filter(
            Payment.stripe_payment_intent_id == intent["id"]
        ).first()
        if payment:
            payment.status = "succeeded"
            order = db.query(Order).filter(Order.id == payment.order_id).first()
            if order:
                order.payment_status = PaymentStatus.paid
                order.status = OrderStatus.confirmed
            db.commit()
    
    elif event["type"] == "payment_intent.payment_failed":
        intent = event["data"]["object"]
        payment = db.query(Payment).filter(
            Payment.stripe_payment_intent_id == intent["id"]
        ).first()
        if payment:
            payment.status = "failed"
            order = db.query(Order).filter(Order.id == payment.order_id).first()
            if order:
                order.payment_status = PaymentStatus.failed
            db.commit()
    
    return {"status": "ok"}
