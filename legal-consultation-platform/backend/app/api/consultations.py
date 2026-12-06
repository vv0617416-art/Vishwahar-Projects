from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.dependencies import get_db
from app.core.auth import get_current_user

from app.models.user import User
from app.models.consultation import Consultation

from app.schemas.consultation import ConsultationCreate

from app.services.email_service import send_email

router = APIRouter(
    prefix="/consultations",
    tags=["Consultations"]
)


@router.post("/")
def book_consultation(
    payload: ConsultationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role != "client":
        raise HTTPException(
            status_code=403,
            detail="Only clients can book consultations"
        )

    consultation = Consultation(
        client_id=current_user.id,
        lawyer_id=payload.lawyer_id,
        appointment_date=payload.appointment_date,
        status="pending",
        payment_status="pending"
    )

    db.add(consultation)
    db.commit()
    db.refresh(consultation)

    # Email Notification
    try:
        send_email(
            current_user.email,
            "Consultation Booked",
            f"Your consultation request #{consultation.id} has been submitted successfully."
        )
    except Exception as e:
        print("Email Error:", e)

    return {
        "message": "Consultation booked",
        "consultation_id": consultation.id
    }


@router.get("/my")
def my_consultations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return db.query(
        Consultation
    ).filter(
        Consultation.client_id == current_user.id
    ).all()


@router.get("/lawyer")
def lawyer_consultations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    return db.query(
        Consultation
    ).filter(
        Consultation.lawyer_id == current_user.id
    ).all()


@router.put("/{consultation_id}/accept")
def accept_consultation(
    consultation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    consultation = db.query(
        Consultation
    ).filter(
        Consultation.id == consultation_id
    ).first()

    if not consultation:
        raise HTTPException(
            status_code=404,
            detail="Consultation not found"
        )

    if consultation.lawyer_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    consultation.status = "accepted"

    db.commit()

    client = db.query(User).filter(
        User.id == consultation.client_id
    ).first()

    # Email Notification
    try:
        send_email(
            client.email,
            "Consultation Accepted",
            f"Your consultation request #{consultation.id} has been accepted."
        )
    except Exception as e:
        print("Email Error:", e)

    return {
        "message": "Consultation accepted"
    }


@router.put("/{consultation_id}/reject")
def reject_consultation(
    consultation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    consultation = db.query(
        Consultation
    ).filter(
        Consultation.id == consultation_id
    ).first()

    if not consultation:
        raise HTTPException(
            status_code=404,
            detail="Consultation not found"
        )

    if consultation.lawyer_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    consultation.status = "rejected"

    db.commit()

    client = db.query(User).filter(
        User.id == consultation.client_id
    ).first()

    # Email Notification
    try:
        send_email(
            client.email,
            "Consultation Rejected",
            f"Your consultation request #{consultation.id} has been rejected."
        )
    except Exception as e:
        print("Email Error:", e)

    return {
        "message": "Consultation rejected"
    }