from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.claim import Claim
from app.models.settlement import Settlement
from app.models.user import User

from app.schemas.settlement import (
    SettlementCreate,
    SettlementResponse
)

from app.core.dependencies import require_roles

from app.services.email_service import send_email

from app.services.pdf_service import (
    generate_settlement_letter
)


router = APIRouter(
    prefix="/settlements",
    tags=["Settlements"]
)



@router.post(
    "/",
    response_model=SettlementResponse
)
async def create_settlement(
    data: SettlementCreate,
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
            Claim.id == data.claim_id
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
            detail="You cannot settle claims from another company"
        )



    if claim.status != "Approved":
        raise HTTPException(
            status_code=400,
            detail="Settlement is allowed only for approved claims"
        )



    if data.settlement_amount > claim.claim_amount:
        raise HTTPException(
            status_code=400,
            detail="Settlement amount cannot exceed claim amount"
        )



    existing_settlement = (
        db.query(Settlement)
        .filter(
            Settlement.claim_id == claim.id
        )
        .first()
    )

    if existing_settlement:
        raise HTTPException(
            status_code=400,
            detail="Settlement already exists for this claim"
        )



    settlement = Settlement(
        claim_id=claim.id,
        settlement_amount=data.settlement_amount,
        settlement_date=date.today()
    )

    # Update claim status
    claim.status = "Settled"

    db.add(settlement)

    db.commit()

    db.refresh(settlement)



    pdf_path = generate_settlement_letter(
        customer_name=customer.full_name,
        settlement_id=settlement.id,
        claim_id=claim.id,
        claim_amount=claim.claim_amount,
        settlement_amount=settlement.settlement_amount,
        settlement_date=settlement.settlement_date,
        claim_status=claim.status
    )


    await send_email(
        recipient=customer.email,
        subject="Insurance Claim Settlement Confirmation",
        body=f"""
Hello {customer.full_name},

Your insurance claim settlement has been successfully processed.

Settlement Details
------------------

Settlement ID: {settlement.id}
Claim ID: {settlement.claim_id}

Claim Amount: ₹{claim.claim_amount}
Settlement Amount: ₹{settlement.settlement_amount}

Settlement Date: {settlement.settlement_date}

Claim Status: {claim.status}

Your claim settlement letter is attached to this email.

Thank you for choosing our insurance service.

Regards,
Insurance Company
""",
        attachment_path=pdf_path
    )

    return settlement




@router.get(
    "/claim/{claim_id}",
    response_model=SettlementResponse
)
def get_claim_settlement(
    claim_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles(
            "company_admin",
            "customer"
        )
    )
):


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



    if current_user["role"] == "customer":

        if claim.customer_id != current_user["user_id"]:
            raise HTTPException(
                status_code=403,
                detail="You can only view your own settlement"
            )



    if current_user["role"] == "company_admin":

        if customer.company_id != current_user["company_id"]:
            raise HTTPException(
                status_code=403,
                detail="You cannot view another company's settlement"
            )


    settlement = (
        db.query(Settlement)
        .filter(
            Settlement.claim_id == claim_id
        )
        .first()
    )

    if not settlement:
        raise HTTPException(
            status_code=404,
            detail="Settlement not found"
        )

    return settlement