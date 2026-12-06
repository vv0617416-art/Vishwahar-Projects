from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.claim import Claim
from app.models.user import User
from app.models.survey_report import SurveyReport

from app.schemas.survey import (
    SurveyAssignmentCreate,
    SurveyAssignmentResponse,
    SurveyReportCreate,
    SurveyReportResponse
)

from app.core.dependencies import require_roles


router = APIRouter(
    prefix="/surveys",
    tags=["Surveys"]
)




@router.post(
    "/assign",
    response_model=SurveyAssignmentResponse
)
def assign_surveyor(
    data: SurveyAssignmentCreate,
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
            detail="You cannot access claims from another company"
        )


    if claim.status not in [
        "Submitted",
        "Under Review"
    ]:
        raise HTTPException(
            status_code=400,
            detail="This claim cannot be assigned to a surveyor"
        )



    surveyor = (
        db.query(User)
        .filter(
            User.id == data.surveyor_id,
            User.role == "surveyor"
        )
        .first()
    )

    if not surveyor:
        raise HTTPException(
            status_code=404,
            detail="Surveyor not found"
        )


    if surveyor.company_id != company_id:
        raise HTTPException(
            status_code=403,
            detail="Surveyor belongs to another company"
        )

    claim.surveyor_id = surveyor.id
    claim.status = "Survey Assigned"

    db.commit()
    db.refresh(claim)

    return {
        "claim_id": claim.id,
        "surveyor_id": surveyor.id,
        "status": claim.status
    }



@router.get(
    "/assigned-claims"
)
def get_assigned_claims(
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("surveyor")
    )
):

    surveyor_id = current_user["user_id"]
    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Surveyor is not assigned to a company"
        )

    

    claims = (
        db.query(Claim)
        .join(
            User,
            Claim.customer_id == User.id
        )
        .filter(
            Claim.surveyor_id == surveyor_id,
            User.company_id == company_id,
            Claim.status.in_([
                "Survey Assigned",
                "Under Review"
            ])
        )
        .order_by(
            Claim.id.desc()
        )
        .all()
    )

    return claims


@router.post(
    "/report",
    response_model=SurveyReportResponse
)
def upload_survey_report(
    data: SurveyReportCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        require_roles("surveyor")
    )
):

    surveyor_id = current_user["user_id"]
    company_id = current_user["company_id"]

    if not company_id:
        raise HTTPException(
            status_code=400,
            detail="Surveyor is not assigned to a company"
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


    if claim.surveyor_id != surveyor_id:
        raise HTTPException(
            status_code=403,
            detail="You are not assigned to this claim"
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
            detail="Claim belongs to another company"
        )



    if claim.status != "Survey Assigned":
        raise HTTPException(
            status_code=400,
            detail="Claim is not ready for survey report"
        )



    allowed_recommendations = {
        "Approved",
        "Rejected"
    }

    if data.recommendation not in allowed_recommendations:
        raise HTTPException(
            status_code=400,
            detail="Recommendation must be Approved or Rejected"
        )


    existing_report = (
        db.query(SurveyReport)
        .filter(
            SurveyReport.claim_id == claim.id
        )
        .first()
    )

    if existing_report:
        raise HTTPException(
            status_code=400,
            detail="Survey report already exists for this claim"
        )



    report = SurveyReport(
        claim_id=claim.id,
        surveyor_id=surveyor_id,
        report_url=data.report_url,
        recommendation=data.recommendation
    )


    claim.status = "Under Review"

    db.add(report)

    db.commit()

    db.refresh(report)

    return report


@router.get(
    "/report/{claim_id}",
    response_model=SurveyReportResponse
)
def get_survey_report(
    claim_id: int,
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


    report = (
        db.query(SurveyReport)
        .filter(
            SurveyReport.claim_id == claim_id
        )
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Survey report not found"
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
            detail="You cannot view another company's survey report"
        )

    return report