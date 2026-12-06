"""create expense management tables

Revision ID: 1293fb3be56f
Revises:
Create Date: 2026-10-06
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "1293fb3be56f"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade database."""

    op.create_table(
        "expense_categories",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("description", sa.String(length=255), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name"),
    )

    op.create_index(
        "ix_expense_categories_id",
        "expense_categories",
        ["id"],
        unique=False,
    )

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("email"),
    )

    op.create_index(
        "ix_users_id",
        "users",
        ["id"],
        unique=False,
    )

    op.create_index(
        "ix_users_email",
        "users",
        ["email"],
        unique=False,
    )

    op.create_index(
        "ix_users_role",
        "users",
        ["role"],
        unique=False,
    )

    op.create_table(
        "expenses",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("expense_number", sa.String(length=50), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=False),
        sa.Column("amount", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("expense_date", sa.Date(), nullable=False),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["expense_categories.id"],
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("expense_number"),
    )

    op.create_index(
        "ix_expenses_id",
        "expenses",
        ["id"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_expense_number",
        "expenses",
        ["expense_number"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_user_id",
        "expenses",
        ["user_id"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_category_id",
        "expenses",
        ["category_id"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_expense_date",
        "expenses",
        ["expense_date"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_status",
        "expenses",
        ["status"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_user_status",
        "expenses",
        ["user_id", "status"],
        unique=False,
    )

    op.create_index(
        "ix_expenses_category_status",
        "expenses",
        ["category_id", "status"],
        unique=False,
    )

    op.create_table(
        "approvals",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("expense_id", sa.Integer(), nullable=False),
        sa.Column("approved_by", sa.Integer(), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("rejection_reason", sa.Text(), nullable=True),
        sa.Column("approved_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(
            ["approved_by"],
            ["users.id"],
        ),
        sa.ForeignKeyConstraint(
            ["expense_id"],
            ["expenses.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("expense_id"),
    )

    op.create_index(
        "ix_approvals_id",
        "approvals",
        ["id"],
        unique=False,
    )

    op.create_index(
        "ix_approvals_expense_id",
        "approvals",
        ["expense_id"],
        unique=False,
    )

    op.create_index(
        "ix_approvals_approved_by",
        "approvals",
        ["approved_by"],
        unique=False,
    )

    op.create_table(
        "payments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("expense_id", sa.Integer(), nullable=False),
        sa.Column("stripe_session_id", sa.String(length=255), nullable=True),
        sa.Column(
            "stripe_payment_intent_id",
            sa.String(length=255),
            nullable=True,
        ),
        sa.Column(
            "amount",
            sa.Numeric(precision=12, scale=2),
            nullable=False,
        ),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["expense_id"],
            ["expenses.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("stripe_session_id"),
        sa.UniqueConstraint("stripe_payment_intent_id"),
        sa.UniqueConstraint("expense_id"),
    )

    op.create_index(
        "ix_payments_id",
        "payments",
        ["id"],
        unique=False,
    )

    op.create_index(
        "ix_payments_expense_id",
        "payments",
        ["expense_id"],
        unique=False,
    )

    op.create_index(
        "ix_payments_status",
        "payments",
        ["status"],
        unique=False,
    )

    op.create_table(
        "receipts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("expense_id", sa.Integer(), nullable=False),
        sa.Column("file_name", sa.String(length=255), nullable=False),
        sa.Column("file_url", sa.String(length=500), nullable=False),
        sa.Column("uploaded_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["expense_id"],
            ["expenses.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("expense_id"),
    )

    op.create_index(
        "ix_receipts_id",
        "receipts",
        ["id"],
        unique=False,
    )

    op.create_index(
        "ix_receipts_expense_id",
        "receipts",
        ["expense_id"],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade database."""

    op.drop_index(
        "ix_receipts_expense_id",
        table_name="receipts",
    )

    op.drop_index(
        "ix_receipts_id",
        table_name="receipts",
    )

    op.drop_table("receipts")

    op.drop_index(
        "ix_payments_status",
        table_name="payments",
    )

    op.drop_index(
        "ix_payments_expense_id",
        table_name="payments",
    )

    op.drop_index(
        "ix_payments_id",
        table_name="payments",
    )

    op.drop_table("payments")

    op.drop_index(
        "ix_approvals_approved_by",
        table_name="approvals",
    )

    op.drop_index(
        "ix_approvals_expense_id",
        table_name="approvals",
    )

    op.drop_index(
        "ix_approvals_id",
        table_name="approvals",
    )

    op.drop_table("approvals")

    op.drop_index(
        "ix_expenses_category_status",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_user_status",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_status",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_expense_date",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_category_id",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_user_id",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_expense_number",
        table_name="expenses",
    )

    op.drop_index(
        "ix_expenses_id",
        table_name="expenses",
    )

    op.drop_table("expenses")

    op.drop_index(
        "ix_users_role",
        table_name="users",
    )

    op.drop_index(
        "ix_users_email",
        table_name="users",
    )

    op.drop_index(
        "ix_users_id",
        table_name="users",
    )

    op.drop_table("users")

    op.drop_index(
        "ix_expense_categories_id",
        table_name="expense_categories",
    )

    op.drop_table("expense_categories")