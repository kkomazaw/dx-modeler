export enum RetrospectiveStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum RetroItemType {
  WENT_WELL = 'went_well',
  TO_IMPROVE = 'to_improve',
  ACTION_ITEM = 'action_item',
}

export enum ActionItemStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  WONT_DO = 'wont_do',
}

export interface RetroItem {
  id: string
  retrospective_id: string
  type: RetroItemType
  content: string
  author?: string
  votes?: number
  action_owner?: string
  action_status?: ActionItemStatus
  created_at: string
  updated_at: string
}

export interface Retrospective {
  id: string
  organization_id: string
  team_id?: string
  initiative_id?: string
  title: string
  description?: string
  date: string
  status: RetrospectiveStatus
  facilitator?: string
  participants?: string[]
  items?: RetroItem[]
  summary?: string
  created_at: string
  updated_at: string
}

export interface RetrospectiveCreate {
  team_id?: string
  initiative_id?: string
  title: string
  description?: string
  date: string
  status?: RetrospectiveStatus
  facilitator?: string
  participants?: string[]
}

export interface RetrospectiveUpdate {
  title?: string
  description?: string
  date?: string
  status?: RetrospectiveStatus
  facilitator?: string
  participants?: string[]
  summary?: string
}

export interface RetroItemCreate {
  type: RetroItemType
  content: string
  author?: string
  action_owner?: string
  action_status?: ActionItemStatus
}

export interface RetroItemUpdate {
  content?: string
  votes?: number
  action_owner?: string
  action_status?: ActionItemStatus
}

export interface RetrospectiveListResponse {
  retrospectives: Retrospective[]
  total: number
}

export interface RetroItemListResponse {
  items: RetroItem[]
  total: number
}
