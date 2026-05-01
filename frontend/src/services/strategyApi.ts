/**
 * Strategy API Service
 */
import api from './api'
import type {
  Strategy,
  StrategyCreate,
  StrategyUpdate,
  StrategyListResponse,
  StrategyStatus,
} from '@/types/strategy'

export const strategyApi = {
  // List strategies
  async listStrategies(params: {
    organization_id: string
    status?: StrategyStatus
    skip?: number
    limit?: number
  }): Promise<StrategyListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<StrategyListResponse>(`/api/v1/strategies?${queryParams.toString()}`)
    return response.data
  },

  // Get single strategy
  async getStrategy(id: string): Promise<Strategy> {
    const response = await api.get<Strategy>(`/api/v1/strategies/${id}`)
    return response.data
  },

  // Create strategy
  async createStrategy(data: StrategyCreate): Promise<Strategy> {
    const response = await api.post<Strategy>('/api/v1/strategies', data)
    return response.data
  },

  // Update strategy
  async updateStrategy(id: string, data: StrategyUpdate): Promise<Strategy> {
    const response = await api.put<Strategy>(`/api/v1/strategies/${id}`, data)
    return response.data
  },

  // Delete strategy
  async deleteStrategy(id: string): Promise<void> {
    await api.delete(`/api/v1/strategies/${id}`)
  },
}
