import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ListFilter, X } from 'lucide-react'
import { ContentImage } from '../components/ContentImage'
import { HeroFact, PageHero } from '../components/PageHero'
import { PageError } from '../components/QueryState'
import { SkeletonCards } from '../components/Skeleton'
import { businessCategoryLabels } from '../lib/labels'
import { useBusinesses } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'
import {
  businessBudgetFilters,
  businessCategories,
  businessEffortFilters,
  businessRisks,
  businessesSearchSchema,
  type BusinessBudgetFilter,
  type BusinessCategory,
  type BusinessEffortFilter,
  type BusinessRisk,
} from '../data/schemas'

export const Route = createFileRoute('/businesses')({
  validateSearch: businessesSearchSchema.parse,
  component: BusinessesPage,
})

const guideSteps = [
  {
    step: '01',
    title: 'Start small',
    text: 'Test the smallest version for 2–3 weeks — a stall, a WhatsApp group, a single product — before renting a shop or hiring.',
  },
  {
    step: '02',
    title: 'Pick a daily or seasonal need',
    text: 'Choose something your street, campus, mandi or nearby shops need every day, every week or every season.',
  },
  {
    step: '03',
    title: 'Start before you need the money',
    text: 'Build the skill and first 10 customers while studying or working. Ideas marked “Start early” suit students and first-time earners.',
  },
]

const shortService: Record<string, string> = {
  proprietorship: 'Registration',
  'partnership-llp': 'LLP / Partnership',
  'pvt-ltd': 'Pvt Ltd',
  gst: 'GST',
  licenses: 'Licences',
  trademark: 'Trademark',
  accounting: 'Accounting',
  crm: 'CRM',
  erp: 'ERP',
  website: 'Website',
}

const budgetLabels: Record<BusinessBudgetFilter, string> = {
  starter: 'Under ₹25k to start',
  mid: '₹25k–₹1L to start',
  high: '₹1L+ to start',
}

const effortLabels: Record<BusinessEffortFilter, string> = {
  'part-time': 'Part-time friendly',
  'full-time': 'Full-time',
}

const riskLabels: Record<BusinessRisk, string> = {
  low: 'Low risk',
  medium: 'Medium risk',
}

type FilterPatch = {
  q?: string
  category?: BusinessCategory
  early?: '1'
  risk?: BusinessRisk
  effort?: BusinessEffortFilter
  budget?: BusinessBudgetFilter
}

function BusinessesPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/businesses' })

  const query = (search.q ?? '').trim()
  const category = search.category
  const earlyOnly = search.early === '1'
  const risk = search.risk
  const effort = search.effort
  const budget = search.budget

  const businessesQuery = useBusinesses({
    q: query || undefined,
    category,
    early: earlyOnly ? '1' : undefined,
    risk,
    effort,
    budget,
  })
  const businesses = businessesQuery.data?.items ?? []
  const meta = businessesQuery.data?.meta

  const [filtersOpen, setFiltersOpen] = useState(false)
  const [sort, setSort] = useState<'default' | 'low-risk' | 'early' | 'name'>(
    'default',
  )
  const [visibleCount, setVisibleCount] = useState(24)

  const filterKey = `${query}|${category ?? ''}|${earlyOnly}|${risk ?? ''}|${effort ?? ''}|${budget ?? ''}|${sort}`
  useEffect(() => {
    setVisibleCount(24)
  }, [filterKey])

  const hasActiveFilters = Boolean(
    category || earlyOnly || risk || effort || budget || query,
  )

  const sorted = [...businesses]
  if (sort === 'low-risk') {
    sorted.sort(
      (a, b) => Number(a.risk === 'low' ? 0 : 1) - Number(b.risk === 'low' ? 0 : 1),
    )
  } else if (sort === 'early') {
    sorted.sort(
      (a, b) => Number(b.startEarly ? 1 : 0) - Number(a.startEarly ? 1 : 0),
    )
  } else if (sort === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name))
  }
  const visibleBusinesses = sorted.slice(0, visibleCount)

  const activeChips: Array<{ label: string; patch: FilterPatch }> = []
  if (query) activeChips.push({ label: `Search: ${query}`, patch: { q: undefined } })
  if (category)
    activeChips.push({
      label: businessCategoryLabels[category],
      patch: { category: undefined },
    })
  if (earlyOnly)
    activeChips.push({ label: 'Start early', patch: { early: undefined } })
  if (risk) activeChips.push({ label: riskLabels[risk], patch: { risk: undefined } })
  if (effort)
    activeChips.push({ label: effortLabels[effort], patch: { effort: undefined } })
  if (budget)
    activeChips.push({ label: budgetLabels[budget], patch: { budget: undefined } })

  function updateSearch(patch: FilterPatch) {
    navigate({
      search: (prev) => ({ ...prev, ...patch }),
      replace: true,
    })
  }

  function clearFilters() {
    updateSearch({
      q: undefined,
      category: undefined,
      early: undefined,
      risk: undefined,
      effort: undefined,
      budget: undefined,
    })
  }

  const activeSummary = [
    category ? businessCategoryLabels[category] : '',
    earlyOnly ? 'best to start early' : '',
    risk ? riskLabels[risk] : '',
    effort ? effortLabels[effort] : '',
    budget ? budgetLabels[budget] : '',
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="container page">
      <Seo
        title="200 small business ideas to start in India"
        description="Ground-level business ideas across local retail, food, agriculture, supply chain, import/export and digital services — with daily earnings, setup range, risks and first steps."
        path="/businesses"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'BizLaunch small business ideas',
          url: absoluteUrl('/businesses'),
        }}
      />

      <PageHero
        eyebrow="Ground-level business ideas"
        title="200 small businesses you can start from your street"
        description="Local shops, food, agriculture, supply chain, import/export and digital services — chosen to be easy to start, low risk and built to last. Every idea has its own detail page with the playbook, money math, licences, setup checklist and the services that get it running."
      >
        <HeroFact value={String(meta?.total ?? 200)} label="business ideas" />
        <HeroFact value="6" label="sectors covered" />
        <HeroFact value={String(meta?.lowRisk ?? '—')} label="low-risk ideas" />
        <HeroFact
          value={String(meta?.startEarly ?? '—')}
          label="best to start early"
        />
      </PageHero>

      <section className="section" aria-labelledby="biz-guide-heading">
        <div className="section-heading">
          <span className="eyebrow">Before you pick</span>
          <h2 id="biz-guide-heading">Start far before you need the income</h2>
          <p>
            The best ground-level businesses are built slowly while you still
            have a job or are studying — low risk, low rent, real customers
            first.
          </p>
        </div>
        <div className="stage-grid">
          {guideSteps.map((item) => (
            <article className="stage-card" key={item.step}>
              <span className="stage-step">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="filter-bar biz-filter-bar">
        <label className="search-field">
          <span className="sr-only">Search businesses</span>
          <input
            type="search"
            placeholder="Search businesses — tiffin, mushroom, export, courier, solar…"
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value || undefined })
            }
          />
        </label>
        <button
          type="button"
          className="btn btn-ghost biz-filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="biz-filters"
          onClick={() => setFiltersOpen((prev) => !prev)}
        >
          <ListFilter size={18} aria-hidden="true" />
          Filters &amp; sort
          {activeChips.length > 0 && (
            <span className="chip-count">{activeChips.length}</span>
          )}
        </button>
        <div
          id="biz-filters"
          className={`biz-filters ${filtersOpen ? 'is-open' : ''}`}
        >
          <div
            className="filter-chips"
            role="group"
            aria-label="Filter businesses by category"
          >
            <button
              type="button"
              className={`chip ${!category ? 'is-active' : ''}`}
              aria-pressed={!category}
              onClick={() => updateSearch({ category: undefined })}
            >
              All
            </button>
            {businessCategories.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? 'is-active' : ''}`}
                aria-pressed={category === item}
                onClick={() =>
                  updateSearch({ category: category === item ? undefined : item })
                }
              >
                {businessCategoryLabels[item]}
              </button>
            ))}
            <button
              type="button"
              className={`chip chip-early ${earlyOnly ? 'is-active' : ''}`}
              aria-pressed={earlyOnly}
              onClick={() => updateSearch({ early: earlyOnly ? undefined : '1' })}
            >
              Start early
            </button>
          </div>
          <div className="biz-filter-row">
            <label className="select-field">
              <span>Risk</span>
              <select
                value={risk ?? ''}
                onChange={(event) =>
                  updateSearch({
                    risk:
                      (event.target.value as BusinessRisk) || undefined,
                  })
                }
              >
                <option value="">Any risk</option>
                {businessRisks.map((item) => (
                  <option key={item} value={item}>
                    {riskLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <span>Owner time</span>
              <select
                value={effort ?? ''}
                onChange={(event) =>
                  updateSearch({
                    effort:
                      (event.target.value as BusinessEffortFilter) || undefined,
                  })
                }
              >
                <option value="">Any time</option>
                {businessEffortFilters.map((item) => (
                  <option key={item} value={item}>
                    {effortLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <span>Starting capital</span>
              <select
                value={budget ?? ''}
                onChange={(event) =>
                  updateSearch({
                    budget:
                      (event.target.value as BusinessBudgetFilter) || undefined,
                  })
                }
              >
                <option value="">Any budget</option>
                {businessBudgetFilters.map((item) => (
                  <option key={item} value={item}>
                    {budgetLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <span>Sort by</span>
              <select
                value={sort}
                onChange={(event) =>
                  setSort(
                    event.target.value as 'default' | 'low-risk' | 'early' | 'name',
                  )
                }
              >
                <option value="default">Recommended</option>
                <option value="low-risk">Low risk first</option>
                <option value="early">Start early first</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </label>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost biz-clear-btn"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
        {activeChips.length > 0 && (
          <div className="active-filters" aria-label="Active filters">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="active-filter"
                onClick={() => updateSearch(chip.patch)}
                aria-label={`Remove filter: ${chip.label}`}
              >
                {chip.label}
                <X size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      {businessesQuery.isError ? (
        <PageError
          embedded
          error={businessesQuery.error}
          onRetry={() => businessesQuery.refetch()}
          title="We could not load the businesses."
        />
      ) : businessesQuery.isLoading ? (
        <SkeletonCards count={6} label="Loading businesses…" />
      ) : (
        <>
          <p className="result-count" aria-live="polite">
            Showing {visibleBusinesses.length} of {meta?.total ?? 0} businesses
            {activeSummary ? ` · ${activeSummary}` : ''}
          </p>

          {businesses.length === 0 ? (
            <div className="empty-state">
              <h3>No businesses match that filter.</h3>
              <p>Try a different keyword or clear the filters.</p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={clearFilters}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
            <div className="product-grid biz-grid">
              {visibleBusinesses.map((item) => {
                const services = item.relatedProducts ?? []
                return (
                  <article className="product-card biz-card" key={item.id}>
                    <Link
                      to="/businesses/$businessId"
                      params={{ businessId: item.id }}
                      className="biz-media"
                    >
                      <ContentImage src={item.image} alt="" loading="lazy" />
                      <span className="idea-emoji biz-emoji">{item.emoji}</span>
                    </Link>
                    <div className="product-top biz-top-row">
                      <span className="product-category">
                        {businessCategoryLabels[item.category]}
                      </span>
                      <div className="biz-badges">
                        {item.startEarly && (
                          <span className="product-badge">Start early</span>
                        )}
                        <span className={`risk-pill is-${item.risk}`}>
                          {item.risk} risk
                        </span>
                      </div>
                    </div>
                    <h3>
                      <Link
                        to="/businesses/$businessId"
                        params={{ businessId: item.id }}
                      >
                        {item.name}
                      </Link>
                    </h3>
                    <p className="product-tagline">{item.tagline}</p>

                    <dl className="biz-metrics">
                      <div>
                        <dt>Daily earning</dt>
                        <dd>{item.dailyRevenue}</dd>
                      </div>
                      <div>
                        <dt>Setup range</dt>
                        <dd>{item.investment}</dd>
                      </div>
                      <div>
                        <dt>Owner effort</dt>
                        <dd>{item.ownerEffort}</dd>
                      </div>
                    </dl>

                    <p className="biz-why">
                      <strong>Why it lasts:</strong> {item.why}
                    </p>
                    <p className="biz-step">
                      <strong>First step:</strong> {item.firstStep}
                    </p>

                    <div className="biz-services">
                      <span className="biz-services-label">Services that fit</span>
                      <div className="biz-service-chips">
                        {services.slice(0, 4).map((product) => (
                          <span className="biz-service-chip" key={product.id}>
                            {product.emoji}{' '}
                            {shortService[product.id] ?? product.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      to="/businesses/$businessId"
                      params={{ businessId: item.id }}
                      className="biz-detail-link"
                    >
                      See full details →
                    </Link>
                  </article>
                )
              })}
            </div>
            {visibleCount < businesses.length && (
              <div className="show-more-row">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setVisibleCount((count) => count + 24)}
                >
                  Show more businesses ({businesses.length - visibleCount} left)
                </button>
              </div>
            )}
            </>
          )}
        </>
      )}
    </div>
  )
}
