"""
System Entity

Represents an IT system in the organization's portfolio.
"""
from sqlalchemy import Column, String, Text, Integer, ForeignKey, Enum as SQLEnum, Table
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid
import enum

from app.infrastructure.database.database import Base
from app.domain.entities.base import TimestampMixin


class SystemType(str, enum.Enum):
    """System type enumeration"""
    CORE = "core"  # Core business system
    SUPPORTING = "supporting"  # Supporting system
    INFRASTRUCTURE = "infrastructure"  # Infrastructure/Platform
    ANALYTICS = "analytics"  # Analytics/BI system
    CUSTOMER_FACING = "customer_facing"  # Customer-facing application
    INTERNAL = "internal"  # Internal tool


class HostingType(str, enum.Enum):
    """Hosting type enumeration"""
    ON_PREMISE = "on_premise"
    CLOUD = "cloud"
    HYBRID = "hybrid"
    SAAS = "saas"


class BusinessCriticality(str, enum.Enum):
    """Business criticality level"""
    CRITICAL = "critical"  # Mission critical
    HIGH = "high"  # High importance
    MEDIUM = "medium"  # Medium importance
    LOW = "low"  # Low importance


class ModernizationRecommendation(str, enum.Enum):
    """Modernization strategy (6Rs)"""
    RETIRE = "retire"  # Decommission
    REPLACE = "replace"  # Replace with new solution
    REHOST = "rehost"  # Lift and shift
    REPLATFORM = "replatform"  # Lift, tinker, and shift
    REFACTOR = "refactor"  # Re-architect
    RETAIN = "retain"  # Keep as-is


# Association table for system-initiative many-to-many relationship
system_initiatives = Table(
    "system_initiatives",
    Base.metadata,
    Column("system_id", UUID(as_uuid=True), ForeignKey("systems.id", ondelete="CASCADE"), primary_key=True),
    Column("initiative_id", UUID(as_uuid=True), ForeignKey("initiatives.id", ondelete="CASCADE"), primary_key=True),
    Column("impact_description", Text, nullable=True),
)


class System(Base, TimestampMixin):
    """
    System Model

    Represents an IT system in the organization's portfolio with
    technical details, business criticality, and modernization recommendations.
    """
    __tablename__ = "systems"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Basic information
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    system_type = Column(
        SQLEnum(SystemType),
        nullable=False,
        default=SystemType.SUPPORTING,
        index=True
    )

    # Technical details
    technology_stack = Column(JSONB, nullable=True)  # List of technologies
    version = Column(String(50), nullable=True)
    hosting_type = Column(
        SQLEnum(HostingType),
        nullable=False,
        default=HostingType.ON_PREMISE,
        index=True
    )
    hosting_details = Column(Text, nullable=True)

    # Business information
    business_criticality = Column(
        SQLEnum(BusinessCriticality),
        nullable=False,
        default=BusinessCriticality.MEDIUM,
        index=True
    )
    business_owner = Column(String(200), nullable=True)
    technical_owner = Column(String(200), nullable=True)

    # Technical debt and modernization
    technical_debt_score = Column(
        Integer,
        default=0,
        nullable=False
    )  # 0-100 (higher = more debt)
    modernization_recommendation = Column(
        SQLEnum(ModernizationRecommendation),
        nullable=True,
        index=True
    )
    modernization_rationale = Column(Text, nullable=True)

    # Metrics
    user_count = Column(Integer, default=0, nullable=True)
    uptime_percentage = Column(Integer, default=100, nullable=True)  # 0-100
    annual_cost = Column(Integer, nullable=True)  # In cents

    # Additional data
    integrations = Column(JSONB, nullable=True)  # List of integration points
    compliance_requirements = Column(JSONB, nullable=True)  # List of compliance needs
    documentation_url = Column(String(500), nullable=True)
    extra_metadata = Column(JSONB, nullable=True)

    # Foreign keys
    organization_id = Column(
        UUID(as_uuid=True),
        ForeignKey("organizations.id"),
        nullable=False,
        index=True
    )
    owner_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    # Relationships
    organization = relationship("Organization", back_populates="systems")
    owner = relationship("User", back_populates="owned_systems")
    initiatives = relationship(
        "Initiative",
        secondary=system_initiatives,
        back_populates="systems"
    )

    def __repr__(self):
        return f"<System(id={self.id}, name='{self.name}', type={self.system_type})>"

    @property
    def is_legacy(self) -> bool:
        """Check if system is considered legacy (high technical debt)"""
        return self.technical_debt_score >= 70

    @property
    def needs_modernization(self) -> bool:
        """Check if system needs modernization"""
        return self.modernization_recommendation in [
            ModernizationRecommendation.RETIRE,
            ModernizationRecommendation.REPLACE,
            ModernizationRecommendation.REFACTOR,
        ]

    @property
    def risk_level(self) -> str:
        """Calculate overall risk level based on criticality and technical debt"""
        if self.business_criticality == BusinessCriticality.CRITICAL:
            if self.technical_debt_score >= 70:
                return "critical"
            elif self.technical_debt_score >= 50:
                return "high"
        elif self.business_criticality == BusinessCriticality.HIGH:
            if self.technical_debt_score >= 70:
                return "high"
            elif self.technical_debt_score >= 50:
                return "medium"

        if self.technical_debt_score >= 80:
            return "high"
        elif self.technical_debt_score >= 60:
            return "medium"
        else:
            return "low"

    def calculate_technical_debt_score(self) -> int:
        """
        Calculate technical debt score based on various factors.
        This is a placeholder for more sophisticated scoring logic.
        """
        score = 0

        # Age factor (if version info available)
        # Technology stack factor
        # Uptime factor
        if self.uptime_percentage and self.uptime_percentage < 99:
            score += (100 - self.uptime_percentage) * 2

        # Hosting factor
        if self.hosting_type == HostingType.ON_PREMISE:
            score += 10

        self.technical_debt_score = min(score, 100)
        return self.technical_debt_score
