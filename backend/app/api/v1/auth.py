"""
Authentication API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.database import get_db
from app.services.auth_service import AuthService
from app.schemas.auth import LoginRequest, TokenResponse, TokenRefreshRequest
from app.schemas.user import UserCreate, UserResponse
from app.core.exceptions import DXModelerException


router = APIRouter()
security = HTTPBearer()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user

    - **email**: User email (must be unique)
    - **full_name**: User's full name
    - **password**: User password (min 8 characters)
    - **username**: Optional username
    """
    auth_service = AuthService(db)
    user = await auth_service.register(user_data)

    return UserResponse.model_validate(user)


@router.post("/login", response_model=TokenResponse)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Login and get access tokens

    - **email**: User email
    - **password**: User password

    Returns access_token and refresh_token
    """
    auth_service = AuthService(db)
    tokens = await auth_service.login(login_data)

    return tokens


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    refresh_request: TokenRefreshRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Refresh access token using refresh token

    - **refresh_token**: Valid refresh token

    Returns new access_token and refresh_token
    """
    auth_service = AuthService(db)
    tokens = await auth_service.refresh_token(refresh_request.refresh_token)

    return tokens


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current authenticated user information

    Requires: Bearer token in Authorization header
    """
    auth_service = AuthService(db)
    user = await auth_service.get_current_user(credentials.credentials)

    return UserResponse.model_validate(user)


@router.post("/logout")
async def logout():
    """
    Logout (client should discard tokens)

    Note: Since we're using stateless JWT, actual logout happens client-side
    by discarding the tokens. This endpoint is provided for consistency.
    """
    return {
        "success": True,
        "data": {
            "message": "Logged out successfully"
        }
    }
