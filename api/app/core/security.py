import base64
import binascii
import hashlib
import hmac
import os
import secrets
import struct
import time

COMMON_PASSWORDS = frozenset(
    {
        "password1234567",
        "123456789012345",
        "qwertyuiop12345",
        "letmein12345678",
        "cloudswift12345",
        "welcome12345678",
        "admin1234567890",
    }
)


def ensure_utc(dt):
    """Attach UTC tzinfo when a driver (such as SQLite) returns a naive datetime."""
    from datetime import UTC

    if dt is None:
        return None
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt


def hash_password(password: str) -> str:
    """Hash a password with scrypt and a random 16-byte salt."""
    salt = os.urandom(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return f"scrypt${salt.hex()}${digest.hex()}"


def verify_password(password: str, encoded: str | None) -> bool:
    """Verify a plaintext password against a stored scrypt hash."""
    if not encoded or not encoded.startswith("scrypt$"):
        return False
    parts = encoded.split("$")
    if len(parts) != 3:
        return False
    try:
        salt = bytes.fromhex(parts[1])
        expected = bytes.fromhex(parts[2])
    except ValueError:
        return False
    actual = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return hmac.compare_digest(actual, expected)


def validate_new_password(new_password: str, current_password: str, email: str) -> str | None:
    """Return an error message if the new password violates policy, else None."""
    if len(new_password) < 15 or len(new_password) > 128:
        return "Password must be between 15 and 128 characters"
    if not any(ch.isupper() for ch in new_password):
        return "Password must include at least one capital letter"
    if new_password == current_password:
        return "New password must differ from the current password"
    local_part = email.split("@", 1)[0].strip().lower()
    if len(local_part) >= 3 and local_part in new_password.lower():
        return "Password cannot contain your email name"
    if new_password.strip().lower() in COMMON_PASSWORDS:
        return "Password is too common"
    return None


def generate_token() -> str:
    """Generate a high-entropy opaque bearer token."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """Hash a bearer token with SHA-256 for storage and lookup."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def verify_totp(secret_b32: str, code: str, *, timestamp: float | None = None) -> bool:
    """Verify a 6-digit RFC 6238 TOTP code with a +/- 1 step (30s) window."""
    if not code or not code.isdigit() or len(code) != 6:
        return False
    try:
        padded = secret_b32.strip().upper()
        padded += "=" * (-len(padded) % 8)
        key = base64.b32decode(padded)
    except (binascii.Error, ValueError):
        return False

    now = int(timestamp if timestamp is not None else time.time())
    counter = now // 30
    for offset in (-1, 0, 1):
        msg = struct.pack(">Q", counter + offset)
        digest = hmac.new(key, msg, hashlib.sha1).digest()
        pos = digest[-1] & 0x0F
        otp = (struct.unpack(">I", digest[pos : pos + 4])[0] & 0x7FFFFFFF) % 1_000_000
        if hmac.compare_digest(f"{otp:06d}", code):
            return True
    return False
