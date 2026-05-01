import api from './api'
import type {
  RoadmapItem,
  RoadmapListResponse,
  Milestone,
  MilestoneCreate,
  MilestoneUpdate,
  MilestoneListResponse,
  RoadmapItemType,
  MilestoneType,
} from '@/types/roadmap'

export const roadmapApi = {
  async getRoadmapItems(params: {
    organization_id: string
    item_type?: RoadmapItemType
    status?: string
    priority?: string
    team?: string
    start_date?: string
    end_date?: string
    skip?: number
    limit?: number
  }): Promise<RoadmapListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.item_type) queryParams.append('item_type', params.item_type)
    if (params.status) queryParams.append('status', params.status)
    if (params.priority) queryParams.append('priority', params.priority)
    if (params.team) queryParams.append('team', params.team)
    if (params.start_date) queryParams.append('start_date', params.start_date)
    if (params.end_date) queryParams.append('end_date', params.end_date)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<RoadmapListResponse>(`/api/v1/roadmap/items?${queryParams.toString()}`)
    return response.data
  },

  async getRoadmapItem(id: string): Promise<RoadmapItem> {
    const response = await api.get<RoadmapItem>(`/api/v1/roadmap/items/${id}`)
    return response.data
  },
}

export const milestoneApi = {
  async listMilestones(params: {
    organization_id: string
    milestone_type?: MilestoneType
    status?: 'upcoming' | 'in_progress' | 'completed' | 'delayed'
    start_date?: string
    end_date?: string
    skip?: number
    limit?: number
  }): Promise<MilestoneListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.milestone_type) queryParams.append('milestone_type', params.milestone_type)
    if (params.status) queryParams.append('status', params.status)
    if (params.start_date) queryParams.append('start_date', params.start_date)
    if (params.end_date) queryParams.append('end_date', params.end_date)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<MilestoneListResponse>(`/api/v1/milestones?${queryParams.toString()}`)
    return response.data
  },

  async getMilestone(id: string): Promise<Milestone> {
    const response = await api.get<Milestone>(`/api/v1/milestones/${id}`)
    return response.data
  },

  async createMilestone(data: MilestoneCreate): Promise<Milestone> {
    const response = await api.post<Milestone>('/api/v1/milestones', data)
    return response.data
  },

  async updateMilestone(id: string, data: MilestoneUpdate): Promise<Milestone> {
    const response = await api.put<Milestone>(`/api/v1/milestones/${id}`, data)
    return response.data
  },

  async deleteMilestone(id: string): Promise<void> {
    await api.delete(`/api/v1/milestones/${id}`)
  },
}
