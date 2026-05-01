import api from './api'
import type {
  Retrospective,
  RetrospectiveCreate,
  RetrospectiveUpdate,
  RetrospectiveListResponse,
  RetroItem,
  RetroItemCreate,
  RetroItemUpdate,
  RetroItemListResponse,
  RetrospectiveStatus,
  RetroItemType,
} from '@/types/retrospective'

export const retrospectiveApi = {
  async listRetrospectives(params: {
    organization_id: string
    team_id?: string
    initiative_id?: string
    status?: RetrospectiveStatus
    skip?: number
    limit?: number
  }): Promise<RetrospectiveListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.team_id) queryParams.append('team_id', params.team_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<RetrospectiveListResponse>(`/api/v1/retrospectives?${queryParams.toString()}`)
    return response.data
  },

  async getRetrospective(id: string): Promise<Retrospective> {
    const response = await api.get<Retrospective>(`/api/v1/retrospectives/${id}`)
    return response.data
  },

  async createRetrospective(data: RetrospectiveCreate): Promise<Retrospective> {
    const response = await api.post<Retrospective>('/api/v1/retrospectives', data)
    return response.data
  },

  async updateRetrospective(id: string, data: RetrospectiveUpdate): Promise<Retrospective> {
    const response = await api.put<Retrospective>(`/api/v1/retrospectives/${id}`, data)
    return response.data
  },

  async deleteRetrospective(id: string): Promise<void> {
    await api.delete(`/api/v1/retrospectives/${id}`)
  },
}

export const retroItemApi = {
  async listRetroItems(params: {
    retrospective_id: string
    type?: RetroItemType
    skip?: number
    limit?: number
  }): Promise<RetroItemListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('retrospective_id', params.retrospective_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<RetroItemListResponse>(`/api/v1/retro-items?${queryParams.toString()}`)
    return response.data
  },

  async createRetroItem(retrospectiveId: string, data: RetroItemCreate): Promise<RetroItem> {
    const response = await api.post<RetroItem>(`/api/v1/retrospectives/${retrospectiveId}/items`, data)
    return response.data
  },

  async updateRetroItem(id: string, data: RetroItemUpdate): Promise<RetroItem> {
    const response = await api.put<RetroItem>(`/api/v1/retro-items/${id}`, data)
    return response.data
  },

  async deleteRetroItem(id: string): Promise<void> {
    await api.delete(`/api/v1/retro-items/${id}`)
  },

  async voteRetroItem(id: string): Promise<RetroItem> {
    const response = await api.post<RetroItem>(`/api/v1/retro-items/${id}/vote`)
    return response.data
  },
}
