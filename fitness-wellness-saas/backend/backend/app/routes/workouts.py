from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session

import app.core.cloudinary
import cloudinary.uploader

from app.db.database import get_db

from app.models.workout_plan import WorkoutPlan
from app.models.trainer import Trainer
from app.models.member import Member
from app.models.user import User

from app.schemas.workout import (
    WorkoutPlanCreate,
    WorkoutPlanResponse
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/workouts",
    tags=["Workout Plans"]
)




@router.post(
    "/",
    response_model=WorkoutPlanResponse
)
def create_workout_plan(
    data: WorkoutPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only trainer can create workout plans
    if current_user.role != "trainer":
        raise HTTPException(
            status_code=403,
            detail="Only trainers can create workout plans"
        )

    # Find trainer
    trainer = db.query(Trainer).filter(
        Trainer.user_id == current_user.id
    ).first()

    if not trainer:
        raise HTTPException(
            status_code=404,
            detail="Trainer profile not found"
        )

    # Find member
    member = db.query(Member).filter(
        Member.id == data.member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    # Studio check
    if member.studio_id != current_user.studio_id:
        raise HTTPException(
            status_code=403,
            detail="Member belongs to another studio"
        )

    # Create workout plan
    workout = WorkoutPlan(
        trainer_id=trainer.id,
        member_id=data.member_id,
        title=data.title,
        description=data.description,
        document_url=data.document_url
    )

    db.add(workout)
    db.commit()
    db.refresh(workout)

    return workout




@router.get(
    "/",
    response_model=list[WorkoutPlanResponse]
)
def get_workout_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Member → own workout plans
    if current_user.role == "member":

        member = db.query(Member).filter(
            Member.user_id == current_user.id
        ).first()

        if not member:
            raise HTTPException(
                status_code=404,
                detail="Member profile not found"
            )

        return db.query(WorkoutPlan).filter(
            WorkoutPlan.member_id == member.id
        ).all()

    # Trainer → own workout plans
    if current_user.role == "trainer":

        trainer = db.query(Trainer).filter(
            Trainer.user_id == current_user.id
        ).first()

        if not trainer:
            raise HTTPException(
                status_code=404,
                detail="Trainer profile not found"
            )

        return db.query(WorkoutPlan).filter(
            WorkoutPlan.trainer_id == trainer.id
        ).all()

    # Studio Admin → studio workout plans
    return db.query(WorkoutPlan).join(
        Member
    ).filter(
        Member.studio_id == current_user.studio_id
    ).all()




@router.post(
    "/{workout_id}/document"
)
async def upload_workout_document(
    workout_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only trainer, studio admin or super admin
    if current_user.role not in [
        "trainer",
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="You are not authorized"
        )

    # Find workout
    workout = db.query(WorkoutPlan).filter(
        WorkoutPlan.id == workout_id
    ).first()

    if not workout:
        raise HTTPException(
            status_code=404,
            detail="Workout plan not found"
        )

    

    if current_user.role == "trainer":

        trainer = db.query(Trainer).filter(
            Trainer.user_id == current_user.id
        ).first()

        if not trainer:
            raise HTTPException(
                status_code=404,
                detail="Trainer profile not found"
            )

        if workout.trainer_id != trainer.id:
            raise HTTPException(
                status_code=403,
                detail="You can upload documents only for your workouts"
            )

  

    if current_user.role == "studio_admin":

        member = db.query(Member).filter(
            Member.id == workout.member_id
        ).first()

        if not member:
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

  

    try:

        result = cloudinary.uploader.upload(
            file.file,
            folder="fitness_saas/workouts",
            resource_type="auto"
        )

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    # Save Cloudinary URL
    workout.document_url = result["secure_url"]

    db.commit()
    db.refresh(workout)

    return {
        "message": "Workout document uploaded successfully",
        "document_url": workout.document_url
    }