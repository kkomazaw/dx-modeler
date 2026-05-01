import api from './api'
import type {
  Metric,
  MetricCreate,
  MetricUpdate,
  MetricListResponse,
  DashboardMetrics,
  EntityMetrics,
  TrendData,
  MetricCategory,
  MetricType,
} from '@/types/metrics'

export const metricsApi = {
  async listMetrics(params: {
    organization_id: string
    category?: MetricCategory
    type?: MetricType
    entity_type?: string
    entity_id?: string
    skip?: number
    limit?: number
  }): Promise<MetricListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.category) queryParams.append('category', params.category)
    if (params.type) queryParams.append('type', params.type)
    if (params.entity_type) queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<MetricListResponse>(`/api/v1/metrics?${queryParams.toString()}`)
    return response.data
  },

  async getMetric(id: string): Promise<Metric> {
    const response = await api.get<Metric>(`/api/v1/metrics/${id}`)
    return response.data
  },

  async createMetric(data: MetricCreate): Promise<Metric> {
    const response = await api.post<Metric>('/api/v1/metrics', data)
    return response.data
  },

  async updateMetric(id: string, data: MetricUpdate): Promise<Metric> {
    const response = await api.put<Metric>(`/api/v1/metrics/${id}`, data)
    return response.data
  },

  async deleteMetric(id: string): Promise<void> {
    await api.delete(`/api/v1/metrics/${id}`)
  },

  async getDashboardMetrics(organizationId: string): Promise<DashboardMetrics> {
    const response = await api.get<DashboardMetrics>(`/api/v1/metrics/dashboard/${organizationId}`)
    return response.data
  },

  async getEntityMetrics(params: {
    organization_id: string
    entity_type: string
    entity_id?: string
  }): Promise<EntityMetrics[]> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)

    const response = await api.get<EntityMetrics[]>(`/api/v1/metrics/entity?${queryParams.toString()}`)
    return response.data
  },

  async getTrendData(params: {
    organization_id: string
    category: string
    start_date?: string
    end_date?: string
  }): Promise<TrendData> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    queryParams.append('category', params.category)
    if (params.start_date) queryParams.append('start_date', params.start_date)
    if (params.end_date) queryParams.append('end_date', params.end_date)

    const response = await api.get<TrendData>(`/api/v1/metrics/trends?${queryParams.toString()}`)
    return response.data
  },
}
