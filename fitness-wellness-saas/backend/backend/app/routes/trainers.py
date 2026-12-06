from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session

import cloudinary.uploader

from app.db.database import get_db

from app.models.trainer import Trainer
from app.models.user import User

from app.schemas.trainer import (
    TrainerCreate,
    TrainerResponse
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/trainers",
    tags=["Trainers"]
)



@router.post(
    "/",
    response_model=TrainerResponse
)
def create_trainer(
    data: TrainerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in [
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Only studio admin can create trainers"
        )

    user = db.query(User).filter(
        User.id == data.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if current_user.role != "super_admin":

        if user.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="User belongs to another studio"
            )

    trainer = Trainer(
        user_id=data.user_id,
        studio_id=user.studio_id,
        specialization=data.specialization,
        experience=data.experience,
        profile_image_url=data.profile_image_url
    )

    db.add(trainer)
    db.commit()
    db.refresh(trainer)

    return trainer




@router.get(
    "/",
    response_model=list[TrainerResponse]
)
def get_trainers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(Trainer).all()

    return db.query(Trainer).filter(
        Trainer.studio_id == current_user.studio_id
    ).all()



@router.get(
    "/{trainer_id}",
    response_model=TrainerResponse
)
def get_trainer(
    trainer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    trainer = db.query(Trainer).filter(
        Trainer.id == trainer_id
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
                detail="Access denied"
            )

    return trainer




@router.put(
    "/{trainer_id}",
    response_model=TrainerResponse
)
def update_trainer(
    trainer_id: int,
    data: TrainerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    trainer = db.query(Trainer).filter(
        Trainer.id == trainer_id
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
                detail="Access denied"
            )

    trainer.specialization = data.specialization
    trainer.experience = data.experience
    trainer.profile_image_url = data.profile_image_url

    db.commit()
    db.refresh(trainer)

    return trainer




@router.delete(
    "/{trainer_id}"
)
def delete_trainer(
    trainer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    trainer = db.query(Trainer).filter(
        Trainer.id == trainer_id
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
                detail="Access denied"
            )

    db.delete(trainer)
    db.commit()

    return {
        "message": "Trainer deleted successfully"
    }




@router.post(
    "/{trainer_id}/image"
)
async def upload_trainer_image(
    trainer_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only studio admin or super admin
    if current_user.role not in [
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized"
        )

    # Find trainer
    trainer = db.query(Trainer).filter(
        Trainer.id == trainer_id
    ).first()

    if not trainer:
        raise HTTPException(
            status_code=404,
            detail="Trainer not found"
        )

    # Tenant check
    if current_user.role != "super_admin":

        if trainer.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    # Upload to Cloudinary
    try:

        result = cloudinary.uploader.upload(
            file.file,
            folder="fitness_saas/trainers"
        )

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    # Save Cloudinary URL
    trainer.profile_image_url = result["secure_url"]

    db.commit()
    db.refresh(trainer)

    return {
        "message": "Trainer image uploaded successfully",
        "image_url": trainer.profile_image_url
    }