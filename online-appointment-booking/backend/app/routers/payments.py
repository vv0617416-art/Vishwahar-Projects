import stripe

from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_customer

from app.models.user import User
from app.models.appointment import Appointment, AppointmentStatus
from app.models.service import Service
from app.models.availability_slot import AvailabilitySlot
from app.models.payment import Payment, PaymentStatus

from app.schemas.payment import (
    CheckoutSessionRequest,
    CheckoutSessionResponse,
)

from app.services.stripe import create_checkout_session
from app.services.email import send_payment_success_email


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)




@router.post(
    "/create-checkout-session",
    response_model=CheckoutSessionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment_checkout(
    request: CheckoutSessionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer),
):
    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.id == request.appointment_id,
            Appointment.customer_id == current_user.id,
        )
        .first()
    )

    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found",
        )

    if appointment.status != AppointmentStatus.BOOKED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only booked appointments can be paid",
        )

    service = (
        db.query(Service)
        .filter(Service.id == appointment.service_id)
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    existing_payment = (
        db.query(Payment)
        .filter(Payment.appointment_id == appointment.id)
        .first()
    )

    if existing_payment:

        if existing_payment.status == PaymentStatus.SUCCESS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Appointment is already paid",
            )

        if (
            existing_payment.status == PaymentStatus.PENDING
            and existing_payment.stripe_session_id
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Payment checkout session already exists",
            )

    amount_in_paise = int(service.price * 100)

    try:
        session = create_checkout_session(
            amount=amount_in_paise,
            appointment_id=appointment.id,
            customer_email=current_user.email,
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Stripe checkout creation failed: {str(e)}",
        )

    if existing_payment:

        payment = existing_payment

        payment.amount = service.price
        payment.currency = "inr"
        payment.status = PaymentStatus.PENDING
        payment.stripe_session_id = session.id

    else:

        payment = Payment(
            appointment_id=appointment.id,
            stripe_session_id=session.id,
            amount=service.price,
            currency="inr",
            status=PaymentStatus.PENDING,
        )

        db.add(payment)

    db.commit()
    db.refresh(payment)

    return CheckoutSessionResponse(
        checkout_url=session.url,
        session_id=session.id,
        payment_id=payment.id,
    )



@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
):
    payload = await request.body()

    signature = request.headers.get("stripe-signature")

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe signature",
        )

    try:
        event = stripe.Webhook.construct_event(
            payload,
            signature,
            settings.STRIPE_WEBHOOK_SECRET,
        )

    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook payload",
        )

    except stripe.error.SignatureVerificationError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook signature",
        )

    event_type = event["type"]



    if event_type == "checkout.session.completed":

        session = event["data"]["object"]

        
        session_data = session.to_dict()

        metadata = session_data.get("metadata") or {}

        appointment_id = metadata.get("appointment_id")

        if not appointment_id:
            return {
                "status": "ignored",
                "message": "Appointment ID not found in metadata",
            }

        payment = (
            db.query(Payment)
            .filter(
                Payment.appointment_id == int(appointment_id)
            )
            .first()
        )

        if not payment:
            return {
                "status": "ignored",
                "message": "Payment record not found",
            }

        
        if payment.status == PaymentStatus.SUCCESS:
            return {
                "status": "success",
                "message": "Payment already processed",
            }

   

        appointment = (
            db.query(Appointment)
            .filter(
                Appointment.id == int(appointment_id)
            )
            .first()
        )

        if not appointment:
            return {
                "status": "ignored",
                "message": "Appointment not found",
            }

     

        customer = (
            db.query(User)
            .filter(
                User.id == appointment.customer_id
            )
            .first()
        )

      

        service = (
            db.query(Service)
            .filter(
                Service.id == appointment.service_id
            )
            .first()
        )

        

        slot = (
            db.query(AvailabilitySlot)
            .filter(
                AvailabilitySlot.id == appointment.slot_id
            )
            .first()
        )

       

        payment.status = PaymentStatus.SUCCESS

        payment.stripe_session_id = session_data.get("id")

        payment_intent = session_data.get("payment_intent")

        if payment_intent:
            payment.stripe_payment_intent_id = payment_intent

    

        try:
            db.commit()

        except Exception:
            db.rollback()
            raise

      

        if customer and service and slot:

            appointment_date = str(slot.date)

            appointment_time = (
                f"{slot.start_time} - {slot.end_time}"
            )

            try:
                send_payment_success_email(
                    customer_email=customer.email,
                    customer_name=customer.name,
                    service_name=service.name,
                    appointment_date=appointment_date,
                    appointment_time=appointment_time,
                    appointment_id=appointment.id,
                    payment_status=PaymentStatus.SUCCESS.value,
                )

            except Exception as e:
            
                print(
                    f"Payment success email failed: {str(e)}"
                )

        return {
            "status": "success",
            "message": "Payment marked as successful",
        }


    elif event_type == "checkout.session.async_payment_failed":

        session = event["data"]["object"]

        session_data = session.to_dict()

        metadata = session_data.get("metadata") or {}

        appointment_id = metadata.get("appointment_id")

        if appointment_id:

            payment = (
                db.query(Payment)
                .filter(
                    Payment.appointment_id == int(appointment_id)
                )
                .first()
            )

            if payment:

                payment.status = PaymentStatus.FAILED

                try:
                    db.commit()

                except Exception:
                    db.rollback()
                    raise

        return {
            "status": "success",
            "message": "Payment marked as failed",
        }



    return {
        "status": "success",
        "message": f"Event received: {event_type}",
    }