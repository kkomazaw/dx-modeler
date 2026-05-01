"""
User entity
"""
from sqlalchemy import Column, String, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid

from app.infrastructure.database.database import Base


class User(Base):
    """User model"""

    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=True)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=True)  # NULL for SSO users

    is_active = Column(Boolean, default=True, nullable=False)
    is_superuser = Column(Boolean, default=False, nullable=False)

    last_login = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationships
    owned_initiatives = relationship("Initiative", foreign_keys="Initiative.owner_id", back_populates="owner")
    owned_epics = relationship("Epic", foreign_keys="Epic.owner_id", back_populates="owner")
    assigned_stories = relationship("UserStory", foreign_keys="UserStory.assignee_id", back_populates="assignee")
    owned_systems = relationship("System", foreign_keys="System.owner_id", back_populates="owner")
    owned_kpis = relationship("KPI", foreign_keys="KPI.owner_id", back_populates="owner")
    member = relationship("Member", back_populates="user", uselist=False)

    def __repr__(self):
        return f"<User(id={self.id}, email={self.email})>"
