"""
Epic Entity

Represents an epic - a large body of work that can be broken down into user stories.
"""
from sqlalchemy import Column, String, Text, Integer, Date, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class EpicStatus(str, enum.Enum):
    """Epic status enumeration"""
    BACKLOG = "backlog"
    PLANNED = "planned"
    IN_PROGRESS = "in_progress"
    DONE = "done"
    CANCELLED = "cancelled"


class Epic(Base, TimestampMixin):
    """
    Epic Model

    Represents a large body of work that delivers significant value
    and can be broken down into smaller user stories.
    """
    __tablename__ = "epics"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    acceptance_criteria = Column(Text, nullable=True)

    # Status
    status = Column(
        SQLEnum(EpicStatus),
        nullable=False,
        default=EpicStatus.BACKLOG,
        index=True
    )

    # Timeline
    start_date = Column(Date, nullable=True)
    target_date = Column(Date, nullable=True)
    actual_completion_date = Column(Date, nullable=True)

    # Progress
    progress = Column(Integer, default=0)  # 0-100
    story_points_total = Column(Integer, default=0)
    story_points_completed = Column(Integer, default=0)

    # Priority and ordering
    priority = Column(Integer, default=0, index=True)  # Higher number = higher priority
    order_index = Column(Integer, default=0)  # For manual ordering within initiative

    # Additional data
    labels = Column(JSONB, nullable=True)  # List of labels
    technical_notes = Column(Text, nullable=True)
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    initiative_id = Column(UUID(as_uuid=True), ForeignKey("initiatives.id"), nullable=False, index=True)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)

    # Relationships
    initiative = relationship("Initiative", back_populates="epics")
    owner = relationship("User", back_populates="owned_epics")
    user_stories = relationship("UserStory", back_populates="epic", cascade="all, delete-orphan")
    workstreams = relationship(
        "Workstream",
        secondary="workstream_epics",
        back_populates="epics"
    )

    def __repr__(self):
        return f"<Epic(id={self.id}, name='{self.name}', status={self.status})>"

    @property
    def completion_percentage(self) -> int:
        """Calculate completion percentage based on story points"""
        if self.story_points_total > 0:
            return int((self.story_points_completed / self.story_points_total) * 100)
        return 0

    @property
    def is_completed(self) -> bool:
        """Check if epic is completed"""
        return self.status == EpicStatus.DONE

    @property
    def is_in_progress(self) -> bool:
        """Check if epic is currently being worked on"""
        return self.status == EpicStatus.IN_PROGRESS

    def update_progress(self):
        """Update progress based on story points"""
        self.progress = self.completion_percentage
