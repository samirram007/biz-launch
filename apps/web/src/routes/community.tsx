import { createFileRoute, redirect } from '@tanstack/react-router'
import { CommunityFeed } from '../components/community/CommunityFeed'
import { CommunityShell } from '../components/community/CommunityShell'
import { communitySearchSchema } from '../data/schemas'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/community')({
  validateSearch: communitySearchSchema.parse,
  beforeLoad: ({ location }) => {
    // The document library used to live here. Keep old shared links working.
    if (/^document-\d+$/.test(location.hash)) {
      throw redirect({
        to: '/community/documents',
        hash: location.hash,
        replace: true,
      })
    }
  },
  component: CommunityPage,
})

function CommunityPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <CommunityShell allActive returnTo="/community">
      <Seo
        title="Community for business owners"
        description="Meet other business owners in India. Share ideas, find a partner, discuss funding, hire people and ask experts."
        path="/community"
      />
      <header className="cm-head">
        <h1>Community.</h1>
        <p>Meet people, ask questions, build something together.</p>
      </header>
      <CommunityFeed
        search={search}
        onSearchChange={(next) => void navigate({ search: next, resetScroll: false })}
      />
    </CommunityShell>
  )
}
