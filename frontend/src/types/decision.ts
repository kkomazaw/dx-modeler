export enum DecisionStatus {
  PROPOSED = 'proposed',
  REVIEWING = 'reviewing',
  DECIDED = 'decided',
  APPROVED = 'approved',
  SUPERSEDED = 'superseded',
  REJECTED = 'rejected',
}

export enum DecisionCategory {
  TECHNICAL = 'technical',
  ARCHITECTURAL = 'architectural',
  PRODUCT = 'product',
  PROCESS = 'process',
  ORGANIZATIONAL = 'organizational',
  STRATEGIC = 'strategic',
  VENDOR = 'vendor',
  SECURITY = 'security',
  COMPLIANCE = 'compliance',
  OTHER = 'other',
}

export enum ImpactLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface DecisionOption {
  id?: string
  title: string
  description?: string
  pros?: string[]
  cons?: string[]
  cost_estimate?: string
  effort_estimate?: string
}

export interface Decision {
  id: string
  organization_id: string
  initiative_id?: string
  epic_id?: string
  title: string
  context: string
  category: DecisionCategory
  status: DecisionStatus
  impact_level: ImpactLevel
  decision_maker?: string
  stakeholders?: string[]
  options_considered?: DecisionOption[]
  selected_option?: string
  rationale?: string
  consequences?: string[]
  alternatives_rejected?: string
  decision_date?: string
  review_date?: string
  superseded_by?: string
  tags?: string[]
  references?: string[]
  created_at: string
  updated_at: string
}

export interface DecisionCreate {
  initiative_id?: string
  epic_id?: string
  title: string
  context: string
  category: DecisionCategory
  status?: DecisionStatus
  impact_level?: ImpactLevel
  decision_maker?: string
  stakeholders?: string[]
  options_considered?: DecisionOption[]
  selected_option?: string
  rationale?: string
  consequences?: string[]
  alternatives_rejected?: string
  decision_date?: string
  review_date?: string
  tags?: string[]
  references?: string[]
}

export interface DecisionUpdate {
  title?: string
  context?: string
  category?: DecisionCategory
  status?: DecisionStatus
  impact_level?: ImpactLevel
  decision_maker?: string
  stakeholders?: string[]
  options_considered?: DecisionOption[]
  selected_option?: string
  rationale?: string
  consequences?: string[]
  alternatives_rejected?: string
  decision_date?: string
  review_date?: string
  superseded_by?: string
  tags?: string[]
  references?: string[]
}

export interface DecisionListResponse {
  decisions: Decision[]
  total: number
}
