from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.payment import Payment
from app.models.lease import Lease
from app.schemas.payment import PaymentCreate, PaymentOut
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/payments", tags=["Payments"])


# 💳 CREATE PAYMENT
@router.post("/", response_model=PaymentOut)
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    # lease exist பண்றதா check — tenant_id filter இல்ல
    lease = db.query(Lease).filter(Lease.id == data.lease_id).first()

    if not lease:
        raise HTTPException(status_code=404, detail="Lease not found")

    payment = Payment(
        lease_id=data.lease_id,
        user_id=user.id,
        amount=data.amount,
        status="success",
        tenant_id=user.tenant_id
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


# 📋 MY PAYMENTS
@router.get("/me", response_model=list[PaymentOut])
def my_payments(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return db.query(Payment).filter(Payment.user_id == user.id).all()
