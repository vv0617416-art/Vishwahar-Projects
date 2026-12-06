from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.customer_policy import CustomerPolicy
from app.models.claim import Claim
from app.models.user import User

from app.schemas.claim import (
    ClaimCreate,
    ClaimReviewRequest,
    ClaimResponse
)

from app.core.dependencies import require_roles

from app.services.email_service import send_email


router = APIRouter(
    prefix="/claims",
    tags=["Claims"]
)



@router.post(
    "/",
    response_model=ClaimResponse
)
async def submit_claim(
    data: ClaimCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    customer_id = current_user["user_id"]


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

  

    policy = (
        db.query(CustomerPolicy)
        .filter(
            CustomerPolicy.id == data.policy_id,
            CustomerPolicy.customer_id == customer_id
        )
        .first()
    )

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy not found"
        )

 

    if policy.status != "Active":
        raise HTTPException(
            status_code=400,
            detail="Claims can only be submitted for active policies"
        )


    if policy.expiry_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Expired policies cannot submit claims"
        )

  
    claim = Claim(
        policy_id=policy.id,
        customer_id=customer_id,
        surveyor_id=None,
        claim_reason=data.claim_reason,
        claim_amount=data.claim_amount,
        status="Submitted"
    )

    db.add(claim)

    

    try:

        db.commit()
        db.refresh(claim)

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Claim could not be saved: {str(e)}"
        )

 

    try:

        await send_email(
            recipient=customer.email,
            subject="Insurance Claim Submitted",
            body=f"""
Hello {customer.full_name},

Your insurance claim has been successfully submitted.

Claim Details
-------------

Claim ID: {claim.id}

Policy ID: {claim.policy_id}

Claim Reason:
{claim.claim_reason}

Claim Amount:
₹{claim.claim_amount}

Status:
{claim.status}

Submitted At:
{claim.submitted_at}

Our team will review your claim and process it accordingly.

You will receive further updates regarding your claim.

Regards,
Insurance Company
"""
        )

    except Exception as e:

        # Email failure should NOT delete the claim
        print("EMAIL ERROR:", str(e))

    return claim




@router.get(
    "/my-claims",
    response_model=list[ClaimResponse]
)
def get_my_claims(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("customer")
    )
):

    customer_id = current_user["user_id"]

    claims = (
        db.query(Claim)
        .filter(
            Claim.customer_id == customer_id
        )
        .order_by(
            Claim.id.desc()
        )
        .all()
    )

    return claims



@router.get(
    "/surveyor-claims",
    response_model=list[ClaimResponse]
)
def get_surveyor_claims(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("surveyor")
    )
):

    surveyor_id = current_user["user_id"]


    claims = (
        db.query(Claim)
        .filter(
            Claim.surveyor_id == surveyor_id,
            Claim.status.notin_([
                "Approved",
                "Rejected",
                "Settled"
            ])
        )
        .order_by(
            Claim.id.desc()
        )
        .all()
    )

    return claims




@router.put(
    "/{claim_id}/review",
    response_model=ClaimResponse
)
async def review_claim(
    claim_id: int,
    data: ClaimReviewRequest,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
        )



    claim = (
        db.query(Claim)
        .filter(
            Claim.id == claim_id
        )
        .first()
    )

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
        )


    customer = (
        db.query(User)
        .filter(
            User.id == claim.customer_id
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

  

    if customer.company_id != company_id:
        raise HTTPException(
            status_code=403,
            detail="You cannot review claims from another company"
        )

  

    if claim.status not in [
        "Submitted",
        "Under Review",
        "Survey Assigned"
    ]:
        raise HTTPException(
            status_code=400,
            detail="This claim cannot be reviewed"
        )

    if data.status not in [
        "Approved",
        "Rejected"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Approved or Rejected"
        )


    claim.status = data.status

    try:

        db.commit()
        db.refresh(claim)

    except Exception as e:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Claim update failed: {str(e)}"
        )



    try:

        if data.status == "Approved":

            subject = "Insurance Claim Approved"

            body = f"""
Hello {customer.full_name},

Your insurance claim has been approved.

Claim ID: {claim.id}
Policy ID: {claim.policy_id}
Claim Amount: ₹{claim.claim_amount}

Status: Approved

Regards,
Insurance Company
"""

        else:

            subject = "Insurance Claim Rejected"

            body = f"""
Hello {customer.full_name},

Your insurance claim has been rejected.

Claim ID: {claim.id}
Policy ID: {claim.policy_id}
Claim Amount: ₹{claim.claim_amount}

Status: Rejected

Please contact the insurance company for further information.

Regards,
Insurance Company
"""

        await send_email(
            recipient=customer.email,
            subject=subject,
            body=body
        )

    except Exception as e:

        print("REVIEW EMAIL ERROR:", str(e))

    return claim


@router.get(
    "/company-claims",
    response_model=list[ClaimResponse]
)
def get_company_claims(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("company_admin")
    )
):

    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Company admin is not assigned to a company"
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