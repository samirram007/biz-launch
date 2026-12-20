import { useEffect } from 'react'

export const SITE_NAME = 'BizLaunch'

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ??
  (typeof window !== 'undefined' ? window.location.origin : 'https://bizlaunch.in')
).replace(/\/$/, '')

export const DEFAULT_DESCRIPTION =
  'BizLaunch — a corporate marketplace for business setup and management in India. Registration, GST, website, CRM and ongoing back-office with zero effort and full transparency.'

export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero-bg.jpg`

type JsonLd = Record<string, unknown> | Record<string, unknown>[]

export interface SeoProps {
  title: string
  description: string
  path?: string
  type?: 'website' | 'article' | 'product'
  image?: string
  robots?: string
  jsonLd?: JsonLd
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  )
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(
    `link[rel="${rel}"]`,
  )
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

export function absoluteUrl(path = '/'): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export function Seo({
  title,
  description,
  path = '/',
  type = 'website',
  image = DEFAULT_OG_IMAGE,
  robots = 'index, follow',
  jsonLd,
}: SeoProps) {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
  const canonical = absoluteUrl(path)
  const imageUrl = absoluteUrl(image)
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', robots)
    setLink('canonical', canonical)

    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', type === 'product' ? 'website' : type)
    setMeta('property', 'og:url', canonical)
    setMeta('property', 'og:image', imageUrl)

    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)

    const scriptId = 'seo-json-ld'
    document.getElementById(scriptId)?.remove()
    if (jsonLdString) {
      const script = document.createElement('script')
      script.id = scriptId
      script.type = 'application/ld+json'
      script.textContent = jsonLdString
      document.head.appendChild(script)
    }

    return () => {
      document.getElementById(scriptId)?.remove()
    }
  }, [fullTitle, description, canonical, type, imageUrl, robots, jsonLdString])

  return null
}
