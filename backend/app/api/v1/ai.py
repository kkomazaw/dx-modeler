"""
AI API Endpoints

AI-powered assistance for DX modeling.
"""
from typing import Annotated
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.api.schemas.ai import (
    AIQueryRequest,
    AIQueryResponse,
    StrategyGenerationRequest,
    StrategyGenerationResponse,
    OKRGenerationRequest,
    OKRGenerationResponse,
    InitiativeAnalysisRequest,
    InitiativeAnalysisResponse,
    BestPracticesRequest,
    BestPracticesResponse,
    RiskAnalysisRequest,
    RiskAnalysisResponse,
    KnowledgeSearchRequest,
    KnowledgeSearchResponse,
    KnowledgeDocument,
    CostUsageResponse,
    AIUsage,
    AISource
)
from app.services.ai_service import get_ai_service, AIService
from app.services.auth_service import AuthService
from app.domain.entities.user import User
from app.core.logging import logger
from app.core.exceptions import ExternalServiceError
from app.integrations.claude.cost_tracker import cost_tracker
from app.integrations.notebooklm.adapter import get_notebooklm_adapter

router = APIRouter(prefix="/ai", tags=["AI"])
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


@router.post("/query", response_model=AIQueryResponse)
async def query_ai(
    request: AIQueryRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Query AI with knowledge base context

    Retrieves relevant context from NotebookLM and generates
    intelligent response using Claude.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.query_with_context(
            query=request.query,
            context=request.context,
            user_id=str(current_user.id),
            use_knowledge_base=request.use_knowledge_base
        )

        return AIQueryResponse(
            response=result["response"],
            sources=[AISource(**source) for source in result.get("sources", [])],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"AI query failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in AI query: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AI query failed"
        )


@router.post("/generate/strategy", response_model=StrategyGenerationResponse)
async def generate_strategy(
    request: StrategyGenerationRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Generate digital transformation strategy

    Creates comprehensive DX strategy including vision, mission,
    objectives, roadmap, and success metrics.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.generate_strategy(
            industry=request.industry,
            size=request.size,
            maturity_level=request.maturity_level,
            objectives=request.objectives,
            constraints=request.constraints,
            user_id=str(current_user.id)
        )

        return StrategyGenerationResponse(
            strategy=result["strategy"],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"Strategy generation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in strategy generation: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Strategy generation failed"
        )


@router.post("/generate/okr", response_model=OKRGenerationResponse)
async def generate_okr(
    request: OKRGenerationRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Generate OKR from strategic objective

    Creates objective and 3-5 measurable key results with baselines,
    targets, and measurement methods.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.generate_okr(
            strategic_objective=request.strategic_objective,
            industry=request.industry,
            timeframe=request.timeframe,
            current_performance=request.current_performance,
            user_id=str(current_user.id)
        )

        return OKRGenerationResponse(
            okr=result["okr"],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"OKR generation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in OKR generation: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="OKR generation failed"
        )


@router.post("/analyze/initiative", response_model=InitiativeAnalysisResponse)
async def analyze_initiative(
    request: InitiativeAnalysisRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Analyze initiative and provide recommendations

    Provides priority level, resource requirements, dependencies,
    risks, success criteria, and recommended approach.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.analyze_initiative(
            name=request.name,
            description=request.description,
            business_value=request.business_value,
            status=request.status,
            org_size=request.org_size,
            industry=request.industry,
            resources=request.resources,
            user_id=str(current_user.id)
        )

        return InitiativeAnalysisResponse(
            analysis=result["analysis"],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"Initiative analysis failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in initiative analysis: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Initiative analysis failed"
        )


@router.post("/best-practices", response_model=BestPracticesResponse)
async def get_best_practices(
    request: BestPracticesRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Get best practices with knowledge base

    Retrieves best practices from knowledge base and synthesizes
    actionable recommendations using Claude.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.get_best_practices(
            topic=request.topic,
            industry=request.industry,
            size=request.size,
            challenges=request.challenges,
            user_id=str(current_user.id)
        )

        return BestPracticesResponse(
            best_practices=result["best_practices"],
            sources=[AISource(**source) for source in result.get("sources", [])],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"Best practices request failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in best practices: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Best practices request failed"
        )


@router.post("/analyze/risks", response_model=RiskAnalysisResponse)
async def analyze_risks(
    request: RiskAnalysisRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Analyze risks for initiative

    Identifies technical, business, organizational, and external risks
    with probability, impact, mitigation strategies, and contingency plans.
    """
    try:
        ai_service = await get_ai_service()

        result = await ai_service.analyze_risks(
            initiative_name=request.initiative_name,
            description=request.description,
            scope=request.scope,
            timeline=request.timeline,
            industry=request.industry,
            size=request.size,
            risk_tolerance=request.risk_tolerance,
            user_id=str(current_user.id)
        )

        return RiskAnalysisResponse(
            risks=result["risks"],
            usage=AIUsage(**result["usage"]),
            model=result["model"]
        )

    except ExternalServiceError as e:
        logger.error(f"Risk analysis failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in risk analysis: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Risk analysis failed"
        )


@router.post("/knowledge/search", response_model=KnowledgeSearchResponse)
async def search_knowledge_base(
    request: KnowledgeSearchRequest,
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Search knowledge base (NotebookLM)

    Searches DX best practices, case studies, and reference materials.
    """
    try:
        adapter = await get_notebooklm_adapter()

        documents = await adapter.search(
            query=request.query,
            filters=request.filters,
            limit=request.limit,
            user_id=str(current_user.id)
        )

        return KnowledgeSearchResponse(
            documents=[KnowledgeDocument(**doc) for doc in documents],
            total=len(documents)
        )

    except ExternalServiceError as e:
        logger.error(f"Knowledge search failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Unexpected error in knowledge search: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Knowledge search failed"
        )


@router.get("/usage/daily", response_model=CostUsageResponse)
async def get_daily_usage(
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Get daily AI usage and cost

    Returns token usage and estimated cost for the current day.
    """
    try:
        usage = await cost_tracker.get_daily_usage(str(current_user.id))

        return CostUsageResponse(
            input_tokens=usage.get("input_tokens", 0),
            output_tokens=usage.get("output_tokens", 0),
            total_tokens=usage.get("total_tokens", 0),
            request_count=usage.get("request_count", 0),
            cost_usd=usage.get("cost_usd", 0.0),
            period=usage.get("date", "")
        )

    except Exception as e:
        logger.error(f"Get daily usage failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve usage data"
        )


@router.get("/usage/monthly", response_model=CostUsageResponse)
async def get_monthly_usage(
    current_user: Annotated[User, Depends(get_current_user)]
):
    """
    Get monthly AI usage and cost

    Returns token usage and estimated cost for the current month.
    """
    try:
        usage = await cost_tracker.get_monthly_usage(str(current_user.id))

        return CostUsageResponse(
            input_tokens=usage.get("input_tokens", 0),
            output_tokens=usage.get("output_tokens", 0),
            total_tokens=usage.get("total_tokens", 0),
            request_count=usage.get("request_count", 0),
            cost_usd=usage.get("cost_usd", 0.0),
            period=usage.get("month", "")
        )

    except Exception as e:
        logger.error(f"Get monthly usage failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve usage data"
        )
