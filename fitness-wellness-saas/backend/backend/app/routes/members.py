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

from app.models.member import Member
from app.models.user import User

from app.schemas.member import (
    MemberCreate,
    MemberResponse
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/members",
    tags=["Members"]
)




@router.post(
    "/",
    response_model=MemberResponse
)
def create_member(
    data: MemberCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role not in [
        "studio_admin",
        "super_admin"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Only studio admin can create members"
        )

    user = db.query(User).filter(
        User.id == data.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.role != "member":
        raise HTTPException(
            status_code=400,
            detail="User is not a member"
        )

    if current_user.role != "super_admin":

        if user.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="User belongs to another studio"
            )

    member = Member(
        user_id=data.user_id,
        studio_id=user.studio_id,
        membership_id=data.membership_id,
        qr_code=data.qr_code
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return member




@router.get(
    "/",
    response_model=list[MemberResponse]
)
def get_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if current_user.role == "super_admin":

        return db.query(Member).all()

    return db.query(Member).filter(
        Member.studio_id == current_user.studio_id
    ).all()




@router.get(
    "/{member_id}",
    response_model=MemberResponse
)
def get_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    member = db.query(Member).filter(
        Member.id == member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    if current_user.role != "super_admin":

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    return member




@router.post(
    "/{member_id}/image"
)
async def upload_member_image(
    member_id: int,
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

    # Find member
    member = db.query(Member).filter(
        Member.id == member_id
    ).first()

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Member not found"
        )

    # Tenant check
    if current_user.role != "super_admin":

        if member.studio_id != current_user.studio_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

    # Upload to Cloudinary
    try:

        result = cloudinary.uploader.upload(
            file.file,
            folder="fitness_saas/members"
        )

    except Exception as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    # Save Cloudinary URL
    member.profile_image_url = result["secure_url"]

    db.commit()
    db.refresh(member)

    return {
        "message": "Member image uploaded successfully",
        "image_url": member.profile_image_url
    }