import { createFileRoute, Link } from '@tanstack/react-router'
import { ContentImage } from '../../components/ContentImage'
import { PageError } from '../../components/QueryState'
import { SkeletonDetail } from '../../components/Skeleton'
import { getApiErrorStatus } from '../../lib/api'
import { productCategoryLabels } from '../../lib/labels'
import { useProduct } from '../../lib/queries'
import { Seo, absoluteUrl } from '../../lib/seo'

export const Route = createFileRoute('/products/$productId')({
  component: ProductDetailPage,
})

function ProductDetailPage() {
  const { productId } = Route.useParams()
  const productQuery = useProduct(productId)

  if (productQuery.isLoading) {
    return (
      <div className="container page">
        <SkeletonDetail label="Loading product…" />
      </div>
    )
  }

  if (productQuery.isError && getApiErrorStatus(productQuery.error) === 404) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>We couldn’t find that product.</h3>
          <p>Browse the full catalog of setup and management services.</p>
          <Link to="/products" className="btn btn-primary">
            ← Back to all products
          </Link>
        </div>
      </div>
    )
  }

  if (productQuery.isError) {
    return (
      <PageError
        error={productQuery.error}
        onRetry={() => productQuery.refetch()}
        title="We could not load this product."
      />
    )
  }

  const product = productQuery.data
  if (!product) return null

  const relatedBusinesses = product.relatedBusinesses ?? []
  const otherProducts = product.otherProducts ?? []
  const requirements = product.requirements
  const deliverySteps = product.deliverySteps
  const categoryLabel = productCategoryLabels[product.category]

  return (
    <div className="container page">
      <Seo
        title={product.name}
        description={product.tagline}
        path={`/products/${product.id}`}
        type="product"
        image={product.image}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.tagline,
            image: absoluteUrl(product.image),
            brand: { '@type': 'Brand', name: product.seller },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: product.rating,
              reviewCount: product.reviews,
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              availability: 'https://schema.org/InStock',
              url: absoluteUrl(`/products/${product.id}`),
            },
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
                name: 'Products',
                item: absoluteUrl('/products'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: product.name,
                item: absoluteUrl(`/products/${product.id}`),
              },
            ],
          },
        ]}
      />

      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/products">← All products</Link>
        <span aria-hidden="true">/</span>
        <Link to="/products" search={{ category: product.category }}>
          {categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <section className="biz-detail-hero">
        <div className="biz-detail-hero-copy">
          <span className="eyebrow">
            {categoryLabel} · by {product.seller}
          </span>
          <h1>
            <span aria-hidden="true">{product.emoji}</span> {product.name}
          </h1>
          <p className="biz-detail-tagline">{product.tagline}</p>
          <div className="biz-badges">
            <span className="tp-pill">Delivery: {product.delivery}</span>
            <span className="tp-pill">
              ⭐ {product.rating.toFixed(1)} · {product.reviews} reviews
            </span>
            {product.badge && (
              <span className="product-badge">{product.badge}</span>
            )}
          </div>
          <p className="biz-detail-intro">
            One of the 10 core products that pair with our 200 ground-level
            business ideas. Explore the idea it fits, then book a free launch
            call to confirm your scope and fixed quote.
          </p>
          <div className="biz-detail-actions">
            <Link to="/contact" className="btn btn-primary">
              Book a free launch call
            </Link>
            <Link to="/packages" className="btn btn-ghost">
              Build my plan
            </Link>
          </div>
        </div>
        <div className="biz-detail-hero-media">
          <ContentImage src={product.image} alt="" loading="eager" />
        </div>
      </section>

      <section className="biz-snapshot" aria-label="Product snapshot">
        <div className="stat-row biz-snapshot-grid">
          <div className="stat-card">
            <span className="stat-label">Typical delivery time</span>
            <strong>{product.delivery}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Rating</span>
            <strong>⭐ {product.rating.toFixed(1)}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Reviews</span>
            <strong>{product.reviews}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Category</span>
            <strong>{categoryLabel}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Delivered by</span>
            <strong>{product.seller}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pricing</span>
            <strong>Free call → fixed quote</strong>
          </div>
        </div>
      </section>

      <div className="biz-detail-layout">
        <div className="biz-detail-main">
          <section className="biz-panel">
            <h2>What’s included</h2>
            <ul className="tick-list">
              {product.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="biz-panel">
            <h2>What we need from you</h2>
            <ul className="tick-list">
              {requirements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="biz-panel">
            <h2>How delivery works</h2>
            <ol className="biz-steps">
              {deliverySteps.map((item) => (
                <li key={item.step}>
                  <span className="biz-step-no">{item.step}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {otherProducts.length > 0 && (
            <section className="biz-panel">
              <h2>Other products in this category</h2>
              <div className="product-grid biz-grid is-compact">
                {otherProducts.map((item) => (
                  <article className="product-card" key={item.id}>
                    <div className="product-media">
                      <Link
                        to="/products/$productId"
                        params={{ productId: item.id }}
                      >
                        <ContentImage src={item.image} alt="" loading="lazy" />
                      </Link>
                      <span className="idea-emoji product-emoji">
                        {item.emoji}
                      </span>
                    </div>
                    <h3>
                      <Link
                        to="/products/$productId"
                        params={{ productId: item.id }}
                      >
                        {item.name}
                      </Link>
                    </h3>
                    <p className="product-tagline">{item.tagline}</p>
                    <span className="product-category">
                      {item.delivery}
                    </span>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="biz-detail-aside">
          <section className="biz-aside-card">
            <span className="eyebrow">Business ideas it fits</span>
            <h2>Start one of these with it</h2>
            <p className="biz-panel-note">
              Every idea links to its own detail page with the playbook, money
              math and first step.
            </p>
            <ul className="biz-service-list">
              {relatedBusinesses.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/businesses/$businessId"
                    params={{ businessId: item.id }}
                    className="biz-service-row"
                  >
                    <span className="biz-service-row-icon" aria-hidden="true">
                      {item.emoji}
                    </span>
                    <span>
                      <strong>{item.name}</strong>
                      <small>
                        {item.dailyRevenue} · {item.investment}
                      </small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/businesses" className="btn btn-ghost btn-block">
              Browse all 200 businesses
            </Link>
          </section>

          <section className="biz-aside-card is-dark">
            <span className="eyebrow">Free launch call</span>
            <h2>Not sure this is the right product?</h2>
            <p>
              Tell us your idea. We’ll confirm what you actually need and
              suggest the smallest package that works — before anything
              starts.
            </p>
            <div className="plan-summary-actions">
              <Link to="/contact" className="btn btn-primary">
                Ask a question
              </Link>
              <Link to="/demo" className="btn btn-ghost">
                See the dashboard
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
