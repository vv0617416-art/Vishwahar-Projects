
from datetime import datetime
from typing import Literal

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.document import Document
from app.models.user import User
from app.models.workspace_member import WorkspaceMember
from app.routers.auth import get_current_user
from app.schemas.document import (
    DocumentDetailResponse,
    DocumentPageResponse,
    DocumentResponse,
    DocumentUpdate,
)
from app.schemas.document_processing_history import (
    DocumentProcessingHistoryResponse,
)
from app.services.audit_service import create_audit_log
from app.services.document_history_service import (
    get_document_processing_history,
)
from app.services.document_processing_service import process_document
from app.services.document_service import (
    archive_document as archive_document_service,
    delete_document,
    get_manageable_document,
    list_workspace_documents,
    retry_document_processing,
    update_document_metadata,
    upload_document,
)
from app.services.workspace_service import get_workspace_for_user


router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)


def get_authorized_document(
    db: Session,
    document_id: int,
    user_id: int,
) -> Document | None:
    """Return a document only if the user belongs to its workspace."""

    return (
        db.query(Document)
        .join(
            WorkspaceMember,
            WorkspaceMember.workspace_id == Document.workspace_id,
        )
        .filter(
            Document.id == document_id,
            WorkspaceMember.user_id == user_id,
        )
        .first()
    )


@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_document_endpoint(
    workspace_id: int,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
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
        document = upload_document(
            db=db,
            workspace_id=workspace_id,
            owner_id=current_user.id,
            file=file,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    create_audit_log(
        db=db,
        user_id=current_user.id,
        workspace_id=document.workspace_id,
        action="DOCUMENT_UPLOADED",
        entity_type="document",
        entity_id=document.id,
        details=f"Uploaded file: {document.original_filename}",
    )

    background_tasks.add_task(
        process_document,
        document.id,
    )

    return document


@router.get(
    "",
    response_model=DocumentPageResponse,
)
def list_documents(
    workspace_id: int = Query(gt=0),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    search: str | None = Query(default=None, max_length=255),
    file_type: Literal["pdf", "docx", "txt"] | None = None,
    processing_status: Literal[
        "UPLOADED",
        "PROCESSING",
        "COMPLETED",
        "FAILED",
    ] | None = None,
    owner_id: int | None = Query(default=None, gt=0),
    uploaded_from: datetime | None = None,
    uploaded_to: datetime | None = None,
    include_archived: bool = False,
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

    if (
        uploaded_from is not None
        and uploaded_to is not None
        and uploaded_from > uploaded_to
    ):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="uploaded_from must not be after uploaded_to",
        )

    documents, total = list_workspace_documents(
        db=db,
        workspace_id=workspace_id,
        page=page,
        limit=limit,
        search=search,
        file_type=file_type,
        processing_status=processing_status,
        owner_id=owner_id,
        uploaded_from=uploaded_from,
        uploaded_to=uploaded_to,
        include_archived=include_archived,
    )

    return {
        "items": documents,
        "page": page,
        "limit": limit,
        "total": total,
    }


@router.get(
    "/{document_id}/status",
)
def get_document_status(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = get_authorized_document(
        db,
        document_id,
        current_user.id,
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return {
        "document_id": document.id,
        "processing_status": document.processing_status,
        "error_details": document.error_details,
    }


@router.get(
    "/{document_id}/history",
    response_model=list[DocumentProcessingHistoryResponse],
)
def get_document_history_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_document_processing_history(
            db=db,
            document_id=document_id,
            user_id=current_user.id,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        ) from exc


@router.post(
    "/{document_id}/retry",
    response_model=DocumentResponse,
)
def retry_document_endpoint(
    document_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = get_authorized_document(
        db,
        document_id,
        current_user.id,
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    try:
        get_manageable_document(
            db,
            document_id,
            current_user,
        )

        document = retry_document_processing(
            db=db,
            document_id=document_id,
            workspace_id=document.workspace_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc

    background_tasks.add_task(
        process_document,
        document.id,
    )

    return document


@router.patch(
    "/{document_id}",
    response_model=DocumentResponse,
)
def update_document_endpoint(
    document_id: int,
    request: DocumentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not request.model_fields_set:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide a title or tags to update",
        )

    if request.title is not None and not request.title.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Title cannot be empty",
        )

    try:
        document = update_document_metadata(
            db=db,
            document_id=document_id,
            actor=current_user,
            title=(
                request.title.strip()
                if request.title is not None
                else None
            ),
            tags=request.tags,
            update_tags="tags" in request.model_fields_set,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc

    create_audit_log(
        db=db,
        user_id=current_user.id,
        workspace_id=document.workspace_id,
        action="DOCUMENT_METADATA_UPDATED",
        entity_type="document",
        entity_id=document.id,
        details="Document title or tags updated",
    )

    return document


@router.patch(
    "/{document_id}/archive",
    response_model=DocumentResponse,
)
def archive_document_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        document = archive_document_service(
            db=db,
            document_id=document_id,
            actor=current_user,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc

    create_audit_log(
        db=db,
        user_id=current_user.id,
        workspace_id=document.workspace_id,
        action="DOCUMENT_ARCHIVED",
        entity_type="document",
        entity_id=document.id,
        details=f"Archived document: {document.original_filename}",
    )

    return document


@router.get(
    "/{document_id}",
    response_model=DocumentDetailResponse,
)
def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = get_authorized_document(
        db,
        document_id,
        current_user.id,
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    return document


@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_document_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = get_authorized_document(
        db,
        document_id,
        current_user.id,
    )

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )

    try:
        get_manageable_document(
            db,
            document_id,
            current_user,
        )

        deleted_document_id = document.id
        deleted_workspace_id = document.workspace_id
        deleted_filename = document.original_filename

        delete_document(
            db=db,
            document_id=deleted_document_id,
            workspace_id=deleted_workspace_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
    except PermissionError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        ) from exc

    create_audit_log(
        db=db,
        user_id=current_user.id,
        workspace_id=deleted_workspace_id,
        action="DOCUMENT_DELETED",
        entity_type="document",
        entity_id=deleted_document_id,
        details=f"Deleted file: {deleted_filename}",
    )

    return None
