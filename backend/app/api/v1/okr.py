"""
OKR API endpoints
"""
from fastapi import APIRouter, Depends, Query, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from app.infrastructure.database.database import get_db
from app.services.auth_service import AuthService
from app.services.okr_service import OKRService
from app.schemas.okr import (
    OKRCreate,
    OKRUpdate,
    OKRResponse,
    KeyResultUpdate,
    KeyResultResponse,
    OKRProgressUpdate
)


router = APIRouter()
security = HTTPBearer()


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> UUID:
    """Dependency to get current user ID"""
    auth_service = AuthService(db)
    user = await auth_service.get_current_user(credentials.credentials)
    return user.id


@router.post("", response_model=OKRResponse, status_code=status.HTTP_201_CREATED)
async def create_okr(
    okr_data: OKRCreate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Create a new OKR with key results

    Requires authentication
    """
    service = OKRService(db)
    okr = await service.create(okr_data, user_id)

    return OKRResponse.model_validate(okr)


@router.get("", response_model=List[OKRResponse])
async def list_okrs(
    strategy_id: Optional[UUID] = Query(None),
    quarter: Optional[str] = Query(None),
    year: Optional[int] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    List OKRs

    Optional filters:
    - **strategy_id**: Filter by strategy
    - **quarter**: Filter by quarter (e.g., 2024-Q1)
    - **year**: Filter by year
    - **skip**: Number of records to skip (pagination)
    - **limit**: Max number of records to return

    Requires authentication
    """
    service = OKRService(db)
    okrs = await service.list(
        strategy_id=strategy_id,
        quarter=quarter,
        year=year,
        skip=skip,
        limit=limit
    )

    return [OKRResponse.model_validate(okr) for okr in okrs]


@router.get("/{okr_id}", response_model=OKRResponse)
async def get_okr(
    okr_id: UUID,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Get OKR by ID

    Requires authentication
    """
    service = OKRService(db)
    okr = await service.get(okr_id)

    return OKRResponse.model_validate(okr)


@router.put("/{okr_id}", response_model=OKRResponse)
async def update_okr(
    okr_id: UUID,
    okr_data: OKRUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Update OKR

    Requires authentication
    """
    service = OKRService(db)
    okr = await service.update(okr_id, okr_data)

    return OKRResponse.model_validate(okr)


@router.put("/key-results/{key_result_id}", response_model=KeyResultResponse)
async def update_key_result(
    key_result_id: UUID,
    kr_data: KeyResultUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Update key result

    Automatically recalculates progress if current_value is updated

    Requires authentication
    """
    service = OKRService(db)
    key_result = await service.update_key_result(key_result_id, kr_data)

    return KeyResultResponse.model_validate(key_result)


@router.post("/progress", response_model=KeyResultResponse)
async def update_progress(
    progress_data: OKRProgressUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Update key result progress

    Simplified endpoint for updating progress value

    Requires authentication
    """
    service = OKRService(db)
    key_result = await service.update_progress(progress_data)

    return KeyResultResponse.model_validate(key_result)


@router.delete("/{okr_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_okr(
    okr_id: UUID,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Delete OKR

    Requires authentication
    """
    service = OKRService(db)
    await service.delete(okr_id)

    return None
