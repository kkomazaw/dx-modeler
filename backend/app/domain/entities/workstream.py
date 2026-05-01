"""
Workstream Entity

Represents a workstream that groups epics and is assigned to a team.
"""
from sqlalchemy import Column, String, Text, Integer, Date, ForeignKey, Enum as SQLEnum, Table
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from datetime import date
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class WorkstreamStatus(str, enum.Enum):
    """Workstream status enumeration"""
    PLANNED = "planned"
    ACTIVE = "active"
    ON_HOLD = "on_hold"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


# Association table for workstream-epic many-to-many relationship
workstream_epics = Table(
    'workstream_epics',
    Base.metadata,
    Column('workstream_id', UUID(as_uuid=True), ForeignKey('workstreams.id', ondelete='CASCADE'), primary_key=True),
    Column('epic_id', UUID(as_uuid=True), ForeignKey('epics.id', ondelete='CASCADE'), primary_key=True),
    Column('order_index', Integer, default=0),  # Order within workstream
)


class Workstream(Base, TimestampMixin):
    """
    Workstream Model

    Represents a workstream that groups related epics and is assigned to a team.
    Manages capacity allocation and delivery planning.
    """
    __tablename__ = "workstreams"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    objective = Column(Text, nullable=True)

    # Status
    status = Column(
        SQLEnum(WorkstreamStatus),
        nullable=False,
        default=WorkstreamStatus.PLANNED,
        index=True
    )

    # Timeline
    start_date = Column(Date, nullable=True)
    target_date = Column(Date, nullable=True)
    actual_completion_date = Column(Date, nullable=True)

    # Progress
    progress = Column(Integer, default=0)  # 0-100

    # Capacity planning
    allocated_capacity = Column(Integer, default=0)  # Total story points allocated
    consumed_capacity = Column(Integer, default=0)  # Story points completed
    estimated_sprints = Column(Integer, nullable=True)

    # Additional data
    goals = Column(JSONB, nullable=True)  # List of goals
    risks = Column(JSONB, nullable=True)  # List of risks
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)
    initiative_id = Column(UUID(as_uuid=True), ForeignKey("initiatives.id"), nullable=True, index=True)
    team_id = Column(UUID(as_uuid=True), ForeignKey("teams.id"), nullable=True, index=True)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)

    # Relationships
    organization = relationship("Organization", back_populates="workstreams")
    initiative = relationship("Initiative", back_populates="workstreams")
    team = relationship("Team", back_populates="workstreams")
    owner = relationship("User")
    epics = relationship(
        "Epic",
        secondary=workstream_epics,
        back_populates="workstreams"
    )

    def __repr__(self):
        return f"<Workstream(id={self.id}, name='{self.name}', status={self.status})>"

    @property
    def capacity_utilization(self) -> float:
        """Calculate capacity utilization percentage"""
        if self.allocated_capacity > 0:
            return (self.consumed_capacity / self.allocated_capacity) * 100
        return 0.0

    @property
    def is_over_capacity(self) -> bool:
        """Check if workstream is over allocated capacity"""
        return self.consumed_capacity > self.allocated_capacity

    @property
    def remaining_capacity(self) -> int:
        """Calculate remaining capacity in story points"""
        return max(0, self.allocated_capacity - self.consumed_capacity)

    def calculate_estimated_sprints(self, team_velocity: float) -> int:
        """
        Calculate estimated sprints based on allocated capacity and team velocity

        Args:
            team_velocity: Team velocity in story points per sprint

        Returns:
            Estimated number of sprints
        """
        if team_velocity > 0:
            return int((self.allocated_capacity / team_velocity) + 0.5)  # Round up
        return 0
