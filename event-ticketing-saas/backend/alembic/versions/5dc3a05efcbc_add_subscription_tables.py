"""add subscription tables

Revision ID: 5dc3a05efcbc
Revises: f6d4f75871ce
Create Date: 2026-08-10 14:41:39.376411

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "5dc3a05efcbc"
down_revision: Union[str, Sequence[str], None] = "f6d4f75871ce"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # =========================================
    # SUBSCRIPTION PLANS
    # =========================================

    op.create_table(
        "subscription_plans",

        sa.Column(
            "id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "name",
            sa.String(length=100),
            nullable=False
        ),

        sa.Column(
            "description",
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            "price",
            sa.Float(),
            nullable=False
        ),

        sa.Column(
            "duration_days",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "max_events",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "status",
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            "is_active",
            sa.Boolean(),
            nullable=False
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_subscription_plans_id",
        "subscription_plans",
        ["id"],
        unique=False
    )

    # =========================================
    # ORGANIZER SUBSCRIPTIONS
    # =========================================

    op.create_table(
        "organizer_subscriptions",

        sa.Column(
            "id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "organizer_id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "plan_id",
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            "start_date",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "end_date",
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            "status",
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            "created_at",
            sa.DateTime(),
            server_default=sa.text("now()"),
            nullable=True
        ),

        sa.ForeignKeyConstraint(
            ["organizer_id"],
            ["users.id"]
        ),

        sa.ForeignKeyConstraint(
            ["plan_id"],
            ["subscription_plans.id"]
        ),

        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        "ix_organizer_subscriptions_id",
        "organizer_subscriptions",
        ["id"],
        unique=False
    )


def downgrade() -> None:
    """Downgrade schema."""

    # =========================================
    # REMOVE ORGANIZER SUBSCRIPTIONS
    # =========================================

    op.drop_index(
        "ix_organizer_subscriptions_id",
        table_name="organizer_subscriptions"
    )

    op.drop_table(
        "organizer_subscriptions"
    )

    # =========================================
    # REMOVE SUBSCRIPTION PLANS
    # =========================================

    op.drop_index(
        "ix_subscription_plans_id",
        table_name="subscription_plans"
    )

    op.drop_table(
        "subscription_plans"
    )