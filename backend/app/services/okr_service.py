"""
OKR service
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from uuid import UUID
from decimal import Decimal

from app.domain.entities.okr import OKR, KeyResult
from app.domain.entities.digital_strategy import DigitalStrategy
from app.schemas.okr import OKRCreate, OKRUpdate, KeyResultUpdate, OKRProgressUpdate
from app.core.exceptions import NotFoundError, ValidationError


class OKRService:
    """OKR service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def create(self, okr_data: OKRCreate, user_id: UUID) -> OKR:
        """Create a new OKR with key results"""
        # Verify strategy exists
        result = await self.db.execute(
            select(DigitalStrategy).where(DigitalStrategy.id == okr_data.strategy_id)
        )
        strategy = result.scalar_one_or_none()

        if not strategy:
            raise NotFoundError(
                message="Strategy not found",
                details={"strategy_id": str(okr_data.strategy_id)}
            )

        # Create OKR
        okr_dict = okr_data.model_dump(exclude={"key_results"})
        okr = OKR(**okr_dict)

        self.db.add(okr)
        await self.db.flush()

        # Create key results
        for kr_data in okr_data.key_results:
            key_result = KeyResult(
                okr_id=okr.id,
                **kr_data.model_dump()
            )
            self.db.add(key_result)

        await self.db.flush()
        await self.db.refresh(okr, ["key_results"])

        return okr

    async def get(self, okr_id: UUID) -> OKR:
        """Get OKR by ID with key results"""
        result = await self.db.execute(
            select(OKR)
            .options(selectinload(OKR.key_results))
            .where(OKR.id == okr_id)
        )
        okr = result.scalar_one_or_none()

        if not okr:
            raise NotFoundError(
                message="OKR not found",
                details={"okr_id": str(okr_id)}
            )

        return okr

    async def list(
        self,
        strategy_id: Optional[UUID] = None,
        quarter: Optional[str] = None,
        year: Optional[int] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[OKR]:
        """List OKRs with optional filters"""
        query = select(OKR).options(selectinload(OKR.key_results))

        if strategy_id:
            query = query.where(OKR.strategy_id == strategy_id)

        if quarter:
            query = query.where(OKR.quarter == quarter)

        if year:
            query = query.where(OKR.year == year)

        query = query.offset(skip).limit(limit).order_by(OKR.created_at.desc())

        result = await self.db.execute(query)
        okrs = result.scalars().all()

        return list(okrs)

    async def update(self, okr_id: UUID, okr_data: OKRUpdate) -> OKR:
        """Update OKR"""
        okr = await self.get(okr_id)

        # Update fields
        update_data = okr_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(okr, field, value)

        await self.db.flush()
        await self.db.refresh(okr, ["key_results"])

        return okr

    async def update_key_result(
        self,
        key_result_id: UUID,
        kr_data: KeyResultUpdate
    ) -> KeyResult:
        """Update key result"""
        result = await self.db.execute(
            select(KeyResult).where(KeyResult.id == key_result_id)
        )
        key_result = result.scalar_one_or_none()

        if not key_result:
            raise NotFoundError(
                message="Key result not found",
                details={"key_result_id": str(key_result_id)}
            )

        # Update fields
        update_data = kr_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(key_result, field, value)

        # Recalculate progress if current_value changed
        if "current_value" in update_data:
            key_result.progress = self._calculate_progress(
                key_result.baseline_value or Decimal(0),
                key_result.target_value,
                key_result.current_value
            )

        await self.db.flush()
        await self.db.refresh(key_result)

        # Update parent OKR progress
        await self._update_okr_progress(key_result.okr_id)

        return key_result

    async def update_progress(self, progress_data: OKRProgressUpdate) -> KeyResult:
        """Update key result progress"""
        kr_data = KeyResultUpdate(
            current_value=progress_data.current_value
        )
        return await self.update_key_result(progress_data.key_result_id, kr_data)

    async def delete(self, okr_id: UUID) -> None:
        """Delete OKR"""
        okr = await self.get(okr_id)

        await self.db.delete(okr)
        await self.db.flush()

    def _calculate_progress(
        self,
        baseline: Decimal,
        target: Decimal,
        current: Decimal
    ) -> int:
        """Calculate progress percentage"""
        if target == baseline:
            return 100 if current >= target else 0

        progress = ((current - baseline) / (target - baseline)) * 100
        return max(0, min(100, int(progress)))

    async def _update_okr_progress(self, okr_id: UUID) -> None:
        """Update OKR progress based on key results"""
        result = await self.db.execute(
            select(OKR)
            .options(selectinload(OKR.key_results))
            .where(OKR.id == okr_id)
        )
        okr = result.scalar_one_or_none()

        if okr and okr.key_results:
            # Calculate average progress from key results
            total_progress = sum(kr.progress for kr in okr.key_results)
            okr.progress = total_progress // len(okr.key_results)

            await self.db.flush()
