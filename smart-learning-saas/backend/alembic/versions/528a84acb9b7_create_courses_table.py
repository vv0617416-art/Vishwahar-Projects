"""create courses table

Revision ID: 528a84acb9b7
Revises: 4eca387bf677
Create Date: 2026-07-21 12:03:11.964033

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "528a84acb9b7"
down_revision: Union[str, Sequence[str], None] = "4eca387bf677"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "courses",
        sa.Column("id", sa.Integer(), primary_key=True, index=True),
        sa.Column("organization_id", sa.Integer(), sa.ForeignKey("organizations.id"), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.String(length=500), nullable=True),
        sa.Column("instructor", sa.String(length=100), nullable=True),
        sa.Column("duration", sa.String(length=50), nullable=True),
    )


def downgrade() -> None:
    op.drop_table("courses")