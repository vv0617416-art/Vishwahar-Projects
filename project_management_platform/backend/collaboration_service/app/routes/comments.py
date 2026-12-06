from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.config import SECRET_KEY, ALGORITHM
from app.core.database import get_db
from app.models.comment import Comment
from app.schemas.comment import (
    CommentCreate,
    CommentUpdate,
    CommentResponse
)


router = APIRouter(
    prefix="/comments",
    tags=["Comments"]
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


@router.post(
    "/",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_comment(
    comment_data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    if comment_data.visibility not in ["Public", "Private"]:
        raise HTTPException(
            status_code=400,
            detail="Visibility must be Public or Private"
        )

    comment = Comment(
        project_id=comment_data.project_id,
        task_id=comment_data.task_id,
        user_id=current_user,
        content=comment_data.content,
        visibility=comment_data.visibility
    )

    db.add(comment)
    db.commit()
    db.refresh(comment)

    return comment


@router.get(
    "/",
    response_model=list[CommentResponse]
)
def get_comments(
    project_id: int,
    task_id: int = None,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    query = db.query(Comment).filter(
        Comment.project_id == project_id
    )

    if task_id is not None:
        query = query.filter(Comment.task_id == task_id)

    query = query.filter(
        (Comment.visibility == "Public") |
        (Comment.user_id == current_user)
    )

    return query.order_by(Comment.created_at.desc()).all()


@router.put(
    "/{comment_id}",
    response_model=CommentResponse
)
def update_comment(
    comment_id: int,
    comment_data: CommentUpdate,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    comment = db.query(Comment).filter(
        Comment.id == comment_id
    ).first()

    if not comment:
        raise HTTPException(
            status_code=404,
            detail="Comment not found"
        )

    if comment.user_id != current_user:
        raise HTTPException(
            status_code=403,
            detail="You can update only your own comments"
        )

    comment.content = comment_data.content

    db.commit()
    db.refresh(comment)

    return comment


@router.delete("/{comment_id}")
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: int = Depends(get_current_user)
):
    comment = db.query(Comment).filter(
        Comment.id == comment_id
    ).first()

    if not comment:
        raise HTTPException(
            status_code=404,
            detail="Comment not found"
        )

    if comment.user_id != current_user:
        raise HTTPException(
            status_code=403,
            detail="You can delete only your own comments"
        )

    db.delete(comment)
    db.commit()

    return {"message": "Comment deleted successfully"}