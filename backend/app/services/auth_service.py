"""
Authentication service
"""
from typing import Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.domain.entities.user import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserCreate
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    verify_token
)
from app.core.exceptions import AuthenticationError, ValidationError


class AuthService:
    """Authentication service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def register(self, user_data: UserCreate) -> User:
        """Register a new user"""
        # Check if email already exists
        result = await self.db.execute(
            select(User).where(User.email == user_data.email)
        )
        existing_user = result.scalar_one_or_none()

        if existing_user:
            raise ValidationError(
                message="Email already registered",
                details={"email": user_data.email}
            )

        # Check if username already exists (if provided)
        if user_data.username:
            result = await self.db.execute(
                select(User).where(User.username == user_data.username)
            )
            existing_username = result.scalar_one_or_none()

            if existing_username:
                raise ValidationError(
                    message="Username already taken",
                    details={"username": user_data.username}
                )

        # Create new user
        hashed_password = get_password_hash(user_data.password)
        new_user = User(
            email=user_data.email,
            username=user_data.username,
            full_name=user_data.full_name,
            hashed_password=hashed_password,
            is_active=True,
            is_superuser=False,
        )

        self.db.add(new_user)
        await self.db.flush()
        await self.db.refresh(new_user)

        return new_user

    async def login(self, login_data: LoginRequest) -> TokenResponse:
        """Login user and return tokens"""
        # Find user by email
        result = await self.db.execute(
            select(User).where(User.email == login_data.email)
        )
        user = result.scalar_one_or_none()

        # Verify user and password
        if not user or not user.hashed_password:
            raise AuthenticationError(message="Invalid email or password")

        if not verify_password(login_data.password, user.hashed_password):
            raise AuthenticationError(message="Invalid email or password")

        if not user.is_active:
            raise AuthenticationError(message="User account is inactive")

        # Create tokens
        token_data = {
            "sub": str(user.id),
            "email": user.email,
        }

        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token(token_data)

        # Update last login
        from datetime import datetime
        user.last_login = datetime.utcnow()
        await self.db.flush()

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer"
        )

    async def refresh_token(self, refresh_token: str) -> TokenResponse:
        """Refresh access token using refresh token"""
        # Verify refresh token
        payload = verify_token(refresh_token)

        if not payload or payload.get("type") != "refresh":
            raise AuthenticationError(message="Invalid refresh token")

        # Get user
        user_id = payload.get("sub")
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()

        if not user or not user.is_active:
            raise AuthenticationError(message="User not found or inactive")

        # Create new tokens
        token_data = {
            "sub": str(user.id),
            "email": user.email,
        }

        access_token = create_access_token(token_data)
        new_refresh_token = create_refresh_token(token_data)

        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
            token_type="bearer"
        )

    async def get_current_user(self, token: str) -> User:
        """Get current user from access token"""
        # Verify token
        payload = verify_token(token)

        if not payload or payload.get("type") != "access":
            raise AuthenticationError(message="Invalid access token")

        # Get user
        user_id = payload.get("sub")
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise AuthenticationError(message="User not found")

        if not user.is_active:
            raise AuthenticationError(message="User account is inactive")

        return user
