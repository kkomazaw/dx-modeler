"""
KPI API Endpoints

API endpoints for KPI management and measurement tracking.
"""
from typing import Annotated, Optional
from uuid import UUID
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas.kpi import (
    KPICreate,
    KPIUpdate,
    KPIResponse,
    KPIListResponse,
    MeasurementCreate,
    MeasurementUpdate,
    MeasurementResponse,
    MeasurementListResponse,
    TrendAnalysisResponse,
    DashboardDataResponse,
    BulkMeasurementCreate,
    BulkMeasurementResponse,
)
from app.services.kpi_service import KPIService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.domain.entities.kpi import KPICategory, KPIStatus
from app.infrastructure.database.database import get_db
from app.core.logging import logger
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter(tags=["KPIs"])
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


# KPI CRUD endpoints

@router.post("/kpis", response_model=KPIResponse, status_code=status.HTTP_201_CREATED)
async def create_kpi(
    kpi_data: KPICreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new KPI"""
    try:
        service = KPIService(db)
        kpi = await service.create_kpi(kpi_data)
        return kpi
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create KPI failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create KPI"
        )


@router.get("/kpis", response_model=KPIListResponse)
async def list_kpis(
    organization_id: UUID,
    category: Optional[KPICategory] = None,
    status_filter: Optional[KPIStatus] = Query(None, alias="status"),
    strategy_id: Optional[UUID] = None,
    okr_id: Optional[UUID] = None,
    initiative_id: Optional[UUID] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List KPIs with filters"""
    try:
        service = KPIService(db)
        kpis, total = await service.list_kpis(
            organization_id=organization_id,
            category=category,
            status=status_filter,
            strategy_id=strategy_id,
            okr_id=okr_id,
            initiative_id=initiative_id,
            skip=skip,
            limit=limit
        )
        return KPIListResponse(kpis=kpis, total=total)
    except Exception as e:
        logger.error(f"List KPIs failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list KPIs"
        )


@router.get("/kpis/{kpi_id}", response_model=KPIResponse)
async def get_kpi(
    kpi_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get KPI by ID"""
    try:
        service = KPIService(db)
        kpi = await service.get_kpi(kpi_id)
        return kpi
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get KPI failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get KPI"
        )


@router.put("/kpis/{kpi_id}", response_model=KPIResponse)
async def update_kpi(
    kpi_id: UUID,
    kpi_data: KPIUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update KPI"""
    try:
        service = KPIService(db)
        kpi = await service.update_kpi(kpi_id, kpi_data)
        return kpi
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update KPI failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update KPI"
        )


@router.delete("/kpis/{kpi_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_kpi(
    kpi_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete KPI"""
    try:
        service = KPIService(db)
        await service.delete_kpi(kpi_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete KPI failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete KPI"
        )


# KPI Measurement endpoints

@router.post("/kpis/{kpi_id}/measurements", response_model=MeasurementResponse, status_code=status.HTTP_201_CREATED)
async def create_measurement(
    kpi_id: UUID,
    measurement_data: MeasurementCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new measurement for a KPI"""
    try:
        service = KPIService(db)
        measurement = await service.create_measurement(kpi_id, measurement_data)
        return measurement
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create measurement failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create measurement"
        )


@router.get("/kpis/{kpi_id}/measurements", response_model=MeasurementListResponse)
async def list_measurements(
    kpi_id: UUID,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List measurements for a KPI"""
    try:
        service = KPIService(db)
        measurements, total = await service.list_measurements(
            kpi_id=kpi_id,
            start_date=start_date,
            end_date=end_date,
            skip=skip,
            limit=limit
        )
        return MeasurementListResponse(measurements=measurements, total=total)
    except Exception as e:
        logger.error(f"List measurements failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list measurements"
        )


@router.put("/measurements/{measurement_id}", response_model=MeasurementResponse)
async def update_measurement(
    measurement_id: UUID,
    measurement_data: MeasurementUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update measurement"""
    try:
        service = KPIService(db)
        measurement = await service.update_measurement(measurement_id, measurement_data)
        return measurement
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update measurement failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update measurement"
        )


@router.delete("/measurements/{measurement_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_measurement(
    measurement_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete measurement"""
    try:
        service = KPIService(db)
        await service.delete_measurement(measurement_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete measurement failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete measurement"
        )


# Trend analysis endpoint

@router.get("/kpis/{kpi_id}/trend", response_model=TrendAnalysisResponse)
async def analyze_kpi_trend(
    kpi_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    period_days: int = Query(90, ge=1, le=365),
    db: AsyncSession = Depends(get_db)
):
    """Analyze trend for a KPI"""
    try:
        service = KPIService(db)
        trend_data = await service.analyze_trend(kpi_id, period_days)
        return TrendAnalysisResponse(**trend_data)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Analyze trend failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze trend"
        )


# Dashboard data endpoint

@router.get("/kpis/dashboard/data", response_model=DashboardDataResponse)
async def get_dashboard_data(
    organization_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db),
    period_start: Optional[date] = None,
    period_end: Optional[date] = None
):
    """Get aggregated dashboard data for KPIs"""
    try:
        service = KPIService(db)
        dashboard_data = await service.get_dashboard_data(
            organization_id=organization_id,
            period_start=period_start,
            period_end=period_end
        )
        return DashboardDataResponse(**dashboard_data)
    except Exception as e:
        logger.error(f"Get dashboard data failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get dashboard data"
        )


# Bulk measurement creation endpoint

@router.post("/measurements/bulk", response_model=BulkMeasurementResponse)
async def bulk_create_measurements(
    bulk_data: BulkMeasurementCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Bulk create measurements"""
    try:
        service = KPIService(db)
        result = await service.bulk_create_measurements(bulk_data.measurements)
        return BulkMeasurementResponse(**result)
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Bulk create measurements failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to bulk create measurements"
        )
