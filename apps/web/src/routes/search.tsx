import { useEffect, useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { PageError } from '../components/QueryState'
import { SkeletonRows } from '../components/Skeleton'
import { useSearchResults } from '../lib/community'
import { Seo } from '../lib/seo'

interface SearchRoute {
  q?: string
}

export const Route = createFileRoute('/search')({
  validateSearch: (search: Record<string, unknown>): SearchRoute => ({
    q: typeof search.q === 'string' ? search.q : undefined,
  }),
  component: SearchPage,
})

function SearchPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const q = (search.q ?? '').trim()
  const [input, setInput] = useState(q)
  const resultsQuery = useSearchResults(q)

  useEffect(() => {
    setInput(q)
  }, [q])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void navigate({ to: '/search', search: { q: input.trim() || undefined } })
  }

  const data = resultsQuery.data

  return (
    <div className="container page">
      <Seo
        title={q ? `Search: ${q}` : 'Search BizLaunch'}
        description="Search businesses, products, packages, ideas, FAQs, community questions, testimonials and shared community documents in one place."
        path="/search"
      />
      <div className="page-head">
        <span className="eyebrow">Comprehensive search</span>
        <h1>Search everything on BizLaunch</h1>
        <p>
          One query searches businesses, products, packages, idea sections,
          FAQs, community questions, testimonials and shared documents.
        </p>
      </div>

      <form className="search-page-form" onSubmit={handleSubmit} role="search">
        <input
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Try “GST”, “bakery”, “zero effort” or a file name…"
          aria-label="Search BizLaunch"
          autoFocus
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {q.length < 2 ? (
        <p className="result-count">
          Type at least two characters to see results.
        </p>
      ) : resultsQuery.isLoading ? (
        <SkeletonRows count={4} label="Searching…" />
      ) : resultsQuery.isError ? (
        <PageError
          embedded
          error={resultsQuery.error}
          onRetry={() => resultsQuery.refetch()}
          title="Search is not available right now."
        />
      ) : !data || data.total === 0 ? (
        <div className="empty-state">
          <h3>No results found for “{q}”.</h3>
          <p>Try a shorter word or a different spelling.</p>
        </div>
      ) : (
        <div className="search-results">
          <p className="result-count">
            {data.total} result{data.total === 1 ? '' : 's'} for “{data.query}”
          </p>
          {data.groups.map((group) => (
            <section className="search-group" key={group.key}>
              <h2 className="sub-heading">{group.label}</h2>
              <div className="search-group-list">
                {group.items.map((item) => (
                  <a
                    className="search-result-card"
                    href={item.url}
                    key={`${group.key}-${item.id}`}
                  >
                    <div>
                      <h3>{item.title}</h3>
                      {item.description && <p>{item.description}</p>}
                    </div>
                    {item.meta && <span>{item.meta}</span>}
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
