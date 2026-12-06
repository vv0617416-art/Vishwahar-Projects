import stripe

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.payment import Payment
from app.models.course import Course
from app.models.user import User
from app.models.enrollment import Enrollment


from app.schemas.payment import (
    PaymentCreate,
    StripePaymentCreate,
    PaymentConfirm,
    PaymentUpdate,
    PaymentResponse,
    StripePaymentResponse,
)

from app.routes.auth import get_current_user
from app.core.permissions import require_role
from app.core.config import (
    STRIPE_SECRET_KEY,
    STRIPE_PUBLISHABLE_KEY,
)

stripe.api_key = STRIPE_SECRET_KEY

router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)

@router.post(
    "/create-intent",
    response_model=StripePaymentResponse
)
def create_payment_intent(
    payment: StripePaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    course = (
        db.query(Course)
        .filter(Course.id == payment.course_id)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found"
        )

    try:
        payment_intent = stripe.PaymentIntent.create(
            amount=int(course.price * 100),
            currency="inr",
            metadata={
                "student_id": current_user.id,
                "course_id": course.id,
            },
        )

        return {
            "client_secret": payment_intent.client_secret,
            "publishable_key": STRIPE_PUBLISHABLE_KEY,
            "course": {
                "id": course.id,
                "title": course.title,
                "description": course.description,
                "price": course.price,
            },
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
@router.post(
    "/confirm",
    response_model=PaymentResponse
)
def confirm_payment(
    payment: PaymentConfirm,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    try:
        payment_intent = stripe.PaymentIntent.retrieve(
            payment.payment_intent_id
        )

        if payment_intent.status != "succeeded":
            raise HTTPException(
                status_code=400,
                detail="Payment not completed"
            )

        course_id = int(
            payment_intent.metadata["course_id"]
        )

        course = db.query(Course).filter(
            Course.id == course_id
        ).first()

        if not course:
            raise HTTPException(
                status_code=404,
                detail="Course not found"
            )

        existing_payment = db.query(Payment).filter(
            Payment.transaction_id == payment.payment_intent_id
        ).first()

        if existing_payment:
            return existing_payment

        db_payment = Payment(
            student_id=current_user.id,
            course_id=course.id,
            amount=course.price,
            payment_method="Stripe",
            payment_status="success",
            transaction_id=payment.payment_intent_id,
        )

        db.add(db_payment)
        db.commit()
        db.refresh(db_payment)

        existing_enrollment = (
            db.query(Enrollment)
            .filter(
                Enrollment.student_id == current_user.id,
                Enrollment.course_id == course.id
            )
            .first()
        )

        if not existing_enrollment:
            enrollment = Enrollment(
                student_id=current_user.id,
                course_id=course.id,
                status="Enrolled"
            )

            db.add(enrollment)
            db.commit()

        return db_payment

    except stripe.error.StripeError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

@router.get(
    "/my",
    response_model=list[PaymentResponse]
)
def my_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["student"])),
):
    return (
        db.query(Payment)
        .filter(Payment.student_id == current_user.id)
        .all()
    )



@router.get(
    "/",
    response_model=list[PaymentResponse]
)
def get_all_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    return db.query(Payment).all()



@router.get(
    "/{payment_id}",
    response_model=PaymentResponse
)
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    payment = (
        db.query(Payment)
        .filter(Payment.id == payment_id)
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    return payment



@router.put(
    "/{payment_id}",
    response_model=PaymentResponse
)
def update_payment(
    payment_id: int,
    payment_data: PaymentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    payment = (
        db.query(Payment)
        .filter(Payment.id == payment_id)
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    payment.payment_status = payment_data.payment_status

    db.commit()
    db.refresh(payment)

    return payment



@router.delete("/{payment_id}")
def delete_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(["admin"])),
):
    payment = (
        db.query(Payment)
        .filter(Payment.id == payment_id)
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    db.delete(payment)
    db.commit()

    return {
        "message": "Payment deleted successfully"
    }