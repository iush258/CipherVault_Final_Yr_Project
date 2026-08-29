from alembic import op
import sqlalchemy as sa

def upgrade():
    op.add_column('users', sa.Column('is_verfied', sa.Boolean(), nullable=True))
    op.execute("UPDATE users SET is_verfied = false WHERE is_verfied IS NULL")
    op.alter_column('users', 'is_verfied', nullable=False)

def downgrade():
    op.drop_column('users', 'is_verfied')