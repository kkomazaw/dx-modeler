"""
Initiative API Schemas

Pydantic models for Initiative, Epic, and User Story.
"""
from typing import Optional, List, Dict, Any
from datetime import date
from decimal import Decimal
from uuid import UUID
from pydantic import BaseModel, Field

from app.domain.entities.initiative import InitiativeStatus, InitiativePriority
from app.domain.entities.epic import EpicStatus
from app.domain.entities.user_story import UserStoryStatus, UserStoryPriority


# Initiative schemas

class InitiativeBase(BaseModel):
    """Base initiative schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    business_value: str = Field(..., min_length=1)
    status: InitiativeStatus = InitiativeStatus.PLANNED
    priority: InitiativePriority = InitiativePriority.MEDIUM
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    budget_allocated: Optional[Decimal] = None
    estimated_effort_weeks: Optional[int] = Field(None, ge=0)
    success_criteria: Optional[List[str]] = None
    risks: Optional[List[str]] = None
    dependencies: Optional[List[UUID]] = None
    tags: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None


class InitiativeCreate(InitiativeBase):
    """Initiative creation schema"""
    organization_id: UUID
    strategy_id: Optional[UUID] = None
    okr_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None


class InitiativeUpdate(BaseModel):
    """Initiative update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    business_value: Optional[str] = Field(None, min_length=1)
    status: Optional[InitiativeStatus] = None
    priority: Optional[InitiativePriority] = None
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    actual_completion_date: Optional[date] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    budget_allocated: Optional[Decimal] = None
    budget_spent: Optional[Decimal] = None
    estimated_effort_weeks: Optional[int] = Field(None, ge=0)
    actual_effort_weeks: Optional[int] = Field(None, ge=0)
    success_criteria: Optional[List[str]] = None
    risks: Optional[List[str]] = None
    dependencies: Optional[List[UUID]] = None
    tags: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    strategy_id: Optional[UUID] = None
    okr_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None


class InitiativeResponse(InitiativeBase):
    """Initiative response schema"""
    id: UUID
    organization_id: UUID
    strategy_id: Optional[UUID] = None
    okr_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    progress: int
    budget_spent: Decimal
    actual_effort_weeks: Optional[int] = None
    actual_completion_date: Optional[date] = None
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


# Epic schemas

class EpicBase(BaseModel):
    """Base epic schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    acceptance_criteria: Optional[str] = None
    status: EpicStatus = EpicStatus.BACKLOG
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    priority: int = Field(0, description="Higher number = higher priority")
    order_index: int = Field(0, description="Manual ordering within initiative")
    labels: Optional[List[str]] = None
    technical_notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class EpicCreate(EpicBase):
    """Epic creation schema"""
    initiative_id: UUID
    owner_id: Optional[UUID] = None


class EpicUpdate(BaseModel):
    """Epic update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    acceptance_criteria: Optional[str] = None
    status: Optional[EpicStatus] = None
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    actual_completion_date: Optional[date] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    story_points_total: Optional[int] = Field(None, ge=0)
    story_points_completed: Optional[int] = Field(None, ge=0)
    priority: Optional[int] = None
    order_index: Optional[int] = None
    labels: Optional[List[str]] = None
    technical_notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    owner_id: Optional[UUID] = None


class EpicResponse(EpicBase):
    """Epic response schema"""
    id: UUID
    initiative_id: UUID
    owner_id: Optional[UUID] = None
    progress: int
    story_points_total: int
    story_points_completed: int
    actual_completion_date: Optional[date] = None
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


# User Story schemas

class UserStoryBase(BaseModel):
    """Base user story schema"""
    title: str = Field(..., min_length=1, max_length=200)
    user_type: Optional[str] = Field(None, max_length=100, description="As a ...")
    action: str = Field(..., min_length=1, description="I want to ...")
    benefit: Optional[str] = Field(None, description="So that ...")
    description: Optional[str] = None
    acceptance_criteria: Optional[List[str]] = None
    status: UserStoryStatus = UserStoryStatus.BACKLOG
    priority: UserStoryPriority = UserStoryPriority.MEDIUM
    story_points: Optional[int] = Field(None, ge=0, description="Fibonacci: 1,2,3,5,8,13")
    estimated_hours: Optional[int] = Field(None, ge=0)
    order_index: int = Field(0, description="Manual ordering within epic")
    labels: Optional[List[str]] = None
    technical_notes: Optional[str] = None
    test_notes: Optional[str] = None
    blocked_reason: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class UserStoryCreate(UserStoryBase):
    """User story creation schema"""
    epic_id: UUID
    assignee_id: Optional[UUID] = None


class UserStoryUpdate(BaseModel):
    """User story update schema"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    user_type: Optional[str] = Field(None, max_length=100)
    action: Optional[str] = Field(None, min_length=1)
    benefit: Optional[str] = None
    description: Optional[str] = None
    acceptance_criteria: Optional[List[str]] = None
    status: Optional[UserStoryStatus] = None
    priority: Optional[UserStoryPriority] = None
    story_points: Optional[int] = Field(None, ge=0)
    estimated_hours: Optional[int] = Field(None, ge=0)
    actual_hours: Optional[int] = Field(None, ge=0)
    start_date: Optional[date] = None
    completion_date: Optional[date] = None
    order_index: Optional[int] = None
    labels: Optional[List[str]] = None
    technical_notes: Optional[str] = None
    test_notes: Optional[str] = None
    blocked_reason: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    assignee_id: Optional[UUID] = None


class UserStoryResponse(UserStoryBase):
    """User story response schema"""
    id: UUID
    epic_id: UUID
    assignee_id: Optional[UUID] = None
    actual_hours: Optional[int] = None
    start_date: Optional[date] = None
    completion_date: Optional[date] = None
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


# List response schemas

class InitiativeListResponse(BaseModel):
    """Initiative list response"""
    initiatives: List[InitiativeResponse]
    total: int


class EpicListResponse(BaseModel):
    """Epic list response"""
    epics: List[EpicResponse]
    total: int


class UserStoryListResponse(BaseModel):
    """User story list response"""
    user_stories: List[UserStoryResponse]
    total: int
