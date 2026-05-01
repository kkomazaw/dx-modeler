"""
Initiative API Endpoints

API endpoints for initiative, epic, and user story management.
"""
from typing import Annotated, Optional, List, Dict, Any
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer
from fastapi.security.http import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas.initiative import (
    InitiativeCreate,
    InitiativeUpdate,
    InitiativeResponse,
    InitiativeListResponse,
    EpicCreate,
    EpicUpdate,
    EpicResponse,
    EpicListResponse,
    UserStoryCreate,
    UserStoryUpdate,
    UserStoryResponse,
    UserStoryListResponse,
)
from app.services.initiative_service import InitiativeService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.domain.entities.initiative import InitiativeStatus
from app.domain.entities.epic import EpicStatus
from app.domain.entities.user_story import UserStoryStatus
from app.infrastructure.database.database import get_db
from app.core.logging import logger
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter(prefix="/initiatives", tags=["Initiatives"])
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


# Initiative endpoints

@router.post("", response_model=InitiativeResponse, status_code=status.HTTP_201_CREATED)
async def create_initiative(
    initiative_data: InitiativeCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new initiative"""
    try:
        service = InitiativeService(db)
        initiative = await service.create_initiative(initiative_data)
        return initiative
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create initiative failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create initiative"
        )


@router.get("", response_model=InitiativeListResponse)
async def list_initiatives(
    organization_id: UUID,
    strategy_id: Optional[UUID] = None,
    okr_id: Optional[UUID] = None,
    status_filter: Optional[InitiativeStatus] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List initiatives with filters"""
    try:
        service = InitiativeService(db)
        initiatives, total = await service.list_initiatives(
            organization_id=organization_id,
            strategy_id=strategy_id,
            okr_id=okr_id,
            status=status_filter,
            skip=skip,
            limit=limit
        )
        return InitiativeListResponse(initiatives=initiatives, total=total)
    except Exception as e:
        logger.error(f"List initiatives failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list initiatives"
        )


@router.get("/{initiative_id}", response_model=InitiativeResponse)
async def get_initiative(
    initiative_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get initiative by ID"""
    try:
        service = InitiativeService(db)
        initiative = await service.get_initiative(initiative_id)
        return initiative
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get initiative failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get initiative"
        )


@router.put("/{initiative_id}", response_model=InitiativeResponse)
async def update_initiative(
    initiative_id: UUID,
    initiative_data: InitiativeUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update initiative"""
    try:
        service = InitiativeService(db)
        initiative = await service.update_initiative(initiative_id, initiative_data)
        return initiative
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update initiative failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update initiative"
        )


@router.delete("/{initiative_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_initiative(
    initiative_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete initiative"""
    try:
        service = InitiativeService(db)
        await service.delete_initiative(initiative_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete initiative failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete initiative"
        )


# Epic endpoints

@router.post("/{initiative_id}/epics", response_model=EpicResponse, status_code=status.HTTP_201_CREATED)
async def create_epic(
    initiative_id: UUID,
    epic_data: EpicCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new epic"""
    try:
        service = InitiativeService(db)
        epic = await service.create_epic(epic_data)
        return epic
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create epic failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create epic"
        )


@router.get("/{initiative_id}/epics", response_model=EpicListResponse)
async def list_epics(
    initiative_id: UUID,
    status_filter: Optional[EpicStatus] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List epics for an initiative"""
    try:
        service = InitiativeService(db)
        epics, total = await service.list_epics(
            initiative_id=initiative_id,
            status=status_filter,
            skip=skip,
            limit=limit
        )
        return EpicListResponse(epics=epics, total=total)
    except Exception as e:
        logger.error(f"List epics failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list epics"
        )


@router.get("/epics/{epic_id}", response_model=EpicResponse)
async def get_epic(
    epic_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get epic by ID"""
    try:
        service = InitiativeService(db)
        epic = await service.get_epic(epic_id)
        return epic
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get epic failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get epic"
        )


@router.put("/epics/{epic_id}", response_model=EpicResponse)
async def update_epic(
    epic_id: UUID,
    epic_data: EpicUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update epic"""
    try:
        service = InitiativeService(db)
        epic = await service.update_epic(epic_id, epic_data)
        return epic
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update epic failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update epic"
        )


@router.delete("/epics/{epic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_epic(
    epic_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete epic"""
    try:
        service = InitiativeService(db)
        await service.delete_epic(epic_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete epic failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete epic"
        )


# User Story endpoints

@router.post("/epics/{epic_id}/stories", response_model=UserStoryResponse, status_code=status.HTTP_201_CREATED)
async def create_user_story(
    epic_id: UUID,
    story_data: UserStoryCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new user story"""
    try:
        service = InitiativeService(db)
        story = await service.create_user_story(story_data)
        return story
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create user story failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user story"
        )


@router.get("/epics/{epic_id}/stories", response_model=UserStoryListResponse)
async def list_user_stories(
    epic_id: UUID,
    status_filter: Optional[UserStoryStatus] = Query(None, alias="status"),
    assignee_id: Optional[UUID] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List user stories for an epic"""
    try:
        service = InitiativeService(db)
        stories, total = await service.list_user_stories(
            epic_id=epic_id,
            status=status_filter,
            assignee_id=assignee_id,
            skip=skip,
            limit=limit
        )
        return UserStoryListResponse(user_stories=stories, total=total)
    except Exception as e:
        logger.error(f"List user stories failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list user stories"
        )


@router.get("/stories/{story_id}", response_model=UserStoryResponse)
async def get_user_story(
    story_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get user story by ID"""
    try:
        service = InitiativeService(db)
        story = await service.get_user_story(story_id)
        return story
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get user story failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get user story"
        )


@router.put("/stories/{story_id}", response_model=UserStoryResponse)
async def update_user_story(
    story_id: UUID,
    story_data: UserStoryUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update user story"""
    try:
        service = InitiativeService(db)
        story = await service.update_user_story(story_id, story_data)
        return story
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update user story failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user story"
        )


@router.delete("/stories/{story_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user_story(
    story_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete user story"""
    try:
        service = InitiativeService(db)
        await service.delete_user_story(story_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete user story failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete user story"
        )


# Reordering endpoints

@router.post("/{initiative_id}/epics/reorder", response_model=EpicListResponse)
async def reorder_epics(
    initiative_id: UUID,
    epic_order: List[Dict[str, Any]],
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Reorder epics within an initiative"""
    try:
        service = InitiativeService(db)
        epics = await service.reorder_epics(initiative_id, epic_order)
        return EpicListResponse(epics=epics, total=len(epics))
    except Exception as e:
        logger.error(f"Reorder epics failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to reorder epics"
        )


@router.post("/epics/{epic_id}/stories/reorder", response_model=UserStoryListResponse)
async def reorder_user_stories(
    epic_id: UUID,
    story_order: List[Dict[str, Any]],
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Reorder user stories within an epic"""
    try:
        service = InitiativeService(db)
        stories = await service.reorder_user_stories(epic_id, story_order)
        return UserStoryListResponse(user_stories=stories, total=len(stories))
    except Exception as e:
        logger.error(f"Reorder user stories failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to reorder user stories"
        )
