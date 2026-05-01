"""
Digital Strategy service
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID

from app.domain.entities.digital_strategy import DigitalStrategy
from app.domain.entities.organization import Organization
from app.schemas.strategy import StrategyCreate, StrategyUpdate
from app.core.exceptions import NotFoundError, ValidationError


class StrategyService:
    """Digital Strategy service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, strategy_data: StrategyCreate, user_id: UUID) -> DigitalStrategy:
        """Create a new strategy"""
        # Verify organization exists
        result = await self.db.execute(
            select(Organization).where(Organization.id == strategy_data.organization_id)
        )
        organization = result.scalar_one_or_none()

        if not organization:
            raise NotFoundError(
                message="Organization not found",
                details={"organization_id": str(strategy_data.organization_id)}
            )

        # Create strategy
        strategy = DigitalStrategy(
            **strategy_data.model_dump(),
            created_by=user_id
        )

        self.db.add(strategy)
        await self.db.flush()
        await self.db.refresh(strategy)

        return strategy

    async def get(self, strategy_id: UUID) -> DigitalStrategy:
        """Get strategy by ID"""
        result = await self.db.execute(
            select(DigitalStrategy).where(DigitalStrategy.id == strategy_id)
        )
        strategy = result.scalar_one_or_none()

        if not strategy:
            raise NotFoundError(
                message="Strategy not found",
                details={"strategy_id": str(strategy_id)}
            )

        return strategy

    async def list(
        self,
        organization_id: Optional[UUID] = None,
        status: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[DigitalStrategy]:
        """List strategies with optional filters"""
        query = select(DigitalStrategy)

        if organization_id:
            query = query.where(DigitalStrategy.organization_id == organization_id)

        if status:
            query = query.where(DigitalStrategy.status == status)

        query = query.offset(skip).limit(limit).order_by(DigitalStrategy.created_at.desc())

        result = await self.db.execute(query)
        strategies = result.scalars().all()

        return list(strategies)

    async def update(
        self,
        strategy_id: UUID,
        strategy_data: StrategyUpdate
    ) -> DigitalStrategy:
        """Update strategy"""
        strategy = await self.get(strategy_id)

        # Update fields
        update_data = strategy_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(strategy, field, value)

        await self.db.flush()
        await self.db.refresh(strategy)

        return strategy

    async def delete(self, strategy_id: UUID) -> None:
        """Delete strategy"""
        strategy = await self.get(strategy_id)

        await self.db.delete(strategy)
        await self.db.flush()
