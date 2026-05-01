"""
KPI Entity

Represents a Key Performance Indicator for measuring success.
"""
from sqlalchemy import Column, String, Text, Integer, Numeric, Date, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from datetime import date
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class KPICategory(str, enum.Enum):
    """KPI category enumeration"""
    BUSINESS = "business"  # Business metrics
    TECHNICAL = "technical"  # Technical metrics
    CUSTOMER = "customer"  # Customer metrics
    OPERATIONAL = "operational"  # Operational metrics
    FINANCIAL = "financial"  # Financial metrics


class KPIStatus(str, enum.Enum):
    """KPI status enumeration"""
    ON_TRACK = "on_track"
    AT_RISK = "at_risk"
    OFF_TRACK = "off_track"
    ACHIEVED = "achieved"
    NOT_STARTED = "not_started"


class MeasurementFrequency(str, enum.Enum):
    """Measurement frequency enumeration"""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    ANNUALLY = "annually"


class TrendDirection(str, enum.Enum):
    """Trend direction enumeration"""
    UP = "up"  # Increasing
    DOWN = "down"  # Decreasing
    STABLE = "stable"  # Stable
    VOLATILE = "volatile"  # High variance


class KPI(Base, TimestampMixin):
    """
    KPI Model

    Represents a Key Performance Indicator that measures
    progress towards strategic objectives.
    """
    __tablename__ = "kpis"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(
        SQLEnum(KPICategory),
        nullable=False,
        default=KPICategory.BUSINESS,
        index=True
    )

    # Measurement details
    unit = Column(String(50), nullable=False)  # e.g., "%", "USD", "count"
    measurement_frequency = Column(
        SQLEnum(MeasurementFrequency),
        nullable=False,
        default=MeasurementFrequency.MONTHLY,
        index=True
    )

    # Target and current values
    baseline_value = Column(Numeric(15, 2), nullable=True)
    target_value = Column(Numeric(15, 2), nullable=False)
    current_value = Column(Numeric(15, 2), nullable=True)

    # Direction (whether higher or lower is better)
    higher_is_better = Column(String(10), nullable=False, default="true")  # "true" or "false"

    # Status and progress
    status = Column(
        SQLEnum(KPIStatus),
        nullable=False,
        default=KPIStatus.NOT_STARTED,
        index=True
    )
    progress = Column(Integer, default=0)  # 0-100
    achievement_percentage = Column(Numeric(5, 2), default=0)  # 0-100%

    # Timeline
    start_date = Column(Date, nullable=True)
    target_date = Column(Date, nullable=False)
    last_measured_date = Column(Date, nullable=True)

    # Trend analysis
    trend_direction = Column(
        SQLEnum(TrendDirection),
        nullable=True,
        index=True
    )
    trend_percentage = Column(Numeric(5, 2), nullable=True)  # % change

    # Ownership and accountability
    owner_name = Column(String(200), nullable=True)
    data_source = Column(String(500), nullable=True)

    # Additional data
    calculation_method = Column(Text, nullable=True)
    thresholds = Column(JSONB, nullable=True)  # Red/Yellow/Green thresholds
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )
    strategy_id = Column(
        UUID(as_uuid=True),
        ForeignKey("digital_strategies.id"),
        nullable=True,
        index=True
    )
    okr_id = Column(
        UUID(as_uuid=True),
        ForeignKey("okrs.id"),
        nullable=True,
        index=True
    )
    key_result_id = Column(
        UUID(as_uuid=True),
        ForeignKey("key_results.id"),
        nullable=True,
        index=True
    )
    initiative_id = Column(
        UUID(as_uuid=True),
        ForeignKey("initiatives.id"),
        nullable=True,
        index=True
    )
    owner_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    # Relationships
    organization = relationship("Organization", back_populates="kpis")
    strategy = relationship("DigitalStrategy", back_populates="kpis")
    okr = relationship("OKR", back_populates="kpis")
    key_result = relationship("KeyResult", back_populates="kpis")
    initiative = relationship("Initiative", back_populates="kpis")
    owner = relationship("User", back_populates="owned_kpis")
    measurements = relationship(
        "KPIMeasurement",
        back_populates="kpi",
        cascade="all, delete-orphan",
        order_by="desc(KPIMeasurement.measurement_date)"
    )

    def __repr__(self):
        return f"<KPI(id={self.id}, name='{self.name}', status={self.status})>"

    @property
    def is_on_track(self) -> bool:
        """Check if KPI is on track"""
        return self.status in [KPIStatus.ON_TRACK, KPIStatus.ACHIEVED]

    @property
    def variance(self) -> float:
        """Calculate variance from target"""
        if self.current_value is not None and self.target_value is not None:
            return float(self.current_value - self.target_value)
        return 0.0

    @property
    def variance_percentage(self) -> float:
        """Calculate variance percentage from target"""
        if self.target_value and self.target_value != 0:
            return (self.variance / float(self.target_value)) * 100
        return 0.0

    def update_achievement_percentage(self):
        """Calculate achievement percentage"""
        if self.current_value is None or self.baseline_value is None or self.target_value is None:
            self.achievement_percentage = 0
            return

        baseline = float(self.baseline_value)
        target = float(self.target_value)
        current = float(self.current_value)

        if target == baseline:
            self.achievement_percentage = 100 if current == target else 0
            return

        # Calculate percentage achieved
        if self.higher_is_better == "true":
            if current >= target:
                self.achievement_percentage = 100
            elif current <= baseline:
                self.achievement_percentage = 0
            else:
                self.achievement_percentage = ((current - baseline) / (target - baseline)) * 100
        else:
            # Lower is better
            if current <= target:
                self.achievement_percentage = 100
            elif current >= baseline:
                self.achievement_percentage = 0
            else:
                self.achievement_percentage = ((baseline - current) / (baseline - target)) * 100

        # Round to 2 decimal places
        self.achievement_percentage = round(self.achievement_percentage, 2)

    def update_status(self):
        """Update status based on achievement percentage and thresholds"""
        if self.achievement_percentage >= 100:
            self.status = KPIStatus.ACHIEVED
        elif self.achievement_percentage >= 80:
            self.status = KPIStatus.ON_TRACK
        elif self.achievement_percentage >= 50:
            self.status = KPIStatus.AT_RISK
        else:
            self.status = KPIStatus.OFF_TRACK


class KPIMeasurement(Base, TimestampMixin):
    """
    KPI Measurement Model

    Represents a single measurement of a KPI at a specific point in time.
    """
    __tablename__ = "kpi_measurements"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Measurement details
    measurement_date = Column(Date, nullable=False, index=True)
    value = Column(Numeric(15, 2), nullable=False)
    notes = Column(Text, nullable=True)
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign key
    kpi_id = Column(
        UUID(as_uuid=True),
        ForeignKey("kpis.id"),
        nullable=False,
        index=True
    )

    # Relationships
    kpi = relationship("KPI", back_populates="measurements")

    def __repr__(self):
        return f"<KPIMeasurement(id={self.id}, kpi_id={self.kpi_id}, date={self.measurement_date}, value={self.value})>"
