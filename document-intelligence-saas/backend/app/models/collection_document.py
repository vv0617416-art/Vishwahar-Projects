
from sqlalchemy import ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class CollectionDocument(Base):
    __tablename__ = "collection_documents"

    __table_args__ = (
        UniqueConstraint(
            "collection_id",
            "document_id",
            name="uq_collection_document",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True
    )
    collection_id: Mapped[int] = mapped_column(
        ForeignKey(
            "document_collections.id",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    document_id: Mapped[int] = mapped_column(
        ForeignKey("documents.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
