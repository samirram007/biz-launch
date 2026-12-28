import { z } from 'zod'

export const sectionCategories = [
  'strategy',
  'product',
  'operations',
  'growth',
] as const

export const cardSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

export const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('paragraph'), text: z.string() }),
  z.object({
    type: z.literal('list'),
    items: z.array(z.string()),
    ordered: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('table'),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    type: z.literal('cards'),
    columns: z.number().int().min(1).max(3).optional(),
    items: z.array(cardSchema),
  }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['insight', 'success', 'warning']).optional(),
    title: z.string().optional(),
    text: z.string(),
  }),
  z.object({
    type: z.literal('quote'),
    text: z.string(),
    attribution: z.string().optional(),
  }),
  z.object({
    type: z.literal('steps'),
    items: z.array(z.object({ title: z.string(), text: z.string() })),
  }),
  z.object({
    type: z.literal('timeline'),
    items: z.array(
      z.object({ when: z.string(), title: z.string(), text: z.string() }),
    ),
  }),
  z.object({
    type: z.literal('stats'),
    items: z.array(z.object({ value: z.string(), label: z.string() })),
  }),
])

export const sectionSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string(),
  emoji: z.string(),
  tagline: z.string(),
  category: z.enum(sectionCategories),
  blocks: z.array(blockSchema),
})

export const ideaSchema = z
  .object({
    title: z.string(),
    subtitle: z.string(),
    sections: z.array(sectionSchema),
  })
  .superRefine((idea, ctx) => {
    const seen = new Set<string>()
    for (const section of idea.sections) {
      if (seen.has(section.id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate section id: ${section.id}`,
          path: ['sections'],
        })
      }
      seen.add(section.id)
    }
  })

export const ideasSearchSchema = z.object({
  q: z.string().optional(),
  category: z.enum(sectionCategories).optional(),
})

export type Block = z.infer<typeof blockSchema>
export type CardBlock = z.infer<typeof cardSchema>
export type IdeaSection = z.infer<typeof sectionSchema>
export type Idea = z.infer<typeof ideaSchema>
export type IdeasSearch = z.infer<typeof ideasSearchSchema>
export type SectionCategory = (typeof sectionCategories)[number]

// --- Product catalog ---

export const productCategories = ['setup', 'management'] as const

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.enum(productCategories),
  emoji: z.string(),
  price: z.string(),
  priceNote: z.string().optional(),
  delivery: z.string(),
  image: z.string().min(1),
  tagline: z.string(),
  includes: z.array(z.string()).min(1),
  rating: z.number().min(0).max(5),
  reviews: z.number().int().nonnegative(),
  seller: z.string(),
  badge: z.string().optional(),
})

export const productsSearchSchema = z.object({
  q: z.string().optional(),
  category: z.enum(productCategories).optional(),
  compare: z.array(z.string()).optional(),
})

// --- Packages & effort modes ---

export const packageSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  emoji: z.string(),
  billing: z.string(),
  price: z.string(),
  priceNote: z.string().optional(),
  summary: z.string(),
  includes: z.array(z.string()).min(1),
  bestFor: z.string(),
  featured: z.boolean().optional(),
})

export const effortModeIds = ['zero', 'guided', 'self'] as const

export const effortModeSchema = z.object({
  id: z.enum(effortModeIds),
  name: z.string(),
  alias: z.string(),
  ownerHours: z.string(),
  weDo: z.string(),
  pricing: z.string(),
  includes: z.array(z.string()).min(1),
  recommendedFor: z.string(),
})

export const effortQuizSchema = z.object({
  hoursPerWeek: z.number().min(1).max(60),
  launchDays: z.union([z.literal(15), z.literal(21), z.literal(30)]),
  budget: z.enum(['low', 'medium', 'high']),
})

// --- Owner dashboard demo ---

export const demoStepSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  when: z.string(),
  ownerMinutes: z.number().int().nonnegative(),
  ownerAction: z.string(),
  background: z.string(),
  consultant: z.string(),
  checklist: z.array(z.string()).min(1),
  nudge: z.string(),
})

export const demoDocumentSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  kind: z.string(),
  status: z.enum(['verified', 'pending']),
  note: z.string(),
})

export const demoMessageSchema = z.object({
  id: z.string().min(1),
  from: z.enum(['consultant', 'owner']),
  text: z.string(),
  time: z.string(),
})

export const demoProjectSchema = z.object({
  name: z.string(),
  owner: z.string(),
  consultant: z.string(),
  package: z.string(),
  promise: z.string(),
  launchBy: z.string(),
  initialDone: z.number().int().nonnegative(),
  steps: z.array(demoStepSchema).min(1),
  documents: z.array(demoDocumentSchema),
  messages: z.array(demoMessageSchema),
})

export type Product = z.infer<typeof productSchema>
export type ProductCategory = (typeof productCategories)[number]
export type ProductsSearch = z.infer<typeof productsSearchSchema>
export type Package = z.infer<typeof packageSchema>
export type EffortModeId = (typeof effortModeIds)[number]
export type EffortMode = z.infer<typeof effortModeSchema>
export type EffortQuiz = z.infer<typeof effortQuizSchema>
export type DemoStep = z.infer<typeof demoStepSchema>
export type DemoProject = z.infer<typeof demoProjectSchema>
export type DemoDocument = z.infer<typeof demoDocumentSchema>
export type DemoMessage = z.infer<typeof demoMessageSchema>

export const demoProgressSchema = z.object({
  doneCount: z.number().int().nonnegative(),
  selectedId: z.string().optional(),
  checked: z.array(z.string()).optional(),
})

export type DemoProgress = z.infer<typeof demoProgressSchema>

// --- Answers, community & support ---

export const faqCategories = [
  'getting-started',
  'process',
  'pricing',
  'takeover',
  'support',
] as const

export const faqItemSchema = z.object({
  id: z.string().min(1),
  category: z.enum(faqCategories),
  question: z.string(),
  answer: z.string(),
  tags: z.array(z.string()).optional(),
})

export const communitySpaceSchema = z.object({
  id: z.string().min(1),
  emoji: z.string(),
  name: z.string(),
  meta: z.string(),
  description: z.string(),
})

export const communityThreadSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  body: z.string(),
  author: z.string(),
  tag: z.string(),
  answers: z.number().int().nonnegative(),
  votes: z.number().int().nonnegative(),
  answeredBy: z.string().optional(),
})

export const supportChannelSchema = z.object({
  id: z.string().min(1),
  emoji: z.string(),
  name: z.string(),
  detail: z.string(),
  availability: z.string(),
})

export const supportRequestSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.email('Enter a valid email address'),
  topic: z.enum([
    'setup',
    'compliance',
    'website-crm',
    'pricing',
    'existing-order',
    'other',
  ]),
  message: z
    .string()
    .min(10, 'Tell us a little more (at least 10 characters)'),
})

export type FaqCategory = (typeof faqCategories)[number]
export type FaqItem = z.infer<typeof faqItemSchema>
export type CommunitySpace = z.infer<typeof communitySpaceSchema>
export type CommunityThread = z.infer<typeof communityThreadSchema>
export type SupportChannel = z.infer<typeof supportChannelSchema>
export type SupportRequest = z.infer<typeof supportRequestSchema>

// --- Ground-level business ideas ---

export const businessCategories = [
  'local',
  'food',
  'agriculture',
  'supply-chain',
  'import-export',
  'digital',
] as const

export const businessIdeaSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  category: z.enum(businessCategories),
  emoji: z.string(),
  tagline: z.string(),
  investment: z.string(),
  dailyRevenue: z.string(),
  ownerEffort: z.string(),
  risk: z.enum(['low', 'medium']),
  why: z.string(),
  firstStep: z.string(),
  startEarly: z.boolean().optional(),
})

export const businessRisks = ['low', 'medium'] as const
export const businessEffortFilters = ['part-time', 'full-time'] as const
export const businessBudgetFilters = ['starter', 'mid', 'high'] as const

export const businessesSearchSchema = z.object({
  q: z.string().optional(),
  category: z.enum(businessCategories).optional(),
  early: z.literal('1').optional(),
  risk: z.enum(businessRisks).optional(),
  effort: z.enum(businessEffortFilters).optional(),
  budget: z.enum(businessBudgetFilters).optional(),
})

export type BusinessCategory = (typeof businessCategories)[number]
export type BusinessRisk = (typeof businessRisks)[number]
export type BusinessEffortFilter = (typeof businessEffortFilters)[number]
export type BusinessBudgetFilter = (typeof businessBudgetFilters)[number]
export type BusinessIdea = z.infer<typeof businessIdeaSchema>
export type BusinessesSearch = z.infer<typeof businessesSearchSchema>

// --- Transparency, research & operations ---

export const transparencyRowSchema = z.object({
  area: z.string(),
  emoji: z.string(),
  transparency: z.string(),
  priority: z.string(),
})

export const researchTrackSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  emoji: z.string(),
  method: z.string(),
  sample: z.string(),
  questions: z.array(z.string()).min(1),
  status: z.string(),
  progress: z.number().int().min(0).max(100),
})

export const businessTypeMapSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  emoji: z.string(),
  timeline: z.string(),
  ownerEffort: z.string(),
  build: z.array(z.string()).min(1),
  operate: z.array(z.string()).min(1),
  takeover: z.array(z.string()).min(1),
})

export const operationStepSchema = z.object({
  step: z.string(),
  title: z.string(),
  owner: z.string(),
  system: z.string(),
  output: z.string(),
  cadence: z.string(),
})

export const rhythmSchema = z.object({
  cadence: z.string(),
  title: z.string(),
  items: z.array(z.string()).min(1),
})

export const benchmarkSchema = z.object({
  task: z.string(),
  days: z.string(),
  ownerEffort: z.string(),
})

export const operationsPlaybookSchema = z.object({
  promise: z.array(z.object({ value: z.string(), label: z.string() })).min(1),
  transparency: z.array(transparencyRowSchema).min(1),
  researchTracks: z.array(researchTrackSchema).min(1),
  businessTypes: z.array(businessTypeMapSchema).min(1),
  operationSteps: z.array(operationStepSchema).min(1),
  rhythms: z.array(rhythmSchema).min(1),
  benchmarks: z.array(benchmarkSchema).min(1),
})

export type TransparencyRow = z.infer<typeof transparencyRowSchema>
export type ResearchTrack = z.infer<typeof researchTrackSchema>
export type BusinessTypeMap = z.infer<typeof businessTypeMapSchema>
export type OperationStep = z.infer<typeof operationStepSchema>
export type Rhythm = z.infer<typeof rhythmSchema>
export type Benchmark = z.infer<typeof benchmarkSchema>
export type OperationsPlaybook = z.infer<typeof operationsPlaybookSchema>

// --- Interactive roadmap ---

export const roadmapMilestoneSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
})

export const roadmapPhaseSchema = z.object({
  id: z.string().min(1),
  when: z.string(),
  title: z.string(),
  emoji: z.string(),
  summary: z.string(),
  focus: z.array(z.string()).min(1),
  milestones: z.array(roadmapMilestoneSchema).min(1),
  kpis: z.array(z.string()).min(1),
})

export const roadmapProgressSchema = z.object({
  done: z.array(z.string()),
})

export type RoadmapMilestone = z.infer<typeof roadmapMilestoneSchema>
export type RoadmapPhase = z.infer<typeof roadmapPhaseSchema>
export type RoadmapProgress = z.infer<typeof roadmapProgressSchema>

// --- Plan builder (structure, capital & product customiser) ---

export const companyStructures = [
  'proprietorship',
  'partnership',
  'llp',
  'pvt-ltd',
] as const

export const companyStructureSchema = z.object({
  id: z.enum(companyStructures),
  name: z.string(),
  emoji: z.string(),
  bestFor: z.string(),
  liability: z.string(),
  compliance: z.string(),
  funding: z.string(),
  setupTime: z.string(),
})

export const investmentOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  range: z.string(),
  note: z.string(),
})

export const planPresetSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  emoji: z.string(),
  description: z.string(),
  productIds: z.array(z.string()).min(1),
})

export const planBuilderDataSchema = z.object({
  structures: z.array(companyStructureSchema).min(1),
  investments: z.array(investmentOptionSchema).min(1),
  presets: z.array(planPresetSchema).min(1),
})

export type CompanyStructureId = (typeof companyStructures)[number]
export type CompanyStructure = z.infer<typeof companyStructureSchema>
export type InvestmentOption = z.infer<typeof investmentOptionSchema>
export type PlanPreset = z.infer<typeof planPresetSchema>
export type PlanBuilderData = z.infer<typeof planBuilderDataSchema>

// --- Community feed (contract: FREEBUFF_COMMUNITY_FRONTEND.md) ---

export const communityGroupIds = [
  'say-hello',
  'ideas',
  'find-a-partner',
  'funding',
  'hire-and-work',
  'ask-an-expert',
] as const

export const communitySorts = ['new', 'popular', 'unanswered'] as const

const searchText = z
  .union([z.string(), z.number()])
  .transform((value) => String(value).trim().slice(0, 120) || undefined)
  .optional()
  .catch(undefined)

/** Bad values are dropped instead of breaking a shared link. */
export const communitySearchSchema = z.object({
  sort: z.enum(communitySorts).optional().catch(undefined),
  q: searchText,
  city: searchText,
  page: z.coerce.number().int().min(2).optional().catch(undefined),
})

export const communityFundingStages = [
  'idea',
  'started',
  'earning',
  'growing',
] as const
export const communityAmountRanges = [
  'under-5-lakh',
  '5-25-lakh',
  '25-lakh-1-crore',
  'over-1-crore',
  'discuss',
] as const

const partnerDetailsSchema = z.object({
  skillsHave: z.array(z.string()),
  skillsNeed: z.array(z.string()),
  timeCommitment: z.string().nullable(),
})
const fundingDetailsSchema = z.object({
  side: z.enum(['seeking', 'investing']),
  stage: z.enum(communityFundingStages).nullable(),
  amountRange: z.enum(communityAmountRanges),
  purpose: z.string().nullable(),
})
const workDetailsSchema = z.object({
  side: z.enum(['hiring', 'available']),
  skills: z.array(z.string()),
})

const communityAuthorSchema = z.object({
  memberId: z.string(),
  displayName: z.string(),
})

const communityPostBase = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  excerpt: z.string(),
  city: z.string().nullable(),
  remote: z.boolean(),
  author: communityAuthorSchema,
  helpfulCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  isMine: z.boolean(),
  markedHelpful: z.boolean(),
  createdAt: z.string(),
})

const groupDetails = [
  z.object({ group: z.literal('say-hello'), details: z.null() }),
  z.object({ group: z.literal('ideas'), details: z.null() }),
  z.object({ group: z.literal('find-a-partner'), details: partnerDetailsSchema }),
  z.object({ group: z.literal('funding'), details: fundingDetailsSchema }),
  z.object({ group: z.literal('hire-and-work'), details: workDetailsSchema }),
  z.object({ group: z.literal('ask-an-expert'), details: z.null() }),
] as const

export const communityPostSummarySchema = z.intersection(
  communityPostBase,
  z.discriminatedUnion('group', groupDetails),
)
export const communityPostSchema = z.intersection(
  communityPostSummarySchema,
  z.object({ body: z.string() }),
)
export const communityPostPageSchema = z.object({
  data: z.array(communityPostSummarySchema),
  meta: z.object({
    page: z.number().int(),
    perPage: z.number().int(),
    total: z.number().int(),
    lastPage: z.number().int(),
  }),
})

const communityReplySchema = z.object({
  id: z.number().int().positive(),
  parentId: z.number().int().positive().nullable(),
  body: z.string(),
  author: communityAuthorSchema,
  helpfulCount: z.number().int().nonnegative(),
  isMine: z.boolean(),
  markedHelpful: z.boolean(),
  createdAt: z.string(),
})
export const communityCommentSchema = communityReplySchema.extend({
  replies: z.array(communityReplySchema),
})

export const communityHelpfulSchema = z.object({
  markedHelpful: z.boolean(),
  helpfulCount: z.number().int().nonnegative(),
})

const emailPattern = /[^\s@]+@[^\s@]+\.[^\s@]{2,}/
// No lookbehind: older iOS Safari cannot parse it.
const phonePattern = /(?:^|\D)(?:\+?91[\s-]?|0)?[6-9](?:[\s-]?\d){9}(?!\d)/

/** The API makes the final check; this only gives a faster answer. */
export const communityCommentBodySchema = z
  .string()
  .trim()
  .min(2, 'Write at least 2 characters.')
  .max(2000, 'Keep your comment under 2000 characters.')
  .refine(
    (value) => !emailPattern.test(value) && !phonePattern.test(value),
    'Remove the phone number or email address. Comments are public.',
  )

/** sessionStorage `bizlaunch.community.comment-draft.v1`: draft text by box. */
export const communityCommentDraftsSchema = z.record(z.string(), z.string())

export type CommunityGroupId = (typeof communityGroupIds)[number]
export type CommunitySort = (typeof communitySorts)[number]
export type CommunitySearch = z.infer<typeof communitySearchSchema>
export type CommunityFundingStage = (typeof communityFundingStages)[number]
export type CommunityAmountRange = (typeof communityAmountRanges)[number]
export type CommunityPostSummary = z.infer<typeof communityPostSummarySchema>
export type CommunityPost = z.infer<typeof communityPostSchema>
export type CommunityPostPage = z.infer<typeof communityPostPageSchema>
export type CommunityReply = z.infer<typeof communityReplySchema>
export type CommunityComment = z.infer<typeof communityCommentSchema>

// --- Careers ---

export const jobWorkModes = ['onsite', 'hybrid', 'remote'] as const
export const jobEmploymentTypes = [
  'full_time',
  'part_time',
  'contract',
  'internship',
] as const

// Invalid values in the URL are dropped instead of breaking the page.
export const careersSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  department: z.string().optional().catch(undefined),
  location: z.string().optional().catch(undefined),
  mode: z.enum(jobWorkModes).optional().catch(undefined),
  type: z.enum(jobEmploymentTypes).optional().catch(undefined),
  page: z.number().int().min(2).optional().catch(undefined),
})

export const resumeMaxBytes = 5 * 1024 * 1024

export const jobApplicationSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(120),
  email: z.email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{8,20}$/, 'Enter a valid phone number'),
  city: z.string().trim().min(2, 'Enter your city').max(120),
  experience_years: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, 'Enter your experience in whole years, or 0')
    .refine((value) => Number(value) <= 70, 'Enter 70 years or fewer'),
  notice_period_days: z
    .string()
    .trim()
    .regex(/^\d{0,3}$/, 'Enter your notice period in days'),
  portfolio_url: z.union([
    z.literal(''),
    z
      .url({
        protocol: /^https?$/,
        error: 'Enter a full link that starts with https://',
      })
      .max(255, 'Use a shorter link'),
  ]),
  cover_note: z.string().max(5000, 'Keep your note under 5,000 characters'),
  resume: z
    .custom<File>((value) => value instanceof File, 'Add your resume')
    .refine(
      (file) => /\.(pdf|docx?)$/i.test(file.name),
      'Use a PDF, DOC or DOCX file',
    )
    .refine((file) => file.size > 0, 'This file is empty. Choose another one')
    .refine(
      (file) => file.size <= resumeMaxBytes,
      'Use a resume of 5 MB or smaller',
    ),
  consent: z.literal(true, 'Tick the box so we can use your details'),
})

export type CareersSearch = z.infer<typeof careersSearchSchema>
export type JobApplicationInput = z.infer<typeof jobApplicationSchema>
