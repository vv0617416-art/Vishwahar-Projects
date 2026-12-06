"""add user_id to mechanics

Revision ID: f34a2fc09665
Revises: 470bc37010eb
Create Date: 2026-07-30 13:27:46.999947
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "f34a2fc09665"
down_revision: Union[str, Sequence[str], None] = "470bc37010eb"
branch_labels = None
depends_on = None


def upgrade() -> None:
    

    op.alter_column(
        "mechanics",
        "user_id",
        existing_type=sa.Integer(),
        nullable=False
    )

    op.create_unique_constraint(
        "uq_mechanics_user_id",
        "mechanics",
        ["user_id"]
    )

    op.create_foreign_key(
        "fk_mechanics_user_id",
        "mechanics",
        "users",
        ["user_id"],
        ["id"]
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_mechanics_user_id",
        "mechanics",
        type_="foreignkey"
    )

    op.drop_constraint(
        "uq_mechanics_user_id",
        "mechanics",
        type_="unique"
    )