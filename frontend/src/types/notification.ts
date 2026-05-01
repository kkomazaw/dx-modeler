export enum NotificationType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  MENTION = 'mention',
  ASSIGNMENT = 'assignment',
  COMMENT = 'comment',
  STATUS_CHANGE = 'status_change',
  DEADLINE = 'deadline',
  APPROVAL = 'approval',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ActivityType {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  COMPLETED = 'completed',
  ASSIGNED = 'assigned',
  COMMENTED = 'commented',
  MENTIONED = 'mentioned',
  STATUS_CHANGED = 'status_changed',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum EntityType {
  STRATEGY = 'strategy',
  OKR = 'okr',
  INITIATIVE = 'initiative',
  EPIC = 'epic',
  WORKSTREAM = 'workstream',
  USER_STORY = 'user_story',
  SYSTEM = 'system',
  KPI = 'kpi',
  TEAM = 'team',
  DECISION = 'decision',
  BLOCKER = 'blocker',
  ISSUE = 'issue',
  RISK = 'risk',
  DEPENDENCY = 'dependency',
  MILESTONE = 'milestone',
  REPORT = 'report',
}

export interface Notification {
  id: string
  organization_id: string
  user_id: string
  type: NotificationType
  priority: NotificationPriority
  title: string
  message: string
  entity_type?: EntityType
  entity_id?: string
  entity_name?: string
  action_url?: string
  is_read: boolean
  read_at?: string
  metadata?: Record<string, any>
  created_by?: string
  created_by_name?: string
  created_at: string
}

export interface Activity {
  id: string
  organization_id: string
  user_id: string
  user_name?: string
  activity_type: ActivityType
  entity_type: EntityType
  entity_id: string
  entity_name?: string
  description: string
  changes?: Record<string, any>
  metadata?: Record<string, any>
  created_at: string
}

export interface NotificationPreferences {
  id: string
  user_id: string
  email_enabled: boolean
  in_app_enabled: boolean
  mention_notifications: boolean
  assignment_notifications: boolean
  comment_notifications: boolean
  status_change_notifications: boolean
  deadline_notifications: boolean
  daily_digest: boolean
  weekly_summary: boolean
  notification_types: NotificationType[]
  quiet_hours_start?: string
  quiet_hours_end?: string
  created_at: string
  updated_at: string
}

export interface NotificationCreate {
  user_id: string
  type: NotificationType
  priority: NotificationPriority
  title: string
  message: string
  entity_type?: EntityType
  entity_id?: string
  entity_name?: string
  action_url?: string
  metadata?: Record<string, any>
}

export interface NotificationUpdate {
  is_read?: boolean
  read_at?: string
}

export interface NotificationPreferencesUpdate {
  email_enabled?: boolean
  in_app_enabled?: boolean
  mention_notifications?: boolean
  assignment_notifications?: boolean
  comment_notifications?: boolean
  status_change_notifications?: boolean
  deadline_notifications?: boolean
  daily_digest?: boolean
  weekly_summary?: boolean
  notification_types?: NotificationType[]
  quiet_hours_start?: string
  quiet_hours_end?: string
}

export interface NotificationListResponse {
  notifications: Notification[]
  total: number
  unread_count: number
}

export interface ActivityListResponse {
  activities: Activity[]
  total: number
}

export interface NotificationStats {
  total: number
  unread: number
  by_type: Record<NotificationType, number>
  by_priority: Record<NotificationPriority, number>
  recent_count: number
}
