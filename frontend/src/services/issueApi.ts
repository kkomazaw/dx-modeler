import api from './api'
import type {
  Issue,
  IssueCreate,
  IssueUpdate,
  IssueListResponse,
  Risk,
  RiskCreate,
  RiskUpdate,
  RiskListResponse,
  IssueType,
  IssueSeverity,
  IssueStatus,
  RiskCategory,
  RiskLevel,
  RiskStatus,
} from '@/types/issue'

export const issueApi = {
  async listIssues(params: {
    organization_id: string
    initiative_id?: string
    epic_id?: string
    type?: IssueType
    severity?: IssueSeverity
    status?: IssueStatus
    skip?: number
    limit?: number
  }): Promise<IssueListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.epic_id) queryParams.append('epic_id', params.epic_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.severity) queryParams.append('severity', params.severity)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<IssueListResponse>(`/api/v1/issues?${queryParams.toString()}`)
    return response.data
  },

  async getIssue(id: string): Promise<Issue> {
    const response = await api.get<Issue>(`/api/v1/issues/${id}`)
    return response.data
  },

  async createIssue(data: IssueCreate): Promise<Issue> {
    const response = await api.post<Issue>('/api/v1/issues', data)
    return response.data
  },

  async updateIssue(id: string, data: IssueUpdate): Promise<Issue> {
    const response = await api.put<Issue>(`/api/v1/issues/${id}`, data)
    return response.data
  },

  async deleteIssue(id: string): Promise<void> {
    await api.delete(`/api/v1/issues/${id}`)
  },
}

export const riskApi = {
  async listRisks(params: {
    organization_id: string
    initiative_id?: string
    epic_id?: string
    category?: RiskCategory
    level?: RiskLevel
    status?: RiskStatus
    skip?: number
    limit?: number
  }): Promise<RiskListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.epic_id) queryParams.append('epic_id', params.epic_id)
    if (params.category) queryParams.append('category', params.category)
    if (params.level) queryParams.append('level', params.level)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<RiskListResponse>(`/api/v1/risks?${queryParams.toString()}`)
    return response.data
  },

  async getRisk(id: string): Promise<Risk> {
    const response = await api.get<Risk>(`/api/v1/risks/${id}`)
    return response.data
  },

  async createRisk(data: RiskCreate): Promise<Risk> {
    const response = await api.post<Risk>('/api/v1/risks', data)
    return response.data
  },

  async updateRisk(id: string, data: RiskUpdate): Promise<Risk> {
    const response = await api.put<Risk>(`/api/v1/risks/${id}`, data)
    return response.data
  },

  async deleteRisk(id: string): Promise<void> {
    await api.delete(`/api/v1/risks/${id}`)
  },
}
