from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    BackgroundTasks,
)
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.payment import Payment
from app.models.sales_order import SalesOrder


from app.schemas.payment import (
    PaymentCreate,
    PaymentUpdate,
    PaymentResponse,
    PaymentIntentResponse,
    PaymentSuccessResponse,
    PaymentFailedResponse,
)

from app.core.dependencies import (
    admin_or_sales_executive,
)

from app.services.payment_service import (
    create_payment_intent,
)

from app.services.email_service import (
    send_payment_success_email,
)

router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)





@router.post(
    "",
    response_model=PaymentIntentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == data.sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not sales_order:
        raise HTTPException(
            status_code=404,
            detail="Sales Order not found",
        )

    intent = create_payment_intent(
        float(data.amount)
    )

    payment = Payment(
        organization_id=current_user.organization_id,
        sales_order_id=data.sales_order_id,
        stripe_payment_id=intent.id,
        amount=data.amount,
        payment_status="Pending",
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return {
        "payment": payment,
        "client_secret": intent.client_secret,
    }




@router.get(
    "",
    response_model=List[PaymentResponse],
)
def get_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    return (
        db.query(Payment)
        .filter(
            Payment.organization_id == current_user.organization_id
        )
        .all()
    )




@router.get(
    "/{payment_id}",
    response_model=PaymentResponse,
)
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id,
            Payment.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    return payment




@router.put(
    "/{payment_id}",
    response_model=PaymentResponse,
)
def update_payment(
    payment_id: int,
    data: PaymentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id,
            Payment.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(payment, key, value)

    if payment.payment_status == "Paid":

        sales_order = (
            db.query(SalesOrder)
            .filter(
                SalesOrder.id == payment.sales_order_id
            )
            .first()
        )

        if sales_order:
            sales_order.payment_status = "Paid"

    db.commit()
    db.refresh(payment)

    return payment


@router.post(
    "/{payment_id}/success",
    response_model=PaymentSuccessResponse,
)
def payment_success(
    payment_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id,
            Payment.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    payment.payment_status = "Paid"

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == payment.sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if sales_order:
        sales_order.payment_status = "Paid"

    db.commit()
    db.refresh(payment)

    background_tasks.add_task(
        send_payment_success_email,
        current_user.email,
        current_user.full_name,
        float(payment.amount),
    )

    return {
        "message": "Payment completed successfully",
        "payment": payment,
    }


@router.post(
    "/{payment_id}/failed",
    response_model=PaymentFailedResponse,
)
def payment_failed(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id,
            Payment.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    payment.payment_status = "Failed"

    sales_order = (
        db.query(SalesOrder)
        .filter(
            SalesOrder.id == payment.sales_order_id,
            SalesOrder.organization_id == current_user.organization_id,
        )
        .first()
    )

    if sales_order:
        sales_order.payment_status = "Pending"

    db.commit()
    db.refresh(payment)

    return {
        "message": "Payment failed",
        "payment": payment,
    }



@router.delete("/{payment_id}")
def delete_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_or_sales_executive),
):

    payment = (
        db.query(Payment)
        .filter(
            Payment.id == payment_id,
            Payment.organization_id == current_user.organization_id,
        )
        .first()
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Payment not found",
        )

    db.delete(payment)
    db.commit()

    return {
        "message": "Payment deleted successfully"
    }