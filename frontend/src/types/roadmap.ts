export enum RoadmapItemType {
  STRATEGY = 'strategy',
  INITIATIVE = 'initiative',
  EPIC = 'epic',
  WORKSTREAM = 'workstream',
  SYSTEM = 'system',
  MILESTONE = 'milestone',
}

export enum RoadmapViewMode {
  QUARTER = 'quarter',
  MONTH = 'month',
  WEEK = 'week',
}

export enum MilestoneType {
  RELEASE = 'release',
  DEADLINE = 'deadline',
  REVIEW = 'review',
  LAUNCH = 'launch',
  OTHER = 'other',
}

export interface RoadmapItem {
  id: string
  organization_id: string
  item_type: RoadmapItemType
  item_id: string
  item_name: string
  description?: string
  start_date: string
  end_date: string
  progress: number
  status: string
  priority?: string
  owner?: string
  team?: string
  color?: string
  dependencies?: string[]
  tags?: string[]
  created_at: string
  updated_at: string
}

export interface Milestone {
  id: string
  organization_id: string
  name: string
  description?: string
  milestone_type: MilestoneType
  target_date: string
  status: 'upcoming' | 'in_progress' | 'completed' | 'delayed'
  related_items?: string[]
  owner?: string
  created_at: string
  updated_at: string
}

export interface MilestoneCreate {
  name: string
  description?: string
  milestone_type: MilestoneType
  target_date: string
  status?: 'upcoming' | 'in_progress' | 'completed' | 'delayed'
  related_items?: string[]
  owner?: string
}

export interface MilestoneUpdate {
  name?: string
  description?: string
  milestone_type?: MilestoneType
  target_date?: string
  status?: 'upcoming' | 'in_progress' | 'completed' | 'delayed'
  related_items?: string[]
  owner?: string
}

export interface RoadmapListResponse {
  items: RoadmapItem[]
  total: number
}

export interface MilestoneListResponse {
  milestones: Milestone[]
  total: number
}

export interface TimelineGroup {
  id: string
  name: string
  items: RoadmapItem[]
}

export interface TimeRange {
  start: Date
  end: Date
}

export interface RoadmapFilters {
  item_types?: RoadmapItemType[]
  statuses?: string[]
  priorities?: string[]
  teams?: string[]
  tags?: string[]
  start_date?: string
  end_date?: string
}
