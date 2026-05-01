import api from './api'
import type {
  Team,
  TeamCreate,
  TeamUpdate,
  TeamListResponse,
  Member,
  MemberCreate,
  MemberUpdate,
  MemberListResponse,
  TeamType,
  MemberRole,
} from '@/types/team'

export const teamApi = {
  async listTeams(params: {
    organization_id: string
    type?: TeamType
    skip?: number
    limit?: number
  }): Promise<TeamListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<TeamListResponse>(`/api/v1/teams?${queryParams.toString()}`)
    return response.data
  },

  async getTeam(id: string): Promise<Team> {
    const response = await api.get<Team>(`/api/v1/teams/${id}`)
    return response.data
  },

  async createTeam(data: TeamCreate): Promise<Team> {
    const response = await api.post<Team>('/api/v1/teams', data)
    return response.data
  },

  async updateTeam(id: string, data: TeamUpdate): Promise<Team> {
    const response = await api.put<Team>(`/api/v1/teams/${id}`, data)
    return response.data
  },

  async deleteTeam(id: string): Promise<void> {
    await api.delete(`/api/v1/teams/${id}`)
  },
}

export const memberApi = {
  async listMembers(params: {
    team_id: string
    role?: MemberRole
    skip?: number
    limit?: number
  }): Promise<MemberListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('team_id', params.team_id)
    if (params.role) queryParams.append('role', params.role)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<MemberListResponse>(`/api/v1/members?${queryParams.toString()}`)
    return response.data
  },

  async getMember(id: string): Promise<Member> {
    const response = await api.get<Member>(`/api/v1/members/${id}`)
    return response.data
  },

  async createMember(teamId: string, data: MemberCreate): Promise<Member> {
    const response = await api.post<Member>(`/api/v1/teams/${teamId}/members`, data)
    return response.data
  },

  async updateMember(id: string, data: MemberUpdate): Promise<Member> {
    const response = await api.put<Member>(`/api/v1/members/${id}`, data)
    return response.data
  },

  async deleteMember(id: string): Promise<void> {
    await api.delete(`/api/v1/members/${id}`)
  },
}
