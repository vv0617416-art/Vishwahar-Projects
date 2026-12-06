
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.auth import get_current_user
from app.schemas.collection import (
    CollectionCreate,
    CollectionResponse,
    CollectionUpdate,
)
from app.schemas.document import DocumentResponse
from app.services.collection_service import (
    add_document_to_collection,
    create_collection,
    delete_collection,
    list_collection_documents,
    list_collections,
    remove_document_from_collection,
    update_collection,
)
from app.services.workspace_service import get_workspace_for_user

router = APIRouter(
    prefix="/workspaces/{workspace_id}/collections",
    tags=["Collections"],
)


class AddDocumentRequest(BaseModel):
    document_id: int = Field(gt=0)


@router.post(
    "",
    response_model=CollectionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_collection_endpoint(
    workspace_id: int,
    request: CollectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return create_collection(
            db=db,
            workspace_id=workspace_id,
            user_id=current_user.id,
            name=request.name,
            description=request.description,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )


@router.get(
    "",
    response_model=list[CollectionResponse],
)
def get_collections(
    workspace_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workspace = get_workspace_for_user(
        db,
        workspace_id,
        current_user.id,
    )

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found",
        )

    return list_collections(
        db=db,
        workspace_id=workspace_id,
    )


@router.patch(
    "/{collection_id}",
    response_model=CollectionResponse,
)
def update_collection_endpoint(
    workspace_id: int,
    collection_id: int,
    request: CollectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not request.model_fields_set:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide a collection name or description to update",
        )

    if request.name is not None and not request.name.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Collection name cannot be empty",
        )

    try:
        return update_collection(
            db=db,
            workspace_id=workspace_id,
            collection_id=collection_id,
            actor=current_user,
            name=request.name,
            description=request.description,
            update_description=(
                "description" in request.model_fields_set
            ),
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )


@router.delete(
    "/{collection_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_collection_endpoint(
    workspace_id: int,
    collection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        delete_collection(
            db=db,
            workspace_id=workspace_id,
            collection_id=collection_id,
            actor=current_user,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )

    return None


@router.post(
    "/{collection_id}/documents",
    status_code=status.HTTP_201_CREATED,
)
def add_document_endpoint(
    workspace_id: int,
    collection_id: int,
    request: AddDocumentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        association = add_document_to_collection(
            db=db,
            workspace_id=workspace_id,
            collection_id=collection_id,
            document_id=request.document_id,
            actor=current_user,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        )

    return {
        "message": "Document added to collection",
        "collection_id": association.collection_id,
        "document_id": association.document_id,
    }


@router.get(
    "/{collection_id}/documents",
    response_model=list[DocumentResponse],
)
def get_collection_documents(
    workspace_id: int,
    collection_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    workspace = get_workspace_for_user(
        db,
        workspace_id,
        current_user.id,
    )

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found",
        )

    try:
        return list_collection_documents(
            db=db,
            workspace_id=workspace_id,
            collection_id=collection_id,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


@router.delete(
    "/{collection_id}/documents/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_document_endpoint(
    workspace_id: int,
    collection_id: int,
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        remove_document_from_collection(
            db=db,
            workspace_id=workspace_id,
            collection_id=collection_id,
            document_id=document_id,
            actor=current_user,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )

    return None
