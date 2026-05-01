import api from './api'
import type {
  Dependency,
  DependencyCreate,
  DependencyUpdate,
  DependencyListResponse,
  Blocker,
  BlockerCreate,
  BlockerUpdate,
  BlockerListResponse,
  DependencyGraph,
  EntityType,
  DependencyType,
  DependencyStatus,
  BlockerSeverity,
  BlockerStatus,
} from '@/types/dependency'

export const dependencyApi = {
  async listDependencies(params: {
    organization_id: string
    entity_type?: EntityType
    entity_id?: string
    dependency_type?: DependencyType
    status?: DependencyStatus
    skip?: number
    limit?: number
  }): Promise<DependencyListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.entity_type) queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)
    if (params.dependency_type) queryParams.append('dependency_type', params.dependency_type)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<DependencyListResponse>(`/api/v1/dependencies?${queryParams.toString()}`)
    return response.data
  },

  async getDependency(id: string): Promise<Dependency> {
    const response = await api.get<Dependency>(`/api/v1/dependencies/${id}`)
    return response.data
  },

  async createDependency(data: DependencyCreate): Promise<Dependency> {
    const response = await api.post<Dependency>('/api/v1/dependencies', data)
    return response.data
  },

  async updateDependency(id: string, data: DependencyUpdate): Promise<Dependency> {
    const response = await api.put<Dependency>(`/api/v1/dependencies/${id}`, data)
    return response.data
  },

  async deleteDependency(id: string): Promise<void> {
    await api.delete(`/api/v1/dependencies/${id}`)
  },

  async getDependencyGraph(params: {
    organization_id: string
    entity_type?: EntityType
    entity_id?: string
  }): Promise<DependencyGraph> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.entity_type) queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)

    const response = await api.get<DependencyGraph>(`/api/v1/dependencies/graph?${queryParams.toString()}`)
    return response.data
  },
}

export const blockerApi = {
  async listBlockers(params: {
    organization_id: string
    entity_type?: EntityType
    entity_id?: string
    severity?: BlockerSeverity
    status?: BlockerStatus
    skip?: number
    limit?: number
  }): Promise<BlockerListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.entity_type) queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)
    if (params.severity) queryParams.append('severity', params.severity)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<BlockerListResponse>(`/api/v1/blockers?${queryParams.toString()}`)
    return response.data
  },

  async getBlocker(id: string): Promise<Blocker> {
    const response = await api.get<Blocker>(`/api/v1/blockers/${id}`)
    return response.data
  },

  async createBlocker(data: BlockerCreate): Promise<Blocker> {
    const response = await api.post<Blocker>('/api/v1/blockers', data)
    return response.data
  },

  async updateBlocker(id: string, data: BlockerUpdate): Promise<Blocker> {
    const response = await api.put<Blocker>(`/api/v1/blockers/${id}`, data)
    return response.data
  },

  async deleteBlocker(id: string): Promise<void> {
    await api.delete(`/api/v1/blockers/${id}`)
  },
}
