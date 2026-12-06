from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.user import User
from app.models.policy_plan import PolicyPlan
from app.models.customer_policy import CustomerPolicy
from app.models.claim import Claim

from app.schemas.user import (
    UserResponse,
    CustomerCreate,
    CustomerResponse
)

from app.schemas.policy import (
    PolicyPlanResponse
)

from app.schemas.customer_policy import (
    CustomerPolicyResponse
)

from app.schemas.claim import (
    ClaimResponse
)

from app.core.dependencies import require_roles
from app.core.security import hash_password
from datetime import date
from dateutil.relativedelta import relativedelta
from datetime import date, timedelta


router = APIRouter(
    prefix="/agent",
    tags=["Agent"]
)




@router.get(
    "/customers",
    response_model=list[UserResponse]
)
def get_customers(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )

    customers = (
        db.query(User)
        .filter(
            User.company_id == company_id,
            User.role == "customer"
        )
        .order_by(
            User.id.desc()
        )
        .all()
    )

    return customers



@router.get(
    "/policy-plans",
    response_model=list[PolicyPlanResponse]
)
def get_policy_plans(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )

    policy_plans = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.company_id == company_id
        )
        .order_by(
            PolicyPlan.id.desc()
        )
        .all()
    )

    return policy_plans



@router.get(
    "/customer-policies",
    response_model=list[CustomerPolicyResponse]
)
def get_customer_policies(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )

    customer_policies = (
        db.query(CustomerPolicy)
        .join(
            PolicyPlan,
            CustomerPolicy.policy_plan_id
            == PolicyPlan.id
        )
        .join(
            User,
            CustomerPolicy.customer_id
            == User.id
        )
        .filter(
            User.company_id == company_id,
            PolicyPlan.company_id == company_id
        )
        .order_by(
            CustomerPolicy.id.desc()
        )
        .all()
    )

    return customer_policies




@router.get(
    "/claims",
    response_model=list[ClaimResponse]
)
def get_claims(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )

    claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            User.company_id == company_id
        )
        .order_by(
            Claim.id.desc()
        )
        .all()
    )

    return claims



@router.get(
    "/dashboard"
)
def agent_dashboard(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )


    total_customers = (
        db.query(User)
        .filter(
            User.company_id == company_id,
            User.role == "customer"
        )
        .count()
    )
    
    total_policies = (
        db.query(CustomerPolicy)
        .join(
            User,
            CustomerPolicy.customer_id == User.id
        )
        .filter(
            User.company_id == company_id
        )
        .count()
    )

    

    total_claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            User.company_id == company_id
        )
        .count()
    )


    submitted_claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            User.company_id == company_id,
            Claim.status == "Submitted"
        )
        .count()
    )

    

    approved_claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            User.company_id == company_id,
            Claim.status == "Approved"
        )
        .count()
    )

   

    settled_claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            User.company_id == company_id,
            Claim.status == "Settled"
        )
        .count()
    )

    return {
        "total_customers": total_customers,
        "total_policies": total_policies,
        "total_claims": total_claims,
        "submitted_claims": submitted_claims,
        "approved_claims": approved_claims,
        "settled_claims": settled_claims
    }


@router.post(
    "/customers/register",
    response_model=CustomerResponse
)
def register_customer(
    data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )



    existing_user = (
        db.query(User)
        .filter(
            User.email == data.email
        )
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

  

    customer = User(
        company_id=company_id,
        full_name=data.full_name,
        email=data.email,
        hashed_password=hash_password(
            data.password
        ),
        role="customer"
    )

    db.add(customer)

    db.commit()

    db.refresh(customer)

    return customer



@router.post(
    "/sell-policy",
    response_model=CustomerPolicyResponse
)
def sell_policy(
    customer_id: int,
    policy_plan_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )



    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.company_id == company_id,
            User.role == "customer"
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found in your company"
        )


    policy_plan = (
        db.query(PolicyPlan)
        .filter(
            PolicyPlan.id == policy_plan_id,
            PolicyPlan.company_id == company_id
        )
        .first()
    )

    if not policy_plan:
        raise HTTPException(
            status_code=404,
            detail="Policy plan not found in your company"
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
            detail="Customer already has an active policy of this type"
        )


    start_date = date.today()

    expiry_date = (
        start_date
        + relativedelta(
            months=policy_plan.duration
        )
    )



    customer_policy = CustomerPolicy(
        customer_id=customer.id,
        policy_plan_id=policy_plan.id,
        start_date=start_date,
        expiry_date=expiry_date,
        status="Active"
    )

    db.add(customer_policy)
    db.commit()
    db.refresh(customer_policy)

    return customer_policy

@router.get(
    "/renewals"
)
def track_renewals(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("agent")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Agent is not assigned to a company"
        )

    today = date.today()
    renewal_limit = today + timedelta(days=30)



    policies = (
        db.query(
            CustomerPolicy,
            User,
            PolicyPlan
        )
        .join(
            User,
            CustomerPolicy.customer_id == User.id
        )
        .join(
            PolicyPlan,
            CustomerPolicy.policy_plan_id == PolicyPlan.id
        )
        .filter(
            User.company_id == company_id,
            PolicyPlan.company_id == company_id
        )
        .order_by(
            CustomerPolicy.expiry_date.asc()
        )
        .all()
    )

    renewals = []

    for policy, customer, policy_plan in policies:

    

        if policy.expiry_date < today:

            renewal_status = "Expired"

        elif policy.expiry_date <= renewal_limit:

            renewal_status = "Renewal Due"

        else:

            renewal_status = "Active"

        renewals.append({
            "policy_id": policy.id,
            "customer_id": customer.id,
            "customer_name": customer.full_name,
            "customer_email": customer.email,
            "policy_name": policy_plan.policy_name,
            "category": policy_plan.category,
            "start_date": policy.start_date,
            "expiry_date": policy.expiry_date,
            "status": policy.status,
            "renewal_status": renewal_status
        })

    return renewals