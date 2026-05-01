"""
Team Entity

Represents a team that works on initiatives and epics.
"""
from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class Team(Base, TimestampMixin):
    """
    Team Model

    Represents a delivery team that can be assigned to workstreams.
    """
    __tablename__ = "teams"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(String, nullable=True)

    # Capacity (story points per sprint)
    capacity_per_sprint = Column(Integer, default=20, nullable=False)
    sprint_length_weeks = Column(Integer, default=2, nullable=False)

    # Team details
    team_lead_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    member_count = Column(Integer, default=0, nullable=False)

    # Additional data
    skills = Column(JSONB, nullable=True)  # List of team skills
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False, index=True)

    # Relationships
    organization = relationship("Organization", back_populates="teams")
    team_lead = relationship("User", foreign_keys=[team_lead_id])
    workstreams = relationship("Workstream", back_populates="team")
    members = relationship("Member", back_populates="team")

    def __repr__(self):
        return f"<Team(id={self.id}, name='{self.name}')>"

    @property
    def velocity(self) -> float:
        """Calculate team velocity (story points per week)"""
        if self.sprint_length_weeks > 0:
            return self.capacity_per_sprint / self.sprint_length_weeks
        return 0.0
