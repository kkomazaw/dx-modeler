/**
 * Initiative, Epic, and User Story Types
 */

export enum InitiativeStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum InitiativePriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum EpicStatus {
  BACKLOG = 'backlog',
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

export enum UserStoryStatus {
  BACKLOG = 'backlog',
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  DONE = 'done',
  BLOCKED = 'blocked',
}

export enum UserStoryPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export interface Initiative {
  id: string
  name: string
  description: string
  business_value: string
  status: InitiativeStatus
  priority: InitiativePriority
  start_date?: string
  target_date?: string
  actual_completion_date?: string
  progress: number
  budget_allocated?: number
  budget_spent?: number
  estimated_effort_weeks?: number
  actual_effort_weeks?: number
  success_criteria?: string[]
  risks?: string[]
  dependencies?: string[]
  tags?: string[]
  extra_metadata?: Record<string, any>
  organization_id: string
  strategy_id?: string
  okr_id?: string
  owner_id?: string
  created_at: string
  updated_at: string
}

export interface Epic {
  id: string
  name: string
  description: string
  acceptance_criteria?: string
  status: EpicStatus
  start_date?: string
  target_date?: string
  actual_completion_date?: string
  progress: number
  story_points_total: number
  story_points_completed: number
  priority: number
  order_index: number
  labels?: string[]
  technical_notes?: string
  extra_metadata?: Record<string, any>
  initiative_id: string
  owner_id?: string
  created_at: string
  updated_at: string
}

export interface UserStory {
  id: string
  title: string
  user_type?: string
  action: string
  benefit?: string
  description?: string
  acceptance_criteria?: string[]
  status: UserStoryStatus
  priority: UserStoryPriority
  story_points?: number
  estimated_hours?: number
  actual_hours?: number
  start_date?: string
  completion_date?: string
  order_index: number
  labels?: string[]
  technical_notes?: string
  test_notes?: string
  blocked_reason?: string
  extra_metadata?: Record<string, any>
  epic_id: string
  assignee_id?: string
  created_at: string
  updated_at: string
}

// Create/Update types
export interface InitiativeCreate {
  name: string
  description: string
  business_value: string
  status?: InitiativeStatus
  priority?: InitiativePriority
  start_date?: string
  target_date?: string
  budget_allocated?: number
  estimated_effort_weeks?: number
  success_criteria?: string[]
  risks?: string[]
  dependencies?: string[]
  tags?: string[]
  organization_id: string
  strategy_id?: string
  okr_id?: string
  owner_id?: string
}

export interface InitiativeUpdate {
  name?: string
  description?: string
  business_value?: string
  status?: InitiativeStatus
  priority?: InitiativePriority
  start_date?: string
  target_date?: string
  actual_completion_date?: string
  progress?: number
  budget_allocated?: number
  budget_spent?: number
  estimated_effort_weeks?: number
  actual_effort_weeks?: number
  success_criteria?: string[]
  risks?: string[]
  dependencies?: string[]
  tags?: string[]
}

export interface EpicCreate {
  name: string
  description: string
  acceptance_criteria?: string
  status?: EpicStatus
  start_date?: string
  target_date?: string
  priority?: number
  labels?: string[]
  technical_notes?: string
  initiative_id: string
  owner_id?: string
}

export interface EpicUpdate {
  name?: string
  description?: string
  acceptance_criteria?: string
  status?: EpicStatus
  start_date?: string
  target_date?: string
  actual_completion_date?: string
  progress?: number
  priority?: number
  order_index?: number
  labels?: string[]
  technical_notes?: string
}

export interface UserStoryCreate {
  title: string
  user_type?: string
  action: string
  benefit?: string
  description?: string
  acceptance_criteria?: string[]
  status?: UserStoryStatus
  priority?: UserStoryPriority
  story_points?: number
  estimated_hours?: number
  labels?: string[]
  technical_notes?: string
  test_notes?: string
  epic_id: string
  assignee_id?: string
}

export interface UserStoryUpdate {
  title?: string
  user_type?: string
  action?: string
  benefit?: string
  description?: string
  acceptance_criteria?: string[]
  status?: UserStoryStatus
  priority?: UserStoryPriority
  story_points?: number
  estimated_hours?: number
  actual_hours?: number
  start_date?: string
  completion_date?: string
  order_index?: number
  labels?: string[]
  technical_notes?: string
  test_notes?: string
  blocked_reason?: string
  assignee_id?: string
}

// List response types
export interface InitiativeListResponse {
  initiatives: Initiative[]
  total: number
}

export interface EpicListResponse {
  epics: Epic[]
  total: number
}

export interface UserStoryListResponse {
  user_stories: UserStory[]
  total: number
}
