"""
Member Service

Business logic for member and skill management.
"""
from typing import List, Optional, Dict, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, text
from sqlalchemy.orm import selectinload
from decimal import Decimal

from app.domain.entities.member import (
    Member,
    Skill,
    MemberRole,
    MemberStatus,
    ProficiencyLevel,
    member_skills,
)
from app.domain.entities.team import Team
from app.api.schemas.member import (
    MemberCreate,
    MemberUpdate,
    SkillCreate,
    SkillUpdate,
    MemberSkillAssignment,
    MemberSkillResponse,
    SkillMatrixEntry,
    MemberCapacity,
    SkillGap,
    SkillResponse,
)
from app.core.exceptions import NotFoundError, ValidationError
from app.core.logging import logger


class MemberService:
    """Member and skill management service"""

    def __init__(self, db: AsyncSession):
        self.db = db

    # Member CRUD operations

    async def create_member(self, member_data: MemberCreate) -> Member:
        """Create a new member"""
        skills_data = member_data.skills
        member_dict = member_data.model_dump(exclude={'skills'}, exclude_unset=True)

        member = Member(**member_dict)

        self.db.add(member)
        await self.db.flush()  # Get ID before assigning skills

        # Assign initial skills if provided
        if skills_data:
            await self._assign_skills_to_member(member.id, skills_data)

        await self.db.commit()
        await self.db.refresh(member)

        logger.info(f"Created member: {member.id} - {member.full_name}")
        return member

    async def get_member(self, member_id: UUID) -> Member:
        """Get member by ID"""
        result = await self.db.execute(
            select(Member)
            .options(
                selectinload(Member.skills),
                selectinload(Member.team),
                selectinload(Member.organization),
                selectinload(Member.user)
            )
            .where(Member.id == member_id)
        )
        member = result.scalar_one_or_none()

        if not member:
            raise NotFoundError(f"Member {member_id} not found")

        return member

    async def list_members(
        self,
        organization_id: UUID,
        team_id: Optional[UUID] = None,
        role: Optional[MemberRole] = None,
        status: Optional[MemberStatus] = None,
        skill_id: Optional[UUID] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Member], int]:
        """List members with filters"""
        query = select(Member).where(Member.organization_id == organization_id)

        if team_id:
            query = query.where(Member.team_id == team_id)

        if role:
            query = query.where(Member.role == role)

        if status:
            query = query.where(Member.status == status)

        if skill_id:
            # Join with member_skills to filter by skill
            query = query.join(member_skills).where(member_skills.c.skill_id == skill_id)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Member.full_name)
        result = await self.db.execute(query)
        members = result.scalars().all()

        return list(members), total or 0

    async def update_member(
        self,
        member_id: UUID,
        member_data: MemberUpdate
    ) -> Member:
        """Update member"""
        member = await self.get_member(member_id)

        update_data = member_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(member, field, value)

        await self.db.commit()
        await self.db.refresh(member)

        logger.info(f"Updated member: {member.id}")
        return member

    async def delete_member(self, member_id: UUID) -> bool:
        """Delete member"""
        member = await self.get_member(member_id)

        await self.db.delete(member)
        await self.db.commit()

        logger.info(f"Deleted member: {member_id}")
        return True

    # Skill CRUD operations

    async def create_skill(self, skill_data: SkillCreate) -> Skill:
        """Create a new skill"""
        skill = Skill(**skill_data.model_dump(exclude_unset=True))

        self.db.add(skill)
        await self.db.commit()
        await self.db.refresh(skill)

        logger.info(f"Created skill: {skill.id} - {skill.name}")
        return skill

    async def get_skill(self, skill_id: UUID) -> Skill:
        """Get skill by ID"""
        result = await self.db.execute(
            select(Skill)
            .options(selectinload(Skill.members))
            .where(Skill.id == skill_id)
        )
        skill = result.scalar_one_or_none()

        if not skill:
            raise NotFoundError(f"Skill {skill_id} not found")

        return skill

    async def list_skills(
        self,
        organization_id: UUID,
        category: Optional[str] = None,
        is_critical: Optional[bool] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Skill], int]:
        """List skills with filters"""
        query = select(Skill).where(Skill.organization_id == organization_id)

        if category:
            query = query.where(Skill.category == category)

        if is_critical is not None:
            query = query.where(Skill.is_critical == is_critical)

        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total = await self.db.scalar(count_query)

        # Get paginated results
        query = query.offset(skip).limit(limit).order_by(Skill.name)
        result = await self.db.execute(query)
        skills = result.scalars().all()

        return list(skills), total or 0

    async def update_skill(
        self,
        skill_id: UUID,
        skill_data: SkillUpdate
    ) -> Skill:
        """Update skill"""
        skill = await self.get_skill(skill_id)

        update_data = skill_data.model_dump(exclude_unset=True)

        for field, value in update_data.items():
            setattr(skill, field, value)

        await self.db.commit()
        await self.db.refresh(skill)

        logger.info(f"Updated skill: {skill.id}")
        return skill

    async def delete_skill(self, skill_id: UUID) -> bool:
        """Delete skill"""
        skill = await self.get_skill(skill_id)

        await self.db.delete(skill)
        await self.db.commit()

        logger.info(f"Deleted skill: {skill_id}")
        return True

    # Skill assignment operations

    async def assign_skills(
        self,
        member_id: UUID,
        skills_data: List[MemberSkillAssignment]
    ) -> Dict[str, Any]:
        """Assign skills to member"""
        member = await self.get_member(member_id)

        assigned_count = await self._assign_skills_to_member(member_id, skills_data)

        await self.db.commit()

        logger.info(f"Assigned {assigned_count} skills to member {member_id}")

        return {
            "member_id": member.id,
            "assigned_skills_count": assigned_count,
        }

    async def unassign_skill(
        self,
        member_id: UUID,
        skill_id: UUID
    ) -> bool:
        """Unassign skill from member"""
        # Delete association
        await self.db.execute(
            member_skills.delete().where(
                and_(
                    member_skills.c.member_id == member_id,
                    member_skills.c.skill_id == skill_id
                )
            )
        )

        await self.db.commit()

        logger.info(f"Unassigned skill {skill_id} from member {member_id}")
        return True

    async def get_member_skills(
        self,
        member_id: UUID
    ) -> List[MemberSkillResponse]:
        """Get all skills for a member with proficiency info"""
        member = await self.get_member(member_id)

        # Query member_skills association table
        query = text("""
            SELECT
                ms.proficiency_level,
                ms.years_of_experience,
                ms.certifications,
                ms.last_used_date,
                ms.notes,
                s.*
            FROM member_skills ms
            JOIN skills s ON ms.skill_id = s.id
            WHERE ms.member_id = :member_id
            ORDER BY s.name
        """)

        result = await self.db.execute(query, {"member_id": str(member_id)})
        rows = result.fetchall()

        member_skills_list = []
        for row in rows:
            skill_response = SkillResponse(
                id=row.id,
                organization_id=row.organization_id,
                name=row.name,
                description=row.description,
                category=row.category,
                is_critical=row.is_critical,
                demand_level=row.demand_level,
                related_skills=row.related_skills,
                learning_resources=row.learning_resources,
                metadata=row.metadata,
                created_at=row.created_at,
                updated_at=row.updated_at,
            )

            member_skill = MemberSkillResponse(
                skill=skill_response,
                proficiency_level=ProficiencyLevel(row.proficiency_level),
                years_of_experience=row.years_of_experience,
                certifications=row.certifications,
                last_used_date=row.last_used_date,
                notes=row.notes,
            )
            member_skills_list.append(member_skill)

        return member_skills_list

    async def _assign_skills_to_member(
        self,
        member_id: UUID,
        skills_data: List[MemberSkillAssignment]
    ) -> int:
        """Internal method to assign skills"""
        assigned_count = 0

        for skill_assignment in skills_data:
            # Check if skill exists
            result = await self.db.execute(
                select(Skill).where(Skill.id == skill_assignment.skill_id)
            )
            skill = result.scalar_one_or_none()

            if skill:
                # Check if already assigned
                existing = await self.db.execute(
                    select(member_skills).where(
                        and_(
                            member_skills.c.member_id == member_id,
                            member_skills.c.skill_id == skill_assignment.skill_id
                        )
                    )
                )

                if existing.first() is None:
                    # Insert new association
                    await self.db.execute(
                        member_skills.insert().values(
                            member_id=member_id,
                            skill_id=skill_assignment.skill_id,
                            proficiency_level=skill_assignment.proficiency_level,
                            years_of_experience=skill_assignment.years_of_experience,
                            certifications=skill_assignment.certifications,
                            last_used_date=skill_assignment.last_used_date,
                            notes=skill_assignment.notes,
                        )
                    )
                    assigned_count += 1
                else:
                    # Update existing association
                    await self.db.execute(
                        member_skills.update()
                        .where(
                            and_(
                                member_skills.c.member_id == member_id,
                                member_skills.c.skill_id == skill_assignment.skill_id
                            )
                        )
                        .values(
                            proficiency_level=skill_assignment.proficiency_level,
                            years_of_experience=skill_assignment.years_of_experience,
                            certifications=skill_assignment.certifications,
                            last_used_date=skill_assignment.last_used_date,
                            notes=skill_assignment.notes,
                        )
                    )
                    assigned_count += 1

        return assigned_count

    # Skill matrix

    async def get_skill_matrix(
        self,
        organization_id: UUID,
        team_id: Optional[UUID] = None
    ) -> Dict[str, Any]:
        """Generate skill matrix for organization or team"""
        # Get members
        members, _ = await self.list_members(
            organization_id=organization_id,
            team_id=team_id,
            limit=1000
        )

        entries = []
        for member in members:
            member_skills_list = await self.get_member_skills(member.id)

            for member_skill in member_skills_list:
                entry = SkillMatrixEntry(
                    member_id=member.id,
                    member_name=member.full_name,
                    role=member.role,
                    skill_id=member_skill.skill.id,
                    skill_name=member_skill.skill.name,
                    skill_category=member_skill.skill.category,
                    proficiency_level=member_skill.proficiency_level,
                    years_of_experience=member_skill.years_of_experience,
                )
                entries.append(entry)

        # Calculate summary
        unique_skills = set(e.skill_id for e in entries)
        unique_members = set(e.member_id for e in entries)

        summary = {
            "total_members": len(unique_members),
            "total_skills": len(unique_skills),
            "total_assignments": len(entries),
            "average_skills_per_member": round(len(entries) / len(unique_members), 2) if unique_members else 0,
        }

        return {
            "organization_id": organization_id,
            "team_id": team_id,
            "entries": entries,
            "summary": summary,
        }

    # Capacity analysis

    async def analyze_team_capacity(
        self,
        team_id: UUID
    ) -> Dict[str, Any]:
        """Analyze team capacity"""
        team_result = await self.db.execute(
            select(Team).where(Team.id == team_id)
        )
        team = team_result.scalar_one_or_none()

        if not team:
            raise NotFoundError(f"Team {team_id} not found")

        members, total = await self.list_members(
            organization_id=team.organization_id,
            team_id=team_id,
            limit=1000
        )

        active_members = [m for m in members if m.status == MemberStatus.ACTIVE]

        member_capacities = []
        total_capacity_hours = 0.0
        allocated_hours = 0.0  # TODO: Calculate from workstream assignments

        for member in active_members:
            # Standard 40 hours per week
            effective_hours = 40 * (member.availability_percentage / 100.0)
            total_capacity_hours += effective_hours

            # TODO: Calculate actual allocation from workstreams
            current_allocation = 0

            member_capacity = MemberCapacity(
                member_id=member.id,
                member_name=member.full_name,
                role=member.role,
                availability_percentage=member.availability_percentage,
                effective_hours_per_week=round(effective_hours, 2),
                current_allocation_percentage=current_allocation,
                remaining_capacity_percentage=member.availability_percentage - current_allocation,
            )
            member_capacities.append(member_capacity)

        available_hours = total_capacity_hours - allocated_hours
        utilization = (allocated_hours / total_capacity_hours * 100) if total_capacity_hours > 0 else 0

        return {
            "team_id": team.id,
            "team_name": team.name,
            "total_members": total,
            "active_members": len(active_members),
            "total_capacity_hours_per_week": round(total_capacity_hours, 2),
            "allocated_hours_per_week": round(allocated_hours, 2),
            "available_hours_per_week": round(available_hours, 2),
            "capacity_utilization_percentage": round(utilization, 2),
            "member_capacities": member_capacities,
        }

    # Skill gap analysis

    async def analyze_skill_gaps(
        self,
        organization_id: UUID,
        team_id: Optional[UUID] = None,
        required_skills: Optional[List[UUID]] = None
    ) -> Dict[str, Any]:
        """Analyze skill gaps"""
        # Get critical skills if not specified
        if not required_skills:
            skills, _ = await self.list_skills(
                organization_id=organization_id,
                is_critical=True,
                limit=1000
            )
            required_skills = [s.id for s in skills]
        else:
            skills_result = await self.db.execute(
                select(Skill).where(Skill.id.in_(required_skills))
            )
            skills = skills_result.scalars().all()

        # Get members
        members, _ = await self.list_members(
            organization_id=organization_id,
            team_id=team_id,
            status=MemberStatus.ACTIVE,
            limit=1000
        )

        skill_gaps = []
        covered_skills = 0

        for skill in skills:
            # Count members with this skill
            members_with_skill = []
            for member in members:
                member_skills_list = await self.get_member_skills(member.id)
                for ms in member_skills_list:
                    if ms.skill.id == skill.id:
                        members_with_skill.append({
                            "member_id": str(member.id),
                            "member_name": member.full_name,
                            "proficiency": ms.proficiency_level.value,
                        })
                        break

            coverage = len(members_with_skill)
            # Require at least 2 members with critical skills
            required_coverage = 2 if skill.is_critical else 1
            gap = max(0, required_coverage - coverage)

            if coverage >= required_coverage:
                covered_skills += 1

            if gap > 0 or coverage > 0:
                skill_gap = SkillGap(
                    skill_id=skill.id,
                    skill_name=skill.name,
                    skill_category=skill.category,
                    required_proficiency=ProficiencyLevel.INTERMEDIATE,
                    current_coverage=coverage,
                    gap=gap,
                    members_with_skill=members_with_skill,
                )
                skill_gaps.append(skill_gap)

        # Generate recommendations
        recommendations = []
        if skill_gaps:
            high_priority_gaps = [sg for sg in skill_gaps if sg.gap >= 2]
            if high_priority_gaps:
                recommendations.append(
                    f"Priority hiring: {len(high_priority_gaps)} critical skills need immediate attention"
                )

            no_coverage_gaps = [sg for sg in skill_gaps if sg.current_coverage == 0]
            if no_coverage_gaps:
                recommendations.append(
                    f"Training needed: {len(no_coverage_gaps)} skills have no team members"
                )

            single_point_failures = [sg for sg in skill_gaps if sg.current_coverage == 1 and sg.gap > 0]
            if single_point_failures:
                recommendations.append(
                    f"Risk mitigation: {len(single_point_failures)} skills have single point of failure"
                )

        return {
            "organization_id": organization_id,
            "team_id": team_id,
            "total_critical_skills": len(skills),
            "covered_critical_skills": covered_skills,
            "skill_gaps": skill_gaps,
            "recommendations": recommendations,
        }

    # Bulk operations

    async def bulk_create_members(
        self,
        members_data: List[MemberCreate]
    ) -> Dict[str, Any]:
        """Bulk create members"""
        created_count = 0
        failed_count = 0
        errors = []

        for idx, member_data in enumerate(members_data):
            try:
                await self.create_member(member_data)
                created_count += 1
            except Exception as e:
                failed_count += 1
                errors.append(f"Member {idx + 1} ({member_data.full_name}): {str(e)}")

        logger.info(f"Bulk created {created_count} members, {failed_count} failed")

        return {
            "created_count": created_count,
            "failed_count": failed_count,
            "errors": errors if errors else None,
        }
