export enum SystemType {
  WEB_APPLICATION = 'web_application',
  MOBILE_APPLICATION = 'mobile_application',
  API = 'api',
  DATABASE = 'database',
  INFRASTRUCTURE = 'infrastructure',
  ANALYTICS = 'analytics',
  OTHER = 'other',
}

export enum SystemStatus {
  ACTIVE = 'active',
  PLANNED = 'planned',
  DEPRECATED = 'deprecated',
  RETIRED = 'retired',
}

export enum SystemHealthStatus {
  HEALTHY = 'healthy',
  WARNING = 'warning',
  CRITICAL = 'critical',
  UNKNOWN = 'unknown',
}

export interface SystemMetrics {
  uptime?: number
  response_time?: number
  error_rate?: number
  user_count?: number
  transaction_count?: number
}

export interface System {
  id: string
  organization_id: string
  initiative_id?: string
  name: string
  description?: string
  type: SystemType
  status: SystemStatus
  health_status: SystemHealthStatus
  owner?: string
  tech_stack?: string[]
  dependencies?: string[]
  metrics?: SystemMetrics
  url?: string
  repository_url?: string
  documentation_url?: string
  created_at: string
  updated_at: string
}

export interface SystemCreate {
  initiative_id?: string
  name: string
  description?: string
  type: SystemType
  status: SystemStatus
  health_status?: SystemHealthStatus
  owner?: string
  tech_stack?: string[]
  dependencies?: string[]
  metrics?: SystemMetrics
  url?: string
  repository_url?: string
  documentation_url?: string
}

export interface SystemUpdate {
  name?: string
  description?: string
  type?: SystemType
  status?: SystemStatus
  health_status?: SystemHealthStatus
  owner?: string
  tech_stack?: string[]
  dependencies?: string[]
  metrics?: SystemMetrics
  url?: string
  repository_url?: string
  documentation_url?: string
}

export interface SystemListResponse {
  systems: System[]
  total: number
}
