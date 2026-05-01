"""
Workstream Service

Business logic for workstream and team management.
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.domain.entities.workstream import Workstream, WorkstreamStatus, workstream_epics
from app.domain.entities.team import Team
from app.domain.entities.epic import Epic
from app.api.schemas.workstream import (
    WorkstreamCreate,
    WorkstreamUpdate,
    TeamCreate,
    TeamUpdate,
)
from app.core.exceptions import NotFoundError, ValidationError
from app.core.logging import logger


class WorkstreamService:
    """Workstream and team management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # Team operations

    async def create_team(self, team_data: TeamCreate) -> Team:
        """Create a new team"""
        team = Team(**team_data.model_dump(exclude_unset=True))

        self.db.add(team)
        await self.db.commit()
        await self.db.refresh(team)

        logger.info(f"Created team: {team.id} - {team.name}")
        return team

    async def get_team(self, team_id: UUID) -> Team:
        """Get team by ID"""
        result = await self.db.execute(
            select(Team)
            .options(selectinload(Team.workstreams))
            .where(Team.id == team_id)
        )
        team = result.scalar_one_or_none()

        if not team:
            raise NotFoundError(f"Team {team_id} not found")

        return team

    async def list_teams(
        self,
        organization_id: UUID,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Team], int]:
        """List teams for an organization"""
        query = select(Team).where(Team.organization_id == organization_id)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Team.name)
        result = await self.db.execute(query)
        teams = result.scalars().all()

        return list(teams), total or 0

    async def update_team(self, team_id: UUID, team_data: TeamUpdate) -> Team:
        """Update team"""
        team = await self.get_team(team_id)

        update_data = team_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(team, field, value)

        await self.db.commit()
        await self.db.refresh(team)

        logger.info(f"Updated team: {team.id}")
        return team

    async def delete_team(self, team_id: UUID) -> bool:
        """Delete team"""
        team = await self.get_team(team_id)

        await self.db.delete(team)
        await self.db.commit()

        logger.info(f"Deleted team: {team_id}")
        return True

    # Workstream operations

    async def create_workstream(self, workstream_data: WorkstreamCreate) -> Workstream:
        """Create a new workstream"""
        epic_ids = workstream_data.epic_ids
        workstream_dict = workstream_data.model_dump(exclude={'epic_ids'}, exclude_unset=True)

        workstream = Workstream(**workstream_dict)

        self.db.add(workstream)
        await self.db.flush()  # Get ID before assigning epics

        # Assign initial epics if provided
        if epic_ids:
            await self._assign_epics_to_workstream(workstream.id, epic_ids)

        await self.db.commit()
        await self.db.refresh(workstream)

        logger.info(f"Created workstream: {workstream.id} - {workstream.name}")
        return workstream

    async def get_workstream(self, workstream_id: UUID) -> Workstream:
        """Get workstream by ID"""
        result = await self.db.execute(
            select(Workstream)
            .options(
                selectinload(Workstream.epics),
                selectinload(Workstream.team),
                selectinload(Workstream.initiative),
                selectinload(Workstream.owner)
            )
            .where(Workstream.id == workstream_id)
        )
        workstream = result.scalar_one_or_none()

        if not workstream:
            raise NotFoundError(f"Workstream {workstream_id} not found")

        return workstream

    async def list_workstreams(
        self,
        organization_id: UUID,
        initiative_id: Optional[UUID] = None,
        team_id: Optional[UUID] = None,
        status: Optional[WorkstreamStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Workstream], int]:
        """List workstreams with filters"""
        query = select(Workstream).where(Workstream.organization_id == organization_id)

        if initiative_id:
            query = query.where(Workstream.initiative_id == initiative_id)

        if team_id:
            query = query.where(Workstream.team_id == team_id)

        if status:
            query = query.where(Workstream.status == status)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Workstream.created_at.desc())
        result = await self.db.execute(query)
        workstreams = result.scalars().all()

        return list(workstreams), total or 0

    async def update_workstream(
        self,
        workstream_id: UUID,
        workstream_data: WorkstreamUpdate
    ) -> Workstream:
        """Update workstream"""
        workstream = await self.get_workstream(workstream_id)

        update_data = workstream_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(workstream, field, value)

        await self.db.commit()
        await self.db.refresh(workstream)

        logger.info(f"Updated workstream: {workstream.id}")
        return workstream

    async def delete_workstream(self, workstream_id: UUID) -> bool:
        """Delete workstream"""
        workstream = await self.get_workstream(workstream_id)

        await self.db.delete(workstream)
        await self.db.commit()

        logger.info(f"Deleted workstream: {workstream_id}")
        return True

    # Epic assignment operations

    async def assign_epics(
        self,
        workstream_id: UUID,
        epic_ids: List[UUID]
    ) -> Dict[str, Any]:
        """Assign epics to workstream"""
        workstream = await self.get_workstream(workstream_id)

        assigned_count = await self._assign_epics_to_workstream(workstream_id, epic_ids)

        # Recalculate capacity
        await self._recalculate_workstream_capacity(workstream_id)

        await self.db.commit()

        logger.info(f"Assigned {assigned_count} epics to workstream {workstream_id}")

        # Get updated workstream
        workstream = await self.get_workstream(workstream_id)

        return {
            "workstream_id": workstream.id,
            "assigned_epic_ids": epic_ids,
            "total_story_points": workstream.allocated_capacity
        }

    async def unassign_epic(
        self,
        workstream_id: UUID,
        epic_id: UUID
    ) -> bool:
        """Unassign epic from workstream"""
        # Delete association
        await self.db.execute(
            workstream_epics.delete().where(
                and_(
                    workstream_epics.c.workstream_id == workstream_id,
                    workstream_epics.c.epic_id == epic_id
                )
            )
        )

        # Recalculate capacity
        await self._recalculate_workstream_capacity(workstream_id)

        await self.db.commit()

        logger.info(f"Unassigned epic {epic_id} from workstream {workstream_id}")
        return True

    async def _assign_epics_to_workstream(
        self,
        workstream_id: UUID,
        epic_ids: List[UUID]
    ) -> int:
        """Internal method to assign epics"""
        assigned_count = 0

        for epic_id in epic_ids:
            # Check if epic exists
            result = await self.db.execute(
                select(Epic).where(Epic.id == epic_id)
            )
            epic = result.scalar_one_or_none()

            if epic:
                # Insert association
                await self.db.execute(
                    workstream_epics.insert().values(
                        workstream_id=workstream_id,
                        epic_id=epic_id,
                        order_index=assigned_count
                    )
                )
                assigned_count += 1

        return assigned_count

    async def _recalculate_workstream_capacity(self, workstream_id: UUID) -> None:
        """Recalculate workstream allocated capacity based on assigned epics"""
        workstream = await self.get_workstream(workstream_id)

        total_story_points = 0
        completed_story_points = 0

        for epic in workstream.epics:
            total_story_points += epic.story_points_total
            completed_story_points += epic.story_points_completed

        workstream.allocated_capacity = total_story_points
        workstream.consumed_capacity = completed_story_points

        # Calculate progress
        if total_story_points > 0:
            workstream.progress = int((completed_story_points / total_story_points) * 100)
        else:
            workstream.progress = 0

    # Capacity planning

    async def calculate_capacity_planning(
        self,
        workstream_id: UUID
    ) -> Dict[str, Any]:
        """Calculate capacity planning metrics for workstream"""
        workstream = await self.get_workstream(workstream_id)

        team = None
        team_velocity = 0.0
        estimated_sprints = 0
        estimated_completion_weeks = 0.0

        if workstream.team_id:
            team = await self.get_team(workstream.team_id)
            team_velocity = team.velocity

            if team_velocity > 0:
                estimated_sprints = workstream.calculate_estimated_sprints(team.capacity_per_sprint)
                estimated_completion_weeks = workstream.allocated_capacity / team_velocity

        return {
            "workstream_id": workstream.id,
            "team_id": workstream.team_id,
            "team_velocity": team_velocity,
            "allocated_capacity": workstream.allocated_capacity,
            "consumed_capacity": workstream.consumed_capacity,
            "remaining_capacity": workstream.remaining_capacity,
            "capacity_utilization": workstream.capacity_utilization,
            "estimated_sprints": estimated_sprints,
            "estimated_completion_weeks": estimated_completion_weeks,
            "is_over_capacity": workstream.is_over_capacity
        }

    async def update_workstream_progress(self, workstream_id: UUID) -> Workstream:
        """Update workstream progress based on epic completion"""
        await self._recalculate_workstream_capacity(workstream_id)

        await self.db.commit()

        workstream = await self.get_workstream(workstream_id)
        return workstream
