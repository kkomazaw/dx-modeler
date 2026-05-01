"""
User Story Entity

Represents a user story - a small, self-contained unit of work.
"""
from sqlalchemy import Column, String, Text, Integer, Date, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class UserStoryStatus(str, enum.Enum):
    """User story status enumeration"""
    BACKLOG = "backlog"
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    IN_REVIEW = "in_review"
    DONE = "done"
    BLOCKED = "blocked"


class UserStoryPriority(str, enum.Enum):
    """User story priority enumeration"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class UserStory(Base, TimestampMixin):
    """
    User Story Model

    Represents a user story in the format:
    "As a [user type], I want to [action], so that [benefit]"
    """
    __tablename__ = "user_stories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # User story format
    title = Column(String(200), nullable=False, index=True)
    user_type = Column(String(100), nullable=True)  # "As a ..."
    action = Column(Text, nullable=False)  # "I want to ..."
    benefit = Column(Text, nullable=True)  # "So that ..."

    # Additional details
    description = Column(Text, nullable=True)
    acceptance_criteria = Column(JSONB, nullable=True)  # List of acceptance criteria

    # Status and priority
    status = Column(
        SQLEnum(UserStoryStatus),
        nullable=False,
        default=UserStoryStatus.BACKLOG,
        index=True
    )
    priority = Column(
        SQLEnum(UserStoryPriority),
        nullable=False,
        default=UserStoryPriority.MEDIUM
    )

    # Estimation
    story_points = Column(Integer, nullable=True)  # Fibonacci: 1, 2, 3, 5, 8, 13
    estimated_hours = Column(Integer, nullable=True)
    actual_hours = Column(Integer, nullable=True)

    # Timeline
    start_date = Column(Date, nullable=True)
    completion_date = Column(Date, nullable=True)

    # Ordering
    order_index = Column(Integer, default=0)  # For manual ordering within epic

    # Additional data
    labels = Column(JSONB, nullable=True)  # List of labels
    technical_notes = Column(Text, nullable=True)
    test_notes = Column(Text, nullable=True)
    blocked_reason = Column(Text, nullable=True)
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    epic_id = Column(UUID(as_uuid=True), ForeignKey("epics.id"), nullable=False, index=True)
    assignee_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)

    # Relationships
    epic = relationship("Epic", back_populates="user_stories")
    assignee = relationship("User", back_populates="assigned_stories")

    def __repr__(self):
        return f"<UserStory(id={self.id}, title='{self.title}', status={self.status})>"

    @property
    def formatted_story(self) -> str:
        """Get formatted user story"""
        parts = []

        if self.user_type:
            parts.append(f"As a {self.user_type}")

        parts.append(f"I want to {self.action}")

        if self.benefit:
            parts.append(f"so that {self.benefit}")

        return ", ".join(parts)

    @property
    def is_completed(self) -> bool:
        """Check if user story is completed"""
        return self.status == UserStoryStatus.DONE

    @property
    def is_blocked(self) -> bool:
        """Check if user story is blocked"""
        return self.status == UserStoryStatus.BLOCKED

    @property
    def time_variance(self) -> int:
        """Calculate time variance in hours (negative means over estimate)"""
        if self.estimated_hours and self.actual_hours:
            return self.estimated_hours - self.actual_hours
        return 0
