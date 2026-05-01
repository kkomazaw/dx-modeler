/**
 * AI API Client
 *
 * Client for AI-powered features including query, generation, and analysis.
 */

import apiClient from './api';

export interface AIQueryRequest {
  query: string;
  context?: Record<string, any>;
  use_knowledge_base?: boolean;
}

export interface AISource {
  id?: string;
  title?: string;
  url?: string;
  relevance_score?: number;
}

export interface AIUsage {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
}

export interface AIQueryResponse {
  response: string;
  sources: AISource[];
  usage: AIUsage;
  model: string;
}

export interface StrategyGenerationRequest {
  industry: string;
  size: string;
  maturity_level: string;
  objectives: string;
  constraints: string;
}

export interface StrategyGenerationResponse {
  strategy: {
    vision: string;
    mission: string;
    strategic_objectives: string[];
    roadmap: {
      phases: Array<{
        name: string;
        duration: string;
        objectives: string[];
        key_deliverables: string[];
      }>;
    };
    success_metrics: string[];
    risks: string[];
  };
  usage: AIUsage;
  model: string;
}

export interface OKRGenerationRequest {
  strategic_objective: string;
  industry: string;
  timeframe: string;
  current_performance: string;
}

export interface OKRGenerationResponse {
  okr: {
    objective: string;
    key_results: Array<{
      description: string;
      metric_name: string;
      baseline_value: number;
      target_value: number;
      unit: string;
      measurement_method: string;
    }>;
  };
  usage: AIUsage;
  model: string;
}

export interface InitiativeAnalysisRequest {
  name: string;
  description: string;
  business_value: string;
  status: string;
  org_size: string;
  industry: string;
  resources: string;
}

export interface InitiativeAnalysisResponse {
  analysis: Record<string, any>;
  usage: AIUsage;
  model: string;
}

export interface BestPracticesRequest {
  topic: string;
  industry: string;
  size: string;
  challenges: string;
}

export interface BestPracticesResponse {
  best_practices: string;
  sources: AISource[];
  usage: AIUsage;
  model: string;
}

export interface RiskAnalysisRequest {
  initiative_name: string;
  description: string;
  scope: string;
  timeline: string;
  industry: string;
  size: string;
  risk_tolerance: string;
}

export interface RiskAnalysisResponse {
  risks: Record<string, any>;
  usage: AIUsage;
  model: string;
}

export interface KnowledgeSearchRequest {
  query: string;
  filters?: Record<string, any>;
  limit?: number;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  content?: string;
  summary?: string;
  url?: string;
  metadata?: Record<string, any>;
  relevance_score?: number;
}

export interface KnowledgeSearchResponse {
  documents: KnowledgeDocument[];
  total: number;
}

export interface CostUsageResponse {
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  request_count: number;
  cost_usd: number;
  period: string;
}

class AIApi {
  /**
   * Query AI with knowledge base context
   */
  async query(request: AIQueryRequest): Promise<AIQueryResponse> {
    const response = await apiClient.post('/api/v1/ai/query', request);
    return response.data;
  }

  /**
   * Generate digital transformation strategy
   */
  async generateStrategy(request: StrategyGenerationRequest): Promise<StrategyGenerationResponse> {
    const response = await apiClient.post('/api/v1/ai/generate/strategy', request);
    return response.data;
  }

  /**
   * Generate OKR from strategic objective
   */
  async generateOKR(request: OKRGenerationRequest): Promise<OKRGenerationResponse> {
    const response = await apiClient.post('/api/v1/ai/generate/okr', request);
    return response.data;
  }

  /**
   * Analyze initiative and get recommendations
   */
  async analyzeInitiative(request: InitiativeAnalysisRequest): Promise<InitiativeAnalysisResponse> {
    const response = await apiClient.post('/api/v1/ai/analyze/initiative', request);
    return response.data;
  }

  /**
   * Get best practices with knowledge base
   */
  async getBestPractices(request: BestPracticesRequest): Promise<BestPracticesResponse> {
    const response = await apiClient.post('/api/v1/ai/best-practices', request);
    return response.data;
  }

  /**
   * Analyze risks for initiative
   */
  async analyzeRisks(request: RiskAnalysisRequest): Promise<RiskAnalysisResponse> {
    const response = await apiClient.post('/api/v1/ai/analyze/risks', request);
    return response.data;
  }

  /**
   * Search knowledge base
   */
  async searchKnowledge(request: KnowledgeSearchRequest): Promise<KnowledgeSearchResponse> {
    const response = await apiClient.post('/api/v1/ai/knowledge/search', request);
    return response.data;
  }

  /**
   * Get daily usage statistics
   */
  async getDailyUsage(): Promise<CostUsageResponse> {
    const response = await apiClient.get('/api/v1/ai/usage/daily');
    return response.data;
  }

  /**
   * Get monthly usage statistics
   */
  async getMonthlyUsage(): Promise<CostUsageResponse> {
    const response = await apiClient.get('/api/v1/ai/usage/monthly');
    return response.data;
  }
}

export const aiApi = new AIApi();
