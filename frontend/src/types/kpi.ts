export enum KPIStatus {
  ON_TRACK = 'on_track',
  AT_RISK = 'at_risk',
  OFF_TRACK = 'off_track',
  ACHIEVED = 'achieved',
}

export enum KPIFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

export enum KPICategory {
  BUSINESS = 'business',
  TECHNICAL = 'technical',
  CUSTOMER = 'customer',
  PROCESS = 'process',
  FINANCIAL = 'financial',
  QUALITY = 'quality',
}

export interface KPIDataPoint {
  date: string
  value: number
}

export interface KPI {
  id: string
  organization_id: string
  strategy_id?: string
  okr_id?: string
  initiative_id?: string
  name: string
  description?: string
  category: KPICategory
  metric_name: string
  baseline_value?: number
  target_value: number
  current_value: number
  unit?: string
  frequency: KPIFrequency
  status: KPIStatus
  owner?: string
  data_source?: string
  trend_data?: KPIDataPoint[]
  created_at: string
  updated_at: string
}

export interface KPICreate {
  strategy_id?: string
  okr_id?: string
  initiative_id?: string
  name: string
  description?: string
  category: KPICategory
  metric_name: string
  baseline_value?: number
  target_value: number
  current_value?: number
  unit?: string
  frequency: KPIFrequency
  status?: KPIStatus
  owner?: string
  data_source?: string
}

export interface KPIUpdate {
  name?: string
  description?: string
  category?: KPICategory
  metric_name?: string
  baseline_value?: number
  target_value?: number
  current_value?: number
  unit?: string
  frequency?: KPIFrequency
  status?: KPIStatus
  owner?: string
  data_source?: string
}

export interface KPIListResponse {
  kpis: KPI[]
  total: number
}
