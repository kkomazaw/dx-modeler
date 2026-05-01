import api from './api'
import type {
  KPI,
  KPICreate,
  KPIUpdate,
  KPIListResponse,
  KPIStatus,
  KPICategory,
  KPIFrequency,
} from '@/types/kpi'

export const kpiApi = {
  async listKPIs(params: {
    organization_id: string
    strategy_id?: string
    okr_id?: string
    initiative_id?: string
    category?: KPICategory
    status?: KPIStatus
    skip?: number
    limit?: number
  }): Promise<KPIListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.strategy_id) queryParams.append('strategy_id', params.strategy_id)
    if (params.okr_id) queryParams.append('okr_id', params.okr_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.category) queryParams.append('category', params.category)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<KPIListResponse>(`/api/v1/kpis?${queryParams.toString()}`)
    return response.data
  },

  async getKPI(id: string): Promise<KPI> {
    const response = await api.get<KPI>(`/api/v1/kpis/${id}`)
    return response.data
  },

  async createKPI(data: KPICreate): Promise<KPI> {
    const response = await api.post<KPI>('/api/v1/kpis', data)
    return response.data
  },

  async updateKPI(id: string, data: KPIUpdate): Promise<KPI> {
    const response = await api.put<KPI>(`/api/v1/kpis/${id}`, data)
    return response.data
  },

  async deleteKPI(id: string): Promise<void> {
    await api.delete(`/api/v1/kpis/${id}`)
  },

  async addDataPoint(id: string, date: string, value: number): Promise<KPI> {
    const response = await api.post<KPI>(`/api/v1/kpis/${id}/data-points`, {
      date,
      value,
    })
    return response.data
  },
}
