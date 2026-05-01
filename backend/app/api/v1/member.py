"""
Member API Endpoints

API endpoints for member and skill management.
"""
from typing import Annotated, Optional, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import HTTPBearer
from fastapi.security.http import HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.schemas.member import (
    MemberCreate,
    MemberUpdate,
    MemberResponse,
    MemberDetailResponse,
    MemberListResponse,
    SkillCreate,
    SkillUpdate,
    SkillResponse,
    SkillListResponse,
    AssignSkillsRequest,
    AssignSkillsResponse,
    SkillMatrixResponse,
    TeamCapacityResponse,
    SkillGapAnalysisResponse,
    BulkMemberCreate,
    BulkMemberResponse,
)
from app.services.member_service import MemberService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.domain.entities.member import MemberRole, MemberStatus
from app.infrastructure.database.database import get_db
from app.core.logging import logger
from app.core.exceptions import NotFoundError, ValidationError

router = APIRouter(tags=["Members"])
security = HTTPBearer()


# Dependency: Get current user
async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)]
) -> User:
    """Get current authenticated user"""
    auth_service = AuthService()
    user = await auth_service.get_current_user(credentials.credentials)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )
    return user


# Member CRUD endpoints

@router.post("/members", response_model=MemberResponse, status_code=status.HTTP_201_CREATED)
async def create_member(
    member_data: MemberCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new member"""
    try:
        service = MemberService(db)
        member = await service.create_member(member_data)
        return member
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create member failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create member"
        )


@router.get("/members", response_model=MemberListResponse)
async def list_members(
    organization_id: UUID,
    team_id: Optional[UUID] = None,
    role: Optional[MemberRole] = None,
    status_filter: Optional[MemberStatus] = Query(None, alias="status"),
    skill_id: Optional[UUID] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List members with filters"""
    try:
        service = MemberService(db)
        members, total = await service.list_members(
            organization_id=organization_id,
            team_id=team_id,
            role=role,
            status=status_filter,
            skill_id=skill_id,
            skip=skip,
            limit=limit
        )
        return MemberListResponse(members=members, total=total)
    except Exception as e:
        logger.error(f"List members failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list members"
        )


@router.get("/members/{member_id}", response_model=MemberDetailResponse)
async def get_member(
    member_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get member by ID with skills"""
    try:
        service = MemberService(db)
        member = await service.get_member(member_id)
        skills = await service.get_member_skills(member_id)

        return MemberDetailResponse(
            **member.__dict__,
            skills=skills
        )
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get member failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get member"
        )


@router.put("/members/{member_id}", response_model=MemberResponse)
async def update_member(
    member_id: UUID,
    member_data: MemberUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update member"""
    try:
        service = MemberService(db)
        member = await service.update_member(member_id, member_data)
        return member
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update member failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update member"
        )


@router.delete("/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_member(
    member_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete member"""
    try:
        service = MemberService(db)
        await service.delete_member(member_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete member failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete member"
        )


# Skill CRUD endpoints

@router.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
async def create_skill(
    skill_data: SkillCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Create a new skill"""
    try:
        service = MemberService(db)
        skill = await service.create_skill(skill_data)
        return skill
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Create skill failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create skill"
        )


@router.get("/skills", response_model=SkillListResponse)
async def list_skills(
    organization_id: UUID,
    category: Optional[str] = None,
    is_critical: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user: Annotated[User, Depends(get_current_user)] = None,
    db: AsyncSession = Depends(get_db)
):
    """List skills with filters"""
    try:
        service = MemberService(db)
        skills, total = await service.list_skills(
            organization_id=organization_id,
            category=category,
            is_critical=is_critical,
            skip=skip,
            limit=limit
        )
        return SkillListResponse(skills=skills, total=total)
    except Exception as e:
        logger.error(f"List skills failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to list skills"
        )


@router.get("/skills/{skill_id}", response_model=SkillResponse)
async def get_skill(
    skill_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Get skill by ID"""
    try:
        service = MemberService(db)
        skill = await service.get_skill(skill_id)
        return skill
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Get skill failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skill"
        )


@router.put("/skills/{skill_id}", response_model=SkillResponse)
async def update_skill(
    skill_id: UUID,
    skill_data: SkillUpdate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Update skill"""
    try:
        service = MemberService(db)
        skill = await service.update_skill(skill_id, skill_data)
        return skill
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Update skill failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update skill"
        )


@router.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_skill(
    skill_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Delete skill"""
    try:
        service = MemberService(db)
        await service.delete_skill(skill_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Delete skill failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete skill"
        )


# Skill assignment endpoints

@router.post("/members/{member_id}/skills", response_model=AssignSkillsResponse)
async def assign_skills_to_member(
    member_id: UUID,
    assignment_request: AssignSkillsRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Assign skills to member"""
    try:
        service = MemberService(db)
        result = await service.assign_skills(member_id, assignment_request.skills)
        return AssignSkillsResponse(**result)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Assign skills failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to assign skills"
        )


@router.delete("/members/{member_id}/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
async def unassign_skill_from_member(
    member_id: UUID,
    skill_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Unassign skill from member"""
    try:
        service = MemberService(db)
        await service.unassign_skill(member_id, skill_id)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Unassign skill failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to unassign skill"
        )


# Skill matrix endpoint

@router.get("/skills/matrix/organization", response_model=SkillMatrixResponse)
async def get_skill_matrix(
    organization_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    team_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get skill matrix for organization or team"""
    try:
        service = MemberService(db)
        matrix = await service.get_skill_matrix(organization_id, team_id)
        return SkillMatrixResponse(**matrix)
    except Exception as e:
        logger.error(f"Get skill matrix failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skill matrix"
        )


# Team capacity analysis endpoint

@router.get("/teams/{team_id}/capacity", response_model=TeamCapacityResponse)
async def analyze_team_capacity(
    team_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Analyze team capacity"""
    try:
        service = MemberService(db)
        capacity = await service.analyze_team_capacity(team_id)
        return TeamCapacityResponse(**capacity)
    except NotFoundError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        logger.error(f"Analyze team capacity failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze team capacity"
        )


# Skill gap analysis endpoint

@router.get("/skills/gap-analysis", response_model=SkillGapAnalysisResponse)
async def analyze_skill_gaps(
    organization_id: UUID,
    current_user: Annotated[User, Depends(get_current_user)],
    team_id: Optional[UUID] = None,
    required_skills: Optional[List[UUID]] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """Analyze skill gaps for organization or team"""
    try:
        service = MemberService(db)
        analysis = await service.analyze_skill_gaps(
            organization_id=organization_id,
            team_id=team_id,
            required_skills=required_skills
        )
        return SkillGapAnalysisResponse(**analysis)
    except Exception as e:
        logger.error(f"Analyze skill gaps failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to analyze skill gaps"
        )


# Bulk member creation endpoint

@router.post("/members/bulk", response_model=BulkMemberResponse)
async def bulk_create_members(
    bulk_data: BulkMemberCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: AsyncSession = Depends(get_db)
):
    """Bulk create members"""
    try:
        service = MemberService(db)
        result = await service.bulk_create_members(bulk_data.members)
        return BulkMemberResponse(**result)
    except ValidationError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Bulk create members failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to bulk create members"
        )
