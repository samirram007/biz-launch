export type FieldType =
  | 'string'
  | 'textarea'
  | 'number'
  | 'boolean'
  | 'select'
  | 'list'
  | 'json'
  | 'products'

export interface FieldDef {
  name: string
  label: string
  type: FieldType
  required?: boolean
  createOnly?: boolean
  options?: string[]
  placeholder?: string
}

export interface ResourceDef {
  key: string
  label: string
  description: string
  primaryKey: string
  fields: FieldDef[]
  columns: string[]
}

export type AdminRecord = Record<string, unknown> & { id?: string | number }

export interface AdminUser {
  id: number
  name: string
  email: string
  isAdmin: boolean
  createdAt?: string
}

export interface ListEnvelope<T> {
  data: T[]
}

export interface ItemEnvelope<T> {
  data: T
}

export interface LoginResponse {
  data: {
    accessToken: string
    tokenType: string
    expiresIn: number
    user: AdminUser
  }
}

export interface SupportRequestRecord {
  id: number
  name: string
  email: string
  topic: string
  message: string
  status: string
  created_at?: string
  updated_at?: string
}

export interface DashboardData {
  products: number
  businesses: number
  ideas: number
  faqs: number
  packages: number
  supportRequests: number
  newSupportRequests: number
  users: number
  admins: number
  recentSupportRequests: SupportRequestRecord[]
}

export interface RoadmapMilestoneAdmin {
  id?: number
  milestone_key: string
  label: string
  position?: number
}

export interface RoadmapPhaseAdmin {
  id: string
  position?: number
  period: string
  title: string
  emoji: string
  summary: string
  focus: string[]
  kpis: string[]
  milestones?: RoadmapMilestoneAdmin[]
}
