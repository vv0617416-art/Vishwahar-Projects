from decimal import Decimal
from datetime import date

from dateutil.relativedelta import relativedelta

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.policy_plan import PolicyPlan
from app.models.customer_policy import CustomerPolicy
from app.models.premium_payment import PremiumPayment
from app.models.user import User

from app.schemas.payment import (
    PaymentCreate,
    PaymentIntentResponse,
    PremiumPaymentResponse
)

from app.core.dependencies import require_roles

from app.services.stripe_service import (
    create_payment_intent,
    get_payment_intent
)

from app.services.email_service import send_email

from app.services.pdf_service import (
    generate_premium_receipt
)


router = APIRouter(
    prefix="/payments",
    tags=["Premium Payments"]
)



@router.post(
    "/create-intent",
    response_model=PaymentIntentResponse
)
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    customer_id = current_user["user_id"]
    company_id = current_user["company_id"]


    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Customer is not assigned to an insurance company"
        )

    policy_plan = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == data.policy_plan_id
        )
        .first()
    )

    if not policy_plan:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found"
        )



    if policy_plan.company_id != company_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot purchase a policy from another company"
        )


    existing_policy = (
        db.query(CustomerPolicy)
        .join(
            PolicyPlan,
            CustomerPolicy.policy_plan_id
            == PolicyPlan.id
        )
        .filter(
            CustomerPolicy.customer_id == customer_id,
            CustomerPolicy.status == "Active",
            PolicyPlan.category == policy_plan.category
        )
        .first()
    )

    if existing_policy:
        raise HTTPException(
            status_code=400,
            detail="You already have an active policy of this type"
        )

 
    amount_in_paise = int(
        Decimal(
            str(policy_plan.premium_amount)
        ) * 100
    )



    payment_intent = create_payment_intent(
        amount=amount_in_paise,
        currency="inr",
        metadata={
            "customer_id": str(customer_id),
            "policy_plan_id": str(policy_plan.id),
            "company_id": str(company_id)
        }
    )

    return {
        "payment_intent_id": payment_intent.id,
        "client_secret": payment_intent.client_secret,
        "amount": policy_plan.premium_amount,
        "currency": "inr",
        "status": payment_intent.status
    }




@router.post(
    "/confirm/{payment_intent_id}",
    response_model=PremiumPaymentResponse
)
async def confirm_payment(
    payment_intent_id: str,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    customer_id = current_user["user_id"]



    payment_intent = get_payment_intent(
        payment_intent_id
    )


    metadata = payment_intent.metadata.to_dict()


    metadata_customer_id = metadata.get(
        "customer_id"
    )

    if metadata_customer_id != str(customer_id):

        raise HTTPException(
            status_code=403,
            detail="This payment does not belong to you"
        )



    if payment_intent.status != "succeeded":

        raise HTTPException(
            status_code=400,
            detail=(
                f"Payment is not successful. "
                f"Current status: {payment_intent.status}"
            )
        )



    policy_plan_id = metadata.get(
        "policy_plan_id"
    )

    if not policy_plan_id:

        raise HTTPException(
            status_code=400,
            detail="Policy plan information not found in payment"
        )

    policy_plan_id = int(
        policy_plan_id
    )


    existing_payment = (
        db.query(PremiumPayment)
        .filter(
            PremiumPayment.stripe_payment_id
            == payment_intent.id
        )
        .first()
    )

    if existing_payment:

        return existing_payment



    policy_plan = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_plan_id
        )
        .first()
    )

    if not policy_plan:

        raise HTTPException(
            status_code=404,
            detail="Policy plan not found"
        )


    existing_policy = (
        db.query(CustomerPolicy)
        .join(
            PolicyPlan,
            CustomerPolicy.policy_plan_id
            == PolicyPlan.id
        )
        .filter(
            CustomerPolicy.customer_id == customer_id,
            CustomerPolicy.status == "Active",
            PolicyPlan.category == policy_plan.category
        )
        .first()
    )

    if existing_policy:

        raise HTTPException(
            status_code=400,
            detail="You already have an active policy of this type"
        )



    customer = (
        db.query(User)
        .filter(
            User.id == customer_id
        )
        .first()
    )

    if not customer:

        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )



    start_date = date.today()

    expiry_date = (
        start_date
        + relativedelta(
            months=policy_plan.duration
        )
    )

    customer_policy = CustomerPolicy(
        customer_id=customer_id,
        policy_plan_id=policy_plan.id,
        start_date=start_date,
        expiry_date=expiry_date,
        status="Active"
    )

    db.add(
        customer_policy
    )

    db.flush()


    premium_payment = PremiumPayment(
        policy_id=customer_policy.id,
        amount=policy_plan.premium_amount,
        stripe_payment_id=payment_intent.id,
        status="Paid"
    )

    db.add(
        premium_payment
    )

    db.commit()

    db.refresh(
        premium_payment
    )



    pdf_path = generate_premium_receipt(
        customer_name=customer.full_name,
        payment_id=premium_payment.id,
        stripe_payment_id=premium_payment.stripe_payment_id,
        policy_id=customer_policy.id,
        amount=premium_payment.amount,
        payment_date=premium_payment.payment_date,
        status=premium_payment.status
    )

    await send_email(
        recipient=customer.email,

        subject="Premium Payment Confirmation",

        body=f"""
Hello {customer.full_name},

Your insurance premium payment has been successfully completed.

Payment Details
---------------

Payment ID: {premium_payment.id}

Stripe Payment ID:
{premium_payment.stripe_payment_id}

Policy ID:
{customer_policy.id}

Policy Name:
{policy_plan.policy_name}

Category:
{policy_plan.category}

Amount Paid:
₹{premium_payment.amount}

Payment Status:
{premium_payment.status}

Policy Start Date:
{customer_policy.start_date}

Policy Expiry Date:
{customer_policy.expiry_date}

Your premium receipt is attached to this email.

Thank you for your payment.

Regards,
Insurance Company
""",

        attachment_path=pdf_path
    )


    return premium_payment