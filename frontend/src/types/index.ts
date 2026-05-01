// Common types

export interface User {
  id: string
  email: string
  full_name: string
  username?: string
  is_active: boolean
  is_superuser: boolean
  last_login?: string
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  full_name: string
  password: string
  username?: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface Strategy {
  id: string
  organization_id: string
  name: string
  vision: string
  mission?: string
  maturity_level?: 'initial' | 'developing' | 'defined' | 'managed' | 'optimizing'
  roadmap?: any
  status: 'draft' | 'active' | 'archived'
  start_date?: string
  end_date?: string
  created_at: string
  updated_at: string
  created_by?: string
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
  status: 'on_track' | 'at_risk' | 'behind' | 'completed'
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
  status: 'draft' | 'active' | 'completed' | 'cancelled'
  progress: number
  key_results: KeyResult[]
  created_at: string
  updated_at: string
}

export interface APIResponse<T> {
  success: boolean
  data: T
  meta?: {
    timestamp: string
    request_id?: string
  }
}

export interface APIError {
  success: false
  error: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    timestamp: string
    request_id?: string
  }
}
