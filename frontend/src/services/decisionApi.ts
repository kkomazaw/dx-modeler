import api from './api'
import type {
  Decision,
  DecisionCreate,
  DecisionUpdate,
  DecisionListResponse,
  DecisionCategory,
  DecisionStatus,
  ImpactLevel,
} from '@/types/decision'

export const decisionApi = {
  async listDecisions(params: {
    organization_id: string
    initiative_id?: string
    epic_id?: string
    category?: DecisionCategory
    status?: DecisionStatus
    impact_level?: ImpactLevel
    skip?: number
    limit?: number
  }): Promise<DecisionListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.epic_id) queryParams.append('epic_id', params.epic_id)
    if (params.category) queryParams.append('category', params.category)
    if (params.status) queryParams.append('status', params.status)
    if (params.impact_level) queryParams.append('impact_level', params.impact_level)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<DecisionListResponse>(`/api/v1/decisions?${queryParams.toString()}`)
    return response.data
  },

  async getDecision(id: string): Promise<Decision> {
    const response = await api.get<Decision>(`/api/v1/decisions/${id}`)
    return response.data
  },

  async createDecision(data: DecisionCreate): Promise<Decision> {
    const response = await api.post<Decision>('/api/v1/decisions', data)
    return response.data
  },

  async updateDecision(id: string, data: DecisionUpdate): Promise<Decision> {
    const response = await api.put<Decision>(`/api/v1/decisions/${id}`, data)
    return response.data
  },

  async deleteDecision(id: string): Promise<void> {
    await api.delete(`/api/v1/decisions/${id}`)
  },
}
