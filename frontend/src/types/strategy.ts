// Digital Strategy types

export enum StrategyStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
}

export enum MaturityLevel {
  INITIAL = 'initial',
  DEVELOPING = 'developing',
  DEFINED = 'defined',
  MANAGED = 'managed',
  OPTIMIZING = 'optimizing',
}

export interface RoadmapPhase {
  name: string
  start: string
  end: string
  objectives: string[]
}

export interface Roadmap {
  phases: RoadmapPhase[]
}

export interface Strategy {
  id: string
  organization_id: string
  name: string
  vision: string
  mission?: string
  maturity_level?: MaturityLevel
  roadmap?: Roadmap
  status: StrategyStatus
  start_date?: string
  end_date?: string
  created_at: string
  updated_at: string
  created_by?: string
}

export interface StrategyCreate {
  organization_id: string
  name: string
  vision: string
  mission?: string
  maturity_level?: MaturityLevel
  roadmap?: Roadmap
  status?: StrategyStatus
  start_date?: string
  end_date?: string
}

export interface StrategyUpdate {
  name?: string
  vision?: string
  mission?: string
  maturity_level?: MaturityLevel
  roadmap?: Roadmap
  status?: StrategyStatus
  start_date?: string
  end_date?: string
}

export interface StrategyListResponse {
  strategies: Strategy[]
  total: number
  skip: number
  limit: number
}
