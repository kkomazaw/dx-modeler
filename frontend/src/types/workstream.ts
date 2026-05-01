export enum WorkstreamStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum WorkstreamPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum StoryStatus {
  BACKLOG = 'backlog',
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  DONE = 'done',
  BLOCKED = 'blocked',
}

export enum StoryPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface UserStory {
  id: string
  workstream_id: string
  title: string
  description?: string
  status: StoryStatus
  priority: StoryPriority
  story_points?: number
  assignee?: string
  tags?: string[]
  acceptance_criteria?: string[]
  dependencies?: string[]
  created_at: string
  updated_at: string
}

export interface Workstream {
  id: string
  organization_id: string
  initiative_id?: string
  epic_id?: string
  name: string
  description?: string
  status: WorkstreamStatus
  priority: WorkstreamPriority
  owner?: string
  team_id?: string
  start_date?: string
  end_date?: string
  progress: number
  stories?: UserStory[]
  total_story_points?: number
  completed_story_points?: number
  objectives?: string[]
  created_at: string
  updated_at: string
}

export interface WorkstreamCreate {
  initiative_id?: string
  epic_id?: string
  name: string
  description?: string
  status?: WorkstreamStatus
  priority?: WorkstreamPriority
  owner?: string
  team_id?: string
  start_date?: string
  end_date?: string
  objectives?: string[]
}

export interface WorkstreamUpdate {
  name?: string
  description?: string
  status?: WorkstreamStatus
  priority?: WorkstreamPriority
  owner?: string
  team_id?: string
  start_date?: string
  end_date?: string
  progress?: number
  objectives?: string[]
}

export interface UserStoryCreate {
  title: string
  description?: string
  status?: StoryStatus
  priority?: StoryPriority
  story_points?: number
  assignee?: string
  tags?: string[]
  acceptance_criteria?: string[]
  dependencies?: string[]
}

export interface UserStoryUpdate {
  title?: string
  description?: string
  status?: StoryStatus
  priority?: StoryPriority
  story_points?: number
  assignee?: string
  tags?: string[]
  acceptance_criteria?: string[]
  dependencies?: string[]
}

export interface WorkstreamListResponse {
  workstreams: Workstream[]
  total: number
}

export interface UserStoryListResponse {
  stories: UserStory[]
  total: number
}
