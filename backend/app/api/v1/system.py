"""
System API Endpoints

API endpoints for system portfolio management.
"""
from typing import Annotated, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer
from fastapi.security.http import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas.system import (
    SystemCreate,
    SystemUpdate,
    SystemResponse,
    SystemListResponse,
    InitiativeAssignmentRequest,
    InitiativeAssignmentResponse,
    PortfolioAnalysisResponse,
    TechnicalDebtScoreRequest,
    TechnicalDebtScoreResponse,
)
from app.services.system_service import SystemService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.domain.entities.system import (
    SystemType,
    HostingType,
    BusinessCriticality,
    ModernizationRecommendation,
)
from app.infrastructure.database.database import get_db
from app.core.logging import logger
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter(tags=["Systems"])
security = HTTPBearer()


# Dependency: Get current user
async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]
) -> User:
    """Get current authenticated user"""
    auth_service = AuthService()
    user = await auth_service.get_current_user(credentials.credentials)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    return user


# System CRUD endpoints

@router.post("/systems", response_model=SystemResponse, status_code=status.HTTP_201_CREATED)
async def create_system(
    system_data: SystemCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new system"""
    try:
        service = SystemService(db)
        system = await service.create_system(system_data)
        return system
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create system failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create system"
        )


@router.get("/systems", response_model=SystemListResponse)
async def list_systems(
    organization_id: UUID,
    system_type: Optional[SystemType] = None,
    hosting_type: Optional[HostingType] = None,
    business_criticality: Optional[BusinessCriticality] = None,
    modernization_recommendation: Optional[ModernizationRecommendation] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List systems with filters"""
    try:
        service = SystemService(db)
        systems, total = await service.list_systems(
            organization_id=organization_id,
            system_type=system_type,
            hosting_type=hosting_type,
            business_criticality=business_criticality,
            modernization_recommendation=modernization_recommendation,
            skip=skip,
            limit=limit
        )
        return SystemListResponse(systems=systems, total=total)
    except Exception as e:
        logger.error(f"List systems failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list systems"
        )


@router.get("/systems/{system_id}", response_model=SystemResponse)
async def get_system(
    system_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get system by ID"""
    try:
        service = SystemService(db)
        system = await service.get_system(system_id)
        return system
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get system failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get system"
        )


@router.put("/systems/{system_id}", response_model=SystemResponse)
async def update_system(
    system_id: UUID,
    system_data: SystemUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update system"""
    try:
        service = SystemService(db)
        system = await service.update_system(system_id, system_data)
        return system
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update system failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update system"
        )


@router.delete("/systems/{system_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_system(
    system_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete system"""
    try:
        service = SystemService(db)
        await service.delete_system(system_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete system failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete system"
        )


# Initiative assignment endpoints

@router.post("/systems/{system_id}/initiatives", response_model=InitiativeAssignmentResponse)
async def assign_initiatives_to_system(
    system_id: UUID,
    assignment_request: InitiativeAssignmentRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Assign initiatives to system"""
    try:
        service = SystemService(db)
        result = await service.assign_initiatives(
            system_id,
            assignment_request.initiative_ids,
            assignment_request.impact_descriptions
        )
        return InitiativeAssignmentResponse(**result)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Assign initiatives failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to assign initiatives"
        )


@router.delete("/systems/{system_id}/initiatives/{initiative_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unassign_initiative_from_system(
    system_id: UUID,
    initiative_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Unassign initiative from system"""
    try:
        service = SystemService(db)
        await service.unassign_initiative(system_id, initiative_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Unassign initiative failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to unassign initiative"
        )


# Portfolio analysis endpoint

@router.get("/systems/portfolio/analysis", response_model=PortfolioAnalysisResponse)
async def get_portfolio_analysis(
    organization_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get portfolio analysis for organization"""
    try:
        service = SystemService(db)
        analysis = await service.analyze_portfolio(organization_id)
        return PortfolioAnalysisResponse(**analysis)
    except Exception as e:
        logger.error(f"Portfolio analysis failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze portfolio"
        )


# Technical debt scoring endpoint

@router.post("/systems/{system_id}/technical-debt-score", response_model=TechnicalDebtScoreResponse)
async def calculate_technical_debt_score(
    system_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Calculate technical debt score for system"""
    try:
        service = SystemService(db)
        result = await service.calculate_technical_debt_score(system_id)
        return TechnicalDebtScoreResponse(**result)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Calculate technical debt score failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to calculate technical debt score"
        )
