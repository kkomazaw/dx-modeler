export enum MetricType {
  COUNT = 'count',
  PERCENTAGE = 'percentage',
  SCORE = 'score',
  DURATION = 'duration',
  CURRENCY = 'currency',
}

export enum MetricCategory {
  STRATEGY = 'strategy',
  DELIVERY = 'delivery',
  QUALITY = 'quality',
  VELOCITY = 'velocity',
  HEALTH = 'health',
  BUSINESS = 'business',
}

export enum TrendDirection {
  UP = 'up',
  DOWN = 'down',
  STABLE = 'stable',
}

export interface MetricValue {
  value: number
  timestamp: string
}

export interface Metric {
  id: string
  organization_id: string
  name: string
  description?: string
  category: MetricCategory
  type: MetricType
  current_value: number
  target_value?: number
  unit?: string
  trend_direction?: TrendDirection
  change_percentage?: number
  historical_values?: MetricValue[]
  entity_type?: string
  entity_id?: string
  created_at: string
  updated_at: string
}

export interface MetricCreate {
  name: string
  description?: string
  category: MetricCategory
  type: MetricType
  current_value: number
  target_value?: number
  unit?: string
  entity_type?: string
  entity_id?: string
}

export interface MetricUpdate {
  name?: string
  description?: string
  category?: MetricCategory
  type?: MetricType
  current_value?: number
  target_value?: number
  unit?: string
  trend_direction?: TrendDirection
  change_percentage?: number
}

export interface MetricListResponse {
  metrics: Metric[]
  total: number
}

export interface DashboardMetrics {
  total_strategies: number
  active_strategies: number
  total_okrs: number
  active_okrs: number
  okr_completion_rate: number
  total_initiatives: number
  active_initiatives: number
  initiative_completion_rate: number
  average_initiative_progress: number
  total_workstreams: number
  active_workstreams: number
  total_user_stories: number
  completed_user_stories: number
  story_completion_rate: number
  total_systems: number
  active_systems: number
  total_blockers: number
  open_blockers: number
  critical_blockers: number
  total_issues: number
  open_issues: number
  critical_issues: number
  total_risks: number
  high_risks: number
  total_teams: number
  total_team_members: number
  team_utilization_rate: number
  total_decisions: number
  pending_decisions: number
  total_dependencies: number
  broken_dependencies: number
  overall_health_score: number
  delivery_velocity: number
  quality_score: number
}

export interface EntityMetrics {
  entity_type: string
  entity_id: string
  entity_name?: string
  metrics: {
    progress: number
    health_score: number
    completion_rate: number
    blockers_count: number
    risks_count: number
    dependencies_count: number
    team_size: number
  }
}

export interface TrendData {
  category: string
  data_points: {
    date: string
    value: number
  }[]
}
