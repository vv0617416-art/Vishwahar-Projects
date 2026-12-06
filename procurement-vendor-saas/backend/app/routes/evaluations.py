
from decimal import Decimal, ROUND_HALF_UP

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_roles
from app.db.database import get_db

from app.models.evaluation_score import EvaluationScore
from app.models.quotation import Quotation
from app.models.rfq import RFQ
from app.models.user import User

from app.schemas.evaluation import (
    EvaluationRequest,
    EvaluationResponse,
)


router = APIRouter(tags=["Quotation Evaluation"])


@router.patch(
    "/quotations/{quotation_id}/evaluate",
    response_model=EvaluationResponse,
)
def evaluate_quotation(
    quotation_id: int,
    data: EvaluationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_roles("procurement_manager")
    ),
):
    # Manager must be assigned to a department.
    if current_user.department_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not assigned to a department",
        )

    # Find quotation.
    quotation = (
        db.query(Quotation)
        .filter(Quotation.id == quotation_id)
        .first()
    )

    if quotation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quotation not found",
        )

    # Find the RFQ linked to this quotation.
    rfq = (
        db.query(RFQ)
        .filter(RFQ.id == quotation.rfq_id)
        .first()
    )

    if rfq is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RFQ not found",
        )

    # Department-level authorization.
    if rfq.department_id != current_user.department_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only evaluate quotations for your department",
        )

    # Validate RFQ status.
    if rfq.status not in {"PUBLISHED", "CLOSED"}:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This RFQ cannot be evaluated in its current status",
        )

    # Prevent evaluation of finalized quotations.
    if quotation.status in {"REJECTED", "AWARDED"}:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This quotation can no longer be evaluated",
        )

    # Calculate average score.
    total_score = (
        data.price_score
        + data.delivery_score
        + data.compliance_score
    ) / Decimal("3")

    total_score = total_score.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP,
    )

    # Create or update evaluation.
    evaluation = (
        db.query(EvaluationScore)
        .filter(
            EvaluationScore.quotation_id == quotation_id
        )
        .first()
    )

    if evaluation is None:
        evaluation = EvaluationScore(
            quotation_id=quotation_id,
            evaluated_by=current_user.id,
            price_score=data.price_score,
            delivery_score=data.delivery_score,
            compliance_score=data.compliance_score,
            total_score=total_score,
            comments=data.comments,
            decision=data.decision,
        )
        db.add(evaluation)
    else:
        evaluation.evaluated_by = current_user.id
        evaluation.price_score = data.price_score
        evaluation.delivery_score = data.delivery_score
        evaluation.compliance_score = data.compliance_score
        evaluation.total_score = total_score
        evaluation.comments = data.comments
        evaluation.decision = data.decision

    quotation.status = data.decision

    try:
        db.commit()
        db.refresh(evaluation)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save quotation evaluation",
        )

    return evaluation
