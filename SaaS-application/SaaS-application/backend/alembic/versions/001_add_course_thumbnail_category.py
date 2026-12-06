"""add thumbnail_url and category to courses

Revision ID: 001
Revises: 
Create Date: 2025-01-01 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('courses', sa.Column('thumbnail_url', sa.String(500), nullable=True))
    op.add_column('courses', sa.Column('category', sa.String(100), nullable=True))


def downgrade() -> None:
    op.drop_column('courses', 'category')
    op.drop_column('courses', 'thumbnail_url')
