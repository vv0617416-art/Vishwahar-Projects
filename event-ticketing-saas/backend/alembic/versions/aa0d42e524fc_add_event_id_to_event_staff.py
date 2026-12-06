"""add event_id to event_staff

Revision ID: aa0d42e524fc
Revises: 07db73b10e56
Create Date: 2026-08-07 11:45:30.430004

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql


# revision identifiers, used by Alembic
revision: str = "aa0d42e524fc"

down_revision: Union[str, Sequence[str], None] = "07db73b10e56"

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    bind = op.get_bind()
    inspector = sa.inspect(bind)

    # =====================================================
    # EVENT STAFF - event_id
    # =====================================================

    event_staff_columns = [
        column["name"]
        for column in inspector.get_columns("event_staff")
    ]

    # Add event_id only if it does not already exist
    if "event_id" not in event_staff_columns:

        op.add_column(
            "event_staff",
            sa.Column(
                "event_id",
                sa.Integer(),
                nullable=False
            )
        )

    # =====================================================
    # EVENT STAFF - Foreign Key
    # =====================================================

    foreign_keys = inspector.get_foreign_keys("event_staff")

    event_id_fk_exists = any(
        fk.get("constrained_columns") == ["event_id"]
        and fk.get("referred_table") == "events"
        for fk in foreign_keys
    )

    if not event_id_fk_exists:

        op.create_foreign_key(
            "fk_event_staff_event_id",
            "event_staff",
            "events",
            ["event_id"],
            ["id"]
        )

    # =====================================================
    # PAYMENTS - stripe_payment_id NOT NULL
    # =====================================================

    op.alter_column(
        "payments",
        "stripe_payment_id",
        existing_type=mysql.VARCHAR(length=255),
        nullable=False
    )

    # =====================================================
    # IMPORTANT
    # =====================================================
    #
    # Do NOT drop payments.booking_id index.
    #
    # MySQL needs this index for the foreign key
    # between payments.booking_id and bookings.id.
    #
    # =====================================================


def downgrade() -> None:
    """Downgrade schema."""

    bind = op.get_bind()
    inspector = sa.inspect(bind)

    # =====================================================
    # PAYMENTS - stripe_payment_id nullable
    # =====================================================

    op.alter_column(
        "payments",
        "stripe_payment_id",
        existing_type=mysql.VARCHAR(length=255),
        nullable=True
    )

    # =====================================================
    # EVENT STAFF - Foreign Key
    # =====================================================

    foreign_keys = inspector.get_foreign_keys("event_staff")

    event_id_fk = None

    for fk in foreign_keys:

        if (
            fk.get("constrained_columns") == ["event_id"]
            and fk.get("referred_table") == "events"
        ):
            event_id_fk = fk
            break

    if event_id_fk:

        constraint_name = event_id_fk.get("name")

        if constraint_name:

            op.drop_constraint(
                constraint_name,
                "event_staff",
                type_="foreignkey"
            )

    # =====================================================
    # EVENT STAFF - event_id
    # =====================================================

    event_staff_columns = [
        column["name"]
        for column in inspector.get_columns("event_staff")
    ]

    if "event_id" in event_staff_columns:

        op.drop_column(
            "event_staff",
            "event_id"
        )