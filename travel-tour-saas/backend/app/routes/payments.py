import stripe

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import require_role
from app.db.database import get_db

from app.models.booking import Booking
from app.models.payment import Payment
from app.models.customer import Customer
from app.models.user import User

from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse,
    PaymentCreateResponse,
)

from app.services.email_service import (
    send_booking_confirmation_email,
    send_payment_confirmation_email,
)


stripe.api_key = settings.STRIPE_SECRET_KEY


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)




@router.post(
    "/create",
    response_model=PaymentCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "customer",
            "travel_agent",
            "agency_admin",
        )
    ),
):
   

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == payment_data.booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found",
        )

   

    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )



    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only pay for your own booking",
            )

  

    if current_user.role != "customer":

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Booking belongs to another organization",
            )


    if payment_data.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment amount must be greater than zero",
        )

   

    if payment_data.payment_type not in [
        "Advance",
        "Balance",
    ]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment type must be Advance or Balance",
        )


    if payment_data.amount > booking.remaining_amount:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment amount exceeds remaining balance",
        )

  

    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe is not configured",
        )

 

    try:

        intent = stripe.PaymentIntent.create(
            amount=int(payment_data.amount * 100),
            currency="inr",
            metadata={
                "booking_id": str(booking.id),
                "payment_type": payment_data.payment_type,
            },
        )

    except stripe.error.StripeError as e:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

   

    payment = Payment(
        booking_id=booking.id,
        stripe_payment_id=intent.id,
        amount=payment_data.amount,
        payment_type=payment_data.payment_type,
        status="Pending",
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

 

    return {
        "message": "Payment created",
        "payment_id": payment.id,
        "stripe_payment_id": intent.id,
        "client_secret": intent.client_secret,
    }



@router.get(
    "/booking/{booking_id}",
    response_model=list[PaymentResponse],
)
def get_booking_payments(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role(
            "super_admin",
            "agency_admin",
            "travel_agent",
            "customer",
        )
    ),
):
    

    booking = (
        db.query(Booking)
        .filter(
            Booking.id == booking_id
        )
        .first()
    )

    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Booking not found",
        )



    customer = (
        db.query(Customer)
        .filter(
            Customer.id == booking.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

  

    if current_user.role == "customer":

        if customer.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

   

    elif current_user.role != "super_admin":

        if customer.organization_id != current_user.organization_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied",
            )

  

    return (
        db.query(Payment)
        .filter(
            Payment.booking_id == booking_id
        )
        .all()
    )




@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: Session = Depends(get_db),
):
 

    payload = await request.body()



    signature = request.headers.get(
        "stripe-signature"
    )

    if not signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe signature",
        )

    

    if not settings.STRIPE_WEBHOOK_SECRET:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Stripe webhook secret is not configured",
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
            detail="Invalid Stripe signature",
        )

   

    if event["type"] == "payment_intent.succeeded":

        intent = event["data"]["object"]

        stripe_payment_id = intent["id"]

    
        payment = (
            db.query(Payment)
            .filter(
                Payment.stripe_payment_id
                == stripe_payment_id
            )
            .first()
        )

    

        if not payment:

            return {
                "received": True
            }

       

        if payment.status == "Paid":

            return {
                "received": True
            }

  

        payment.status = "Paid"

        

        booking = (
            db.query(Booking)
            .filter(
                Booking.id == payment.booking_id
            )
            .first()
        )

        if booking:

           

            booking.paid_amount += payment.amount

     

            booking.remaining_amount = (
                booking.total_amount
                - booking.paid_amount
            )

         

            if booking.remaining_amount < 0:
                booking.remaining_amount = 0

           

            if payment.payment_type == "Advance":

                booking.booking_status = "Confirmed"

          

            if payment.payment_type == "Balance":

                if booking.remaining_amount == 0:
                    booking.booking_status = "Confirmed"

            

            customer = (
                db.query(Customer)
                .filter(
                    Customer.id == booking.customer_id
                )
                .first()
            )

            if customer:

              

                customer_user = (
                    db.query(User)
                    .filter(
                        User.id == customer.user_id
                    )
                    .first()
                )

                

                db.commit()

               

                if customer_user:

                    send_payment_confirmation_email(
                        to_email=customer_user.email,
                        booking_id=booking.id,
                        amount=payment.amount,
                    )

                  

                    if payment.payment_type == "Advance":

                        send_booking_confirmation_email(
                            to_email=customer_user.email,
                            booking_id=booking.id,
                        )

                return {
                    "received": True
                }

       

        db.commit()



    return {
        "received": True
    }