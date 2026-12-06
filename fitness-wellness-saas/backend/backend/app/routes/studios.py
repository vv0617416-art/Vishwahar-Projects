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

from app.models.studio import Studio
from app.models.user import User

from app.schemas.studio import (
    StudioCreate,
    StudioResponse
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/studios",
    tags=["Studios"]
)




@router.post(
    "/",
    response_model=StudioResponse
)
def create_studio(
    data: StudioCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only super admin can create studio
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only super admin can create studios"
        )

    # Check duplicate email
    existing_studio = db.query(Studio).filter(
        Studio.email == data.email
    ).first()

    if existing_studio:
        raise HTTPException(
            status_code=400,
            detail="Studio email already exists"
        )

    studio = Studio(
        name=data.name,
        email=data.email,
        phone=data.phone,
        address=data.address,
        subscription_plan=data.subscription_plan,
        image_url=data.image_url
    )

    db.add(studio)
    db.commit()
    db.refresh(studio)

    return studio




@router.get(
    "/",
    response_model=list[StudioResponse]
)
def get_studios(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(Studio).all()

    # Other users can see only their studio
    if not current_user.studio_id:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    studio = db.query(Studio).filter(
        Studio.id == current_user.studio_id
    ).first()

    if not studio:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    return [studio]




@router.post(
    "/{studio_id}/image"
)
async def upload_studio_image(
    studio_id: int,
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

    studio = db.query(Studio).filter(
        Studio.id == studio_id
    ).first()

    if not studio:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    # Tenant check
    if current_user.role != "super_admin":

        if studio.id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    try:

        result = cloudinary.uploader.upload(
            file.file,
            folder="fitness_saas/studios"
        )

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    studio.image_url = result["secure_url"]

    db.commit()
    db.refresh(studio)

    return {
        "message": "Studio image uploaded successfully",
        "image_url": studio.image_url
    }



@router.get(
    "/{studio_id}",
    response_model=StudioResponse
)
def get_studio(
    studio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    studio = db.query(Studio).filter(
        Studio.id == studio_id
    ).first()

    if not studio:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    if current_user.role != "super_admin":

        if studio.id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    return studio




@router.put(
    "/{studio_id}",
    response_model=StudioResponse
)
def update_studio(
    studio_id: int,
    data: StudioCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    studio = db.query(Studio).filter(
        Studio.id == studio_id
    ).first()

    if not studio:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    # Studio admin can update own studio
    if current_user.role != "super_admin":

        if current_user.role != "studio_admin":
            raise HTTPException(
                status_code=403,
                detail="You are not authorized"
            )

        if studio.id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    studio.name = data.name
    studio.email = data.email
    studio.phone = data.phone
    studio.address = data.address
    studio.subscription_plan = data.subscription_plan

    # Update image URL only if provided
    if data.image_url is not None:
        studio.image_url = data.image_url

    db.commit()
    db.refresh(studio)

    return studio




@router.delete(
    "/{studio_id}"
)
def delete_studio(
    studio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    # Only super admin
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only super admin can delete studios"
        )

    studio = db.query(Studio).filter(
        Studio.id == studio_id
    ).first()

    if not studio:
        raise HTTPException(
            status_code=404,
            detail="Studio not found"
        )

    db.delete(studio)
    db.commit()

    return {
        "message": "Studio deleted successfully"
    }