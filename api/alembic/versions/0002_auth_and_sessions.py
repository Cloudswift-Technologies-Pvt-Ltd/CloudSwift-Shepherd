"""Add auth fields on employees, policy_version on devices, and auth_sessions table.

Revision ID: 0002_auth_and_sessions
Revises: 0001_initial
Create Date: 2026-12-29
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0002_auth_and_sessions"
down_revision: str | Sequence[str] | None = "0001_initial"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("employees", sa.Column("password_hash", sa.String(length=255), nullable=True))
    op.add_column(
        "employees",
        sa.Column("must_change_password", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.add_column("employees", sa.Column("totp_secret", sa.String(length=64), nullable=True))
    op.add_column(
        "employees",
        sa.Column("failed_login_attempts", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column("employees", sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True))

    with op.batch_alter_table("devices") as batch_op:
        batch_op.add_column(sa.Column("device_id", sa.Uuid(), nullable=True))
        batch_op.add_column(sa.Column("policy_version", sa.String(length=32), nullable=True))
    op.execute("UPDATE devices SET device_id = id WHERE device_id IS NULL")
    with op.batch_alter_table("devices") as batch_op:
        batch_op.alter_column("device_id", existing_type=sa.Uuid(), nullable=False)
        batch_op.create_index("ix_devices_device_id", ["device_id"])
        batch_op.create_unique_constraint(
            "uq_devices_employee_device", ["employee_id", "device_id"]
        )

    op.create_table(
        "auth_sessions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("employee_id", sa.Uuid(), sa.ForeignKey("employees.id"), nullable=False),
        sa.Column("token_hash", sa.String(length=64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_auth_sessions_employee_id", "auth_sessions", ["employee_id"])
    op.create_index("ix_auth_sessions_token_hash", "auth_sessions", ["token_hash"], unique=True)


def downgrade() -> None:
    op.drop_table("auth_sessions")
    with op.batch_alter_table("devices") as batch_op:
        batch_op.drop_constraint("uq_devices_employee_device", type_="unique")
        batch_op.drop_index("ix_devices_device_id")
        batch_op.drop_column("policy_version")
        batch_op.drop_column("device_id")
    op.drop_column("employees", "locked_until")
    op.drop_column("employees", "failed_login_attempts")
    op.drop_column("employees", "totp_secret")
    op.drop_column("employees", "must_change_password")
    op.drop_column("employees", "password_hash")
