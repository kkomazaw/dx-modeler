"""
Workstream API Endpoints

API endpoints for workstream and team management.
"""
from typing import Annotated, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer
from fastapi.security.http import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas.workstream import (
    TeamCreate,
    TeamUpdate,
    TeamResponse,
    TeamListResponse,
    WorkstreamCreate,
    WorkstreamUpdate,
    WorkstreamResponse,
    WorkstreamListResponse,
    EpicAssignmentRequest,
    EpicAssignmentResponse,
    CapacityPlanningResponse,
)
from app.services.workstream_service import WorkstreamService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.domain.entities.workstream import WorkstreamStatus
from app.infrastructure.database.database import get_db
from app.core.logging import logger
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter(tags=["Workstreams"])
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


# Team endpoints

@router.post("/teams", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    team_data: TeamCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new team"""
    try:
        service = WorkstreamService(db)
        team = await service.create_team(team_data)
        return team
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create team failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create team"
        )


@router.get("/teams", response_model=TeamListResponse)
async def list_teams(
    organization_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List teams for an organization"""
    try:
        service = WorkstreamService(db)
        teams, total = await service.list_teams(
            organization_id=organization_id,
            skip=skip,
            limit=limit
        )
        return TeamListResponse(teams=teams, total=total)
    except Exception as e:
        logger.error(f"List teams failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list teams"
        )


@router.get("/teams/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get team by ID"""
    try:
        service = WorkstreamService(db)
        team = await service.get_team(team_id)
        return team
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get team failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get team"
        )


@router.put("/teams/{team_id}", response_model=TeamResponse)
async def update_team(
    team_id: UUID,
    team_data: TeamUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update team"""
    try:
        service = WorkstreamService(db)
        team = await service.update_team(team_id, team_data)
        return team
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update team failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update team"
        )


@router.delete("/teams/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_team(
    team_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete team"""
    try:
        service = WorkstreamService(db)
        await service.delete_team(team_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete team failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete team"
        )


# Workstream endpoints

@router.post("/workstreams", response_model=WorkstreamResponse, status_code=status.HTTP_201_CREATED)
async def create_workstream(
    workstream_data: WorkstreamCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new workstream"""
    try:
        service = WorkstreamService(db)
        workstream = await service.create_workstream(workstream_data)
        return workstream
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create workstream failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create workstream"
        )


@router.get("/workstreams", response_model=WorkstreamListResponse)
async def list_workstreams(
    organization_id: UUID,
    initiative_id: Optional[UUID] = None,
    team_id: Optional[UUID] = None,
    status_filter: Optional[WorkstreamStatus] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List workstreams with filters"""
    try:
        service = WorkstreamService(db)
        workstreams, total = await service.list_workstreams(
            organization_id=organization_id,
            initiative_id=initiative_id,
            team_id=team_id,
            status=status_filter,
            skip=skip,
            limit=limit
        )
        return WorkstreamListResponse(workstreams=workstreams, total=total)
    except Exception as e:
        logger.error(f"List workstreams failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list workstreams"
        )


@router.get("/workstreams/{workstream_id}", response_model=WorkstreamResponse)
async def get_workstream(
    workstream_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get workstream by ID"""
    try:
        service = WorkstreamService(db)
        workstream = await service.get_workstream(workstream_id)
        return workstream
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get workstream failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get workstream"
        )


@router.put("/workstreams/{workstream_id}", response_model=WorkstreamResponse)
async def update_workstream(
    workstream_id: UUID,
    workstream_data: WorkstreamUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update workstream"""
    try:
        service = WorkstreamService(db)
        workstream = await service.update_workstream(workstream_id, workstream_data)
        return workstream
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update workstream failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update workstream"
        )


@router.delete("/workstreams/{workstream_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_workstream(
    workstream_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete workstream"""
    try:
        service = WorkstreamService(db)
        await service.delete_workstream(workstream_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete workstream failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete workstream"
        )


# Epic assignment endpoints

@router.post("/workstreams/{workstream_id}/epics", response_model=EpicAssignmentResponse)
async def assign_epics_to_workstream(
    workstream_id: UUID,
    assignment_request: EpicAssignmentRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Assign epics to workstream"""
    try:
        service = WorkstreamService(db)
        result = await service.assign_epics(workstream_id, assignment_request.epic_ids)
        return EpicAssignmentResponse(**result)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Assign epics failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to assign epics"
        )


@router.delete("/workstreams/{workstream_id}/epics/{epic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unassign_epic_from_workstream(
    workstream_id: UUID,
    epic_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Unassign epic from workstream"""
    try:
        service = WorkstreamService(db)
        await service.unassign_epic(workstream_id, epic_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Unassign epic failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to unassign epic"
        )


# Capacity planning endpoint

@router.get("/workstreams/{workstream_id}/capacity", response_model=CapacityPlanningResponse)
async def get_capacity_planning(
    workstream_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get capacity planning calculation for workstream"""
    try:
        service = WorkstreamService(db)
        capacity_plan = await service.calculate_capacity_planning(workstream_id)
        return CapacityPlanningResponse(**capacity_plan)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get capacity planning failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get capacity planning"
        )
