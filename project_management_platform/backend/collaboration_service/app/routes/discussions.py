from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.config import SECRET_KEY, ALGORITHM
from app.core.database import get_db

from app.models.discussion import Discussion
from app.models.discussion_member import DiscussionMember

from app.schemas.discussion import (
    DiscussionCreate,
    DiscussionUpdate,
    DiscussionResponse
)

from app.schemas.discussion_member import (
    DiscussionMemberCreate,
    DiscussionMemberResponse
)


router = APIRouter(
    prefix="/discussions",
    tags=["Discussions"]
)

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        return int(user_id)

    except (JWTError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


def get_discussion_member(
    db: Session,
    discussion_id: int,
    user_id: int
):
    return db.query(DiscussionMember).filter(
        DiscussionMember.discussion_id == discussion_id,
        DiscussionMember.user_id == user_id
    ).first()


def get_discussion_or_404(
    db: Session,
    discussion_id: int
):
    discussion = db.query(Discussion).filter(
        Discussion.id == discussion_id
    ).first()

    if not discussion:
        raise HTTPException(
            status_code=404,
            detail="Discussion not found"
        )

    return discussion


@router.post(
    "/",
    response_model=DiscussionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_discussion(
    discussion_data: DiscussionCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    if discussion_data.visibility not in ["Public", "Private"]:
        raise HTTPException(
            status_code=400,
            detail="Visibility must be Public or Private"
        )

    discussion = Discussion(
        project_id=discussion_data.project_id,
        title=discussion_data.title,
        content=discussion_data.content,
        created_by=current_user,
        visibility=discussion_data.visibility
    )

    db.add(discussion)
    db.flush()

    creator_member = DiscussionMember(
        discussion_id=discussion.id,
        user_id=current_user
    )

    db.add(creator_member)
    db.commit()
    db.refresh(discussion)

    return discussion


@router.get(
    "/",
    response_model=list[DiscussionResponse]
)
def get_discussions(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    return db.query(Discussion).join(
        DiscussionMember,
        Discussion.id == DiscussionMember.discussion_id
    ).filter(
        Discussion.project_id == project_id,
        DiscussionMember.user_id == current_user
    ).order_by(
        Discussion.created_at.desc()
    ).all()


@router.get(
    "/{discussion_id}",
    response_model=DiscussionResponse
)
def get_discussion(
    discussion_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    discussion = get_discussion_or_404(db, discussion_id)

    if not get_discussion_member(
        db,
        discussion_id,
        current_user
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this discussion"
        )

    return discussion


@router.put(
    "/{discussion_id}",
    response_model=DiscussionResponse
)
def update_discussion(
    discussion_id: int,
    discussion_data: DiscussionUpdate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    discussion = get_discussion_or_404(db, discussion_id)

    if discussion.created_by != current_user:
        raise HTTPException(
            status_code=403,
            detail="Only the discussion creator can update it"
        )

    discussion.title = discussion_data.title
    discussion.content = discussion_data.content

    db.commit()
    db.refresh(discussion)

    return discussion


@router.post(
    "/{discussion_id}/members",
    response_model=DiscussionMemberResponse,
    status_code=status.HTTP_201_CREATED
)
def add_discussion_member(
    discussion_id: int,
    member_data: DiscussionMemberCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    discussion = get_discussion_or_404(db, discussion_id)

    if discussion.created_by != current_user:
        raise HTTPException(
            status_code=403,
            detail="Only the discussion creator can add members"
        )

    existing_member = get_discussion_member(
        db,
        discussion_id,
        member_data.user_id
    )

    if existing_member:
        raise HTTPException(
            status_code=400,
            detail="User is already a discussion member"
        )

    member = DiscussionMember(
        discussion_id=discussion_id,
        user_id=member_data.user_id
    )

    db.add(member)
    db.commit()
    db.refresh(member)

    return member


@router.get(
    "/{discussion_id}/members",
    response_model=list[DiscussionMemberResponse]
)
def get_discussion_members(
    discussion_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    get_discussion_or_404(db, discussion_id)

    if not get_discussion_member(
        db,
        discussion_id,
        current_user
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this discussion"
        )

    return db.query(DiscussionMember).filter(
        DiscussionMember.discussion_id == discussion_id
    ).all()


@router.delete("/{discussion_id}/members/{user_id}")
def remove_discussion_member(
    discussion_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    discussion = get_discussion_or_404(db, discussion_id)

    if discussion.created_by != current_user:
        raise HTTPException(
            status_code=403,
            detail="Only the discussion creator can remove members"
        )

    member = get_discussion_member(
        db,
        discussion_id,
        user_id
    )

    if not member:
        raise HTTPException(
            status_code=404,
            detail="Discussion member not found"
        )

    if user_id == discussion.created_by:
        raise HTTPException(
            status_code=400,
            detail="Discussion creator cannot be removed"
        )

    db.delete(member)
    db.commit()

    return {"message": "Discussion member removed successfully"}


@router.delete("/{discussion_id}")
def delete_discussion(
    discussion_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    discussion = get_discussion_or_404(db, discussion_id)

    if discussion.created_by != current_user:
        raise HTTPException(
            status_code=403,
            detail="Only the discussion creator can delete it"
        )

    db.query(DiscussionMember).filter(
        DiscussionMember.discussion_id == discussion_id
    ).delete(synchronize_session=False)

    db.delete(discussion)
    db.commit()

    return {"message": "Discussion deleted successfully"}