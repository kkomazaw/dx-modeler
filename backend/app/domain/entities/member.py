"""
Member Entity

Represents a team member in the organization.
"""
from sqlalchemy import Column, String, Text, Integer, Numeric, Date, ForeignKey, Enum as SQLEnum, Table, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class MemberRole(str, enum.Enum):
    """Member role enumeration"""
    DEVELOPER = "developer"
    SENIOR_DEVELOPER = "senior_developer"
    TECH_LEAD = "tech_lead"
    ARCHITECT = "architect"
    DESIGNER = "designer"
    PRODUCT_MANAGER = "product_manager"
    PROJECT_MANAGER = "project_manager"
    QA_ENGINEER = "qa_engineer"
    DEVOPS_ENGINEER = "devops_engineer"
    DATA_ENGINEER = "data_engineer"
    BUSINESS_ANALYST = "business_analyst"
    SCRUM_MASTER = "scrum_master"


class MemberStatus(str, enum.Enum):
    """Member status enumeration"""
    ACTIVE = "active"
    ON_LEAVE = "on_leave"
    INACTIVE = "inactive"
    CONTRACTOR = "contractor"


class ProficiencyLevel(str, enum.Enum):
    """Skill proficiency level enumeration"""
    BEGINNER = "beginner"  # 0-1 year
    INTERMEDIATE = "intermediate"  # 1-3 years
    ADVANCED = "advanced"  # 3-5 years
    EXPERT = "expert"  # 5+ years


# Association table for member-skill many-to-many relationship
member_skills = Table(
    "member_skills",
    Base.metadata,
    Column("member_id", UUID(as_uuid=True), ForeignKey("members.id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", UUID(as_uuid=True), ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True),
    Column("proficiency_level", SQLEnum(ProficiencyLevel), nullable=False, default=ProficiencyLevel.INTERMEDIATE),
    Column("years_of_experience", Integer, default=0),
    Column("certifications", JSONB, nullable=True),  # List of certifications
    Column("last_used_date", Date, nullable=True),
    Column("notes", Text, nullable=True),
)


class Member(Base, TimestampMixin):
    """
    Member Model

    Represents a team member with their role, availability,
    and skills.
    """
    __tablename__ = "members"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    full_name = Column(String(200), nullable=False, index=True)
    email = Column(String(255), nullable=False, index=True)
    role = Column(
        SQLEnum(MemberRole),
        nullable=False,
        default=MemberRole.DEVELOPER,
        index=True
    )
    status = Column(
        SQLEnum(MemberStatus),
        nullable=False,
        default=MemberStatus.ACTIVE,
        index=True
    )

    # Employment details
    job_title = Column(String(200), nullable=True)
    department = Column(String(200), nullable=True)
    location = Column(String(200), nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)

    # Capacity and cost
    availability_percentage = Column(
        Integer,
        default=100,
        nullable=False
    )  # 0-100
    cost_per_hour = Column(Numeric(10, 2), nullable=True)
    cost_currency = Column(String(3), default="USD", nullable=False)

    # Contact information
    phone = Column(String(50), nullable=True)
    timezone = Column(String(50), nullable=True)

    # Additional data
    bio = Column(Text, nullable=True)
    profile_image_url = Column(String(500), nullable=True)
    linkedin_url = Column(String(500), nullable=True)
    github_url = Column(String(500), nullable=True)
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )
    team_id = Column(
        UUID(as_uuid=True),
        ForeignKey("teams.id"),
        nullable=True,
        index=True
    )
    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
        index=True,
        unique=True
    )  # Link to user account if they have one

    # Relationships
    organization = relationship("Organization", back_populates="members")
    team = relationship("Team", back_populates="members")
    user = relationship("User", back_populates="member")
    skills = relationship(
        "Skill",
        secondary=member_skills,
        back_populates="members"
    )

    def __repr__(self):
        return f"<Member(id={self.id}, name='{self.full_name}', role={self.role})>"

    @property
    def is_available(self) -> bool:
        """Check if member is available for work"""
        return self.status == MemberStatus.ACTIVE and self.availability_percentage > 0

    @property
    def effective_capacity(self) -> float:
        """Calculate effective capacity considering availability"""
        if self.status != MemberStatus.ACTIVE:
            return 0.0
        return self.availability_percentage / 100.0

    def get_skill_proficiency(self, skill_id: UUID) -> str:
        """Get proficiency level for a specific skill"""
        # This would need to query the association table
        # Implementation would be in the service layer
        pass


class Skill(Base, TimestampMixin):
    """
    Skill Model

    Represents a skill that members can have.
    """
    __tablename__ = "skills"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=False, index=True)  # Technical, Business, Soft Skills, etc.

    # Demand and importance
    is_critical = Column(Boolean, default=False, nullable=False)  # Is this a critical skill for the org?
    demand_level = Column(Integer, default=0, nullable=False)  # 0-100, how in-demand is this skill

    # Metadata
    related_skills = Column(JSONB, nullable=True)  # List of related skill IDs
    learning_resources = Column(JSONB, nullable=True)  # List of learning resources
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )

    # Relationships
    organization = relationship("Organization", back_populates="skills")
    members = relationship(
        "Member",
        secondary=member_skills,
        back_populates="skills"
    )

    def __repr__(self):
        return f"<Skill(id={self.id}, name='{self.name}', category='{self.category}')>"


