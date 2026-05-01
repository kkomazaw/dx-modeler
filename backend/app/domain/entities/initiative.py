"""
Initiative Entity

Represents a strategic initiative that contributes to achieving strategic objectives.
"""
from sqlalchemy import Column, String, Text, Integer, Numeric, Date, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from datetime import date
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class InitiativeStatus(str, enum.Enum):
    """Initiative status enumeration"""
    PLANNED = "planned"
    IN_PROGRESS = "in_progress"
    ON_HOLD = "on_hold"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class InitiativePriority(str, enum.Enum):
    """Initiative priority enumeration"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class Initiative(Base, TimestampMixin):
    """
    Initiative Model

    Represents a strategic initiative that delivers business value
    and contributes to achieving strategic objectives and OKRs.
    """
    __tablename__ = "initiatives"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    business_value = Column(Text, nullable=False)

    # Status and priority
    status = Column(
        SQLEnum(InitiativeStatus),
        nullable=False,
        default=InitiativeStatus.PLANNED,
        index=True
    )
    priority = Column(
        SQLEnum(InitiativePriority),
        nullable=False,
        default=InitiativePriority.MEDIUM,
        index=True
    )

    # Timeline
    start_date = Column(Date, nullable=True)
    target_date = Column(Date, nullable=True)
    actual_completion_date = Column(Date, nullable=True)

    # Progress and metrics
    progress = Column(Integer, default=0)  # 0-100
    budget_allocated = Column(Numeric(15, 2), nullable=True)
    budget_spent = Column(Numeric(15, 2), default=0)

    # Resources
    estimated_effort_weeks = Column(Integer, nullable=True)
    actual_effort_weeks = Column(Integer, nullable=True)

    # Additional data
    success_criteria = Column(JSONB, nullable=True)  # List of success criteria
    risks = Column(JSONB, nullable=True)  # List of risks
    dependencies = Column(JSONB, nullable=True)  # List of dependency IDs
    tags = Column(JSONB, nullable=True)  # List of tags
    extra_metadata = Column(JSONB, nullable=True)  # Additional metadata

    # Foreign keys
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    strategy_id = Column(UUID(as_uuid=True), ForeignKey("digital_strategies.id"), nullable=True, index=True)
    okr_id = Column(UUID(as_uuid=True), ForeignKey("okrs.id"), nullable=True, index=True)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)

    # Relationships
    organization = relationship("Organization", back_populates="initiatives")
    strategy = relationship("DigitalStrategy", back_populates="initiatives")
    okr = relationship("OKR", back_populates="initiatives")
    owner = relationship("User", back_populates="owned_initiatives")
    epics = relationship("Epic", back_populates="initiative", cascade="all, delete-orphan")
    workstreams = relationship("Workstream", back_populates="initiative")
    systems = relationship(
        "System",
        secondary="system_initiatives",
        back_populates="initiatives"
    )
    kpis = relationship("KPI", back_populates="initiative")

    def __repr__(self):
        return f"<Initiative(id={self.id}, name='{self.name}', status={self.status})>"

    @property
    def is_on_track(self) -> bool:
        """Check if initiative is on track based on progress and timeline"""
        if self.status == InitiativeStatus.COMPLETED:
            return True

        if self.target_date and self.progress:
            from datetime import datetime
            today = datetime.utcnow().date()

            if self.start_date:
                total_days = (self.target_date - self.start_date).days
                elapsed_days = (today - self.start_date).days

                if total_days > 0:
                    expected_progress = (elapsed_days / total_days) * 100
                    # Allow 10% tolerance
                    return self.progress >= (expected_progress - 10)

        return True

    @property
    def budget_variance(self) -> float:
        """Calculate budget variance (positive means under budget)"""
        if self.budget_allocated and self.budget_spent:
            return float(self.budget_allocated - self.budget_spent)
        return 0.0

    @property
    def is_over_budget(self) -> bool:
        """Check if initiative is over budget"""
        return self.budget_variance < 0
