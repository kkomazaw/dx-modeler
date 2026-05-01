"""
KPI API Schemas

Pydantic models for KPI management and measurement tracking.
"""
from typing import Optional, List, Dict, Any
from datetime import date
from uuid import UUID
from pydantic import BaseModel, Field
from decimal import Decimal

from app.domain.entities.kpi import (
    KPICategory,
    KPIStatus,
    MeasurementFrequency,
    TrendDirection,
)


# KPI schemas

class KPIBase(BaseModel):
    """Base KPI schema"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1)
    category: KPICategory = KPICategory.BUSINESS
    unit: str = Field(..., max_length=50)
    measurement_frequency: MeasurementFrequency = MeasurementFrequency.MONTHLY
    baseline_value: Optional[Decimal] = None
    target_value: Decimal
    higher_is_better: str = Field("true", pattern="^(true|false)$")
    target_date: date
    start_date: Optional[date] = None
    owner_name: Optional[str] = Field(None, max_length=200)
    data_source: Optional[str] = Field(None, max_length=500)
    calculation_method: Optional[str] = None
    thresholds: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None


class KPICreate(KPIBase):
    """KPI creation schema"""
    organization_id: UUID
    strategy_id: Optional[UUID] = None
    okr_id: Optional[UUID] = None
    key_result_id: Optional[UUID] = None
    initiative_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None


class KPIUpdate(BaseModel):
    """KPI update schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1)
    category: Optional[KPICategory] = None
    unit: Optional[str] = Field(None, max_length=50)
    measurement_frequency: Optional[MeasurementFrequency] = None
    baseline_value: Optional[Decimal] = None
    target_value: Optional[Decimal] = None
    current_value: Optional[Decimal] = None
    higher_is_better: Optional[str] = Field(None, pattern="^(true|false)$")
    status: Optional[KPIStatus] = None
    target_date: Optional[date] = None
    start_date: Optional[date] = None
    owner_name: Optional[str] = Field(None, max_length=200)
    data_source: Optional[str] = Field(None, max_length=500)
    calculation_method: Optional[str] = None
    thresholds: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None
    owner_id: Optional[UUID] = None


class KPIResponse(KPIBase):
    """KPI response schema"""
    id: UUID
    organization_id: UUID
    strategy_id: Optional[UUID] = None
    okr_id: Optional[UUID] = None
    key_result_id: Optional[UUID] = None
    initiative_id: Optional[UUID] = None
    owner_id: Optional[UUID] = None
    current_value: Optional[Decimal] = None
    status: KPIStatus
    progress: int
    achievement_percentage: Decimal
    last_measured_date: Optional[date] = None
    trend_direction: Optional[TrendDirection] = None
    trend_percentage: Optional[Decimal] = None
    created_at: Any
    updated_at: Any

    # Computed properties
    is_on_track: bool
    variance: float
    variance_percentage: float

    class Config:
        from_attributes = True


class KPIListResponse(BaseModel):
    """KPI list response"""
    kpis: List[KPIResponse]
    total: int


# KPI Measurement schemas

class MeasurementBase(BaseModel):
    """Base measurement schema"""
    measurement_date: date
    value: Decimal
    notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class MeasurementCreate(MeasurementBase):
    """Measurement creation schema"""
    pass


class MeasurementUpdate(BaseModel):
    """Measurement update schema"""
    value: Optional[Decimal] = None
    notes: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class MeasurementResponse(MeasurementBase):
    """Measurement response schema"""
    id: UUID
    kpi_id: UUID
    created_at: Any
    updated_at: Any

    class Config:
        from_attributes = True


class MeasurementListResponse(BaseModel):
    """Measurement list response"""
    measurements: List[MeasurementResponse]
    total: int


# Trend analysis schemas

class TrendDataPoint(BaseModel):
    """Single data point in trend analysis"""
    date: date
    value: Decimal


class TrendAnalysisResponse(BaseModel):
    """Trend analysis response"""
    kpi_id: UUID
    kpi_name: str
    trend_direction: Optional[TrendDirection]
    trend_percentage: Optional[Decimal]
    data_points: List[TrendDataPoint]
    period_start: date
    period_end: date
    average_value: Decimal
    min_value: Decimal
    max_value: Decimal
    volatility: float  # Standard deviation
    forecast_next_period: Optional[Decimal]


# Dashboard data aggregation schemas

class KPISummary(BaseModel):
    """Summary of KPIs by category and status"""
    total_kpis: int
    by_category: Dict[str, int]
    by_status: Dict[str, int]
    on_track_percentage: float
    achieved_count: int
    at_risk_count: int
    off_track_count: int


class KPIHealthScore(BaseModel):
    """Overall KPI health score"""
    overall_health: str  # excellent, good, fair, poor
    health_score: int  # 0-100
    on_track_percentage: float
    average_achievement: float
    critical_kpis: List[KPIResponse]


class DashboardDataResponse(BaseModel):
    """Dashboard data aggregation response"""
    organization_id: UUID
    period_start: date
    period_end: date
    summary: KPISummary
    health: KPIHealthScore
    top_performing_kpis: List[KPIResponse]
    underperforming_kpis: List[KPIResponse]
    recent_measurements_count: int


# Bulk update schema

class BulkMeasurementCreate(BaseModel):
    """Bulk measurement creation"""
    measurements: List[Dict[str, Any]] = Field(
        ...,
        description="List of measurements with kpi_id, measurement_date, and value"
    )


class BulkMeasurementResponse(BaseModel):
    """Bulk measurement creation response"""
    created_count: int
    failed_count: int
    errors: Optional[List[str]] = None
