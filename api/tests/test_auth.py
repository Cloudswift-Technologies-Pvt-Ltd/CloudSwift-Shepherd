import base64
import hashlib
import hmac
import struct
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Annotated
from uuid import uuid4

import pytest
from fastapi import Depends
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.auth import require_roles
from app.core.db import Base, get_db
from app.core.security import hash_password, hash_token
from app.main import app
from app.models.db import AuthSession, Employee


def _totp_now(secret_b32: str) -> str:
    key = base64.b32decode(secret_b32)
    msg = struct.pack(">Q", int(time.time()) // 30)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    pos = digest[-1] & 0x0F
    otp = (struct.unpack(">I", digest[pos : pos + 4])[0] & 0x7FFFFFFF) % 1_000_000
    return f"{otp:06d}"


@pytest.fixture
def db_client(tmp_path: Path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'auth.db'}", connect_args={"check_same_thread": False}
    )
    Base.metadata.create_all(engine)
    SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def _override_db():
        session = SessionLocal()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = _override_db

    @app.get("/_test/admin-only")
    def _admin_only(_: Annotated[Employee, Depends(require_roles("admin"))]):
        return {"ok": True}

    @app.get("/_test/manager-area")
    def _manager_area(_: Annotated[Employee, Depends(require_roles("admin", "manager"))]):
        return {"ok": True}

    with TestClient(app) as client:
        yield client, SessionLocal

    app.dependency_overrides.clear()
    app.router.routes = [
        r for r in app.router.routes if not getattr(r, "path", "").startswith("/_test/")
    ]


def _seed_user(
    session: Session,
    email: str,
    password: str,
    *,
    role: str = "employee",
    must_change: bool = True,
    totp_secret: str | None = None,
) -> Employee:
    emp = Employee(
        email=email,
        name=email.split("@")[0].title(),
        role=role,
        password_hash=hash_password(password),
        must_change_password=must_change,
        totp_secret=totp_secret,
    )
    session.add(emp)
    session.commit()
    return emp


def test_employee_login_change_password_logout_and_devices(db_client):
    client, SessionLocal = db_client
    with SessionLocal() as db:
        _seed_user(db, "alice@cloudswift.test", "TempPass-123456")

    res = client.post(
        "/v1/auth/login", json={"email": "alice@cloudswift.test", "password": "TempPass-123456"}
    )
    assert res.status_code == 200
    body = res.json()
    assert body["must_change_password"] is True
    assert body["consent_required"] is True
    assert body["policy_version"] == "0.1-draft"
    assert body["role"] == "employee"
    token = body["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Weak passwords rejected
    for bad in [
        "Short1",  # too short
        "all lowercase fifteen",  # no capital
        "TempPass-123456",  # same as temp
        "Alice secret password1",  # contains email name
        "Password1234567",  # common password
    ]:
        weak = client.post(
            "/v1/auth/change-password",
            headers=headers,
            json={"current_password": "TempPass-123456", "new_password": bad},
        )
        assert weak.status_code == 422
        assert weak.json()["error"]["code"] == "weak_password"

    # Valid password change succeeds and revokes old token
    ok = client.post(
        "/v1/auth/change-password",
        headers=headers,
        json={"current_password": "TempPass-123456", "new_password": "Correct Horse Battery 99"},
    )
    assert ok.status_code == 200
    assert client.get("/v1/auth/me", headers=headers).status_code == 401

    # Re-login with new password
    res2 = client.post(
        "/v1/auth/login",
        json={"email": "alice@cloudswift.test", "password": "Correct Horse Battery 99"},
    )
    assert res2.status_code == 200
    assert res2.json()["must_change_password"] is False
    headers2 = {"Authorization": f"Bearer {res2.json()['access_token']}"}

    # Device heartbeat and consent
    device_id = str(uuid4())
    hb = client.post(
        "/v1/devices/heartbeat",
        headers=headers2,
        json={"device_id": device_id, "hostname": "WIN-ALICE", "app_version": "0.1.0"},
    )
    assert hb.status_code == 200
    assert "last_seen_at" in hb.json()

    cs = client.post(
        "/v1/devices/consent",
        headers=headers2,
        json={"device_id": device_id, "accepted": True, "policy_version": "0.1-draft"},
    )
    assert cs.status_code == 200
    assert "consented_at" in cs.json()

    # Next login no longer requires consent
    res3 = client.post(
        "/v1/auth/login",
        json={"email": "alice@cloudswift.test", "password": "Correct Horse Battery 99"},
    )
    assert res3.json()["consent_required"] is False

    # Logout revokes current token
    out = client.post("/v1/auth/logout", headers=headers2)
    assert out.status_code == 204
    assert client.get("/v1/auth/me", headers=headers2).status_code == 401


def test_repeated_wrong_passwords_lock_login(db_client):
    client, SessionLocal = db_client
    with SessionLocal() as db:
        _seed_user(db, "bob@cloudswift.test", "ValidPassword 123", must_change=False)

    for _ in range(4):
        r = client.post(
            "/v1/auth/login", json={"email": "bob@cloudswift.test", "password": "wrong"}
        )
        assert r.status_code == 401
        assert r.json()["error"]["code"] == "invalid_credentials"

    locked = client.post(
        "/v1/auth/login", json={"email": "bob@cloudswift.test", "password": "wrong"}
    )
    assert locked.status_code == 423
    assert locked.json()["error"]["code"] == "account_locked"

    # Even correct password is blocked while locked
    blocked = client.post(
        "/v1/auth/login", json={"email": "bob@cloudswift.test", "password": "ValidPassword 123"}
    )
    assert blocked.status_code == 423


def test_admin_totp_and_role_isolation(db_client):
    client, SessionLocal = db_client
    totp_key = "JBSWY3DPEHPK3PXP"
    with SessionLocal() as db:
        _seed_user(
            db,
            "admin@cloudswift.test",
            "AdminStrongPass 1",
            role="admin",
            must_change=False,
            totp_secret=totp_key,
        )
        _seed_user(db, "mgr@cloudswift.test", "MgrStrongPass 1", role="manager", must_change=False)
        _seed_user(db, "emp@cloudswift.test", "EmpStrongPass 1", role="employee", must_change=False)

    no_code = client.post(
        "/v1/auth/login", json={"email": "admin@cloudswift.test", "password": "AdminStrongPass 1"}
    )
    assert no_code.status_code == 401

    admin_res = client.post(
        "/v1/auth/login",
        json={
            "email": "admin@cloudswift.test",
            "password": "AdminStrongPass 1",
            "totp_code": _totp_now(totp_key),
        },
    )
    assert admin_res.status_code == 200
    admin_hdr = {"Authorization": f"Bearer {admin_res.json()['access_token']}"}

    mgr_res = client.post(
        "/v1/auth/login", json={"email": "mgr@cloudswift.test", "password": "MgrStrongPass 1"}
    )
    mgr_hdr = {"Authorization": f"Bearer {mgr_res.json()['access_token']}"}

    emp_res = client.post(
        "/v1/auth/login", json={"email": "emp@cloudswift.test", "password": "EmpStrongPass 1"}
    )
    emp_hdr = {"Authorization": f"Bearer {emp_res.json()['access_token']}"}

    assert client.get("/_test/admin-only", headers=admin_hdr).status_code == 200
    assert client.get("/_test/admin-only", headers=mgr_hdr).status_code == 403
    assert client.get("/_test/admin-only", headers=emp_hdr).status_code == 403

    assert client.get("/_test/manager-area", headers=mgr_hdr).status_code == 200
    assert client.get("/_test/manager-area", headers=emp_hdr).status_code == 403


def test_expired_token_returns_token_expired(db_client):
    client, SessionLocal = db_client
    with SessionLocal() as db:
        emp = _seed_user(db, "exp@cloudswift.test", "ExpiredUserPass 1", must_change=False)
        db.add(
            AuthSession(
                employee_id=emp.id,
                token_hash=hash_token("expired-token"),
                expires_at=datetime.now(UTC) - timedelta(minutes=1),
            )
        )
        db.commit()

    res = client.get("/v1/auth/me", headers={"Authorization": "Bearer expired-token"})
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "token_expired"


def test_shared_windows_account_same_device_id(db_client):
    client, SessionLocal = db_client
    with SessionLocal() as db:
        _seed_user(db, "emp1@cloudswift.test", "SharedDevicePass 1", must_change=False)
        _seed_user(db, "emp2@cloudswift.test", "SharedDevicePass 2", must_change=False)

    shared_device_id = str(uuid4())

    r1 = client.post(
        "/v1/auth/login",
        json={
            "email": "emp1@cloudswift.test",
            "password": "SharedDevicePass 1",
            "device_id": shared_device_id,
            "hostname": "SHARED-LAPTOP",
        },
    )
    assert r1.status_code == 200
    assert r1.json()["consent_required"] is True
    h1 = {"Authorization": f"Bearer {r1.json()['access_token']}"}
    c1 = client.post(
        "/v1/devices/consent",
        headers=h1,
        json={
            "device_id": shared_device_id,
            "accepted": True,
            "policy_version": "0.1-draft",
            "hostname": "SHARED-LAPTOP",
        },
    )
    assert c1.status_code == 200

    # Second employee on the same Windows account (same device_id) is NOT blocked
    # and still sees consent_required=True for their own account.
    r2 = client.post(
        "/v1/auth/login",
        json={
            "email": "emp2@cloudswift.test",
            "password": "SharedDevicePass 2",
            "device_id": shared_device_id,
            "hostname": "SHARED-LAPTOP",
        },
    )
    assert r2.status_code == 200
    assert r2.json()["consent_required"] is True
    h2 = {"Authorization": f"Bearer {r2.json()['access_token']}"}
    c2 = client.post(
        "/v1/devices/consent",
        headers=h2,
        json={
            "device_id": shared_device_id,
            "accepted": True,
            "policy_version": "0.1-draft",
            "hostname": "SHARED-LAPTOP",
        },
    )
    assert c2.status_code == 200
