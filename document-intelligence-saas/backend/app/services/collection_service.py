
from sqlalchemy.orm import Session

from app.models.collection_document import CollectionDocument
from app.models.document import Document
from app.models.document_collection import DocumentCollection
from app.models.user import User
from app.models.workspace import Workspace


def _get_manageable_collection(
    db: Session,
    workspace_id: int,
    collection_id: int,
    actor: User,
) -> DocumentCollection:
    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    if actor.role != "admin" and workspace.owner_id != actor.id:
        raise PermissionError(
            "Only the workspace owner or system admin can manage collections"
        )

    collection = (
        db.query(DocumentCollection)
        .filter(
            DocumentCollection.id == collection_id,
            DocumentCollection.workspace_id == workspace_id,
        )
        .first()
    )

    if collection is None:
        raise LookupError("Collection not found")

    return collection


def create_collection(
    db: Session,
    workspace_id: int,
    user_id: int,
    name: str,
    description: str | None,
) -> DocumentCollection:
    workspace = (
        db.query(Workspace)
        .filter(Workspace.id == workspace_id)
        .first()
    )

    if workspace is None:
        raise LookupError("Workspace not found")

    actor = db.query(User).filter(User.id == user_id).first()

    if actor is None:
        raise LookupError("User not found")

    if actor.role != "admin" and workspace.owner_id != actor.id:
        raise PermissionError(
            "Only the workspace owner or system admin can create collections"
        )

    collection = DocumentCollection(
        workspace_id=workspace_id,
        created_by=user_id,
        name=name.strip(),
        description=description,
    )

    db.add(collection)
    db.commit()
    db.refresh(collection)

    return collection


def list_collections(
    db: Session,
    workspace_id: int,
) -> list[DocumentCollection]:
    return (
        db.query(DocumentCollection)
        .filter(DocumentCollection.workspace_id == workspace_id)
        .order_by(DocumentCollection.created_at.desc())
        .all()
    )


def add_document_to_collection(
    db: Session,
    workspace_id: int,
    collection_id: int,
    document_id: int,
    actor: User,
) -> CollectionDocument:
    _get_manageable_collection(
        db, workspace_id, collection_id, actor
    )

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.workspace_id == workspace_id,
        )
        .first()
    )

    if document is None:
        raise LookupError("Document not found in this workspace")

    if document.archived_at is not None:
        raise ValueError("Archived documents cannot be added to a collection")

    existing = (
        db.query(CollectionDocument)
        .filter(
            CollectionDocument.collection_id == collection_id,
            CollectionDocument.document_id == document_id,
        )
        .first()
    )

    if existing is not None:
        raise ValueError("Document is already in this collection")

    association = CollectionDocument(
        collection_id=collection_id,
        document_id=document_id,
    )

    try:
        db.add(association)
        db.commit()
        db.refresh(association)
        return association
    except Exception:
        db.rollback()
        raise


def list_collection_documents(
    db: Session,
    workspace_id: int,
    collection_id: int,
) -> list[Document]:
    collection = (
        db.query(DocumentCollection)
        .filter(
            DocumentCollection.id == collection_id,
            DocumentCollection.workspace_id == workspace_id,
        )
        .first()
    )

    if collection is None:
        raise LookupError("Collection not found")

    return (
        db.query(Document)
        .join(
            CollectionDocument,
            CollectionDocument.document_id == Document.id,
        )
        .filter(
            CollectionDocument.collection_id == collection_id,
            Document.workspace_id == workspace_id,
            Document.archived_at.is_(None),
        )
        .order_by(Document.uploaded_at.desc())
        .all()
    )


def update_collection(
    db: Session,
    workspace_id: int,
    collection_id: int,
    actor: User,
    name: str | None = None,
    description: str | None = None,
    update_description: bool = False,
) -> DocumentCollection:
    collection = _get_manageable_collection(
        db, workspace_id, collection_id, actor
    )

    if name is not None:
        if not name.strip():
            raise ValueError("Collection name cannot be empty")
        collection.name = name.strip()

    if update_description:
        collection.description = description

    try:
        db.commit()
        db.refresh(collection)
        return collection
    except Exception:
        db.rollback()
        raise


def remove_document_from_collection(
    db: Session,
    workspace_id: int,
    collection_id: int,
    document_id: int,
    actor: User,
) -> None:
    _get_manageable_collection(
        db, workspace_id, collection_id, actor
    )

    association = (
        db.query(CollectionDocument)
        .join(
            DocumentCollection,
            DocumentCollection.id == CollectionDocument.collection_id,
        )
        .join(
            Document,
            Document.id == CollectionDocument.document_id,
        )
        .filter(
            DocumentCollection.id == collection_id,
            DocumentCollection.workspace_id == workspace_id,
            Document.id == document_id,
            Document.workspace_id == workspace_id,
        )
        .first()
    )

    if association is None:
        raise LookupError("Document is not in this collection")

    try:
        db.delete(association)
        db.commit()
    except Exception:
        db.rollback()
        raise


def delete_collection(
    db: Session,
    workspace_id: int,
    collection_id: int,
    actor: User,
) -> None:
    collection = _get_manageable_collection(
        db, workspace_id, collection_id, actor
    )

    try:
        # Remove collection associations, not the underlying documents.
        db.query(CollectionDocument).filter(
            CollectionDocument.collection_id == collection_id
        ).delete(synchronize_session=False)

        db.delete(collection)
        db.commit()
    except Exception:
        db.rollback()
        raise
