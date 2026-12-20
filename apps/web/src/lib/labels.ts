import type { ProductCategory, FaqCategory, SectionCategory } from '../data/schemas'
import type { BusinessCategory } from '../data/schemas'

export const productCategoryLabels: Record<ProductCategory, string> = {
  setup: 'Setup service',
  management: 'Management service',
}

export const businessCategoryLabels: Record<BusinessCategory, string> = {
  local: 'Local retail & services',
  food: 'Food & beverage',
  agriculture: 'Agriculture & agri-inputs',
  'supply-chain': 'Supply chain & logistics',
  'import-export': 'Import / export',
  digital: 'Digital & B2B services',
}

export const ideaCategoryLabels: Record<SectionCategory, string> = {
  strategy: 'Strategy & model',
  product: 'Product experience',
  operations: 'Operations & trust',
  growth: 'Growth & roadmap',
}

export const faqCategoryLabels: Record<FaqCategory, string> = {
  'getting-started': 'Getting started',
  process: 'Process & tracking',
  pricing: 'Plans & billing',
  takeover: 'Takeover & ownership',
  support: 'Support & sellers',
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatInr(value: number): string {
  return inr.format(value)
}

export function formatMinutes(minutes: number): string {
  return `${(minutes / 60).toFixed(1)} hrs`
}

export function milestoneKey(phaseId: string, milestoneId: string): string {
  return `${phaseId}:${milestoneId}`
}
