import { Link, createFileRoute } from '@tanstack/react-router'
import { CategoryPill, IdeaBlocks } from '../../components/IdeaBlocks'
import { PageError } from '../../components/QueryState'
import { getApiErrorStatus } from '../../lib/api'
import { useIdea, useIdeas } from '../../lib/queries'
import { Seo, absoluteUrl } from '../../lib/seo'

export const Route = createFileRoute('/ideas/$sectionId')({
  component: SectionDetailPage,
})

function SectionDetailPage() {
  const { sectionId } = Route.useParams()
  const sectionQuery = useIdea(sectionId)
  const ideasQuery = useIdeas()

  if (sectionQuery.isLoading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading section…</h3>
        </div>
      </div>
    )
  }

  if (sectionQuery.isError && getApiErrorStatus(sectionQuery.error) === 404) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>We could not find that section.</h3>
          <p>Browse all idea sections instead.</p>
          <Link to="/ideas" className="btn btn-primary">
            ← Back to all ideas
          </Link>
        </div>
      </div>
    )
  }

  if (sectionQuery.isError) {
    return (
      <PageError
        error={sectionQuery.error}
        onRetry={() => sectionQuery.refetch()}
        title="We could not load this section."
      />
    )
  }

  const section = sectionQuery.data
  if (!section) return null

  const sections = ideasQuery.data?.items ?? []
  const previous = section.previous
  const next = section.next

  return (
    <div className="container page">
      <Seo
        title={section.title}
        description={section.tagline}
        path={`/ideas/${section.id}`}
        type="article"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: section.title,
            description: section.tagline,
            url: absoluteUrl(`/ideas/${section.id}`),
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
                name: 'Ideas',
                item: absoluteUrl('/ideas'),
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: section.title,
                item: absoluteUrl(`/ideas/${section.id}`),
              },
            ],
          },
        ]}
      />

      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/ideas">Ideas</Link>
        <span>/</span>
        <span aria-current="page">{section.title}</span>
      </nav>

      <div className="detail-layout">
        <aside className="detail-sidebar" aria-label="All sections">
          <h2>All sections</h2>
          <ul>
            {sections.map((item) => (
              <li key={item.id}>
                <Link
                  to="/ideas/$sectionId"
                  params={{ sectionId: item.id }}
                  className="sidebar-link"
                  activeProps={{ className: 'sidebar-link is-active' }}
                >
                  <span>{item.number}.</span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <article className="detail-content">
          <header className="detail-head">
            <div className="detail-head-top">
              <span className="detail-emoji">{section.emoji}</span>
              <CategoryPill category={section.category} />
            </div>
            <span className="eyebrow">
              Section {String(section.number).padStart(2, '0')} ·{' '}
              {section.readingMinutes} min read
            </span>
            <h1>{section.title}</h1>
            <p className="detail-tagline">{section.tagline}</p>
          </header>

          <IdeaBlocks blocks={section.blocks} />

          <nav className="pager" aria-label="Section navigation">
            {previous ? (
              <Link
                to="/ideas/$sectionId"
                params={{ sectionId: previous.id }}
                className="pager-link"
              >
                <span>← Previous</span>
                <strong>
                  {previous.emoji} {previous.title}
                </strong>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to="/ideas/$sectionId"
                params={{ sectionId: next.id }}
                className="pager-link pager-next"
              >
                <span>Next →</span>
                <strong>
                  {next.emoji} {next.title}
                </strong>
              </Link>
            ) : null}
          </nav>
        </article>
      </div>
    </div>
  )
}
