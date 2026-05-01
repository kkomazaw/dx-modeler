"""
AI Service

Unified service combining NotebookLM and Claude for DX modeling assistance.
"""
from typing import Dict, Any, Optional, List
from uuid import UUID

from app.integrations.notebooklm.adapter import get_notebooklm_adapter, NotebookLMAdapter
from app.integrations.claude.client import get_claude_client, ClaudeClient
from app.integrations.claude.prompts import (
    SYSTEM_PROMPT,
    STRATEGY_GENERATION_PROMPT,
    OKR_GENERATION_PROMPT,
    INITIATIVE_ANALYSIS_PROMPT,
    SYSTEM_PORTFOLIO_ANALYSIS_PROMPT,
    KPI_DESIGN_PROMPT,
    BEST_PRACTICES_QUERY_PROMPT,
    RISK_ANALYSIS_PROMPT,
    USER_RESEARCH_SYNTHESIS_PROMPT,
    PERSONA_GENERATION_PROMPT,
    format_prompt
)
from app.core.logging import logger
from app.core.exceptions import ExternalServiceError


class AIService:
    """
    AI-powered DX modeling assistance

    Combines NotebookLM for knowledge retrieval and Claude for
    intelligent synthesis and recommendations.
    """

    def __init__(
        self,
        notebooklm_adapter: Optional[NotebookLMAdapter] = None,
        claude_client: Optional[ClaudeClient] = None
    ):
        """
        Initialize AI service

        Args:
            notebooklm_adapter: NotebookLM adapter
            claude_client: Claude client
        """
        self.notebooklm = notebooklm_adapter
        self.claude = claude_client

    async def _get_notebooklm(self) -> NotebookLMAdapter:
        """Get or create NotebookLM adapter"""
        if self.notebooklm is None:
            self.notebooklm = await get_notebooklm_adapter()
        return self.notebooklm

    async def _get_claude(self) -> ClaudeClient:
        """Get or create Claude client"""
        if self.claude is None:
            self.claude = await get_claude_client()
        return self.claude

    async def query_with_context(
        self,
        query: str,
        context: Optional[Dict[str, Any]] = None,
        user_id: Optional[str] = None,
        use_knowledge_base: bool = True
    ) -> Dict[str, Any]:
        """
        Query AI with NotebookLM context

        Args:
            query: User query
            context: Additional context
            user_id: User identifier
            use_knowledge_base: Whether to retrieve from NotebookLM

        Returns:
            AI response with sources
        """
        notebooklm_adapter = await self._get_notebooklm()
        claude = await self._get_claude()

        # Retrieve relevant knowledge from NotebookLM
        knowledge_context = ""
        sources = []

        if use_knowledge_base:
            try:
                nlm_result = await notebooklm_adapter.query(
                    query=query,
                    context=context,
                    max_results=3,
                    user_id=user_id
                )

                # Extract documents and format as context
                documents = nlm_result.get("documents", [])
                if documents:
                    knowledge_parts = []
                    for idx, doc in enumerate(documents, 1):
                        knowledge_parts.append(
                            f"[Source {idx}] {doc.get('title', 'Untitled')}\n"
                            f"{doc.get('content', '')}\n"
                        )
                        sources.append({
                            "id": doc.get("id"),
                            "title": doc.get("title"),
                            "url": doc.get("url"),
                            "relevance_score": doc.get("relevance_score")
                        })

                    knowledge_context = "\n".join(knowledge_parts)

            except Exception as e:
                logger.warning(f"NotebookLM query failed: {str(e)}")
                # Continue without knowledge base

        # Build enhanced prompt with context
        enhanced_prompt = query
        if knowledge_context:
            enhanced_prompt = (
                f"{query}\n\n"
                f"【Reference Materials】\n{knowledge_context}\n\n"
                f"Please provide your response based on the reference materials above, "
                f"while incorporating best practices and your expertise."
            )

        # Generate response with Claude
        try:
            response = await claude.generate_completion(
                prompt=enhanced_prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.7,
                user_id=user_id,
                metadata={"feature": "query_with_context", "query": query[:100]}
            )

            return {
                "response": response["content"],
                "sources": sources,
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"Claude query failed: {str(e)}")
            raise ExternalServiceError(
                message="AI query failed",
                details={"error": str(e)}
            )

    async def generate_strategy(
        self,
        industry: str,
        size: str,
        maturity_level: str,
        objectives: str,
        constraints: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Generate digital transformation strategy

        Args:
            industry: Industry name
            size: Organization size
            maturity_level: Current DX maturity level
            objectives: Strategic objectives
            constraints: Constraints and limitations
            user_id: User identifier

        Returns:
            Generated strategy with structured data
        """
        claude = await self._get_claude()

        # Format prompt
        prompt = format_prompt(
            STRATEGY_GENERATION_PROMPT,
            industry=industry,
            size=size,
            maturity_level=maturity_level,
            objectives=objectives,
            constraints=constraints
        )

        # Generate structured response
        try:
            response = await claude.generate_json(
                prompt=prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.7,
                user_id=user_id,
                metadata={"feature": "generate_strategy", "industry": industry}
            )

            return {
                "strategy": response["data"],
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"Strategy generation failed: {str(e)}")
            raise ExternalServiceError(
                message="Strategy generation failed",
                details={"error": str(e)}
            )

    async def generate_okr(
        self,
        strategic_objective: str,
        industry: str,
        timeframe: str,
        current_performance: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Generate OKR from strategic objective

        Args:
            strategic_objective: Strategic objective description
            industry: Industry context
            timeframe: OKR timeframe
            current_performance: Current performance baseline
            user_id: User identifier

        Returns:
            Generated OKR with key results
        """
        claude = await self._get_claude()

        prompt = format_prompt(
            OKR_GENERATION_PROMPT,
            strategic_objective=strategic_objective,
            industry=industry,
            timeframe=timeframe,
            current_performance=current_performance
        )

        try:
            response = await claude.generate_json(
                prompt=prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.6,
                user_id=user_id,
                metadata={"feature": "generate_okr"}
            )

            return {
                "okr": response["data"],
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"OKR generation failed: {str(e)}")
            raise ExternalServiceError(
                message="OKR generation failed",
                details={"error": str(e)}
            )

    async def analyze_initiative(
        self,
        name: str,
        description: str,
        business_value: str,
        status: str,
        org_size: str,
        industry: str,
        resources: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyze initiative and provide recommendations

        Args:
            name: Initiative name
            description: Initiative description
            business_value: Business value proposition
            status: Current status
            org_size: Organization size
            industry: Industry
            resources: Available resources
            user_id: User identifier

        Returns:
            Analysis and recommendations
        """
        claude = await self._get_claude()

        prompt = format_prompt(
            INITIATIVE_ANALYSIS_PROMPT,
            name=name,
            description=description,
            business_value=business_value,
            status=status,
            org_size=org_size,
            industry=industry,
            resources=resources
        )

        try:
            response = await claude.generate_json(
                prompt=prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.7,
                user_id=user_id,
                metadata={"feature": "analyze_initiative", "initiative": name}
            )

            return {
                "analysis": response["data"],
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"Initiative analysis failed: {str(e)}")
            raise ExternalServiceError(
                message="Initiative analysis failed",
                details={"error": str(e)}
            )

    async def get_best_practices(
        self,
        topic: str,
        industry: str,
        size: str,
        challenges: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Get best practices with knowledge base context

        Args:
            topic: Topic or domain
            industry: Industry
            size: Organization size
            challenges: Current challenges
            user_id: User identifier

        Returns:
            Best practices with sources
        """
        notebooklm_adapter = await self._get_notebooklm()
        claude = await self._get_claude()

        # Get best practices from NotebookLM
        try:
            documents = await notebooklm_adapter.get_best_practices(
                industry=industry,
                topic=topic,
                limit=5,
                user_id=user_id
            )

            # Format as reference materials
            reference_materials = []
            sources = []

            for doc in documents:
                reference_materials.append(
                    f"- {doc.get('title', 'Untitled')}: {doc.get('summary', doc.get('content', ''))}"
                )
                sources.append({
                    "id": doc.get("id"),
                    "title": doc.get("title"),
                    "url": doc.get("url")
                })

            reference_text = "\n".join(reference_materials)

        except Exception as e:
            logger.warning(f"NotebookLM best practices failed: {str(e)}")
            reference_text = "No reference materials available."
            sources = []

        # Generate synthesized best practices with Claude
        prompt = format_prompt(
            BEST_PRACTICES_QUERY_PROMPT,
            topic=topic,
            industry=industry,
            size=size,
            challenges=challenges,
            reference_materials=reference_text
        )

        try:
            response = await claude.generate_completion(
                prompt=prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.7,
                user_id=user_id,
                metadata={"feature": "best_practices", "topic": topic}
            )

            return {
                "best_practices": response["content"],
                "sources": sources,
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"Best practices generation failed: {str(e)}")
            raise ExternalServiceError(
                message="Best practices generation failed",
                details={"error": str(e)}
            )

    async def analyze_risks(
        self,
        initiative_name: str,
        description: str,
        scope: str,
        timeline: str,
        industry: str,
        size: str,
        risk_tolerance: str,
        user_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Analyze risks for initiative

        Args:
            initiative_name: Initiative name
            description: Description
            scope: Scope
            timeline: Timeline
            industry: Industry
            size: Organization size
            risk_tolerance: Risk tolerance level
            user_id: User identifier

        Returns:
            Risk analysis with mitigation strategies
        """
        claude = await self._get_claude()

        prompt = format_prompt(
            RISK_ANALYSIS_PROMPT,
            initiative_name=initiative_name,
            description=description,
            scope=scope,
            timeline=timeline,
            industry=industry,
            size=size,
            risk_tolerance=risk_tolerance
        )

        try:
            response = await claude.generate_json(
                prompt=prompt,
                system_prompt=SYSTEM_PROMPT,
                temperature=0.6,
                user_id=user_id,
                metadata={"feature": "risk_analysis", "initiative": initiative_name}
            )

            return {
                "risks": response["data"],
                "usage": response["usage"],
                "model": response["model"]
            }

        except Exception as e:
            logger.error(f"Risk analysis failed: {str(e)}")
            raise ExternalServiceError(
                message="Risk analysis failed",
                details={"error": str(e)}
            )


# Global service instance
_ai_service: Optional[AIService] = None


async def get_ai_service() -> AIService:
    """
    Get AI service instance

    Returns:
        AI service
    """
    global _ai_service

    if _ai_service is None:
        _ai_service = AIService()

    return _ai_service
