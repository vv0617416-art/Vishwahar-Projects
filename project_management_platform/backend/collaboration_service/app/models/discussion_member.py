from sqlalchemy import Column, Integer, ForeignKey, UniqueConstraint
from app.core.database import Base


class DiscussionMember(Base):
    __tablename__ = "discussion_members"

    id = Column(Integer, primary_key=True, index=True)

    discussion_id = Column(
        Integer,
        ForeignKey("discussions.id"),
        nullable=False
    )

    user_id = Column(Integer, nullable=False)

    __table_args__ = (
        UniqueConstraint(
            "discussion_id",
            "user_id",
            name="unique_discussion_member"
        ),
    )