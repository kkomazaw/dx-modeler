// OKR (Objectives and Key Results) types

export enum OKRStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum KeyResultStatus {
  ON_TRACK = 'on_track',
  AT_RISK = 'at_risk',
  BEHIND = 'behind',
  COMPLETED = 'completed',
}

export interface KeyResult {
  id: string
  okr_id: string
  description: string
  metric_name: string
  baseline_value?: number
  target_value: number
  current_value: number
  unit?: string
  progress: number
  due_date?: string
  status: KeyResultStatus
  created_at: string
  updated_at: string
}

export interface OKR {
  id: string
  strategy_id: string
  parent_okr_id?: string
  objective: string
  description?: string
  quarter?: string
  year: number
  owner_id?: string
  status: OKRStatus
  progress: number
  created_at: string
  updated_at: string
  key_results?: KeyResult[]
  children?: OKR[]
}

export interface KeyResultCreate {
  description: string
  metric_name: string
  baseline_value?: number
  target_value: number
  current_value?: number
  unit?: string
  due_date?: string
  status?: KeyResultStatus
}

export interface KeyResultUpdate {
  description?: string
  metric_name?: string
  baseline_value?: number
  target_value?: number
  current_value?: number
  unit?: string
  progress?: number
  due_date?: string
  status?: KeyResultStatus
}

export interface OKRCreate {
  strategy_id: string
  parent_okr_id?: string
  objective: string
  description?: string
  quarter?: string
  year: number
  owner_id?: string
  status?: OKRStatus
  key_results?: KeyResultCreate[]
}

export interface OKRUpdate {
  objective?: string
  description?: string
  quarter?: string
  year?: number
  owner_id?: string
  status?: OKRStatus
  progress?: number
}

export interface OKRListResponse {
  okrs: OKR[]
  total: number
  skip: number
  limit: number
}

export interface KeyResultListResponse {
  key_results: KeyResult[]
  total: number
  skip: number
  limit: number
}
