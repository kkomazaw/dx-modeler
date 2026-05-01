import api from './api'
import type {
  System,
  SystemCreate,
  SystemUpdate,
  SystemListResponse,
  SystemStatus,
  SystemType,
  SystemHealthStatus,
} from '@/types/system'

export const systemApi = {
  async listSystems(params: {
    organization_id: string
    initiative_id?: string
    type?: SystemType
    status?: SystemStatus
    health_status?: SystemHealthStatus
    skip?: number
    limit?: number
  }): Promise<SystemListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.status) queryParams.append('status', params.status)
    if (params.health_status) queryParams.append('health_status', params.health_status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<SystemListResponse>(`/api/v1/systems?${queryParams.toString()}`)
    return response.data
  },

  async getSystem(id: string): Promise<System> {
    const response = await api.get<System>(`/api/v1/systems/${id}`)
    return response.data
  },

  async createSystem(data: SystemCreate): Promise<System> {
    const response = await api.post<System>('/api/v1/systems', data)
    return response.data
  },

  async updateSystem(id: string, data: SystemUpdate): Promise<System> {
    const response = await api.put<System>(`/api/v1/systems/${id}`, data)
    return response.data
  },

  async deleteSystem(id: string): Promise<void> {
    await api.delete(`/api/v1/systems/${id}`)
  },
}
