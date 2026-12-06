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
from app.models.user import User

from app.schemas.customer_policy import (
    PolicyPurchaseRequest,
    CustomerPolicyResponse
)

from app.core.dependencies import require_roles

from app.services.email_service import send_email

from app.services.pdf_service import (
    generate_policy_certificate
)


router = APIRouter(
    prefix="/customer-policies",
    tags=["Customer Policies"]
)


@router.post(
    "/purchase",
    response_model=CustomerPolicyResponse
)
async def purchase_policy(
    data: PolicyPurchaseRequest,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    customer_id = current_user["user_id"]
    customer_company_id = current_user["company_id"]

    if not customer_company_id:
        raise HTTPException(
            status_code=400,
            detail="Customer is not assigned to an insurance company"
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


    if policy_plan.company_id != customer_company_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot purchase a policy from another company"
        )

    existing_policy = (
        db.query(CustomerPolicy)
        .join(
            PolicyPlan,
            CustomerPolicy.policy_plan_id == PolicyPlan.id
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

    db.add(customer_policy)

    db.commit()

    db.refresh(customer_policy)


    pdf_path = generate_policy_certificate(
        customer_name=customer.full_name,
        policy_id=customer_policy.id,
        policy_name=policy_plan.policy_name,
        category=policy_plan.category,
        premium_amount=policy_plan.premium_amount,
        coverage_amount=policy_plan.coverage_amount,
        start_date=customer_policy.start_date,
        expiry_date=customer_policy.expiry_date
    )

    await send_email(
        recipient=customer.email,
        subject="Insurance Policy Purchase Confirmation",
        body=f"""
Hello {customer.full_name},

Your insurance policy has been successfully purchased.

Policy Details
--------------

Policy ID: {customer_policy.id}
Policy Name: {policy_plan.policy_name}
Category: {policy_plan.category}
Premium Amount: ₹{policy_plan.premium_amount}
Coverage Amount: ₹{policy_plan.coverage_amount}
Duration: {policy_plan.duration} months

Start Date: {customer_policy.start_date}
Expiry Date: {customer_policy.expiry_date}
Status: {customer_policy.status}

Your policy certificate is attached to this email.

Thank you for choosing our insurance service.

Regards,
Insurance Company
""",
        attachment_path=pdf_path
    )

    return customer_policy



@router.get(
    "/my-policies",
    response_model=list[CustomerPolicyResponse]
)
def get_my_policies(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    policies = (
        db.query(CustomerPolicy)
        .filter(
            CustomerPolicy.customer_id
            == current_user["user_id"]
        )
        .order_by(
            CustomerPolicy.id.desc()
        )
        .all()
    )

    return policies