from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.search import SearchResult
from app.services.search_service import search_documents

router = APIRouter(prefix="/search", tags=["Document Search"])


@router.get("", response_model=list[SearchResult])
def search_documents_endpoint(
    q: str = Query(min_length=1, max_length=200),
    workspace_id: int | None = Query(default=None, gt=0),
    document_id: int | None = Query(default=None, gt=0),
    collection_id: int | None = Query(default=None, gt=0),
    owner_id: int | None = Query(default=None, gt=0),
    uploaded_from: datetime | None = None,
    uploaded_to: datetime | None = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if (
        uploaded_from is not None
        and uploaded_to is not None
        and uploaded_from > uploaded_to
    ):
        raise HTTPException(
            status_code=422,
            detail="uploaded_from must not be after uploaded_to",
        )

    try:
        return search_documents(
            db=db,
            user_id=current_user.id,
            query=q,
            workspace_id=workspace_id,
            document_id=document_id,
            collection_id=collection_id,
            owner_id=owner_id,
            uploaded_from=uploaded_from,
            uploaded_to=uploaded_to,
            page=page,
            limit=limit,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))