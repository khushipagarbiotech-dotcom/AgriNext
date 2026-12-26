
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field, field_validator

from . import config, db

router = APIRouter(prefix="/api/auth", tags=["authentication"])
password_hash = PasswordHash.recommended()
bearer = HTTPBearer()


class RegisterIn(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    institution: str = Field(min_length=2, max_length=200)
    research_field: str = Field(min_length=2, max_length=150)

    @field_validator("name", "institution", "research_field")
    @classmethod
    def strip_text(cls, value: str):
        return value.strip()


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class VerifyEmailIn(BaseModel):
    token: str = Field(min_length=20, max_length=200)


def create_access_token(user_id: int, email: str) -> str:
    if not config.JWT_SECRET_KEY:
        raise RuntimeError("JWT_SECRET_KEY is not configured.")

    expires = datetime.now(timezone.utc) + timedelta(
        minutes=config.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload = {"sub": str(user_id), "email": email, "exp": expires}
    return jwt.encode(
        payload, config.JWT_SECRET_KEY, algorithm=config.JWT_ALGORITHM
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            config.JWT_SECRET_KEY,
            algorithms=[config.JWT_ALGORITHM],
        )
        user_id = int(payload["sub"])
    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid or expired token.")

    with db.conn() as c:
        user = c.execute(
            """SELECT id, name, email, institution, research_field,
                      is_verified, role, created_at
               FROM users WHERE id = ?""",
            (user_id,),
        ).fetchone()

    if user is None:
        raise HTTPException(status_code=401, detail="Account not found.")

    return dict(user)


@router.post("/register", status_code=201)
def register(body: RegisterIn):
    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    expires_at = (
        datetime.now(timezone.utc) + timedelta(minutes=30)
    ).isoformat()

    with db.conn() as c:
        existing = c.execute(
            "SELECT id FROM users WHERE email = ? COLLATE NOCASE",
            (str(body.email),),
        ).fetchone()

        if existing:
            raise HTTPException(status_code=409, detail="Email already registered.")

        cursor = c.execute(
            """INSERT INTO users
               (name, email, password_hash, institution, research_field)
               VALUES (?, ?, ?, ?, ?)""",
            (
                body.name,
                str(body.email).lower(),
                password_hash.hash(body.password),
                body.institution,
                body.research_field,
            ),
        )
        user_id = cursor.lastrowid

        c.execute(
            """INSERT INTO email_verification_tokens
               (user_id, token_hash, expires_at)
               VALUES (?, ?, ?)""",
            (user_id, token_hash, expires_at),
        )

    response = {
        "message": "Registration successful. Please verify your email.",
        "user_id": user_id,
        "email_verification_required": True,
    }

    if os.getenv("EMAIL_VERIFICATION_DEV_MODE", "").lower() == "true":
        response["verification_token"] = token

    return response


@router.post("/verify-email")
def verify_email(body: VerifyEmailIn):
    token_hash = hashlib.sha256(body.token.encode()).hexdigest()

    with db.conn() as c:
        record = c.execute(
            """SELECT user_id, expires_at
               FROM email_verification_tokens
               WHERE token_hash = ?""",
            (token_hash,),
        ).fetchone()

        if record is None:
            raise HTTPException(
                status_code=400,
                detail="Invalid or already used verification token.",
            )

        expires_at = datetime.fromisoformat(record["expires_at"])

        if expires_at <= datetime.now(timezone.utc):
            c.execute(
                "DELETE FROM email_verification_tokens WHERE user_id = ?",
                (record["user_id"],),
            )
            raise HTTPException(
                status_code=400,
                detail="Verification token has expired. Please request a new one.",
            )

        c.execute(
            "UPDATE users SET is_verified = 1 WHERE id = ?",
            (record["user_id"],),
        )
        c.execute(
            "DELETE FROM email_verification_tokens WHERE user_id = ?",
            (record["user_id"],),
        )

    return {"message": "Email verified successfully. You can now log in."}


@router.post("/login")
def login(body: LoginIn):
    with db.conn() as c:
        user = c.execute(
            """SELECT id, email, password_hash, is_verified
               FROM users WHERE email = ? COLLATE NOCASE""",
            (str(body.email),),
        ).fetchone()

    if user is None or not password_hash.verify(
        body.password, user["password_hash"]
    ):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    if not user["is_verified"]:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email before logging in.",
        )

    token = create_access_token(user["id"], user["email"])
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
def my_profile(user: dict = Depends(get_current_user)):
    return user
