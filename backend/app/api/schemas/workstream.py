"""
Workstream and Team API Schemas

Pydantic models for Workstream and Team management.
"""
from typing import Optional, List, Dict, Any
from datetime import date
from uuid import UUID
from pydantic import BaseModel, Field

from app.domain.entities.workstream import WorkstreamStatus


# Team schemas

class TeamBase(BaseModel):
    """Base team schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    capacity_per_sprint: int = Field(20, ge=0, description="Story points per sprint")
    sprint_length_weeks: int = Field(2, ge=1, le=4, description="Sprint length in weeks")
    member_count: int = Field(0, ge=0)
    skills: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None


class TeamCreate(TeamBase):
    """Team creation schema"""
    organization_id: UUID
    team_lead_id: Optional[UUID] = None


class TeamUpdate(BaseModel):
    """Team update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    capacity_per_sprint: Optional[int] = Field(None, ge=0)
    sprint_length_weeks: Optional[int] = Field(None, ge=1, le=4)
    member_count: Optional[int] = Field(None, ge=0)
    skills: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    team_lead_id: Optional[UUID] = None


class TeamResponse(TeamBase):
    """Team response schema"""
    id: UUID
    organization_id: UUID
    team_lead_id: Optional[UUID] = None
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


class TeamListResponse(BaseModel):
    """Team list response"""
    teams: List[TeamResponse]
    total: int


# Workstream schemas

class WorkstreamBase(BaseModel):
    """Base workstream schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    objective: Optional[str] = None
    status: WorkstreamStatus = WorkstreamStatus.PLANNED
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    allocated_capacity: int = Field(0, ge=0, description="Total story points allocated")
    estimated_sprints: Optional[int] = Field(None, ge=0)
    goals: Optional[List[str]] = None
    risks: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None


class WorkstreamCreate(WorkstreamBase):
    """Workstream creation schema"""
    organization_id: UUID
    initiative_id: Optional[UUID] = None
    team_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    epic_ids: Optional[List[UUID]] = Field(None, description="Initial epics to assign")


class WorkstreamUpdate(BaseModel):
    """Workstream update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    objective: Optional[str] = None
    status: Optional[WorkstreamStatus] = None
    start_date: Optional[date] = None
    target_date: Optional[date] = None
    actual_completion_date: Optional[date] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    allocated_capacity: Optional[int] = Field(None, ge=0)
    consumed_capacity: Optional[int] = Field(None, ge=0)
    estimated_sprints: Optional[int] = Field(None, ge=0)
    goals: Optional[List[str]] = None
    risks: Optional[List[str]] = None
    metadata: Optional[Dict[str, Any]] = None
    initiative_id: Optional[UUID] = None
    team_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None


class WorkstreamResponse(WorkstreamBase):
    """Workstream response schema"""
    id: UUID
    organization_id: UUID
    initiative_id: Optional[UUID] = None
    team_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    progress: int
    consumed_capacity: int
    actual_completion_date: Optional[date] = None
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


class WorkstreamListResponse(BaseModel):
    """Workstream list response"""
    workstreams: List[WorkstreamResponse]
    total: int


# Epic assignment schemas

class EpicAssignmentRequest(BaseModel):
    """Request to assign epics to workstream"""
    epic_ids: List[UUID] = Field(..., min_items=1)


class EpicAssignmentResponse(BaseModel):
    """Response after assigning epics"""
    workstream_id: UUID
    assigned_epic_ids: List[UUID]
    total_story_points: int


# Capacity planning schemas

class CapacityPlanningResponse(BaseModel):
    """Capacity planning calculation response"""
    workstream_id: UUID
    team_id: Optional[UUID]
    team_velocity: float  # Story points per week
    allocated_capacity: int
    consumed_capacity: int
    remaining_capacity: int
    capacity_utilization: float  # Percentage
    estimated_sprints: int
    estimated_completion_weeks: float
    is_over_capacity: bool
