"""Add lessons table

Revision ID: 003
Revises: 002
Create Date: 2026-05-22 00:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = '003'
down_revision = '002'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'lessons',
        sa.Column('id',          sa.Integer(),     primary_key=True, index=True),
        sa.Column('course_id',   sa.Integer(),     sa.ForeignKey('courses.id', ondelete='CASCADE'), nullable=False),
        sa.Column('title',       sa.String(255),   nullable=False),
        sa.Column('description', sa.Text(),        nullable=True),
        sa.Column('video_url',   sa.String(1000),  nullable=True),
        sa.Column('order',       sa.Integer(),     server_default='0'),
        sa.Column('is_free',     sa.Boolean(),     server_default='false'),
        sa.Column('created_at',  sa.DateTime(),    server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table('lessons')
