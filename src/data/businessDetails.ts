import { businesses, businessCategoryLabels } from './businesses'
import { businessPlaybooks, type BusinessPlaybook } from './businessPlaybooks'
import { products } from './catalog'
import type {
  BusinessBudgetFilter,
  BusinessEffortFilter,
  BusinessIdea,
  Product,
} from './schemas'

export { businessPlaybooks }
export type { BusinessPlaybook }

// --- Images -------------------------------------------------------------

const localShopIds = new Set([
  'kirana-upi',
  'hardware-paint',
  'print-stationery',
  'used-books',
  'gift-wrapping',
  'puja-samagri',
  'photo-framing',
  'newspaper-agency',
  'bicycle-ebike-service',
  'two-wheeler-parking',
])

const foodBrandIds = new Set([
  'spice-pack',
  'pickle-brand',
  'dry-fruit-packs',
  'homemade-chocolate',
  'chikki-unit',
  'sweet-stall',
  'namkeen-unit',
  'banana-chips',
  'flour-mill',
  'idli-dosa-batter',
  'paneer-supply',
  'egg-supply',
])

const agriProcessingIds = new Set([
  'micro-dairy',
  'millet-processing',
  'cold-pressed-oil',
  'feed-dealership',
  'mini-cold-room',
  'fruit-grading',
  'soil-testing',
  'spice-drying',
  'silage-supply',
  'bio-fertilizer-dealer',
  'seeds-agri-input',
  'mushroom-spawn',
  'flour-mill',
])

export function getBusinessImage(business: BusinessIdea): string {
  switch (business.category) {
    case 'local':
      return localShopIds.has(business.id)
        ? '/images/businesses/local-shop.jpg'
        : '/images/businesses/local-service.jpg'
    case 'food':
      return foodBrandIds.has(business.id)
        ? '/images/businesses/food-brand.jpg'
        : '/images/businesses/food-kitchen.jpg'
    case 'agriculture':
      return agriProcessingIds.has(business.id)
        ? '/images/businesses/agri-processing.jpg'
        : '/images/businesses/agri-farm.jpg'
    case 'supply-chain':
      return '/images/businesses/supply-logistics.jpg'
    case 'import-export':
      return '/images/businesses/trade-export.jpg'
    case 'digital':
      return '/images/businesses/digital-office.jpg'
  }
}

// --- Money parsing ------------------------------------------------------

function parseAmount(raw: string, unit?: string): number {
  const value = Number(raw.replace(/,/g, ''))
  if (!Number.isFinite(value)) return 0
  const u = (unit ?? '').toLowerCase()
  if (u === 'k') return value * 1000
  if (u === 'l' || u.startsWith('lakh')) return value * 100000
  if (u === 'cr' || u.startsWith('crore')) return value * 10000000
  return value
}

function moneyTokens(text: string): number[] {
  return Array.from(
    text.matchAll(/(\d+(?:\.\d+)?)\s*(k|lakhs?|l|cr|crore)?/gi),
  )
    .map((match) => parseAmount(match[1] ?? '0', match[2]))
    .filter((value) => value > 0)
}

export function investmentRange(text: string): { min: number; max: number } {
  const tokens = moneyTokens(text)
  if (tokens.length === 0) return { min: 0, max: 0 }
  if (/^\s*under/i.test(text)) {
    return { min: 0, max: tokens[0] ?? 0 }
  }
  const min = tokens[0] ?? 0
  const max = tokens[1] ?? min
  return { min, max }
}

export function getBudgetBucket(text: string): BusinessBudgetFilter {
  const { min } = investmentRange(text)
  if (min < 25000) return 'starter'
  if (min < 100000) return 'mid'
  return 'high'
}

export function matchesEffort(
  business: BusinessIdea,
  filter: BusinessEffortFilter,
): boolean {
  const label = business.ownerEffort.toLowerCase()
  if (filter === 'full-time') return label.includes('full-time')
  return label.includes('part-time') || !label.includes('full-time')
}

export function dailyRange(text: string): { low: number; high: number } {
  const tokens = moneyTokens(text)
  if (tokens.length === 0) return { low: 0, high: 0 }
  const low = tokens[0] ?? 0
  const high = tokens[1] ?? low
  return { low, high }
}

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function formatInr(value: number): string {
  return inr.format(value)
}

export function getBusinessMoney(business: BusinessIdea) {
  const daily = dailyRange(business.dailyRevenue)
  const investment = investmentRange(business.investment)
  const monthlyLow = daily.low * 26
  const monthlyHigh = daily.high * 26
  return {
    daily,
    investment,
    monthlyLow,
    monthlyHigh,
    monthlyMid: Math.round(((monthlyLow + monthlyHigh) / 2) || 0),
  }
}

// --- Lookups & relations ------------------------------------------------

export function getBusinessById(id: string): BusinessIdea | undefined {
  return businesses.find((item) => item.id === id)
}

export function getRelatedBusinesses(
  business: BusinessIdea,
  limit = 4,
): BusinessIdea[] {
  const score = (item: BusinessIdea) =>
    (item.startEarly ? 2 : 0) +
    (item.risk === 'low' ? 1 : 0) +
    (item.risk === business.risk ? 1 : 0)

  const sameCategory = businesses
    .filter((item) => item.category === business.category && item.id !== business.id)
    .sort((a, b) => score(b) - score(a))

  if (sameCategory.length >= limit) return sameCategory.slice(0, limit)

  const fillers = businesses.filter(
    (item) =>
      item.id !== business.id &&
      item.category !== business.category &&
      sameCategory.every((picked) => picked.id !== item.id),
  )
  return [...sameCategory, ...fillers].slice(0, limit)
}

const productById = new Map(products.map((product) => [product.id, product]))

export function getBusinessProductIds(business: BusinessIdea): string[] {
  const ids = new Set<string>(['proprietorship', 'gst', 'accounting'])
  const text =
    `${business.id} ${business.name} ${business.tagline}`.toLowerCase()
  const isBrandLike =
    /brand|pack|sweet|bakery|chocolate|pickle|namkeen|chips|masala|spice|honey|oil|millet|merch|gift/.test(
      text,
    )
  const isStudioLike =
    /studio|agency|video|design|creative|ads|photography|media|content|reseller/.test(
      text,
    )

  if (business.category === 'local') {
    ids.add('licenses')
    ids.add('website')
    if (/tuition|study|salon|event|decor|rental|broker|pest|repair|service|cleaning/.test(text)) {
      ids.add('crm')
    }
    if (isBrandLike) ids.add('trademark')
  } else if (business.category === 'food') {
    ids.add('licenses')
    ids.add('website')
    if (isBrandLike) ids.add('trademark')
    if (/catering|kitchen|canteen|cloud|tiffin|party/.test(text)) ids.add('crm')
  } else if (business.category === 'agriculture') {
    ids.add('licenses')
    ids.add('website')
    if (isBrandLike) ids.add('trademark')
    if (/farm|cold|rental|dealership|processing|mill|grading|warehouse|equipment|trading|trad/.test(text)) {
      ids.add('erp')
    }
  } else if (business.category === 'supply-chain') {
    ids.add('erp')
    ids.add('website')
    if (/food|dairy|ice|water|bakery|safety|pharma|grain|mandi|packaging/.test(text)) {
      ids.add('licenses')
    }
    if (isBrandLike) ids.add('trademark')
  } else if (business.category === 'import-export') {
    ids.add('partnership-llp')
    ids.add('licenses')
    ids.add('trademark')
    if (/export|import|dropship|ecom|global|website|online/.test(text)) {
      ids.add('website')
    }
    if (/import|freight|cargo|logistics|consolidat|testing|dropship/.test(text)) {
      ids.add('erp')
    }
  } else {
    ids.add('website')
    ids.add('crm')
    if (isBrandLike) ids.add('trademark')
    if (isStudioLike || /pvt|school|erp|saas/.test(text)) {
      ids.add('pvt-ltd')
    } else {
      ids.add('partnership-llp')
    }
  }

  return products.filter((product) => ids.has(product.id)).map((p) => p.id)
}

export function getBusinessProducts(business: BusinessIdea): Product[] {
  return getBusinessProductIds(business)
    .map((id) => productById.get(id))
    .filter((product): product is Product => product !== undefined)
}

export function getBusinessesForProduct(
  productId: string,
  limit = 4,
): BusinessIdea[] {
  const matches = businesses.filter((business) =>
    getBusinessProductIds(business).includes(productId),
  )
  if (matches.length === 0) return []
  const offset = (productId.length * 11) % matches.length
  const rotated = [...matches.slice(offset), ...matches.slice(0, offset)]
  const picks: BusinessIdea[] = []
  const seenCategories = new Set<string>()

  for (const business of rotated) {
    if (picks.length >= limit) break
    if (!seenCategories.has(business.category)) {
      seenCategories.add(business.category)
      picks.push(business)
    }
  }
  for (const business of rotated) {
    if (picks.length >= limit) break
    if (!picks.includes(business)) picks.push(business)
  }
  return picks
}

export function getBusinessCategoryLabel(business: BusinessIdea): string {
  return businessCategoryLabels[business.category]
}
