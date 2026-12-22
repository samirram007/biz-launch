import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { ideasSearchSchema, sectionCategories } from '../../data/schemas'
import { CategoryPill } from '../../components/IdeaBlocks'
import { HeroFact, PageHero } from '../../components/PageHero'
import { PageError } from '../../components/QueryState'
import { SkeletonCards } from '../../components/Skeleton'
import { ideaCategoryLabels } from '../../lib/labels'
import { useIdeas } from '../../lib/queries'
import { Seo, absoluteUrl } from '../../lib/seo'

export const Route = createFileRoute('/ideas/')({
  validateSearch: ideasSearchSchema.parse,
  component: IdeasIndexPage,
})

function IdeasIndexPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/ideas/' })

  const category = search.category
  const q = (search.q ?? '').trim()

  const ideasQuery = useIdeas({ q: q || undefined, category })
  const sections = ideasQuery.data?.items ?? []
  const total = ideasQuery.data?.meta.total ?? 0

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

  return (
    <div className="container page">
      <Seo
        title="Business idea index — 15 sections"
        description="Filter the BizLaunch concept notes by category or search inside pricing, CRM, takeover, operations and the 2027 roadmap."
        path="/ideas"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'BizLaunch idea index',
          url: absoluteUrl('/ideas'),
        }}
      />

      <PageHero
        eyebrow="Idea index"
        title={`All ${total || 15} sections`}
        description="Filter the concept notes by category or search inside every paragraph, table, card and callout."
      >
        <HeroFact value={String(total || 15)} label="idea sections" />
        <HeroFact value={String(sectionCategories.length)} label="categories" />
      </PageHero>

      <div className="filter-bar">
        <label className="search-field">
          <span className="sr-only">Search sections</span>
          <input
            type="search"
            placeholder="Search ideas — pricing, CRM, takeover, niche…"
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value, category })
            }
          />
        </label>
        <div className="filter-chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`chip ${!category ? 'is-active' : ''}`}
            aria-pressed={!category}
            onClick={() => updateSearch({ q: search.q, category: undefined })}
          >
            All
          </button>
          {sectionCategories.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${category === item ? 'is-active' : ''}`}
              aria-pressed={category === item}
              onClick={() => updateSearch({ q: search.q, category: item })}
            >
              {ideaCategoryLabels[item]}
            </button>
          ))}
        </div>
      </div>

      {ideasQuery.isError ? (
        <PageError
          embedded
          error={ideasQuery.error}
          onRetry={() => ideasQuery.refetch()}
          title="We could not load the idea sections."
        />
      ) : ideasQuery.isLoading ? (
        <SkeletonCards count={6} label="Loading sections…" />
      ) : (
        <>
          <p className="result-count" aria-live="polite">
            Showing {sections.length} of {total} sections
          </p>

          {sections.length === 0 ? (
            <div className="empty-state">
              <h3>No sections match that filter.</h3>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() =>
                  updateSearch({ q: undefined, category: undefined })
                }
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="idea-grid">
              {sections.map((section) => (
                <Link
                  key={section.id}
                  to="/ideas/$sectionId"
                  params={{ sectionId: section.id }}
                  className="idea-card"
                >
                  <div className="idea-card-top">
                    <span className="idea-emoji">{section.emoji}</span>
                    <span className="idea-number">
                      {String(section.number).padStart(2, '0')}
                    </span>
                  </div>
                  <h3>{section.title}</h3>
                  <p>{section.tagline}</p>
                  <div className="idea-card-foot">
                    <CategoryPill category={section.category} />
                    <span className="reading-time">
                      {section.readingMinutes} min read
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
