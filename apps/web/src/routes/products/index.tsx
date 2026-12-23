import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { ContentImage } from '../../components/ContentImage'
import { HeroFact, PageHero } from '../../components/PageHero'
import { PageError } from '../../components/QueryState'
import { SkeletonCards } from '../../components/Skeleton'
import { productCategoryLabels } from '../../lib/labels'
import { useProducts } from '../../lib/queries'
import { Seo, absoluteUrl } from '../../lib/seo'
import { productCategories, productsSearchSchema } from '../../data/schemas'

export const Route = createFileRoute('/products/')({
  validateSearch: productsSearchSchema.parse,
  component: ProductsPage,
})

const MAX_COMPARE = 3

function ProductsPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/products/' })

  const q = (search.q ?? '').trim()
  const category = search.category

  const listQuery = useProducts({ q: q || undefined, category })
  const allQuery = useProducts()
  const products = listQuery.data?.items ?? []
  const allProducts = allQuery.data?.items ?? []
  const totalProducts = listQuery.data?.meta.total ?? 0

  const compareIds = (search.compare ?? []).filter((id) =>
    allProducts.some((product) => product.id === id),
  )
  const comparedProducts = compareIds
    .map((id) => allProducts.find((product) => product.id === id))
    .filter((product) => product !== undefined)

  const setupCount = allProducts.filter(
    (product) => product.category === 'setup',
  ).length
  const managementCount = allProducts.length - setupCount

  function updateSearch(next: { q?: string; category?: typeof category }) {
    navigate({
      search: (prev) => ({
        ...prev,
        q: next.q ? next.q : undefined,
        category: next.category,
      }),
      replace: true,
    })
  }

  function toggleCompare(id: string) {
    const exists = compareIds.includes(id)
    const next = exists
      ? compareIds.filter((item) => item !== id)
      : compareIds.length >= MAX_COMPARE
        ? compareIds
        : [...compareIds, id]
    navigate({
      search: (prev) => ({
        ...prev,
        compare: next.length ? next : undefined,
      }),
      replace: true,
    })
  }

  function clearCompare() {
    navigate({
      search: (prev) => ({ ...prev, compare: undefined }),
      replace: true,
    })
  }

  return (
    <div
      className={`container page ${
        comparedProducts.length > 0 ? 'has-compare-tray' : ''
      }`}
    >
      <Seo
        title="Business setup & management products"
        description="Compare setup and management services like marketplace products — delivery time, inclusions, seller rating and reviews. Pick up to 3 to compare."
        path="/products"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'BizLaunch product catalog',
          url: absoluteUrl('/products'),
        }}
      />

      <PageHero
        eyebrow="Product catalog"
        title="First 10 products"
        description="Services listed like marketplace products — delivery time, what’s included, seller rating and reviews. Pick up to 3 to compare. Nothing to pay to explore: your fixed quote comes after a free launch call."
      >
        <HeroFact value={String(totalProducts || allProducts.length)} label="products" />
        <HeroFact value={String(setupCount)} label="setup services" />
        <HeroFact value={String(managementCount)} label="management services" />
      </PageHero>

      <div className="filter-bar">
        <label className="search-field">
          <span className="sr-only">Search products</span>
          <input
            type="search"
            placeholder="Search products — GST, CRM, website, trademark…"
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value, category })
            }
          />
        </label>
        <div
          className="filter-chips"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            className={`chip ${!category ? 'is-active' : ''}`}
            aria-pressed={!category}
            onClick={() => updateSearch({ q: search.q, category: undefined })}
          >
            All
          </button>
          {productCategories.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${category === item ? 'is-active' : ''}`}
              aria-pressed={category === item}
              onClick={() => updateSearch({ q: search.q, category: item })}
            >
              {productCategoryLabels[item]}
            </button>
          ))}
        </div>
      </div>

      {listQuery.isError ? (
        <PageError
          embedded
          error={listQuery.error}
          onRetry={() => listQuery.refetch()}
          title="We could not load the product catalog."
        />
      ) : listQuery.isLoading ? (
        <SkeletonCards count={6} label="Loading products…" />
      ) : (
        <>
          <p className="result-count" aria-live="polite">
            Showing {products.length} of {totalProducts} products
          </p>

          {comparedProducts.length >= 2 && (
            <section className="compare-panel" aria-labelledby="compare-heading">
              <div className="compare-head">
                <h2 id="compare-heading">Side-by-side comparison</h2>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={clearCompare}
                >
                  Clear comparison
                </button>
              </div>
              <div className="table-wrap">
                <table className="block-table compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Feature</th>
                      {comparedProducts.map((product) => (
                        <th scope="col" key={product.id}>
                          {product.emoji} {product.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Delivery time</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id}>{product.delivery}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>Category</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id}>
                          {productCategoryLabels[product.category]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td>Rating</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id}>
                          ⭐ {product.rating.toFixed(1)} ({product.reviews} reviews)
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td>Seller</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id}>{product.seller}</td>
                      ))}
                    </tr>
                    <tr>
                      <td>What’s included</td>
                      {comparedProducts.map((product) => (
                        <td key={product.id}>
                          <ul className="compare-includes">
                            {product.includes.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {products.length === 0 ? (
            <div className="empty-state">
              <h3>No products match that filter.</h3>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => updateSearch({ q: undefined, category: undefined })}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => {
                const isCompared = compareIds.includes(product.id)
                const atLimit = !isCompared && compareIds.length >= MAX_COMPARE
                return (
                  <article className="product-card" key={product.id}>
                    <div className="product-media">
                      <Link
                        to="/products/$productId"
                        params={{ productId: product.id }}
                      >
                        <ContentImage src={product.image} alt="" loading="lazy" />
                      </Link>
                      <span className="idea-emoji product-emoji">
                        {product.emoji}
                      </span>
                      {product.badge && (
                        <span className="product-badge product-badge-overlay">
                          {product.badge}
                        </span>
                      )}
                    </div>
                    <span className="product-category">
                      {productCategoryLabels[product.category]}
                    </span>
                    <h3>
                      <Link
                        to="/products/$productId"
                        params={{ productId: product.id }}
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <p className="product-tagline">{product.tagline}</p>

                    <div className="product-meta">
                      <div>
                        <strong>{product.delivery}</strong>
                        <span>Typical delivery time</span>
                      </div>
                      <div className="product-meta-right">
                        <strong>⭐ {product.rating.toFixed(1)}</strong>
                        <span>{product.reviews} reviews</span>
                      </div>
                    </div>

                    <p className="product-rating">
                      Delivered by {product.seller} · quote after your free launch
                      call
                    </p>

                    <details className="product-includes">
                      <summary>What’s included</summary>
                      <ul>
                        {product.includes.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </details>

                    <details className="product-businesses">
                      <summary>Business ideas it fits</summary>
                      <ul>
                        {(product.relatedBusinesses ?? []).map((item) => (
                          <li key={item.id}>
                            <Link
                              to="/businesses/$businessId"
                              params={{ businessId: item.id }}
                            >
                              {item.emoji} {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>

                    <Link
                      to="/products/$productId"
                      params={{ productId: product.id }}
                      className="biz-detail-link"
                    >
                      See product details →
                    </Link>

                    <button
                      type="button"
                      className={`compare-toggle ${
                        isCompared ? 'is-active' : ''
                      }`}
                      aria-pressed={isCompared}
                      disabled={atLimit}
                      title={
                        atLimit
                          ? `You can compare up to ${MAX_COMPARE} products`
                          : undefined
                      }
                      onClick={() => toggleCompare(product.id)}
                    >
                      {isCompared ? '✓ In compare' : '+ Compare'}
                    </button>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      {comparedProducts.length > 0 && (
        <div className="compare-tray" role="region" aria-label="Compare products">
          <div className="container compare-tray-inner">
            <span className="compare-tray-count">
              Compare · {comparedProducts.length} of {MAX_COMPARE}
            </span>
            <ul className="compare-chips">
              {comparedProducts.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="compare-chip"
                    onClick={() => toggleCompare(product.id)}
                    aria-label={`Remove ${product.name} from comparison`}
                  >
                    {product.emoji} {product.name}{' '}
                    <span aria-hidden="true">×</span>
                  </button>
                </li>
              ))}
            </ul>
            <span className="compare-tray-hint">
              {comparedProducts.length < 2
                ? 'Pick one more product to see the comparison'
                : 'Comparison shown above the catalog'}
            </span>
            <button
              type="button"
              className="btn compare-clear"
              onClick={clearCompare}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
