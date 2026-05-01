/**
 * Initiative API Service
 */
import api from './api'
import type {
  Initiative,
  InitiativeCreate,
  InitiativeUpdate,
  InitiativeListResponse,
  Epic,
  EpicCreate,
  EpicUpdate,
  EpicListResponse,
  UserStory,
  UserStoryCreate,
  UserStoryUpdate,
  UserStoryListResponse,
  InitiativeStatus,
  EpicStatus,
  UserStoryStatus,
} from '@/types/initiative'

// Initiative API
export const initiativeApi = {
  // List initiatives
  async listInitiatives(params: {
    organization_id: string
    strategy_id?: string
    okr_id?: string
    status?: InitiativeStatus
    skip?: number
    limit?: number
  }): Promise<InitiativeListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.strategy_id) queryParams.append('strategy_id', params.strategy_id)
    if (params.okr_id) queryParams.append('okr_id', params.okr_id)
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    return api.get<InitiativeListResponse>(`/api/v1/initiatives?${queryParams.toString()}`)
  },

  // Get initiative by ID
  async getInitiative(id: string): Promise<Initiative> {
    return api.get<Initiative>(`/api/v1/initiatives/${id}`)
  },

  // Create initiative
  async createInitiative(data: InitiativeCreate): Promise<Initiative> {
    return api.post<Initiative>('/api/v1/initiatives', data)
  },

  // Update initiative
  async updateInitiative(id: string, data: InitiativeUpdate): Promise<Initiative> {
    return api.put<Initiative>(`/api/v1/initiatives/${id}`, data)
  },

  // Delete initiative
  async deleteInitiative(id: string): Promise<void> {
    return api.delete<void>(`/api/v1/initiatives/${id}`)
  },
}

// Epic API
export const epicApi = {
  // List epics for an initiative
  async listEpics(params: {
    initiative_id: string
    status?: EpicStatus
    skip?: number
    limit?: number
  }): Promise<EpicListResponse> {
    const queryParams = new URLSearchParams()
    if (params.status) queryParams.append('status', params.status)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const query = queryParams.toString() ? `?${queryParams.toString()}` : ''
    return api.get<EpicListResponse>(`/api/v1/initiatives/${params.initiative_id}/epics${query}`)
  },

  // Get epic by ID
  async getEpic(id: string): Promise<Epic> {
    return api.get<Epic>(`/api/v1/initiatives/epics/${id}`)
  },

  // Create epic
  async createEpic(initiativeId: string, data: EpicCreate): Promise<Epic> {
    return api.post<Epic>(`/api/v1/initiatives/${initiativeId}/epics`, data)
  },

  // Update epic
  async updateEpic(id: string, data: EpicUpdate): Promise<Epic> {
    return api.put<Epic>(`/api/v1/initiatives/epics/${id}`, data)
  },

  // Delete epic
  async deleteEpic(id: string): Promise<void> {
    return api.delete<void>(`/api/v1/initiatives/epics/${id}`)
  },

  // Reorder epics
  async reorderEpics(
    initiativeId: string,
    epicOrder: Array<{ id: string; order_index: number }>
  ): Promise<EpicListResponse> {
    return api.post<EpicListResponse>(
      `/api/v1/initiatives/${initiativeId}/epics/reorder`,
      epicOrder
    )
  },
}

// User Story API
export const userStoryApi = {
  // List user stories for an epic
  async listUserStories(params: {
    epic_id: string
    status?: UserStoryStatus
    assignee_id?: string
    skip?: number
    limit?: number
  }): Promise<UserStoryListResponse> {
    const queryParams = new URLSearchParams()
    if (params.status) queryParams.append('status', params.status)
    if (params.assignee_id) queryParams.append('assignee_id', params.assignee_id)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const query = queryParams.toString() ? `?${queryParams.toString()}` : ''
    return api.get<UserStoryListResponse>(`/api/v1/initiatives/epics/${params.epic_id}/stories${query}`)
  },

  // Get user story by ID
  async getUserStory(id: string): Promise<UserStory> {
    return api.get<UserStory>(`/api/v1/initiatives/stories/${id}`)
  },

  // Create user story
  async createUserStory(epicId: string, data: UserStoryCreate): Promise<UserStory> {
    return api.post<UserStory>(`/api/v1/initiatives/epics/${epicId}/stories`, data)
  },

  // Update user story
  async updateUserStory(id: string, data: UserStoryUpdate): Promise<UserStory> {
    return api.put<UserStory>(`/api/v1/initiatives/stories/${id}`, data)
  },

  // Delete user story
  async deleteUserStory(id: string): Promise<void> {
    return api.delete<void>(`/api/v1/initiatives/stories/${id}`)
  },

  // Reorder user stories
  async reorderUserStories(
    epicId: string,
    storyOrder: Array<{ id: string; order_index: number }>
  ): Promise<UserStoryListResponse> {
    return api.post<UserStoryListResponse>(
      `/api/v1/initiatives/epics/${epicId}/stories/reorder`,
      storyOrder
    )
  },
}
