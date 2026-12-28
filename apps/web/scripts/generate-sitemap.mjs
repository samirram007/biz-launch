import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = resolve(root, '../api/database/data')
const siteUrl = (process.env.VITE_SITE_URL ?? 'https://bizlaunch.in').replace(/\/$/, '')

function readJson(name) {
  return JSON.parse(readFileSync(resolve(dataDir, name), 'utf8'))
}

function asArray(value) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') {
    for (const key of ['items', 'data', 'sections']) {
      if (Array.isArray(value[key])) return value[key]
    }
    return Object.values(value).filter((item) => Array.isArray(item)).flat()
  }
  return []
}

const staticPaths = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/ideas', priority: '0.9', changefreq: 'weekly' },
  { path: '/products', priority: '0.9', changefreq: 'weekly' },
  { path: '/packages', priority: '0.9', changefreq: 'monthly' },
  { path: '/businesses', priority: '0.9', changefreq: 'weekly' },
  { path: '/how-we-work', priority: '0.7', changefreq: 'monthly' },
  { path: '/roadmap', priority: '0.6', changefreq: 'monthly' },
  { path: '/demo', priority: '0.7', changefreq: 'monthly' },
  { path: '/answers', priority: '0.7', changefreq: 'weekly' },
  { path: '/community', priority: '0.7', changefreq: 'weekly' },
  { path: '/community/documents', priority: '0.6', changefreq: 'weekly' },
  { path: '/testimonials', priority: '0.6', changefreq: 'weekly' },
  { path: '/careers', priority: '0.7', changefreq: 'weekly' },
  { path: '/contact', priority: '0.7', changefreq: 'monthly' },
]

function extractIds(file, candidateKeys) {
  try {
    const parsed = readJson(file)
    if (Array.isArray(parsed)) return parsed.map((item) => item.id).filter(Boolean)
    if (parsed && typeof parsed === 'object') {
      for (const key of candidateKeys) {
        const value = parsed[key]
        if (Array.isArray(value)) {
          return value.map((item) => item.id).filter(Boolean)
        }
        if (value && typeof value === 'object') {
          for (const nested of Object.values(value)) {
            if (Array.isArray(nested)) {
              return nested.map((item) => item.id).filter(Boolean)
            }
          }
        }
      }
      for (const value of Object.values(parsed)) {
        if (Array.isArray(value) && value[0]?.id) {
          return value.map((item) => item.id).filter(Boolean)
        }
      }
    }
  } catch {
    return []
  }
  return []
}

const ideaIds = extractIds('ideas.json', ['sections'])
const productIds = extractIds('catalog.json', ['products'])
const businessIds = extractIds('businesses.json', ['businesses', 'items'])

const today = new Date().toISOString().slice(0, 10)

const urls = [
  ...staticPaths,
  ...ideaIds.map((id) => ({
    path: `/ideas/${id}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
  ...productIds.map((id) => ({
    path: `/products/${id}`,
    priority: '0.7',
    changefreq: 'monthly',
  })),
  ...businessIds.map((id) => ({
    path: `/businesses/${id}`,
    priority: '0.6',
    changefreq: 'monthly',
  })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${siteUrl}${entry.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

writeFileSync(resolve(root, 'public/sitemap.xml'), xml, 'utf8')
console.log(
  `Generated sitemap with ${urls.length} URLs (${staticPaths.length} static, ${ideaIds.length} ideas, ${productIds.length} products, ${businessIds.length} businesses).`,
)
