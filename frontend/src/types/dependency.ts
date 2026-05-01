export enum DependencyType {
  BLOCKS = 'blocks',
  BLOCKED_BY = 'blocked_by',
  DEPENDS_ON = 'depends_on',
  REQUIRED_BY = 'required_by',
  RELATES_TO = 'relates_to',
}

export enum DependencyStatus {
  ACTIVE = 'active',
  RESOLVED = 'resolved',
  BROKEN = 'broken',
  OBSOLETE = 'obsolete',
}

export enum EntityType {
  INITIATIVE = 'initiative',
  EPIC = 'epic',
  WORKSTREAM = 'workstream',
  USER_STORY = 'user_story',
  SYSTEM = 'system',
  DECISION = 'decision',
}

export enum BlockerSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum BlockerStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  WORKAROUND = 'workaround',
  CANCELLED = 'cancelled',
}

export interface Dependency {
  id: string
  organization_id: string
  source_entity_type: EntityType
  source_entity_id: string
  source_entity_name?: string
  target_entity_type: EntityType
  target_entity_id: string
  target_entity_name?: string
  dependency_type: DependencyType
  status: DependencyStatus
  description?: string
  impact?: string
  resolution_notes?: string
  created_at: string
  updated_at: string
}

export interface DependencyCreate {
  source_entity_type: EntityType
  source_entity_id: string
  target_entity_type: EntityType
  target_entity_id: string
  dependency_type: DependencyType
  status?: DependencyStatus
  description?: string
  impact?: string
}

export interface DependencyUpdate {
  dependency_type?: DependencyType
  status?: DependencyStatus
  description?: string
  impact?: string
  resolution_notes?: string
}

export interface Blocker {
  id: string
  organization_id: string
  entity_type: EntityType
  entity_id: string
  entity_name?: string
  title: string
  description: string
  severity: BlockerSeverity
  status: BlockerStatus
  blocked_by?: string
  owner?: string
  identified_date: string
  resolved_date?: string
  workaround?: string
  resolution?: string
  tags?: string[]
  created_at: string
  updated_at: string
}

export interface BlockerCreate {
  entity_type: EntityType
  entity_id: string
  title: string
  description: string
  severity: BlockerSeverity
  status?: BlockerStatus
  blocked_by?: string
  owner?: string
  identified_date?: string
  workaround?: string
  tags?: string[]
}

export interface BlockerUpdate {
  title?: string
  description?: string
  severity?: BlockerSeverity
  status?: BlockerStatus
  blocked_by?: string
  owner?: string
  identified_date?: string
  resolved_date?: string
  workaround?: string
  resolution?: string
  tags?: string[]
}

export interface DependencyListResponse {
  dependencies: Dependency[]
  total: number
}

export interface BlockerListResponse {
  blockers: Blocker[]
  total: number
}

export interface DependencyGraph {
  nodes: DependencyNode[]
  edges: DependencyEdge[]
}

export interface DependencyNode {
  id: string
  entity_type: EntityType
  entity_id: string
  name: string
  status?: string
}

export interface DependencyEdge {
  source: string
  target: string
  type: DependencyType
  status: DependencyStatus
}
