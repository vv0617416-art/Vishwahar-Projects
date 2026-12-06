"""allow slot reuse after cancellation

Revision ID: 1d8f49459400
Revises: 02f265e832d1
Create Date: 2026-10-05 10:14:47.567540

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "1d8f49459400"
down_revision: Union[str, Sequence[str], None] = "02f265e832d1"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # Create a temporary non-unique index first.
    # MySQL needs an index on slot_id for the foreign key.
    op.create_index(
        "ix_appointments_slot_id_tmp",
        "appointments",
        ["slot_id"],
        unique=False,
    )

    # Now the foreign key has another index available,
    # so the old unique index can be safely removed.
    op.drop_index(
        "ix_appointments_slot_id",
        table_name="appointments",
    )

    # Rename the temporary index to the original SQLAlchemy index name.
    op.execute(
        "ALTER TABLE appointments "
        "RENAME INDEX ix_appointments_slot_id_tmp "
        "TO ix_appointments_slot_id"
    )


def downgrade() -> None:
    """Downgrade schema."""

    # Create a temporary unique index.
    op.create_index(
        "ix_appointments_slot_id_tmp",
        "appointments",
        ["slot_id"],
        unique=True,
    )

    # Remove the current non-unique index.
    op.drop_index(
        "ix_appointments_slot_id",
        table_name="appointments",
    )

    # Rename the temporary unique index back.
    op.execute(
        "ALTER TABLE appointments "
        "RENAME INDEX ix_appointments_slot_id_tmp "
        "TO ix_appointments_slot_id"
    )