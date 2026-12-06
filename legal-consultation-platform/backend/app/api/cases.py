from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.auth import get_current_user

from app.models.case import Case
from app.models.consultation import Consultation
from app.models.user import User

from app.schemas.case import (
    CaseCreate,
    CaseStatusUpdate
)

router = APIRouter(
    prefix="/cases",
    tags=["Cases"]
)


@router.post("/")
def create_case(
    payload: CaseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "lawyer":
        raise HTTPException(
            status_code=403,
            detail="Only lawyers can create cases"
        )

    consultation = db.query(
        Consultation
    ).filter(
        Consultation.id == payload.consultation_id
    ).first()

    if not consultation:
        raise HTTPException(
            status_code=404,
            detail="Consultation not found"
        )

    case = Case(
        client_id=consultation.client_id,
        lawyer_id=consultation.lawyer_id,
        title=payload.title,
        description=payload.description,
        status="open"
    )

    db.add(case)
    db.commit()
    db.refresh(case)

    return case


@router.get("/my")
def my_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return db.query(
        Case
    ).filter(
        Case.client_id == current_user.id
    ).all()


@router.get("/assigned")
def assigned_cases(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return db.query(
        Case
    ).filter(
        Case.lawyer_id == current_user.id
    ).all()


@router.put("/{case_id}/status")
def update_status(
    case_id: int,
    payload: CaseStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    case = db.query(
        Case
    ).filter(
        Case.id == case_id
    ).first()

    if not case:
        raise HTTPException(
            status_code=404,
            detail="Case not found"
        )

    # Closed case protection (Step 58)
    if case.status == "closed":
        raise HTTPException(
            status_code=400,
            detail="Closed cases cannot be modified"
        )

    if case.lawyer_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Permission denied"
        )

    allowed_status = [
        "open",
        "under_review",
        "in_progress",
        "resolved",
        "closed"
    ]

    if payload.status not in allowed_status:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    case.status = payload.status

    db.commit()
    db.refresh(case)

    return {
        "message": "Status updated",
        "current_status": case.status
    }