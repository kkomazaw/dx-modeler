export enum ReportType {
  EXECUTIVE_SUMMARY = 'executive_summary',
  STRATEGY_REVIEW = 'strategy_review',
  OKR_PROGRESS = 'okr_progress',
  INITIATIVE_STATUS = 'initiative_status',
  TEAM_PERFORMANCE = 'team_performance',
  RISK_ASSESSMENT = 'risk_assessment',
  DELIVERY_METRICS = 'delivery_metrics',
  CUSTOM = 'custom',
}

export enum ReportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  JSON = 'json',
  HTML = 'html',
}

export enum ReportFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  ANNUAL = 'annual',
  ONE_TIME = 'one_time',
}

export enum ReportStatus {
  PENDING = 'pending',
  GENERATING = 'generating',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SCHEDULED = 'scheduled',
}

export interface ReportSection {
  id: string
  name: string
  type: string
  config: Record<string, any>
  order: number
}

export interface Report {
  id: string
  organization_id: string
  name: string
  description?: string
  report_type: ReportType
  format: ReportFormat
  status: ReportStatus
  sections: ReportSection[]
  filters?: Record<string, any>
  generated_at?: string
  generated_by?: string
  file_url?: string
  file_size?: number
  error_message?: string
  created_at: string
  updated_at: string
}

export interface ReportTemplate {
  id: string
  organization_id: string
  name: string
  description?: string
  report_type: ReportType
  sections: ReportSection[]
  default_format: ReportFormat
  default_filters?: Record<string, any>
  is_default: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface ScheduledReport {
  id: string
  organization_id: string
  template_id: string
  template_name?: string
  name: string
  description?: string
  frequency: ReportFrequency
  format: ReportFormat
  recipients: string[]
  filters?: Record<string, any>
  next_run_date?: string
  last_run_date?: string
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface ReportCreate {
  name: string
  description?: string
  report_type: ReportType
  format: ReportFormat
  sections?: ReportSection[]
  filters?: Record<string, any>
}

export interface ReportTemplateCreate {
  name: string
  description?: string
  report_type: ReportType
  sections: ReportSection[]
  default_format: ReportFormat
  default_filters?: Record<string, any>
  is_default?: boolean
}

export interface ScheduledReportCreate {
  template_id: string
  name: string
  description?: string
  frequency: ReportFrequency
  format: ReportFormat
  recipients: string[]
  filters?: Record<string, any>
  is_active?: boolean
}

export interface ReportUpdate {
  name?: string
  description?: string
  status?: ReportStatus
  filters?: Record<string, any>
}

export interface ScheduledReportUpdate {
  name?: string
  description?: string
  frequency?: ReportFrequency
  format?: ReportFormat
  recipients?: string[]
  filters?: Record<string, any>
  is_active?: boolean
}

export interface ReportListResponse {
  reports: Report[]
  total: number
}

export interface ReportTemplateListResponse {
  templates: ReportTemplate[]
  total: number
}

export interface ScheduledReportListResponse {
  scheduled_reports: ScheduledReport[]
  total: number
}

export interface ExportRequest {
  entity_type: string
  entity_ids?: string[]
  format: ReportFormat
  filters?: Record<string, any>
  include_related?: boolean
}
