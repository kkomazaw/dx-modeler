export enum TeamType {
  PRODUCT = 'product',
  ENGINEERING = 'engineering',
  DESIGN = 'design',
  DATA = 'data',
  PLATFORM = 'platform',
  CROSS_FUNCTIONAL = 'cross_functional',
}

export enum MemberRole {
  PRODUCT_MANAGER = 'product_manager',
  ENGINEERING_MANAGER = 'engineering_manager',
  TECH_LEAD = 'tech_lead',
  SOFTWARE_ENGINEER = 'software_engineer',
  DESIGNER = 'designer',
  DATA_SCIENTIST = 'data_scientist',
  DATA_ENGINEER = 'data_engineer',
  QA_ENGINEER = 'qa_engineer',
  DEVOPS_ENGINEER = 'devops_engineer',
  BUSINESS_ANALYST = 'business_analyst',
  SCRUM_MASTER = 'scrum_master',
}

export enum SkillLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export interface Member {
  id: string
  team_id: string
  name: string
  email: string
  role: MemberRole
  skills?: string[]
  capacity?: number
  avatar_url?: string
  joined_at?: string
  created_at: string
  updated_at: string
}

export interface Team {
  id: string
  organization_id: string
  name: string
  description?: string
  type: TeamType
  lead_id?: string
  member_count?: number
  members?: Member[]
  focus_areas?: string[]
  active_initiatives?: string[]
  created_at: string
  updated_at: string
}

export interface TeamCreate {
  name: string
  description?: string
  type: TeamType
  lead_id?: string
  focus_areas?: string[]
}

export interface TeamUpdate {
  name?: string
  description?: string
  type?: TeamType
  lead_id?: string
  focus_areas?: string[]
}

export interface MemberCreate {
  name: string
  email: string
  role: MemberRole
  skills?: string[]
  capacity?: number
  avatar_url?: string
  joined_at?: string
}

export interface MemberUpdate {
  name?: string
  email?: string
  role?: MemberRole
  skills?: string[]
  capacity?: number
  avatar_url?: string
  joined_at?: string
}

export interface TeamListResponse {
  teams: Team[]
  total: number
}

export interface MemberListResponse {
  members: Member[]
  total: number
}
