import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  categoryLabels,
  sectionReadingMinutes,
  sectionSearchText,
  sections,
} from '../../data/ideas'
import { ideasSearchSchema, sectionCategories } from '../../data/schemas'
import { CategoryPill } from '../../components/IdeaBlocks'
import { HeroFact, PageHero } from '../../components/PageHero'

export const Route = createFileRoute('/ideas/')({
  validateSearch: ideasSearchSchema.parse,
  component: IdeasIndexPage,
})

function IdeasIndexPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/ideas/' })

  const query = (search.q ?? '').trim().toLowerCase()
  const category = search.category

  const filtered = sections.filter((section) => {
    if (category && section.category !== category) return false
    if (!query) return true
    return sectionSearchText(section).includes(query)
  })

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
      <PageHero
        eyebrow="Idea index"
        title={`All ${sections.length} sections`}
        description="Filter the concept notes by category or search inside every paragraph, table, card and callout."
      >
        <HeroFact value={String(sections.length)} label="idea sections" />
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
            onClick={() => updateSearch({ q: search.q, category: undefined })}
          >
            All
          </button>
          {sectionCategories.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${category === item ? 'is-active' : ''}`}
              onClick={() => updateSearch({ q: search.q, category: item })}
            >
              {categoryLabels[item]}
            </button>
          ))}
        </div>
      </div>

      <p className="result-count">
        Showing {filtered.length} of {sections.length} sections
      </p>

      {filtered.length === 0 ? (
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
          {filtered.map((section) => (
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
                  {sectionReadingMinutes(section)} min read
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
