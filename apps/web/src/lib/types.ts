import type {
  Block,
  BusinessCategory,
  BusinessEffortFilter,
  BusinessRisk,
  DemoProject,
  EffortMode,
  EffortQuiz,
  FaqCategory,
  FaqItem,
  CommunitySpace,
  CommunityThread,
  OperationsPlaybook,
  Package,
  PlanBuilderData,
  Product,
  RoadmapPhase,
  SupportChannel,
  SupportRequest,
  SectionCategory,
} from '../data/schemas'

export interface ListMeta {
  total: number
  filtered: number
}

export interface AuthUser {
  id: number
  name: string
  email: string
  isAdmin: boolean
  createdAt?: string
}

export interface AuthPayload {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: AuthUser
}

export interface MessageResponse {
  message: string
}

export interface RoadmapProgressData {
  done: string[]
}

export interface DemoProgressData {
  doneCount: number
  selectedId: string | null
  checked: string[]
}

export interface DocumentItem {
  id: number
  name: string
  originalName?: string | null
  folderId?: number | null
  ownerId?: number
  mimeType: string
  extension?: string | null
  size: number
  description?: string | null
  isCommunity: boolean
  communitySharedAt?: string | null
  role?: string | null
  previewable: boolean
  createdAt?: string
  updatedAt?: string
}

export interface DocumentShareItem {
  id: number
  documentId: number
  token: string
  permission: 'view' | 'download' | 'edit'
  expiresAt?: string | null
  expired: boolean
  shareUrl: string
  createdAt?: string
}

export interface BusinessListMeta extends ListMeta {
  lowRisk: number
  startEarly: number
}

export interface IdeaSectionSummary {
  id: string
  number: number
  title: string
  emoji: string
  tagline: string
  category: SectionCategory
  readingMinutes: number
}

export interface IdeaSectionDetail extends IdeaSectionSummary {
  blocks: Block[]
  previous?: IdeaSectionSummary
  next?: IdeaSectionSummary
}

export interface BusinessMoney {
  daily: { low: number; high: number }
  investment: { min: number; max: number }
  monthlyLow: number
  monthlyHigh: number
  monthlyMid: number
}

export interface BusinessSummary {
  id: string
  name: string
  category: BusinessCategory
  categoryLabel: string
  emoji: string
  tagline: string
  investment: string
  dailyRevenue: string
  ownerEffort: string
  risk: BusinessRisk
  why: string
  firstStep: string
  startEarly: boolean
  image: string
  budgetBucket: 'starter' | 'mid' | 'high'
  money: BusinessMoney
  relatedProducts?: Product[]
}

export interface BusinessPlaybookDetail {
  intro: string
  startWindow: string
  licenses: string[]
  skills: string[]
  dayOneKit: string[]
  customers: string[]
  setupSteps: string[]
  growth: { phase: string; title: string; detail: string }[]
  risks: { risk: string; fix: string }[]
  weeklyRoutine: string[]
  successSignals: string[]
  workingCapitalNote: string
}

export interface BusinessDetail extends BusinessSummary {
  playbook?: BusinessPlaybookDetail
  relatedBusinesses?: BusinessSummary[]
}

export interface ProductSummary extends Product {
  relatedBusinesses?: BusinessSummary[]
}

export interface ProductDeliveryStep {
  step: string
  title: string
  text: string
}

export interface ProductDetail extends ProductSummary {
  requirements: string[]
  deliverySteps: ProductDeliveryStep[]
  otherProducts?: ProductSummary[]
}

export interface AnswersOverview {
  faqs: FaqItem[]
  communitySpaces: CommunitySpace[]
  communityThreads: CommunityThread[]
  supportChannels: SupportChannel[]
  meta: ListMeta
}

export interface EffortRecommendation {
  mode: EffortMode
  reasons: string[]
  totalFreeHours: number
}

export interface SupportRequestResponse {
  data: SupportRequest & { id: string; status: string; createdAt?: string }
  message: string
}

export interface SupportRequestPayload extends SupportRequest {}

export interface IdeaQuery {
  q?: string
  category?: SectionCategory
}

export interface ProductQuery {
  q?: string
  category?: Product['category']
}

export interface BusinessQuery {
  q?: string
  category?: BusinessCategory
  early?: '1'
  risk?: BusinessRisk
  effort?: BusinessEffortFilter
  budget?: 'starter' | 'mid' | 'high'
}

export interface AnswersQuery {
  q?: string
  category?: FaqCategory
}

export type {
  DemoProject,
  EffortMode,
  EffortQuiz,
  OperationsPlaybook,
  Package,
  PlanBuilderData,
  Product,
  RoadmapPhase,
  SupportChannel,
}
