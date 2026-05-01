"""
OKR schemas for API requests/responses
"""
from pydantic import BaseModel, Field, field_validator
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID
from decimal import Decimal


class KeyResultBase(BaseModel):
    """Base key result schema"""
    description: str = Field(..., min_length=1)
    metric_name: str = Field(..., min_length=1, max_length=255)
    baseline_value: Optional[Decimal] = None
    target_value: Decimal
    unit: Optional[str] = Field(None, max_length=50)
    due_date: Optional[date] = None


class KeyResultCreate(KeyResultBase):
    """Schema for creating a key result"""
    pass


class KeyResultUpdate(BaseModel):
    """Schema for updating a key result"""
    description: Optional[str] = None
    current_value: Optional[Decimal] = None
    status: Optional[str] = Field(None, pattern="^(on_track|at_risk|behind|completed)$")
    progress: Optional[int] = Field(None, ge=0, le=100)


class KeyResultResponse(KeyResultBase):
    """Schema for key result response"""
    id: UUID
    okr_id: UUID
    current_value: Decimal
    progress: int
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OKRBase(BaseModel):
    """Base OKR schema"""
    objective: str = Field(..., min_length=1)
    description: Optional[str] = None
    quarter: Optional[str] = Field(None, pattern="^\\d{4}-Q[1-4]$")
    year: int = Field(..., ge=2020, le=2100)


class OKRCreate(OKRBase):
    """Schema for creating an OKR"""
    strategy_id: UUID
    parent_okr_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    key_results: List[KeyResultCreate] = Field(default_factory=list)


class OKRUpdate(BaseModel):
    """Schema for updating an OKR"""
    objective: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = Field(None, pattern="^(draft|active|completed|cancelled)$")
    progress: Optional[int] = Field(None, ge=0, le=100)


class OKRResponse(OKRBase):
    """Schema for OKR response"""
    id: UUID
    strategy_id: UUID
    parent_okr_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    status: str
    progress: int
    key_results: List[KeyResultResponse] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OKRProgressUpdate(BaseModel):
    """Schema for updating OKR/Key Result progress"""
    key_result_id: UUID
    current_value: Decimal
