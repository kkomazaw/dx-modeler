"""
KPI Service

Business logic for KPI management and measurement tracking.
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import date, timedelta
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from sqlalchemy.orm import selectinload
import statistics

from app.domain.entities.kpi import (
    KPI,
    KPIMeasurement,
    KPICategory,
    KPIStatus,
    TrendDirection,
)
from app.api.schemas.kpi import (
    KPICreate,
    KPIUpdate,
    MeasurementCreate,
    MeasurementUpdate,
    TrendDataPoint,
    KPISummary,
    KPIHealthScore,
)
from app.core.exceptions import NotFoundError, ValidationError
from app.core.logging import logger


class KPIService:
    """KPI management and measurement tracking service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # KPI CRUD operations

    async def create_kpi(self, kpi_data: KPICreate) -> KPI:
        """Create a new KPI"""
        kpi = KPI(**kpi_data.model_dump(exclude_unset=True))

        # Initialize computed fields
        kpi.update_achievement_percentage()
        kpi.update_status()

        self.db.add(kpi)
        await self.db.commit()
        await self.db.refresh(kpi)

        logger.info(f"Created KPI: {kpi.id} - {kpi.name}")
        return kpi

    async def get_kpi(self, kpi_id: UUID) -> KPI:
        """Get KPI by ID"""
        result = await self.db.execute(
            select(KPI)
            .options(
                selectinload(KPI.measurements),
                selectinload(KPI.owner),
                selectinload(KPI.organization)
            )
            .where(KPI.id == kpi_id)
        )
        kpi = result.scalar_one_or_none()

        if not kpi:
            raise NotFoundError(f"KPI {kpi_id} not found")

        return kpi

    async def list_kpis(
        self,
        organization_id: UUID,
        category: Optional[KPICategory] = None,
        status: Optional[KPIStatus] = None,
        strategy_id: Optional[UUID] = None,
        okr_id: Optional[UUID] = None,
        initiative_id: Optional[UUID] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[KPI], int]:
        """List KPIs with filters"""
        query = select(KPI).where(KPI.organization_id == organization_id)

        if category:
            query = query.where(KPI.category == category)

        if status:
            query = query.where(KPI.status == status)

        if strategy_id:
            query = query.where(KPI.strategy_id == strategy_id)

        if okr_id:
            query = query.where(KPI.okr_id == okr_id)

        if initiative_id:
            query = query.where(KPI.initiative_id == initiative_id)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(KPI.name)
        result = await self.db.execute(query)
        kpis = result.scalars().all()

        return list(kpis), total or 0

    async def update_kpi(
        self,
        kpi_id: UUID,
        kpi_data: KPIUpdate
    ) -> KPI:
        """Update KPI"""
        kpi = await self.get_kpi(kpi_id)

        update_data = kpi_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(kpi, field, value)

        # Recalculate computed fields
        kpi.update_achievement_percentage()
        kpi.update_status()

        await self.db.commit()
        await self.db.refresh(kpi)

        logger.info(f"Updated KPI: {kpi.id}")
        return kpi

    async def delete_kpi(self, kpi_id: UUID) -> bool:
        """Delete KPI"""
        kpi = await self.get_kpi(kpi_id)

        await self.db.delete(kpi)
        await self.db.commit()

        logger.info(f"Deleted KPI: {kpi_id}")
        return True

    # KPI Measurement operations

    async def create_measurement(
        self,
        kpi_id: UUID,
        measurement_data: MeasurementCreate
    ) -> KPIMeasurement:
        """Create a new measurement for a KPI"""
        kpi = await self.get_kpi(kpi_id)

        measurement = KPIMeasurement(
            kpi_id=kpi_id,
            **measurement_data.model_dump(exclude_unset=True)
        )

        self.db.add(measurement)

        # Update KPI current value and last measured date
        kpi.current_value = measurement.value
        kpi.last_measured_date = measurement.measurement_date

        # Recalculate KPI fields
        kpi.update_achievement_percentage()
        kpi.update_status()

        # Update trend if we have enough measurements
        await self._update_kpi_trend(kpi_id)

        await self.db.commit()
        await self.db.refresh(measurement)

        logger.info(f"Created measurement for KPI {kpi_id}: {measurement.value} on {measurement.measurement_date}")
        return measurement

    async def get_measurement(self, measurement_id: UUID) -> KPIMeasurement:
        """Get measurement by ID"""
        result = await self.db.execute(
            select(KPIMeasurement).where(KPIMeasurement.id == measurement_id)
        )
        measurement = result.scalar_one_or_none()

        if not measurement:
            raise NotFoundError(f"Measurement {measurement_id} not found")

        return measurement

    async def list_measurements(
        self,
        kpi_id: UUID,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[KPIMeasurement], int]:
        """List measurements for a KPI"""
        query = select(KPIMeasurement).where(KPIMeasurement.kpi_id == kpi_id)

        if start_date:
            query = query.where(KPIMeasurement.measurement_date >= start_date)

        if end_date:
            query = query.where(KPIMeasurement.measurement_date <= end_date)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results, ordered by date descending
        query = query.offset(skip).limit(limit).order_by(desc(KPIMeasurement.measurement_date))
        result = await self.db.execute(query)
        measurements = result.scalars().all()

        return list(measurements), total or 0

    async def update_measurement(
        self,
        measurement_id: UUID,
        measurement_data: MeasurementUpdate
    ) -> KPIMeasurement:
        """Update measurement"""
        measurement = await self.get_measurement(measurement_id)

        update_data = measurement_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(measurement, field, value)

        # If this is the latest measurement, update KPI
        kpi = await self.get_kpi(measurement.kpi_id)
        if kpi.last_measured_date == measurement.measurement_date:
            kpi.current_value = measurement.value
            kpi.update_achievement_percentage()
            kpi.update_status()

        await self.db.commit()
        await self.db.refresh(measurement)

        logger.info(f"Updated measurement: {measurement.id}")
        return measurement

    async def delete_measurement(self, measurement_id: UUID) -> bool:
        """Delete measurement"""
        measurement = await self.get_measurement(measurement_id)
        kpi_id = measurement.kpi_id

        await self.db.delete(measurement)

        # Recalculate KPI based on remaining measurements
        measurements, _ = await self.list_measurements(kpi_id, limit=1)
        if measurements:
            latest = measurements[0]
            kpi = await self.get_kpi(kpi_id)
            kpi.current_value = latest.value
            kpi.last_measured_date = latest.measurement_date
            kpi.update_achievement_percentage()
            kpi.update_status()

        await self.db.commit()

        logger.info(f"Deleted measurement: {measurement_id}")
        return True

    # Trend analysis

    async def analyze_trend(
        self,
        kpi_id: UUID,
        period_days: int = 90
    ) -> Dict[str, Any]:
        """Analyze trend for a KPI over a specified period"""
        kpi = await self.get_kpi(kpi_id)

        end_date = date.today()
        start_date = end_date - timedelta(days=period_days)

        measurements, _ = await self.list_measurements(
            kpi_id=kpi_id,
            start_date=start_date,
            end_date=end_date,
            limit=1000
        )

        if len(measurements) < 2:
            return {
                "kpi_id": kpi.id,
                "kpi_name": kpi.name,
                "trend_direction": None,
                "trend_percentage": None,
                "data_points": [],
                "period_start": start_date,
                "period_end": end_date,
                "average_value": Decimal(0),
                "min_value": Decimal(0),
                "max_value": Decimal(0),
                "volatility": 0.0,
                "forecast_next_period": None,
            }

        # Sort measurements by date
        sorted_measurements = sorted(measurements, key=lambda m: m.measurement_date)

        # Create data points
        data_points = [
            TrendDataPoint(date=m.measurement_date, value=m.value)
            for m in sorted_measurements
        ]

        # Calculate statistics
        values = [float(m.value) for m in sorted_measurements]
        average_value = Decimal(str(statistics.mean(values)))
        min_value = Decimal(str(min(values)))
        max_value = Decimal(str(max(values)))
        volatility = statistics.stdev(values) if len(values) > 1 else 0.0

        # Simple linear forecast (last value + average change)
        if len(values) >= 3:
            changes = [values[i] - values[i-1] for i in range(1, len(values))]
            avg_change = statistics.mean(changes)
            forecast_next_period = Decimal(str(values[-1] + avg_change))
        else:
            forecast_next_period = None

        return {
            "kpi_id": kpi.id,
            "kpi_name": kpi.name,
            "trend_direction": kpi.trend_direction,
            "trend_percentage": kpi.trend_percentage,
            "data_points": data_points,
            "period_start": start_date,
            "period_end": end_date,
            "average_value": average_value,
            "min_value": min_value,
            "max_value": max_value,
            "volatility": round(volatility, 2),
            "forecast_next_period": forecast_next_period,
        }

    async def _update_kpi_trend(self, kpi_id: UUID) -> None:
        """Internal method to update KPI trend direction and percentage"""
        measurements, _ = await self.list_measurements(kpi_id, limit=10)

        if len(measurements) < 2:
            return

        # Sort by date ascending
        sorted_measurements = sorted(measurements, key=lambda m: m.measurement_date)

        # Calculate trend based on first and last measurement
        first_value = float(sorted_measurements[0].value)
        last_value = float(sorted_measurements[-1].value)

        if first_value == 0:
            trend_percentage = 0
        else:
            trend_percentage = ((last_value - first_value) / first_value) * 100

        # Determine trend direction
        if abs(trend_percentage) < 5:
            trend_direction = TrendDirection.STABLE
        elif trend_percentage > 0:
            trend_direction = TrendDirection.UP
        else:
            trend_direction = TrendDirection.DOWN

        # Check volatility
        values = [float(m.value) for m in sorted_measurements]
        if len(values) > 2:
            std_dev = statistics.stdev(values)
            mean_val = statistics.mean(values)
            if mean_val != 0 and (std_dev / mean_val) > 0.3:  # Coefficient of variation > 30%
                trend_direction = TrendDirection.VOLATILE

        kpi = await self.get_kpi(kpi_id)
        kpi.trend_direction = trend_direction
        kpi.trend_percentage = Decimal(str(round(trend_percentage, 2)))

    # Dashboard data aggregation

    async def get_dashboard_data(
        self,
        organization_id: UUID,
        period_start: Optional[date] = None,
        period_end: Optional[date] = None
    ) -> Dict[str, Any]:
        """Get aggregated dashboard data for KPIs"""
        if not period_end:
            period_end = date.today()
        if not period_start:
            period_start = period_end - timedelta(days=30)

        # Get all KPIs
        kpis, total = await self.list_kpis(organization_id=organization_id, limit=1000)

        # Summary
        by_category = {}
        for category in KPICategory:
            count = sum(1 for kpi in kpis if kpi.category == category)
            if count > 0:
                by_category[category.value] = count

        by_status = {}
        for status in KPIStatus:
            count = sum(1 for kpi in kpis if kpi.status == status)
            if count > 0:
                by_status[status.value] = count

        on_track_count = sum(1 for kpi in kpis if kpi.is_on_track)
        achieved_count = sum(1 for kpi in kpis if kpi.status == KPIStatus.ACHIEVED)
        at_risk_count = sum(1 for kpi in kpis if kpi.status == KPIStatus.AT_RISK)
        off_track_count = sum(1 for kpi in kpis if kpi.status == KPIStatus.OFF_TRACK)

        summary = KPISummary(
            total_kpis=total,
            by_category=by_category,
            by_status=by_status,
            on_track_percentage=round((on_track_count / total * 100) if total > 0 else 0, 2),
            achieved_count=achieved_count,
            at_risk_count=at_risk_count,
            off_track_count=off_track_count,
        )

        # Health score
        if total > 0:
            avg_achievement = sum(float(kpi.achievement_percentage) for kpi in kpis) / total
            on_track_pct = (on_track_count / total) * 100

            if on_track_pct >= 80:
                overall_health = "excellent"
                health_score = 90 + int((on_track_pct - 80) / 2)
            elif on_track_pct >= 60:
                overall_health = "good"
                health_score = 70 + int((on_track_pct - 60))
            elif on_track_pct >= 40:
                overall_health = "fair"
                health_score = 50 + int((on_track_pct - 40))
            else:
                overall_health = "poor"
                health_score = int(on_track_pct)
        else:
            overall_health = "excellent"
            health_score = 100
            avg_achievement = 0.0
            on_track_pct = 100.0

        critical_kpis = [
            kpi for kpi in kpis
            if kpi.status in [KPIStatus.OFF_TRACK, KPIStatus.AT_RISK]
        ][:5]  # Top 5 critical

        health = KPIHealthScore(
            overall_health=overall_health,
            health_score=health_score,
            on_track_percentage=round(on_track_pct, 2),
            average_achievement=round(avg_achievement, 2),
            critical_kpis=critical_kpis,
        )

        # Top performing and underperforming KPIs
        sorted_by_achievement = sorted(kpis, key=lambda k: float(k.achievement_percentage), reverse=True)
        top_performing = sorted_by_achievement[:5]
        underperforming = sorted_by_achievement[-5:]

        # Count recent measurements
        measurement_count_query = select(func.count()).select_from(KPIMeasurement).where(
            and_(
                KPIMeasurement.measurement_date >= period_start,
                KPIMeasurement.measurement_date <= period_end
            )
        )
        recent_measurements_count = await self.db.scalar(measurement_count_query) or 0

        return {
            "organization_id": organization_id,
            "period_start": period_start,
            "period_end": period_end,
            "summary": summary,
            "health": health,
            "top_performing_kpis": top_performing,
            "underperforming_kpis": underperforming,
            "recent_measurements_count": recent_measurements_count,
        }

    # Bulk operations

    async def bulk_create_measurements(
        self,
        measurements_data: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Bulk create measurements"""
        created_count = 0
        failed_count = 0
        errors = []

        for idx, data in enumerate(measurements_data):
            try:
                kpi_id = UUID(data["kpi_id"])
                measurement = KPIMeasurement(
                    kpi_id=kpi_id,
                    measurement_date=data["measurement_date"],
                    value=Decimal(str(data["value"])),
                    notes=data.get("notes"),
                    metadata=data.get("metadata"),
                )
                self.db.add(measurement)

                # Update KPI
                kpi = await self.get_kpi(kpi_id)
                if not kpi.last_measured_date or measurement.measurement_date >= kpi.last_measured_date:
                    kpi.current_value = measurement.value
                    kpi.last_measured_date = measurement.measurement_date
                    kpi.update_achievement_percentage()
                    kpi.update_status()

                created_count += 1
            except Exception as e:
                failed_count += 1
                errors.append(f"Row {idx + 1}: {str(e)}")

        await self.db.commit()

        logger.info(f"Bulk created {created_count} measurements, {failed_count} failed")

        return {
            "created_count": created_count,
            "failed_count": failed_count,
            "errors": errors if errors else None,
        }
