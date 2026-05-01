import api from './api'
import type {
  UserResearch,
  UserResearchCreate,
  UserResearchUpdate,
  UserResearchListResponse,
  Insight,
  InsightCreate,
  InsightUpdate,
  InsightListResponse,
  Feedback,
  FeedbackCreate,
  FeedbackUpdate,
  FeedbackListResponse,
  ResearchType,
  ResearchStatus,
  FeedbackSource,
  FeedbackSentiment,
  FeedbackStatus,
} from '@/types/userResearch'

export const userResearchApi = {
  async listResearches(params: {
    organization_id: string
    initiative_id?: string
    type?: ResearchType
    status?: ResearchStatus
    skip?: number
    limit?: number
  }): Promise<UserResearchListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<UserResearchListResponse>(`/api/v1/user-researches?${queryParams.toString()}`)
    return response.data
  },

  async getResearch(id: string): Promise<UserResearch> {
    const response = await api.get<UserResearch>(`/api/v1/user-researches/${id}`)
    return response.data
  },

  async createResearch(data: UserResearchCreate): Promise<UserResearch> {
    const response = await api.post<UserResearch>('/api/v1/user-researches', data)
    return response.data
  },

  async updateResearch(id: string, data: UserResearchUpdate): Promise<UserResearch> {
    const response = await api.put<UserResearch>(`/api/v1/user-researches/${id}`, data)
    return response.data
  },

  async deleteResearch(id: string): Promise<void> {
    await api.delete(`/api/v1/user-researches/${id}`)
  },
}

export const insightApi = {
  async listInsights(params: {
    research_id: string
    skip?: number
    limit?: number
  }): Promise<InsightListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('research_id', params.research_id)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<InsightListResponse>(`/api/v1/insights?${queryParams.toString()}`)
    return response.data
  },

  async createInsight(researchId: string, data: InsightCreate): Promise<Insight> {
    const response = await api.post<Insight>(`/api/v1/user-researches/${researchId}/insights`, data)
    return response.data
  },

  async updateInsight(id: string, data: InsightUpdate): Promise<Insight> {
    const response = await api.put<Insight>(`/api/v1/insights/${id}`, data)
    return response.data
  },

  async deleteInsight(id: string): Promise<void> {
    await api.delete(`/api/v1/insights/${id}`)
  },
}

export const feedbackApi = {
  async listFeedbacks(params: {
    organization_id: string
    source?: FeedbackSource
    sentiment?: FeedbackSentiment
    status?: FeedbackStatus
    skip?: number
    limit?: number
  }): Promise<FeedbackListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.source) queryParams.append('source', params.source)
    if (params.sentiment) queryParams.append('sentiment', params.sentiment)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<FeedbackListResponse>(`/api/v1/feedbacks?${queryParams.toString()}`)
    return response.data
  },

  async getFeedback(id: string): Promise<Feedback> {
    const response = await api.get<Feedback>(`/api/v1/feedbacks/${id}`)
    return response.data
  },

  async createFeedback(data: FeedbackCreate): Promise<Feedback> {
    const response = await api.post<Feedback>('/api/v1/feedbacks', data)
    return response.data
  },

  async updateFeedback(id: string, data: FeedbackUpdate): Promise<Feedback> {
    const response = await api.put<Feedback>(`/api/v1/feedbacks/${id}`, data)
    return response.data
  },

  async deleteFeedback(id: string): Promise<void> {
    await api.delete(`/api/v1/feedbacks/${id}`)
  },

  async voteFeedback(id: string): Promise<Feedback> {
    const response = await api.post<Feedback>(`/api/v1/feedbacks/${id}/vote`)
    return response.data
  },
}
