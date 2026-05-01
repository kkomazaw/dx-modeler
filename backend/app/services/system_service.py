"""
System Service

Business logic for system portfolio management.
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.domain.entities.system import (
    System,
    SystemType,
    HostingType,
    BusinessCriticality,
    ModernizationRecommendation,
    system_initiatives,
)
from app.domain.entities.initiative import Initiative
from app.api.schemas.system import (
    SystemCreate,
    SystemUpdate,
    PortfolioMatrixItem,
)
from app.core.exceptions import NotFoundError, ValidationError
from app.core.logging import logger


class SystemService:
    """System portfolio management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # System CRUD operations

    async def create_system(self, system_data: SystemCreate) -> System:
        """Create a new system"""
        initiative_ids = system_data.initiative_ids
        system_dict = system_data.model_dump(exclude={'initiative_ids'}, exclude_unset=True)

        system = System(**system_dict)

        self.db.add(system)
        await self.db.flush()  # Get ID before assigning initiatives

        # Assign initial initiatives if provided
        if initiative_ids:
            await self._assign_initiatives_to_system(system.id, initiative_ids)

        await self.db.commit()
        await self.db.refresh(system)

        logger.info(f"Created system: {system.id} - {system.name}")
        return system

    async def get_system(self, system_id: UUID) -> System:
        """Get system by ID"""
        result = await self.db.execute(
            select(System)
            .options(
                selectinload(System.initiatives),
                selectinload(System.owner),
                selectinload(System.organization)
            )
            .where(System.id == system_id)
        )
        system = result.scalar_one_or_none()

        if not system:
            raise NotFoundError(f"System {system_id} not found")

        return system

    async def list_systems(
        self,
        organization_id: UUID,
        system_type: Optional[SystemType] = None,
        hosting_type: Optional[HostingType] = None,
        business_criticality: Optional[BusinessCriticality] = None,
        modernization_recommendation: Optional[ModernizationRecommendation] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[System], int]:
        """List systems with filters"""
        query = select(System).where(System.organization_id == organization_id)

        if system_type:
            query = query.where(System.system_type == system_type)

        if hosting_type:
            query = query.where(System.hosting_type == hosting_type)

        if business_criticality:
            query = query.where(System.business_criticality == business_criticality)

        if modernization_recommendation:
            query = query.where(System.modernization_recommendation == modernization_recommendation)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(System.name)
        result = await self.db.execute(query)
        systems = result.scalars().all()

        return list(systems), total or 0

    async def update_system(
        self,
        system_id: UUID,
        system_data: SystemUpdate
    ) -> System:
        """Update system"""
        system = await self.get_system(system_id)

        update_data = system_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(system, field, value)

        await self.db.commit()
        await self.db.refresh(system)

        logger.info(f"Updated system: {system.id}")
        return system

    async def delete_system(self, system_id: UUID) -> bool:
        """Delete system"""
        system = await self.get_system(system_id)

        await self.db.delete(system)
        await self.db.commit()

        logger.info(f"Deleted system: {system_id}")
        return True

    # Initiative assignment operations

    async def assign_initiatives(
        self,
        system_id: UUID,
        initiative_ids: List[UUID],
        impact_descriptions: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """Assign initiatives to system"""
        system = await self.get_system(system_id)

        assigned_count = await self._assign_initiatives_to_system(
            system_id,
            initiative_ids,
            impact_descriptions
        )

        await self.db.commit()

        logger.info(f"Assigned {assigned_count} initiatives to system {system_id}")

        return {
            "system_id": system.id,
            "assigned_initiative_ids": initiative_ids,
        }

    async def unassign_initiative(
        self,
        system_id: UUID,
        initiative_id: UUID
    ) -> bool:
        """Unassign initiative from system"""
        # Delete association
        await self.db.execute(
            system_initiatives.delete().where(
                and_(
                    system_initiatives.c.system_id == system_id,
                    system_initiatives.c.initiative_id == initiative_id
                )
            )
        )

        await self.db.commit()

        logger.info(f"Unassigned initiative {initiative_id} from system {system_id}")
        return True

    async def _assign_initiatives_to_system(
        self,
        system_id: UUID,
        initiative_ids: List[UUID],
        impact_descriptions: Optional[Dict[str, str]] = None
    ) -> int:
        """Internal method to assign initiatives"""
        assigned_count = 0

        for initiative_id in initiative_ids:
            # Check if initiative exists
            result = await self.db.execute(
                select(Initiative).where(Initiative.id == initiative_id)
            )
            initiative = result.scalar_one_or_none()

            if initiative:
                impact_desc = None
                if impact_descriptions:
                    impact_desc = impact_descriptions.get(str(initiative_id))

                # Insert association
                await self.db.execute(
                    system_initiatives.insert().values(
                        system_id=system_id,
                        initiative_id=initiative_id,
                        impact_description=impact_desc
                    )
                )
                assigned_count += 1

        return assigned_count

    # Portfolio analysis

    async def analyze_portfolio(
        self,
        organization_id: UUID
    ) -> Dict[str, Any]:
        """Analyze system portfolio for an organization"""
        # Get all systems
        systems, total = await self.list_systems(
            organization_id=organization_id,
            limit=1000  # Get all systems
        )

        # Analyze by type
        systems_by_type = {}
        for sys_type in SystemType:
            count = sum(1 for s in systems if s.system_type == sys_type)
            if count > 0:
                systems_by_type[sys_type.value] = count

        # Analyze by criticality
        systems_by_criticality = {}
        for criticality in BusinessCriticality:
            count = sum(1 for s in systems if s.business_criticality == criticality)
            if count > 0:
                systems_by_criticality[criticality.value] = count

        # Analyze by hosting
        systems_by_hosting = {}
        for hosting in HostingType:
            count = sum(1 for s in systems if s.hosting_type == hosting)
            if count > 0:
                systems_by_hosting[hosting.value] = count

        # Legacy systems
        legacy_systems_count = sum(1 for s in systems if s.is_legacy)

        # Systems needing modernization
        systems_needing_modernization = sum(1 for s in systems if s.needs_modernization)

        # Total annual cost
        total_annual_cost = sum(
            s.annual_cost for s in systems if s.annual_cost is not None
        )

        # Average technical debt score
        debt_scores = [s.technical_debt_score for s in systems if s.technical_debt_score is not None]
        average_technical_debt_score = (
            sum(debt_scores) / len(debt_scores) if debt_scores else 0.0
        )

        # High risk systems
        high_risk_systems = [
            PortfolioMatrixItem(
                system_id=s.id,
                system_name=s.name,
                business_criticality=s.business_criticality,
                technical_debt_score=s.technical_debt_score,
                risk_level=s.risk_level,
                modernization_recommendation=s.modernization_recommendation,
                annual_cost=s.annual_cost
            )
            for s in systems
            if s.risk_level in ["critical", "high"]
        ]

        # Modernization candidates
        modernization_candidates = [
            PortfolioMatrixItem(
                system_id=s.id,
                system_name=s.name,
                business_criticality=s.business_criticality,
                technical_debt_score=s.technical_debt_score,
                risk_level=s.risk_level,
                modernization_recommendation=s.modernization_recommendation,
                annual_cost=s.annual_cost
            )
            for s in systems
            if s.needs_modernization
        ]

        return {
            "total_systems": total,
            "systems_by_type": systems_by_type,
            "systems_by_criticality": systems_by_criticality,
            "systems_by_hosting": systems_by_hosting,
            "legacy_systems_count": legacy_systems_count,
            "systems_needing_modernization": systems_needing_modernization,
            "total_annual_cost": total_annual_cost,
            "average_technical_debt_score": round(average_technical_debt_score, 2),
            "high_risk_systems": high_risk_systems,
            "modernization_candidates": modernization_candidates,
        }

    # Technical debt scoring

    async def calculate_technical_debt_score(
        self,
        system_id: UUID
    ) -> Dict[str, Any]:
        """Calculate technical debt score for a system"""
        system = await self.get_system(system_id)

        # Use the entity method to calculate score
        score = system.calculate_technical_debt_score()

        # Build detailed factors (placeholder for more sophisticated logic)
        score_factors = {
            "hosting_type": system.hosting_type.value,
            "uptime_percentage": system.uptime_percentage,
            "business_criticality": system.business_criticality.value,
        }

        # Generate recommendations
        recommendations = []

        if system.is_legacy:
            recommendations.append(
                "This system has high technical debt and should be prioritized for modernization"
            )

        if system.hosting_type == HostingType.ON_PREMISE:
            recommendations.append(
                "Consider migrating to cloud hosting to reduce infrastructure costs and improve scalability"
            )

        if system.uptime_percentage and system.uptime_percentage < 99:
            recommendations.append(
                "Low uptime percentage indicates reliability issues that should be addressed"
            )

        if system.business_criticality == BusinessCriticality.CRITICAL and system.technical_debt_score > 50:
            recommendations.append(
                "Critical system with significant technical debt - immediate action required"
            )

        if not system.modernization_recommendation:
            recommendations.append(
                "Define a modernization strategy (Retire, Replace, Rehost, Replatform, Refactor, or Retain)"
            )

        await self.db.commit()
        await self.db.refresh(system)

        return {
            "system_id": system.id,
            "technical_debt_score": score,
            "score_factors": score_factors,
            "recommendations": recommendations,
        }
