"""
OKR (Objectives and Key Results) entities
"""
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, CheckConstraint, Numeric, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.infrastructure.database.database import Base


class OKR(Base):
    """OKR (Objective and Key Results) model"""

    __tablename__ = "okrs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    strategy_id = Column(UUID(as_uuid=True), ForeignKey("digital_strategies.id", ondelete="CASCADE"), nullable=False, index=True)
    parent_okr_id = Column(UUID(as_uuid=True), ForeignKey("okrs.id"), nullable=True)  # For hierarchical OKRs

    objective = Column(String, nullable=False)
    description = Column(String, nullable=True)
    quarter = Column(String(10), nullable=True, index=True)  # 2024-Q1, 2024-Q2, etc.
    year = Column(Integer, nullable=False, index=True)

    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    status = Column(String(50), default="draft", nullable=False)  # draft, active, completed, cancelled
    progress = Column(Integer, default=0, nullable=False)  # 0-100

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    strategy = relationship("DigitalStrategy", back_populates="okrs")
    key_results = relationship("KeyResult", back_populates="okr", cascade="all, delete-orphan")
    parent = relationship("OKR", remote_side=[id], backref="children")
    initiatives = relationship("Initiative", back_populates="okr")
    kpis = relationship("KPI", back_populates="okr")

    # Constraints
    __table_args__ = (
        CheckConstraint("progress >= 0 AND progress <= 100", name="valid_progress"),
    )

    def __repr__(self):
        return f"<OKR(id={self.id}, objective={self.objective[:30]}...)>"


class KeyResult(Base):
    """Key Result model"""

    __tablename__ = "key_results"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    okr_id = Column(UUID(as_uuid=True), ForeignKey("okrs.id", ondelete="CASCADE"), nullable=False, index=True)

    description = Column(String, nullable=False)
    metric_name = Column(String(255), nullable=False)
    baseline_value = Column(Numeric(15, 2), nullable=True)
    target_value = Column(Numeric(15, 2), nullable=False)
    current_value = Column(Numeric(15, 2), default=0, nullable=False)
    unit = Column(String(50), nullable=True)  # %, count, revenue, etc.

    progress = Column(Integer, default=0, nullable=False)  # 0-100
    due_date = Column(Date, nullable=True)
    status = Column(String(50), default="on_track", nullable=False)  # on_track, at_risk, behind, completed

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    okr = relationship("OKR", back_populates="key_results")
    kpis = relationship("KPI", back_populates="key_result")

    def __repr__(self):
        return f"<KeyResult(id={self.id}, description={self.description[:30]}...)>"
