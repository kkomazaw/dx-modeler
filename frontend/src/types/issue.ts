export enum IssueType {
  BUG = 'bug',
  TECHNICAL_DEBT = 'technical_debt',
  BLOCKER = 'blocker',
  DEPENDENCY = 'dependency',
  PROCESS_ISSUE = 'process_issue',
  RESOURCE_CONSTRAINT = 'resource_constraint',
  SCOPE_CHANGE = 'scope_change',
  OTHER = 'other',
}

export enum IssueSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum IssueStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
  WONT_FIX = 'wont_fix',
}

export enum RiskLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum RiskStatus {
  IDENTIFIED = 'identified',
  ASSESSING = 'assessing',
  MITIGATING = 'mitigating',
  MONITORING = 'monitoring',
  OCCURRED = 'occurred',
  CLOSED = 'closed',
}

export enum RiskCategory {
  TECHNICAL = 'technical',
  SCHEDULE = 'schedule',
  RESOURCE = 'resource',
  BUDGET = 'budget',
  SCOPE = 'scope',
  QUALITY = 'quality',
  SECURITY = 'security',
  COMPLIANCE = 'compliance',
  MARKET = 'market',
  OTHER = 'other',
}

export interface Issue {
  id: string
  organization_id: string
  initiative_id?: string
  epic_id?: string
  title: string
  description: string
  type: IssueType
  severity: IssueSeverity
  status: IssueStatus
  reporter?: string
  assignee?: string
  reported_date: string
  resolved_date?: string
  impact?: string
  root_cause?: string
  resolution?: string
  tags?: string[]
  created_at: string
  updated_at: string
}

export interface IssueCreate {
  initiative_id?: string
  epic_id?: string
  title: string
  description: string
  type: IssueType
  severity: IssueSeverity
  status?: IssueStatus
  reporter?: string
  assignee?: string
  reported_date?: string
  impact?: string
  root_cause?: string
  resolution?: string
  tags?: string[]
}

export interface IssueUpdate {
  title?: string
  description?: string
  type?: IssueType
  severity?: IssueSeverity
  status?: IssueStatus
  reporter?: string
  assignee?: string
  reported_date?: string
  resolved_date?: string
  impact?: string
  root_cause?: string
  resolution?: string
  tags?: string[]
}

export interface Risk {
  id: string
  organization_id: string
  initiative_id?: string
  epic_id?: string
  title: string
  description: string
  category: RiskCategory
  level: RiskLevel
  status: RiskStatus
  probability?: number // 0-100
  impact_score?: number // 0-100
  owner?: string
  identified_date: string
  mitigation_plan?: string
  contingency_plan?: string
  triggers?: string[]
  created_at: string
  updated_at: string
}

export interface RiskCreate {
  initiative_id?: string
  epic_id?: string
  title: string
  description: string
  category: RiskCategory
  level: RiskLevel
  status?: RiskStatus
  probability?: number
  impact_score?: number
  owner?: string
  identified_date?: string
  mitigation_plan?: string
  contingency_plan?: string
  triggers?: string[]
}

export interface RiskUpdate {
  title?: string
  description?: string
  category?: RiskCategory
  level?: RiskLevel
  status?: RiskStatus
  probability?: number
  impact_score?: number
  owner?: string
  identified_date?: string
  mitigation_plan?: string
  contingency_plan?: string
  triggers?: string[]
}

export interface IssueListResponse {
  issues: Issue[]
  total: number
}

export interface RiskListResponse {
  risks: Risk[]
  total: number
}
