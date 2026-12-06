"""create lessons table

Revision ID: eb816460544c
Revises: 528a84acb9b7
Create Date: 2026-07-21 12:12:40.631058
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "eb816460544c"
down_revision: Union[str, Sequence[str], None] = "528a84acb9b7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "lessons",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "course_id",
            sa.Integer(),
            sa.ForeignKey("courses.id"),
            nullable=False,
        ),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("content", sa.String(2000), nullable=True),
        sa.Column("video_url", sa.String(500), nullable=True),
    )


def downgrade() -> None:
    op.drop_table("lessons")