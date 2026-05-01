import api from './api'
import type {
  Workstream,
  WorkstreamCreate,
  WorkstreamUpdate,
  WorkstreamListResponse,
  UserStory,
  UserStoryCreate,
  UserStoryUpdate,
  UserStoryListResponse,
  WorkstreamStatus,
  WorkstreamPriority,
  StoryStatus,
  StoryPriority,
} from '@/types/workstream'

export const workstreamApi = {
  async listWorkstreams(params: {
    organization_id: string
    initiative_id?: string
    epic_id?: string
    status?: WorkstreamStatus
    priority?: WorkstreamPriority
    skip?: number
    limit?: number
  }): Promise<WorkstreamListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.initiative_id) queryParams.append('initiative_id', params.initiative_id)
    if (params.epic_id) queryParams.append('epic_id', params.epic_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.priority) queryParams.append('priority', params.priority)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<WorkstreamListResponse>(`/api/v1/workstreams?${queryParams.toString()}`)
    return response.data
  },

  async getWorkstream(id: string): Promise<Workstream> {
    const response = await api.get<Workstream>(`/api/v1/workstreams/${id}`)
    return response.data
  },

  async createWorkstream(data: WorkstreamCreate): Promise<Workstream> {
    const response = await api.post<Workstream>('/api/v1/workstreams', data)
    return response.data
  },

  async updateWorkstream(id: string, data: WorkstreamUpdate): Promise<Workstream> {
    const response = await api.put<Workstream>(`/api/v1/workstreams/${id}`, data)
    return response.data
  },

  async deleteWorkstream(id: string): Promise<void> {
    await api.delete(`/api/v1/workstreams/${id}`)
  },
}

export const userStoryApi = {
  async listStories(params: {
    workstream_id: string
    status?: StoryStatus
    priority?: StoryPriority
    skip?: number
    limit?: number
  }): Promise<UserStoryListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('workstream_id', params.workstream_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.priority) queryParams.append('priority', params.priority)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<UserStoryListResponse>(`/api/v1/user-stories?${queryParams.toString()}`)
    return response.data
  },

  async createStory(workstreamId: string, data: UserStoryCreate): Promise<UserStory> {
    const response = await api.post<UserStory>(`/api/v1/workstreams/${workstreamId}/stories`, data)
    return response.data
  },

  async updateStory(id: string, data: UserStoryUpdate): Promise<UserStory> {
    const response = await api.put<UserStory>(`/api/v1/user-stories/${id}`, data)
    return response.data
  },

  async deleteStory(id: string): Promise<void> {
    await api.delete(`/api/v1/user-stories/${id}`)
  },
}
