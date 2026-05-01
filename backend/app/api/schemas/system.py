"""
System API Schemas

Pydantic models for System portfolio management.
"""
from typing import Optional, List, Dict, Any
from uuid import UUID
from pydantic import BaseModel, Field

from app.domain.entities.system import (
    SystemType,
    HostingType,
    BusinessCriticality,
    ModernizationRecommendation,
)


# System schemas

class SystemBase(BaseModel):
    """Base system schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    system_type: SystemType = SystemType.SUPPORTING
    technology_stack: Optional[List[str]] = None
    version: Optional[str] = Field(None, max_length=50)
    hosting_type: HostingType = HostingType.ON_PREMISE
    hosting_details: Optional[str] = None
    business_criticality: BusinessCriticality = BusinessCriticality.MEDIUM
    business_owner: Optional[str] = Field(None, max_length=200)
    technical_owner: Optional[str] = Field(None, max_length=200)
    technical_debt_score: int = Field(0, ge=0, le=100)
    modernization_recommendation: Optional[ModernizationRecommendation] = None
    modernization_rationale: Optional[str] = None
    user_count: Optional[int] = Field(None, ge=0)
    uptime_percentage: Optional[int] = Field(None, ge=0, le=100)
    annual_cost: Optional[int] = Field(None, ge=0, description="Annual cost in cents")
    integrations: Optional[List[str]] = None
    compliance_requirements: Optional[List[str]] = None
    documentation_url: Optional[str] = Field(None, max_length=500)
    metadata: Optional[Dict[str, Any]] = None


class SystemCreate(SystemBase):
    """System creation schema"""
    organization_id: UUID
    owner_id: Optional[UUID] = None
    initiative_ids: Optional[List[UUID]] = Field(None, description="Initial initiatives to link")


class SystemUpdate(BaseModel):
    """System update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    system_type: Optional[SystemType] = None
    technology_stack: Optional[List[str]] = None
    version: Optional[str] = Field(None, max_length=50)
    hosting_type: Optional[HostingType] = None
    hosting_details: Optional[str] = None
    business_criticality: Optional[BusinessCriticality] = None
    business_owner: Optional[str] = Field(None, max_length=200)
    technical_owner: Optional[str] = Field(None, max_length=200)
    technical_debt_score: Optional[int] = Field(None, ge=0, le=100)
    modernization_recommendation: Optional[ModernizationRecommendation] = None
    modernization_rationale: Optional[str] = None
    user_count: Optional[int] = Field(None, ge=0)
    uptime_percentage: Optional[int] = Field(None, ge=0, le=100)
    annual_cost: Optional[int] = Field(None, ge=0)
    integrations: Optional[List[str]] = None
    compliance_requirements: Optional[List[str]] = None
    documentation_url: Optional[str] = Field(None, max_length=500)
    metadata: Optional[Dict[str, Any]] = None
    owner_id: Optional[UUID] = None


class SystemResponse(SystemBase):
    """System response schema"""
    id: UUID
    organization_id: UUID
    owner_id: Optional[UUID] = None
    created_at: Any
    updated_at: Any

    # Computed properties
    is_legacy: bool
    needs_modernization: bool
    risk_level: str

    class Config:
        from_attributes = True


class SystemListResponse(BaseModel):
    """System list response"""
    systems: List[SystemResponse]
    total: int


# Initiative assignment schemas

class InitiativeAssignmentRequest(BaseModel):
    """Request to assign initiatives to system"""
    initiative_ids: List[UUID] = Field(..., min_items=1)
    impact_descriptions: Optional[Dict[str, str]] = Field(
        None,
        description="Map of initiative_id to impact description"
    )


class InitiativeAssignmentResponse(BaseModel):
    """Response after assigning initiatives"""
    system_id: UUID
    assigned_initiative_ids: List[UUID]


# Portfolio analysis schemas

class PortfolioMatrixItem(BaseModel):
    """Single system in portfolio matrix"""
    system_id: UUID
    system_name: str
    business_criticality: BusinessCriticality
    technical_debt_score: int
    risk_level: str
    modernization_recommendation: Optional[ModernizationRecommendation]
    annual_cost: Optional[int]


class PortfolioAnalysisResponse(BaseModel):
    """Portfolio analysis response"""
    total_systems: int
    systems_by_type: Dict[str, int]
    systems_by_criticality: Dict[str, int]
    systems_by_hosting: Dict[str, int]
    legacy_systems_count: int
    systems_needing_modernization: int
    total_annual_cost: int
    average_technical_debt_score: float
    high_risk_systems: List[PortfolioMatrixItem]
    modernization_candidates: List[PortfolioMatrixItem]


# Technical debt scoring schema

class TechnicalDebtScoreRequest(BaseModel):
    """Request to calculate technical debt score"""
    system_id: UUID


class TechnicalDebtScoreResponse(BaseModel):
    """Response with calculated technical debt score"""
    system_id: UUID
    technical_debt_score: int
    score_factors: Dict[str, Any]
    recommendations: List[str]
