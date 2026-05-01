import api from './api'
import type {
  Notification,
  NotificationCreate,
  NotificationUpdate,
  NotificationListResponse,
  Activity,
  ActivityListResponse,
  NotificationPreferences,
  NotificationPreferencesUpdate,
  NotificationStats,
  NotificationType,
  NotificationPriority,
  ActivityType,
  EntityType,
} from '@/types/notification'

export const notificationApi = {
  async listNotifications(params: {
    user_id: string
    organization_id?: string
    type?: NotificationType
    priority?: NotificationPriority
    is_read?: boolean
    skip?: number
    limit?: number
  }): Promise<NotificationListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('user_id', params.user_id)
    if (params.organization_id) queryParams.append('organization_id', params.organization_id)
    if (params.type) queryParams.append('type', params.type)
    if (params.priority) queryParams.append('priority', params.priority)
    if (params.is_read !== undefined) queryParams.append('is_read', params.is_read.toString())
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<NotificationListResponse>(`/api/v1/notifications?${queryParams.toString()}`)
    return response.data
  },

  async getNotification(id: string): Promise<Notification> {
    const response = await api.get<Notification>(`/api/v1/notifications/${id}`)
    return response.data
  },

  async createNotification(data: NotificationCreate): Promise<Notification> {
    const response = await api.post<Notification>('/api/v1/notifications', data)
    return response.data
  },

  async updateNotification(id: string, data: NotificationUpdate): Promise<Notification> {
    const response = await api.put<Notification>(`/api/v1/notifications/${id}`, data)
    return response.data
  },

  async markAsRead(id: string): Promise<Notification> {
    const response = await api.post<Notification>(`/api/v1/notifications/${id}/read`)
    return response.data
  },

  async markAllAsRead(userId: string): Promise<{ count: number }> {
    const response = await api.post<{ count: number }>(`/api/v1/notifications/read-all`, { user_id: userId })
    return response.data
  },

  async deleteNotification(id: string): Promise<void> {
    await api.delete(`/api/v1/notifications/${id}`)
  },

  async getNotificationStats(userId: string): Promise<NotificationStats> {
    const response = await api.get<NotificationStats>(`/api/v1/notifications/stats/${userId}`)
    return response.data
  },
}

export const activityApi = {
  async listActivities(params: {
    organization_id: string
    user_id?: string
    activity_type?: ActivityType
    entity_type?: EntityType
    entity_id?: string
    start_date?: string
    end_date?: string
    skip?: number
    limit?: number
  }): Promise<ActivityListResponse> {
    const queryParams = new URLSearchParams()
    queryParams.append('organization_id', params.organization_id)
    if (params.user_id) queryParams.append('user_id', params.user_id)
    if (params.activity_type) queryParams.append('activity_type', params.activity_type)
    if (params.entity_type) queryParams.append('entity_type', params.entity_type)
    if (params.entity_id) queryParams.append('entity_id', params.entity_id)
    if (params.start_date) queryParams.append('start_date', params.start_date)
    if (params.end_date) queryParams.append('end_date', params.end_date)
    if (params.skip !== undefined) queryParams.append('skip', params.skip.toString())
    if (params.limit !== undefined) queryParams.append('limit', params.limit.toString())

    const response = await api.get<ActivityListResponse>(`/api/v1/activities?${queryParams.toString()}`)
    return response.data
  },

  async getActivity(id: string): Promise<Activity> {
    const response = await api.get<Activity>(`/api/v1/activities/${id}`)
    return response.data
  },
}

export const notificationPreferencesApi = {
  async getPreferences(userId: string): Promise<NotificationPreferences> {
    const response = await api.get<NotificationPreferences>(`/api/v1/notification-preferences/${userId}`)
    return response.data
  },

  async updatePreferences(userId: string, data: NotificationPreferencesUpdate): Promise<NotificationPreferences> {
    const response = await api.put<NotificationPreferences>(`/api/v1/notification-preferences/${userId}`, data)
    return response.data
  },
}
