from sqlalchemy.orm import Session

from app.models.guide import TourGuide
from app.models.user import User

from app.schemas.guide import (
    TourGuideCreate,
    TourGuideUpdate
)


def create_guide(
    guide: TourGuideCreate,
    db: Session
):
    user = (
        db.query(User)
        .filter(User.id == guide.user_id)
        .first()
    )

    if user is None:
        return None

    if user.role != "tour_guide":
        return "invalid_role"

    existing = (
        db.query(TourGuide)
        .filter(TourGuide.user_id == guide.user_id)
        .first()
    )

    if existing:
        return "already_exists"

    new_guide = TourGuide(
        user_id=guide.user_id,
        specialization=guide.specialization
    )

    db.add(new_guide)
    db.commit()
    db.refresh(new_guide)

    return new_guide


def get_all_guides(
    db: Session
):
    return db.query(TourGuide).all()


def get_guide(
    guide_id: int,
    db: Session
):
    return (
        db.query(TourGuide)
        .filter(TourGuide.id == guide_id)
        .first()
    )


def update_guide(
    guide_id: int,
    guide: TourGuideUpdate,
    db: Session
):
    db_guide = (
        db.query(TourGuide)
        .filter(TourGuide.id == guide_id)
        .first()
    )

    if db_guide is None:
        return None

    db_guide.specialization = guide.specialization

    db.commit()
    db.refresh(db_guide)

    return db_guide


def delete_guide(
    guide_id: int,
    db: Session
):
    db_guide = (
        db.query(TourGuide)
        .filter(TourGuide.id == guide_id)
        .first()
    )

    if db_guide is None:
        return None

    db.delete(db_guide)
    db.commit()

    return True