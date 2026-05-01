"""
AI API Schemas

Pydantic models for AI service requests and responses.
"""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


# Query schemas

class AIQueryRequest(BaseModel):
    """AI query request"""
    query: str = Field(..., min_length=1, max_length=5000, description="User query")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context")
    use_knowledge_base: bool = Field(True, description="Use NotebookLM knowledge base")


class AISource(BaseModel):
    """AI response source"""
    id: Optional[str] = None
    title: Optional[str] = None
    url: Optional[str] = None
    relevance_score: Optional[float] = None


class AIUsage(BaseModel):
    """Token usage statistics"""
    input_tokens: int
    output_tokens: int
    total_tokens: int


class AIQueryResponse(BaseModel):
    """AI query response"""
    response: str
    sources: List[AISource] = []
    usage: AIUsage
    model: str


# Strategy generation schemas

class StrategyGenerationRequest(BaseModel):
    """Strategy generation request"""
    industry: str = Field(..., min_length=1, max_length=100)
    size: str = Field(..., min_length=1, max_length=50, description="Organization size (e.g., Small, Medium, Large, Enterprise)")
    maturity_level: str = Field(..., min_length=1, max_length=50, description="DX maturity level (e.g., Initial, Managed, Defined, Optimizing)")
    objectives: str = Field(..., min_length=1, max_length=2000, description="Strategic objectives")
    constraints: str = Field(..., min_length=1, max_length=2000, description="Constraints and limitations")


class StrategyGenerationResponse(BaseModel):
    """Strategy generation response"""
    strategy: Dict[str, Any]
    usage: AIUsage
    model: str


# OKR generation schemas

class OKRGenerationRequest(BaseModel):
    """OKR generation request"""
    strategic_objective: str = Field(..., min_length=1, max_length=500)
    industry: str = Field(..., min_length=1, max_length=100)
    timeframe: str = Field(..., min_length=1, max_length=50, description="e.g., Q1 2024, H1 2024, Annual 2024")
    current_performance: str = Field(..., min_length=1, max_length=1000, description="Current performance baseline")


class OKRGenerationResponse(BaseModel):
    """OKR generation response"""
    okr: Dict[str, Any]
    usage: AIUsage
    model: str


# Initiative analysis schemas

class InitiativeAnalysisRequest(BaseModel):
    """Initiative analysis request"""
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=2000)
    business_value: str = Field(..., min_length=1, max_length=1000)
    status: str = Field(..., min_length=1, max_length=50)
    org_size: str = Field(..., min_length=1, max_length=50)
    industry: str = Field(..., min_length=1, max_length=100)
    resources: str = Field(..., min_length=1, max_length=1000)


class InitiativeAnalysisResponse(BaseModel):
    """Initiative analysis response"""
    analysis: Dict[str, Any]
    usage: AIUsage
    model: str


# Best practices schemas

class BestPracticesRequest(BaseModel):
    """Best practices request"""
    topic: str = Field(..., min_length=1, max_length=200)
    industry: str = Field(..., min_length=1, max_length=100)
    size: str = Field(..., min_length=1, max_length=50)
    challenges: str = Field(..., min_length=1, max_length=2000)


class BestPracticesResponse(BaseModel):
    """Best practices response"""
    best_practices: str
    sources: List[AISource] = []
    usage: AIUsage
    model: str


# Risk analysis schemas

class RiskAnalysisRequest(BaseModel):
    """Risk analysis request"""
    initiative_name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., min_length=1, max_length=2000)
    scope: str = Field(..., min_length=1, max_length=1000)
    timeline: str = Field(..., min_length=1, max_length=200)
    industry: str = Field(..., min_length=1, max_length=100)
    size: str = Field(..., min_length=1, max_length=50)
    risk_tolerance: str = Field(..., min_length=1, max_length=50, description="e.g., Low, Medium, High")


class RiskAnalysisResponse(BaseModel):
    """Risk analysis response"""
    risks: Dict[str, Any]
    usage: AIUsage
    model: str


# Knowledge base schemas

class KnowledgeSearchRequest(BaseModel):
    """Knowledge base search request"""
    query: str = Field(..., min_length=1, max_length=500)
    filters: Optional[Dict[str, Any]] = None
    limit: int = Field(10, ge=1, le=50)


class KnowledgeDocument(BaseModel):
    """Knowledge base document"""
    id: str
    title: str
    content: Optional[str] = None
    summary: Optional[str] = None
    url: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    relevance_score: Optional[float] = None


class KnowledgeSearchResponse(BaseModel):
    """Knowledge base search response"""
    documents: List[KnowledgeDocument]
    total: int


# Cost tracking schemas

class CostUsageResponse(BaseModel):
    """Cost usage statistics"""
    input_tokens: int
    output_tokens: int
    total_tokens: int
    request_count: int
    cost_usd: float
    period: str  # date or month
