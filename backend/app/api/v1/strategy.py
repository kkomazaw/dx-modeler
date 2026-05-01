"""
Digital Strategy API endpoints
"""
from fastapi import APIRouter, Depends, Query, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from uuid import UUID

from app.infrastructure.database.database import get_db
from app.services.auth_service import AuthService
from app.services.strategy_service import StrategyService
from app.schemas.strategy import StrategyCreate, StrategyUpdate, StrategyResponse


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


@router.post("", response_model=StrategyResponse, status_code=status.HTTP_201_CREATED)
async def create_strategy(
    strategy_data: StrategyCreate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Create a new digital strategy

    Requires authentication
    """
    service = StrategyService(db)
    strategy = await service.create(strategy_data, user_id)

    return StrategyResponse.model_validate(strategy)


@router.get("", response_model=List[StrategyResponse])
async def list_strategies(
    organization_id: Optional[UUID] = Query(None),
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    List digital strategies

    Optional filters:
    - **organization_id**: Filter by organization
    - **status**: Filter by status (draft, active, archived)
    - **skip**: Number of records to skip (pagination)
    - **limit**: Max number of records to return

    Requires authentication
    """
    service = StrategyService(db)
    strategies = await service.list(
        organization_id=organization_id,
        status=status,
        skip=skip,
        limit=limit
    )

    return [StrategyResponse.model_validate(s) for s in strategies]


@router.get("/{strategy_id}", response_model=StrategyResponse)
async def get_strategy(
    strategy_id: UUID,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Get strategy by ID

    Requires authentication
    """
    service = StrategyService(db)
    strategy = await service.get(strategy_id)

    return StrategyResponse.model_validate(strategy)


@router.put("/{strategy_id}", response_model=StrategyResponse)
async def update_strategy(
    strategy_id: UUID,
    strategy_data: StrategyUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Update strategy

    Requires authentication
    """
    service = StrategyService(db)
    strategy = await service.update(strategy_id, strategy_data)

    return StrategyResponse.model_validate(strategy)


@router.delete("/{strategy_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_strategy(
    strategy_id: UUID,
    db: AsyncSession = Depends(get_db),
    user_id: UUID = Depends(get_current_user_id)
):
    """
    Delete strategy

    Requires authentication
    """
    service = StrategyService(db)
    await service.delete(strategy_id)

    return None
