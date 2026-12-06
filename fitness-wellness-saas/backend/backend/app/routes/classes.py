from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.fitness_class import FitnessClass
from app.models.trainer import Trainer
from app.models.user import User
from app.schemas.fitness_class import (
    FitnessClassCreate,
    FitnessClassResponse
)
from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/classes",
    tags=["Classes"]
)


@router.post(
    "/",
    response_model=FitnessClassResponse
)
def create_class(
    data: FitnessClassCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in ["studio_admin", "super_admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only studio admin can create classes"
        )

    trainer = db.query(Trainer).filter(
        Trainer.id == data.trainer_id
    ).first()

    if not trainer:
        raise HTTPException(
            status_code=404,
            detail="Trainer not found"
        )

    if current_user.role != "super_admin":

        if trainer.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Trainer belongs to another studio"
            )

    fitness_class = FitnessClass(
        studio_id=trainer.studio_id,
        trainer_id=data.trainer_id,
        class_name=data.class_name,
        description=data.description,
        capacity=data.capacity,
        start_time=data.start_time,
        end_time=data.end_time,
        status=data.status
    )

    db.add(fitness_class)
    db.commit()
    db.refresh(fitness_class)

    return fitness_class


@router.get(
    "/",
    response_model=list[FitnessClassResponse]
)
def get_classes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(FitnessClass).all()

    return db.query(FitnessClass).filter(
        FitnessClass.studio_id == current_user.studio_id
    ).all()


@router.get(
    "/{class_id}",
    response_model=FitnessClassResponse
)
def get_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == class_id
    ).first()

    if not fitness_class:
        raise HTTPException(
            status_code=404,
            detail="Class not found"
        )

    if current_user.role != "super_admin":

        if fitness_class.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    return fitness_class


@router.put(
    "/{class_id}",
    response_model=FitnessClassResponse
)
def update_class(
    class_id: int,
    data: FitnessClassCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == class_id
    ).first()

    if not fitness_class:
        raise HTTPException(
            status_code=404,
            detail="Class not found"
        )

    if current_user.role != "super_admin":

        if fitness_class.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    trainer = db.query(Trainer).filter(
        Trainer.id == data.trainer_id
    ).first()

    if not trainer:
        raise HTTPException(
            status_code=404,
            detail="Trainer not found"
        )

    if current_user.role != "super_admin":

        if trainer.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Trainer belongs to another studio"
            )

    fitness_class.trainer_id = data.trainer_id
    fitness_class.class_name = data.class_name
    fitness_class.description = data.description
    fitness_class.capacity = data.capacity
    fitness_class.start_time = data.start_time
    fitness_class.end_time = data.end_time
    fitness_class.status = data.status

    db.commit()
    db.refresh(fitness_class)

    return fitness_class


@router.delete("/{class_id}")
def delete_class(
    class_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    fitness_class = db.query(FitnessClass).filter(
        FitnessClass.id == class_id
    ).first()

    if not fitness_class:
        raise HTTPException(
            status_code=404,
            detail="Class not found"
        )

    if current_user.role != "super_admin":

        if fitness_class.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    db.delete(fitness_class)
    db.commit()

    return {
        "message": "Class deleted successfully"
    }