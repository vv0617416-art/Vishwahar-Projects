"""add ticket type to bookings

Revision ID: f6d4f75871ce
Revises: aa0d42e524fc
Create Date: 2026-08-10

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# =========================================================
# Revision
# =========================================================

revision: str = "f6d4f75871ce"

down_revision: Union[str, Sequence[str], None] = "aa0d42e524fc"

branch_labels: Union[str, Sequence[str], None] = None

depends_on: Union[str, Sequence[str], None] = None


# =========================================================
# UPGRADE
# =========================================================

def upgrade() -> None:
    """Upgrade schema."""

    bind = op.get_bind()
    inspector = sa.inspect(bind)

    # =====================================================
    # STEP 1
    # Check whether ticket_type_id already exists
    # =====================================================

    booking_columns = [
        column["name"]
        for column in inspector.get_columns("bookings")
    ]

    if "ticket_type_id" not in booking_columns:

        op.add_column(
            "bookings",
            sa.Column(
                "ticket_type_id",
                sa.Integer(),
                nullable=True
            )
        )

    # =====================================================
    # STEP 2
    # Fill old bookings
    #
    # For each booking, find the first ticket type
    # belonging to the same event.
    # =====================================================

    op.execute(
        """
        UPDATE bookings b
        INNER JOIN (
            SELECT
                event_id,
                MIN(id) AS ticket_type_id
            FROM ticket_types
            GROUP BY event_id
        ) tt
        ON b.event_id = tt.event_id
        SET b.ticket_type_id = tt.ticket_type_id
        WHERE b.ticket_type_id IS NULL
        """
    )

    # =====================================================
    # STEP 3
    # Check for bookings that still have NULL
    # =====================================================

    result = bind.execute(
        sa.text(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE ticket_type_id IS NULL
            """
        )
    )

    remaining = result.scalar()

    if remaining and remaining > 0:

        raise RuntimeError(
            "Some existing bookings do not have a matching "
            "ticket type for their event. Please create a "
            "ticket type for those events and run "
            "alembic upgrade head again."
        )

    # =====================================================
    # STEP 4
    # Make ticket_type_id NOT NULL
    # =====================================================

    inspector = sa.inspect(bind)

    booking_columns = inspector.get_columns("bookings")

    ticket_type_column = next(
        column
        for column in booking_columns
        if column["name"] == "ticket_type_id"
    )

    if ticket_type_column["nullable"]:

        op.alter_column(
            "bookings",
            "ticket_type_id",
            existing_type=sa.Integer(),
            nullable=False
        )

    # =====================================================
    # STEP 5
    # Check whether foreign key already exists
    # =====================================================

    inspector = sa.inspect(bind)

    foreign_keys = inspector.get_foreign_keys("bookings")

    fk_exists = any(
        fk.get("constrained_columns") == ["ticket_type_id"]
        and fk.get("referred_table") == "ticket_types"
        for fk in foreign_keys
    )

    # =====================================================
    # STEP 6
    # Create foreign key if missing
    # =====================================================

    if not fk_exists:

        op.create_foreign_key(
            "fk_bookings_ticket_type_id",
            "bookings",
            "ticket_types",
            ["ticket_type_id"],
            ["id"]
        )


# =========================================================
# DOWNGRADE
# =========================================================

def downgrade() -> None:
    """Downgrade schema."""

    bind = op.get_bind()

    inspector = sa.inspect(bind)

    # =====================================================
    # Remove foreign key if it exists
    # =====================================================

    foreign_keys = inspector.get_foreign_keys("bookings")

    for fk in foreign_keys:

        if (
            fk.get("constrained_columns") == ["ticket_type_id"]
            and fk.get("referred_table") == "ticket_types"
        ):

            constraint_name = fk.get("name")

            if constraint_name:

                op.drop_constraint(
                    constraint_name,
                    "bookings",
                    type_="foreignkey"
                )

    # =====================================================
    # Remove column if it exists
    # =====================================================

    inspector = sa.inspect(bind)

    booking_columns = [
        column["name"]
        for column in inspector.get_columns("bookings")
    ]

    if "ticket_type_id" in booking_columns:

        op.drop_column(
            "bookings",
            "ticket_type_id"
        )