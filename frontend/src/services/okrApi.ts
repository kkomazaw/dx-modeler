/**
 * OKR API Service
 */
import api from './api'
import type {
  OKR,
  OKRCreate,
  OKRUpdate,
  OKRListResponse,
  KeyResult,
  KeyResultCreate,
  KeyResultUpdate,
  KeyResultListResponse,
  OKRStatus,
  KeyResultStatus,
} from '@/types/okr'

// OKR API
export const okrApi = {
  // List OKRs
  async listOKRs(params: {
    strategy_id?: string
    parent_okr_id?: string
    year?: number
    quarter?: string
    status?: OKRStatus
    skip?: number
    limit?: number
  }): Promise<OKRListResponse> {
    const queryParams = new URLSearchParams()
    if (params.strategy_id) queryParams.append('strategy_id', params.strategy_id)
    if (params.parent_okr_id) queryParams.append('parent_okr_id', params.parent_okr_id)
    if (params.year !== undefined) queryParams.append('year', params.year.toString())
    if (params.quarter) queryParams.append('quarter', params.quarter)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<OKRListResponse>(`/api/v1/okrs?${queryParams.toString()}`)
    return response.data
  },

  // Get single OKR
  async getOKR(id: string): Promise<OKR> {
    const response = await api.get<OKR>(`/api/v1/okrs/${id}`)
    return response.data
  },

  // Create OKR
  async createOKR(strategyId: string, data: OKRCreate): Promise<OKR> {
    const response = await api.post<OKR>(`/api/v1/strategies/${strategyId}/okrs`, data)
    return response.data
  },

  // Update OKR
  async updateOKR(id: string, data: OKRUpdate): Promise<OKR> {
    const response = await api.put<OKR>(`/api/v1/okrs/${id}`, data)
    return response.data
  },

  // Delete OKR
  async deleteOKR(id: string): Promise<void> {
    await api.delete(`/api/v1/okrs/${id}`)
  },
}

// Key Result API
export const keyResultApi = {
  // List key results for an OKR
  async listKeyResults(params: {
    okr_id: string
    status?: KeyResultStatus
    skip?: number
    limit?: number
  }): Promise<KeyResultListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('okr_id', params.okr_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<KeyResultListResponse>(`/api/v1/key-results?${queryParams.toString()}`)
    return response.data
  },

  // Get single key result
  async getKeyResult(id: string): Promise<KeyResult> {
    const response = await api.get<KeyResult>(`/api/v1/key-results/${id}`)
    return response.data
  },

  // Create key result
  async createKeyResult(okrId: string, data: KeyResultCreate): Promise<KeyResult> {
    const response = await api.post<KeyResult>(`/api/v1/okrs/${okrId}/key-results`, data)
    return response.data
  },

  // Update key result
  async updateKeyResult(id: string, data: KeyResultUpdate): Promise<KeyResult> {
    const response = await api.put<KeyResult>(`/api/v1/key-results/${id}`, data)
    return response.data
  },

  // Delete key result
  async deleteKeyResult(id: string): Promise<void> {
    await api.delete(`/api/v1/key-results/${id}`)
  },
}
