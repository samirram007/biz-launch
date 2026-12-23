import { createFileRoute, Link } from '@tanstack/react-router'
import { CommentsSection } from '../components/CommentsSection'
import { ContentImage } from '../components/ContentImage'
import { PageError } from '../components/QueryState'
import { SkeletonDetail } from '../components/Skeleton'
import { getApiErrorStatus } from '../lib/api'
import { businessCategoryLabels, formatInr } from '../lib/labels'
import { useBusiness } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'

export const Route = createFileRoute('/businesses_/$businessId')({
  component: BusinessDetailPage,
})

function BusinessDetailPage() {
  const { businessId } = Route.useParams()
  const businessQuery = useBusiness(businessId)

  if (businessQuery.isLoading) {
    return (
      <div className="container page">
        <SkeletonDetail label="Loading business idea…" />
      </div>
    )
  }

  if (businessQuery.isError && getApiErrorStatus(businessQuery.error) === 404) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>We couldn’t find that business idea.</h3>
          <p>It may have moved. Browse all 200 ideas instead.</p>
          <Link to="/businesses" className="btn btn-primary">
            ← Back to all businesses
          </Link>
        </div>
      </div>
    )
  }

  if (businessQuery.isError) {
    return (
      <PageError
        error={businessQuery.error}
        onRetry={() => businessQuery.refetch()}
        title="We could not load this business idea."
      />
    )
  }

  const business = businessQuery.data
  if (!business) return null
  const playbook = business.playbook
  const money = business.money
  const relatedProducts = business.relatedProducts ?? []
  const relatedBusinesses = business.relatedBusinesses ?? []
  const categoryLabel =
    business.categoryLabel ?? businessCategoryLabels[business.category]

  if (!playbook) return null

  return (
    <div className="container page">
      <Seo
        title={`${business.name} — ${categoryLabel}`}
        description={`${business.tagline} Daily earning ${business.dailyRevenue}, setup ${business.investment}. ${business.why}`}
        path={`/businesses/${business.id}`}
        image={business.image}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: business.name,
            description: business.tagline,
            url: absoluteUrl(`/businesses/${business.id}`),
            image: absoluteUrl(business.image),
            publisher: { '@type': 'Organization', name: 'BizLaunch' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: absoluteUrl('/'),
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Businesses',
                item: absoluteUrl('/businesses'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: business.name,
                item: absoluteUrl(`/businesses/${business.id}`),
              },
            ],
          },
        ]}
      />

      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/businesses">← All businesses</Link>
        <span aria-hidden="true">/</span>
        <Link to="/businesses" search={{ category: business.category }}>
          {categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{business.name}</span>
      </nav>

      <section className="biz-detail-hero">
        <div className="biz-detail-hero-copy">
          <span className="eyebrow">{categoryLabel}</span>
          <h1>
            <span aria-hidden="true">{business.emoji}</span> {business.name}
          </h1>
          <p className="biz-detail-tagline">{business.tagline}</p>
          <div className="biz-badges">
            <span className={`risk-pill is-${business.risk}`}>
              {business.risk} risk
            </span>
            {business.startEarly && (
              <span className="product-badge">Start early</span>
            )}
            <span className="tp-pill">{business.ownerEffort}</span>
          </div>
          <p className="biz-detail-intro">{playbook.intro}</p>
          <div className="biz-detail-actions">
            <Link to="/contact" className="btn btn-primary">
              Talk to a consultant — free
            </Link>
            <Link to="/packages" className="btn btn-ghost">
              Build my plan
            </Link>
          </div>
        </div>
        <div className="biz-detail-hero-media">
          <ContentImage src={business.image} alt="" loading="eager" />
        </div>
      </section>

      <section className="biz-snapshot" aria-label="Business snapshot">
        <div className="stat-row biz-snapshot-grid">
          <div className="stat-card">
            <span className="stat-label">Daily earning range</span>
            <strong>{business.dailyRevenue}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Setup range</span>
            <strong>{business.investment}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Monthly potential (26 selling days)</span>
            <strong>
              {formatInr(money.monthlyLow)}–{formatInr(money.monthlyHigh)}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Owner effort</span>
            <strong>{business.ownerEffort}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Time to start</span>
            <strong>{playbook.startWindow}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Best suited for</span>
            <strong>
              {business.startEarly
                ? 'Students & first-time earners'
                : 'Owners ready to run it'}
            </strong>
          </div>
        </div>
      </section>

      <nav className="detail-jump" aria-label="On this page">
        <a href="#money-math">Money math</a>
        <a href="#licences">Licences</a>
        <a href="#checklist">Checklist</a>
        <a href="#risks">Risks</a>
        <a href="#comments">Comments</a>
      </nav>

      <div className="biz-detail-layout">
        <div className="biz-detail-main">
          <section className="biz-panel biz-highlight">
            <h2>Why it lasts</h2>
            <p>{business.why}</p>
          </section>

          <section className="biz-panel biz-highlight is-accent">
            <h2>Your first step</h2>
            <p>{business.firstStep}</p>
          </section>

          <section className="biz-panel" id="money-math">
            <h2>Money math</h2>
            <p className="biz-panel-note">
              Ranges are typical ground-level estimates, not a guarantee. Keep
              costs low in month one and check your own numbers weekly.
            </p>
            <div className="biz-money-grid">
              <div>
                <span className="tp-label">Daily sales potential</span>
                <strong>{business.dailyRevenue}</strong>
              </div>
              <div>
                <span className="tp-label">Setup / starting capital</span>
                <strong>{business.investment}</strong>
              </div>
              <div>
                <span className="tp-label">Monthly turnover estimate</span>
                <strong>
                  {formatInr(money.monthlyLow)}–{formatInr(money.monthlyHigh)}
                </strong>
              </div>
              <div>
                <span className="tp-label">Working capital rule</span>
                <p>{playbook.workingCapitalNote}</p>
              </div>
            </div>
          </section>

          <section className="biz-panel">
            <h2>What you need on day one</h2>
            <ul className="tick-list">
              {playbook.dayOneKit.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="biz-panel" id="licences">
            <h2>Licences &amp; registrations</h2>
            <p className="biz-panel-note">
              We handle these for you in the setup services linked on this
              page — or you can apply yourself using the Udyam and FSSAI
              portals.
            </p>
            <ul className="tick-list">
              {playbook.licenses.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="biz-skill-list">
              <span className="tp-label">Skills that decide success</span>
              <ul className="tag-list">
                {playbook.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="biz-panel" id="checklist">
            <h2>Setup checklist</h2>
            <ol className="biz-steps">
              {playbook.setupSteps.map((item, index) => (
                <li key={item}>
                  <span className="biz-step-no">{index + 1}</span>
                  <p>{item}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="biz-panel">
            <h2>Where your customers come from</h2>
            <ul className="tick-list">
              {playbook.customers.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="biz-panel">
            <h2>Growth path</h2>
            <div className="biz-growth-grid">
              {playbook.growth.map((stage) => (
                <article key={stage.phase} className="biz-growth-card">
                  <span className="tp-label">{stage.phase}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.detail}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="biz-panel" id="risks">
            <h2>Risks &amp; how to reduce them</h2>
            <div className="biz-risk-list">
              {playbook.risks.map((item) => (
                <div className="biz-risk-row" key={item.risk}>
                  <strong>{item.risk}</strong>
                  <p>{item.fix}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="biz-panel biz-two-col">
            <div>
              <h2>A typical week</h2>
              <ul className="tick-list">
                {playbook.weeklyRoutine.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Signs it’s working</h2>
              <ul className="tick-list">
                {playbook.successSignals.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <aside className="biz-detail-aside">
          <section className="biz-aside-card">
            <span className="eyebrow">Services that get it running</span>
            <h2>Products for this business</h2>
            <p className="biz-panel-note">
              Pair this idea with these services — each opens its own detail
              page.
            </p>
            <ul className="biz-service-list">
              {relatedProducts.map((product) => (
                <li key={product.id}>
                  <Link
                    to="/products/$productId"
                    params={{ productId: product.id }}
                    className="biz-service-row"
                  >
                    <span className="biz-service-row-icon" aria-hidden="true">
                      {product.emoji}
                    </span>
                    <span>
                      <strong>{product.name}</strong>
                      <small>
                        {product.delivery} · {product.tagline}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/products" className="btn btn-ghost btn-block">
              Browse all products
            </Link>
          </section>

          <section className="biz-aside-card is-dark">
            <span className="eyebrow">Free launch call</span>
            <h2>Want help starting this?</h2>
            <p>
              Tell us your city and budget. We’ll confirm your structure, the
              services you actually need and a fixed quote — before anything
              starts.
            </p>
            <div className="plan-summary-actions">
              <Link to="/contact" className="btn btn-primary">
                Send my details
              </Link>
              <Link to="/demo" className="btn btn-ghost">
                See the dashboard
              </Link>
            </div>
          </section>
        </aside>
      </div>

      <div id="comments" className="biz-comments">
        <CommentsSection
          targetType="business"
          targetId={business.id}
          title={`Comments on ${business.name}`}
        />
      </div>

      <section className="section" aria-labelledby="related-biz-heading">
        <div className="section-heading">
          <span className="eyebrow">More like this</span>
          <h2 id="related-biz-heading">Relevant businesses in {categoryLabel}</h2>
          <p>
            Similar investment, effort or demand pattern — compare before you
            choose.
          </p>
        </div>
        <div className="product-grid biz-grid">
          {relatedBusinesses.map((item) => (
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
                <span className={`risk-pill is-${item.risk}`}>
                  {item.risk} risk
                </span>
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
              </dl>
            </article>
          ))}
        </div>
      </section>

    </div>
  )
}
