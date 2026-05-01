"""
Initiative Service

Business logic for initiative, epic, and user story management.
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.domain.entities.initiative import Initiative, InitiativeStatus
from app.domain.entities.epic import Epic, EpicStatus
from app.domain.entities.user_story import UserStory, UserStoryStatus
from app.api.schemas.initiative import (
    InitiativeCreate,
    InitiativeUpdate,
    EpicCreate,
    EpicUpdate,
    UserStoryCreate,
    UserStoryUpdate,
)
from app.core.exceptions import NotFoundError, ValidationError
from app.core.logging import logger


class InitiativeService:
    """Initiative management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # Initiative operations

    async def create_initiative(self, initiative_data: InitiativeCreate) -> Initiative:
        """Create a new initiative"""
        initiative = Initiative(
            **initiative_data.model_dump(exclude_unset=True)
        )

        self.db.add(initiative)
        await self.db.commit()
        await self.db.refresh(initiative)

        logger.info(f"Created initiative: {initiative.id} - {initiative.name}")
        return initiative

    async def get_initiative(self, initiative_id: UUID) -> Initiative:
        """Get initiative by ID"""
        result = await self.db.execute(
            select(Initiative)
            .options(
                selectinload(Initiative.epics).selectinload(Epic.user_stories),
                selectinload(Initiative.owner),
                selectinload(Initiative.strategy),
                selectinload(Initiative.okr)
            )
            .where(Initiative.id == initiative_id)
        )
        initiative = result.scalar_one_or_none()

        if not initiative:
            raise NotFoundError(f"Initiative {initiative_id} not found")

        return initiative

    async def list_initiatives(
        self,
        organization_id: UUID,
        strategy_id: Optional[UUID] = None,
        okr_id: Optional[UUID] = None,
        status: Optional[InitiativeStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Initiative], int]:
        """List initiatives with filters"""
        query = select(Initiative).where(Initiative.organization_id == organization_id)

        if strategy_id:
            query = query.where(Initiative.strategy_id == strategy_id)

        if okr_id:
            query = query.where(Initiative.okr_id == okr_id)

        if status:
            query = query.where(Initiative.status == status)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Initiative.priority.desc(), Initiative.created_at.desc())
        result = await self.db.execute(query)
        initiatives = result.scalars().all()

        return list(initiatives), total or 0

    async def update_initiative(
        self,
        initiative_id: UUID,
        initiative_data: InitiativeUpdate
    ) -> Initiative:
        """Update initiative"""
        initiative = await self.get_initiative(initiative_id)

        update_data = initiative_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(initiative, field, value)

        await self.db.commit()
        await self.db.refresh(initiative)

        logger.info(f"Updated initiative: {initiative.id}")
        return initiative

    async def delete_initiative(self, initiative_id: UUID) -> bool:
        """Delete initiative"""
        initiative = await self.get_initiative(initiative_id)

        await self.db.delete(initiative)
        await self.db.commit()

        logger.info(f"Deleted initiative: {initiative_id}")
        return True

    async def update_initiative_progress(self, initiative_id: UUID) -> Initiative:
        """Update initiative progress based on epic completion"""
        initiative = await self.get_initiative(initiative_id)

        if not initiative.epics:
            initiative.progress = 0
        else:
            total_epics = len(initiative.epics)
            completed_epics = sum(1 for epic in initiative.epics if epic.status == EpicStatus.DONE)
            initiative.progress = int((completed_epics / total_epics) * 100)

        await self.db.commit()
        await self.db.refresh(initiative)

        return initiative

    # Epic operations

    async def create_epic(self, epic_data: EpicCreate) -> Epic:
        """Create a new epic"""
        # Verify initiative exists
        initiative = await self.get_initiative(epic_data.initiative_id)

        epic = Epic(**epic_data.model_dump(exclude_unset=True))

        self.db.add(epic)
        await self.db.commit()
        await self.db.refresh(epic)

        logger.info(f"Created epic: {epic.id} - {epic.name}")
        return epic

    async def get_epic(self, epic_id: UUID) -> Epic:
        """Get epic by ID"""
        result = await self.db.execute(
            select(Epic)
            .options(
                selectinload(Epic.user_stories),
                selectinload(Epic.owner),
                selectinload(Epic.initiative)
            )
            .where(Epic.id == epic_id)
        )
        epic = result.scalar_one_or_none()

        if not epic:
            raise NotFoundError(f"Epic {epic_id} not found")

        return epic

    async def list_epics(
        self,
        initiative_id: UUID,
        status: Optional[EpicStatus] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Epic], int]:
        """List epics for an initiative"""
        query = select(Epic).where(Epic.initiative_id == initiative_id)

        if status:
            query = query.where(Epic.status == status)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Epic.priority.desc(), Epic.order_index)
        result = await self.db.execute(query)
        epics = result.scalars().all()

        return list(epics), total or 0

    async def update_epic(self, epic_id: UUID, epic_data: EpicUpdate) -> Epic:
        """Update epic"""
        epic = await self.get_epic(epic_id)

        update_data = epic_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(epic, field, value)

        await self.db.commit()
        await self.db.refresh(epic)

        # Update initiative progress
        await self.update_initiative_progress(epic.initiative_id)

        logger.info(f"Updated epic: {epic.id}")
        return epic

    async def delete_epic(self, epic_id: UUID) -> bool:
        """Delete epic"""
        epic = await self.get_epic(epic_id)
        initiative_id = epic.initiative_id

        await self.db.delete(epic)
        await self.db.commit()

        # Update initiative progress
        await self.update_initiative_progress(initiative_id)

        logger.info(f"Deleted epic: {epic_id}")
        return True

    async def update_epic_progress(self, epic_id: UUID) -> Epic:
        """Update epic progress based on user story completion"""
        epic = await self.get_epic(epic_id)

        # Calculate story points
        total_points = 0
        completed_points = 0

        for story in epic.user_stories:
            if story.story_points:
                total_points += story.story_points
                if story.status == UserStoryStatus.DONE:
                    completed_points += story.story_points

        epic.story_points_total = total_points
        epic.story_points_completed = completed_points
        epic.update_progress()

        await self.db.commit()
        await self.db.refresh(epic)

        # Update initiative progress
        await self.update_initiative_progress(epic.initiative_id)

        return epic

    # User Story operations

    async def create_user_story(self, story_data: UserStoryCreate) -> UserStory:
        """Create a new user story"""
        # Verify epic exists
        epic = await self.get_epic(story_data.epic_id)

        story = UserStory(**story_data.model_dump(exclude_unset=True))

        self.db.add(story)
        await self.db.commit()
        await self.db.refresh(story)

        logger.info(f"Created user story: {story.id} - {story.title}")
        return story

    async def get_user_story(self, story_id: UUID) -> UserStory:
        """Get user story by ID"""
        result = await self.db.execute(
            select(UserStory)
            .options(
                selectinload(UserStory.assignee),
                selectinload(UserStory.epic)
            )
            .where(UserStory.id == story_id)
        )
        story = result.scalar_one_or_none()

        if not story:
            raise NotFoundError(f"User story {story_id} not found")

        return story

    async def list_user_stories(
        self,
        epic_id: UUID,
        status: Optional[UserStoryStatus] = None,
        assignee_id: Optional[UUID] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[UserStory], int]:
        """List user stories for an epic"""
        query = select(UserStory).where(UserStory.epic_id == epic_id)

        if status:
            query = query.where(UserStory.status == status)

        if assignee_id:
            query = query.where(UserStory.assignee_id == assignee_id)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(UserStory.order_index)
        result = await self.db.execute(query)
        stories = result.scalars().all()

        return list(stories), total or 0

    async def update_user_story(
        self,
        story_id: UUID,
        story_data: UserStoryUpdate
    ) -> UserStory:
        """Update user story"""
        story = await self.get_user_story(story_id)

        update_data = story_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(story, field, value)

        await self.db.commit()
        await self.db.refresh(story)

        # Update epic and initiative progress
        await self.update_epic_progress(story.epic_id)

        logger.info(f"Updated user story: {story.id}")
        return story

    async def delete_user_story(self, story_id: UUID) -> bool:
        """Delete user story"""
        story = await self.get_user_story(story_id)
        epic_id = story.epic_id

        await self.db.delete(story)
        await self.db.commit()

        # Update epic and initiative progress
        await self.update_epic_progress(epic_id)

        logger.info(f"Deleted user story: {story_id}")
        return True

    async def reorder_epics(
        self,
        initiative_id: UUID,
        epic_order: List[Dict[str, Any]]
    ) -> List[Epic]:
        """Reorder epics within an initiative"""
        # epic_order format: [{"id": "uuid", "order_index": 0}, ...]
        for item in epic_order:
            epic_id = item.get("id")
            order_index = item.get("order_index")

            if epic_id and order_index is not None:
                result = await self.db.execute(
                    select(Epic).where(
                        and_(Epic.id == epic_id, Epic.initiative_id == initiative_id)
                    )
                )
                epic = result.scalar_one_or_none()

                if epic:
                    epic.order_index = order_index

        await self.db.commit()

        # Return updated list
        epics, _ = await self.list_epics(initiative_id)
        return epics

    async def reorder_user_stories(
        self,
        epic_id: UUID,
        story_order: List[Dict[str, Any]]
    ) -> List[UserStory]:
        """Reorder user stories within an epic"""
        # story_order format: [{"id": "uuid", "order_index": 0}, ...]
        for item in story_order:
            story_id = item.get("id")
            order_index = item.get("order_index")

            if story_id and order_index is not None:
                result = await self.db.execute(
                    select(UserStory).where(
                        and_(UserStory.id == story_id, UserStory.epic_id == epic_id)
                    )
                )
                story = result.scalar_one_or_none()

                if story:
                    story.order_index = order_index

        await self.db.commit()

        # Return updated list
        stories, _ = await self.list_user_stories(epic_id)
        return stories
