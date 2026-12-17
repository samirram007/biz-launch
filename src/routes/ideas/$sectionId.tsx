import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import {
  getAdjacentSections,
  getSection,
  sectionReadingMinutes,
  sections,
} from '../../data/ideas'
import { CategoryPill, IdeaBlocks } from '../../components/IdeaBlocks'
import { z } from 'zod'

const sectionParamsSchema = z.object({
  sectionId: z.string().min(1),
})

export const Route = createFileRoute('/ideas/$sectionId')({
  parseParams: (params) => sectionParamsSchema.parse(params),
  loader: ({ params }) => {
    const section = getSection(params.sectionId)
    if (!section) throw notFound()
    return { section }
  },
  component: SectionDetailPage,
})

function SectionDetailPage() {
  const { section } = Route.useLoaderData()
  const { sectionId } = Route.useParams()
  const { previous, next } = getAdjacentSections(sectionId)

  return (
    <div className="container page">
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
              {sectionReadingMinutes(section)} min read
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
