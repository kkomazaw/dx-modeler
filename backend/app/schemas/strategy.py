"""
Digital Strategy schemas for API requests/responses
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional, Dict, Any, List
from datetime import date, datetime
from uuid import UUID


class RoadmapPhase(BaseModel):
    """Roadmap phase schema"""
    name: str
    start: date
    end: date
    objectives: List[str]


class Roadmap(BaseModel):
    """Roadmap schema"""
    phases: List[RoadmapPhase]


class StrategyBase(BaseModel):
    """Base strategy schema"""
    name: str = Field(..., min_length=1, max_length=255)
    vision: str = Field(..., min_length=10, max_length=5000)
    mission: Optional[str] = Field(None, max_length=5000)
    maturity_level: Optional[str] = Field(None, pattern="^(initial|developing|defined|managed|optimizing)$")
    roadmap: Optional[Dict[str, Any]] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None


class StrategyCreate(StrategyBase):
    """Schema for creating a strategy"""
    organization_id: UUID

    @field_validator('end_date')
    def validate_dates(cls, v, info):
        if v and info.data.get('start_date') and v < info.data['start_date']:
            raise ValueError('end_date must be after start_date')
        return v

    @field_validator('name')
    def validate_name(cls, v):
        if '<' in v or '>' in v:
            raise ValueError('Invalid characters in name')
        return v


class StrategyUpdate(BaseModel):
    """Schema for updating a strategy"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    vision: Optional[str] = Field(None, min_length=10, max_length=5000)
    mission: Optional[str] = Field(None, max_length=5000)
    maturity_level: Optional[str] = None
    roadmap: Optional[Dict[str, Any]] = None
    status: Optional[str] = Field(None, pattern="^(draft|active|archived)$")
    start_date: Optional[date] = None
    end_date: Optional[date] = None


class StrategyResponse(StrategyBase):
    """Schema for strategy response"""
    id: UUID
    organization_id: UUID
    status: str
    created_at: datetime
    updated_at: datetime
    created_by: Optional[UUID] = None

    class Config:
        from_attributes = True
