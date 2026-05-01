"""
Member and Skill API Schemas

Pydantic models for member and skill management.
"""
from typing import Optional, List, Dict, Any
from datetime import date
from uuid import UUID
from pydantic import BaseModel, Field, EmailStr

from app.domain.entities.member import (
    MemberRole,
    MemberStatus,
    ProficiencyLevel,
)


# Skill schemas

class SkillBase(BaseModel):
    """Base skill schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    category: str = Field(..., max_length=100)
    is_critical: bool = False
    demand_level: int = Field(0, ge=0, le=100)
    related_skills: Optional[List[UUID]] = None
    learning_resources: Optional[List[Dict[str, str]]] = None
    metadata: Optional[Dict[str, Any]] = None


class SkillCreate(SkillBase):
    """Skill creation schema"""
    organization_id: UUID


class SkillUpdate(BaseModel):
    """Skill update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    category: Optional[str] = Field(None, max_length=100)
    is_critical: Optional[bool] = None
    demand_level: Optional[int] = Field(None, ge=0, le=100)
    related_skills: Optional[List[UUID]] = None
    learning_resources: Optional[List[Dict[str, str]]] = None
    metadata: Optional[Dict[str, Any]] = None


class SkillResponse(SkillBase):
    """Skill response schema"""
    id: UUID
    organization_id: UUID
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


class SkillListResponse(BaseModel):
    """Skill list response"""
    skills: List[SkillResponse]
    total: int


# Member-Skill association schemas

class MemberSkillAssignment(BaseModel):
    """Member-skill assignment"""
    skill_id: UUID
    proficiency_level: ProficiencyLevel = ProficiencyLevel.INTERMEDIATE
    years_of_experience: int = Field(0, ge=0)
    certifications: Optional[List[str]] = None
    last_used_date: Optional[date] = None
    notes: Optional[str] = None


class MemberSkillResponse(BaseModel):
    """Member-skill response with proficiency info"""
    skill: SkillResponse
    proficiency_level: ProficiencyLevel
    years_of_experience: int
    certifications: Optional[List[str]] = None
    last_used_date: Optional[date] = None
    notes: Optional[str] = None


# Member schemas

class MemberBase(BaseModel):
    """Base member schema"""
    full_name: str = Field(..., min_length=1, max_length=200)
    email: EmailStr
    role: MemberRole = MemberRole.DEVELOPER
    status: MemberStatus = MemberStatus.ACTIVE
    job_title: Optional[str] = Field(None, max_length=200)
    department: Optional[str] = Field(None, max_length=200)
    location: Optional[str] = Field(None, max_length=200)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    availability_percentage: int = Field(100, ge=0, le=100)
    cost_per_hour: Optional[float] = Field(None, ge=0)
    cost_currency: str = Field("USD", max_length=3)
    phone: Optional[str] = Field(None, max_length=50)
    timezone: Optional[str] = Field(None, max_length=50)
    bio: Optional[str] = None
    profile_image_url: Optional[str] = Field(None, max_length=500)
    linkedin_url: Optional[str] = Field(None, max_length=500)
    github_url: Optional[str] = Field(None, max_length=500)
    metadata: Optional[Dict[str, Any]] = None


class MemberCreate(MemberBase):
    """Member creation schema"""
    organization_id: UUID
    team_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    skills: Optional[List[MemberSkillAssignment]] = None


class MemberUpdate(BaseModel):
    """Member update schema"""
    full_name: Optional[str] = Field(None, min_length=1, max_length=200)
    email: Optional[EmailStr] = None
    role: Optional[MemberRole] = None
    status: Optional[MemberStatus] = None
    job_title: Optional[str] = Field(None, max_length=200)
    department: Optional[str] = Field(None, max_length=200)
    location: Optional[str] = Field(None, max_length=200)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    availability_percentage: Optional[int] = Field(None, ge=0, le=100)
    cost_per_hour: Optional[float] = Field(None, ge=0)
    cost_currency: Optional[str] = Field(None, max_length=3)
    phone: Optional[str] = Field(None, max_length=50)
    timezone: Optional[str] = Field(None, max_length=50)
    bio: Optional[str] = None
    profile_image_url: Optional[str] = Field(None, max_length=500)
    linkedin_url: Optional[str] = Field(None, max_length=500)
    github_url: Optional[str] = Field(None, max_length=500)
    metadata: Optional[Dict[str, Any]] = None
    team_id: Optional[UUID] = None
    user_id: Optional[UUID] = None


class MemberResponse(MemberBase):
    """Member response schema"""
    id: UUID
    organization_id: UUID
    team_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    created_at: Any
    updated_at: Any

    # Computed properties
    is_available: bool
    effective_capacity: float

    class Config:
        from_attributes = True


class MemberDetailResponse(MemberResponse):
    """Detailed member response with skills"""
    skills: List[MemberSkillResponse]


class MemberListResponse(BaseModel):
    """Member list response"""
    members: List[MemberResponse]
    total: int


# Skill matrix schemas

class SkillMatrixEntry(BaseModel):
    """Single entry in skill matrix"""
    member_id: UUID
    member_name: str
    role: MemberRole
    skill_id: UUID
    skill_name: str
    skill_category: str
    proficiency_level: ProficiencyLevel
    years_of_experience: int


class SkillMatrixResponse(BaseModel):
    """Skill matrix response"""
    organization_id: UUID
    team_id: Optional[UUID] = None
    entries: List[SkillMatrixEntry]
    summary: Dict[str, Any]


# Capacity planning schemas

class MemberCapacity(BaseModel):
    """Individual member capacity"""
    member_id: UUID
    member_name: str
    role: MemberRole
    availability_percentage: int
    effective_hours_per_week: float
    current_allocation_percentage: int
    remaining_capacity_percentage: int


class TeamCapacityResponse(BaseModel):
    """Team capacity analysis"""
    team_id: UUID
    team_name: str
    total_members: int
    active_members: int
    total_capacity_hours_per_week: float
    allocated_hours_per_week: float
    available_hours_per_week: float
    capacity_utilization_percentage: float
    member_capacities: List[MemberCapacity]


# Skill gap analysis schemas

class SkillGap(BaseModel):
    """Skill gap information"""
    skill_id: UUID
    skill_name: str
    skill_category: str
    required_proficiency: ProficiencyLevel
    current_coverage: int  # Number of team members with this skill
    gap: int  # Number of additional members needed
    members_with_skill: List[Dict[str, Any]]


class SkillGapAnalysisResponse(BaseModel):
    """Skill gap analysis response"""
    organization_id: UUID
    team_id: Optional[UUID] = None
    total_critical_skills: int
    covered_critical_skills: int
    skill_gaps: List[SkillGap]
    recommendations: List[str]


# Bulk operations schemas

class BulkMemberCreate(BaseModel):
    """Bulk member creation"""
    members: List[MemberCreate]


class BulkMemberResponse(BaseModel):
    """Bulk member creation response"""
    created_count: int
    failed_count: int
    errors: Optional[List[str]] = None


# Skill assignment request

class AssignSkillsRequest(BaseModel):
    """Request to assign skills to a member"""
    skills: List[MemberSkillAssignment]


class AssignSkillsResponse(BaseModel):
    """Response after assigning skills"""
    member_id: UUID
    assigned_skills_count: int
