export enum ResearchType {
  USER_INTERVIEW = 'user_interview',
  USABILITY_TEST = 'usability_test',
  SURVEY = 'survey',
  FIELD_STUDY = 'field_study',
  ANALYTICS_REVIEW = 'analytics_review',
  COMPETITIVE_ANALYSIS = 'competitive_analysis',
}

export enum ResearchStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum InsightPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum FeedbackSource {
  SUPPORT_TICKET = 'support_ticket',
  USER_SURVEY = 'user_survey',
  APP_REVIEW = 'app_review',
  SOCIAL_MEDIA = 'social_media',
  SALES_CALL = 'sales_call',
  DIRECT_FEEDBACK = 'direct_feedback',
}

export enum FeedbackSentiment {
  POSITIVE = 'positive',
  NEUTRAL = 'neutral',
  NEGATIVE = 'negative',
}

export enum FeedbackStatus {
  NEW = 'new',
  REVIEWING = 'reviewing',
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  IMPLEMENTED = 'implemented',
  WONT_FIX = 'wont_fix',
}

export interface Insight {
  id: string
  research_id: string
  title: string
  description: string
  priority: InsightPriority
  tags?: string[]
  related_features?: string[]
  created_at: string
  updated_at: string
}

export interface UserResearch {
  id: string
  organization_id: string
  initiative_id?: string
  title: string
  description?: string
  type: ResearchType
  status: ResearchStatus
  researcher?: string
  participants_count?: number
  start_date?: string
  end_date?: string
  insights?: Insight[]
  summary?: string
  created_at: string
  updated_at: string
}

export interface UserResearchCreate {
  initiative_id?: string
  title: string
  description?: string
  type: ResearchType
  status?: ResearchStatus
  researcher?: string
  participants_count?: number
  start_date?: string
  end_date?: string
}

export interface UserResearchUpdate {
  title?: string
  description?: string
  type?: ResearchType
  status?: ResearchStatus
  researcher?: string
  participants_count?: number
  start_date?: string
  end_date?: string
  summary?: string
}

export interface InsightCreate {
  title: string
  description: string
  priority: InsightPriority
  tags?: string[]
  related_features?: string[]
}

export interface InsightUpdate {
  title?: string
  description?: string
  priority?: InsightPriority
  tags?: string[]
  related_features?: string[]
}

export interface Feedback {
  id: string
  organization_id: string
  title: string
  description: string
  source: FeedbackSource
  sentiment: FeedbackSentiment
  status: FeedbackStatus
  user_email?: string
  user_segment?: string
  tags?: string[]
  votes?: number
  related_initiative_id?: string
  created_at: string
  updated_at: string
}

export interface FeedbackCreate {
  title: string
  description: string
  source: FeedbackSource
  sentiment: FeedbackSentiment
  status?: FeedbackStatus
  user_email?: string
  user_segment?: string
  tags?: string[]
  related_initiative_id?: string
}

export interface FeedbackUpdate {
  title?: string
  description?: string
  source?: FeedbackSource
  sentiment?: FeedbackSentiment
  status?: FeedbackStatus
  user_email?: string
  user_segment?: string
  tags?: string[]
  related_initiative_id?: string
}

export interface UserResearchListResponse {
  researches: UserResearch[]
  total: number
}

export interface InsightListResponse {
  insights: Insight[]
  total: number
}

export interface FeedbackListResponse {
  feedbacks: Feedback[]
  total: number
}
