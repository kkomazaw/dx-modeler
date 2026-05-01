"""
Digital Strategy entity
"""
from sqlalchemy import Column, String, Date, DateTime, ForeignKey, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.infrastructure.database.database import Base


class DigitalStrategy(Base):
    """Digital Strategy model"""

    __tablename__ = "digital_strategies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    organization_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)

    name = Column(String(255), nullable=False)
    vision = Column(String, nullable=False)
    mission = Column(String, nullable=True)
    maturity_level = Column(String(50), nullable=True)  # initial, developing, defined, managed, optimizing
    roadmap = Column(JSONB, nullable=True)  # {phases: [{name, start, end, objectives}]}

    status = Column(String(50), default="draft", nullable=False, index=True)  # draft, active, archived
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)

    # Relationships
    organization = relationship("Organization", back_populates="strategies")
    okrs = relationship("OKR", back_populates="strategy", cascade="all, delete-orphan")
    initiatives = relationship("Initiative", back_populates="strategy")
    kpis = relationship("KPI", back_populates="strategy")

    # Constraints
    __table_args__ = (
        CheckConstraint("end_date >= start_date", name="valid_dates"),
    )

    def __repr__(self):
        return f"<DigitalStrategy(id={self.id}, name={self.name})>"
