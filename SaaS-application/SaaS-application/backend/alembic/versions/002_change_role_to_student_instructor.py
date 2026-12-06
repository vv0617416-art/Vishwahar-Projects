"""Change user role from admin/user to instructor/student

Revision ID: 002
Revises: 001
Create Date: 2026-05-22 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = '002'
down_revision = '001'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Existing 'user' role → 'student'
    op.execute("UPDATE users SET role = 'student' WHERE role = 'user'")
    # Existing 'admin' role → 'instructor'  (admin users become instructors)
    op.execute("UPDATE users SET role = 'instructor' WHERE role = 'admin'")
    # Column default மாத்துறோம்
    op.alter_column('users', 'role',
        existing_type=sa.String(20),
        server_default='student',
    )


def downgrade() -> None:
    op.execute("UPDATE users SET role = 'user' WHERE role = 'student'")
    op.execute("UPDATE users SET role = 'admin' WHERE role = 'instructor'")
    op.alter_column('users', 'role',
        existing_type=sa.String(20),
        server_default='user',
    )
