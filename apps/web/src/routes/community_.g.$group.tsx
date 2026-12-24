import { createFileRoute, notFound } from '@tanstack/react-router'
import { CommunityFeed } from '../components/community/CommunityFeed'
import { CommunityShell } from '../components/community/CommunityShell'
import { communityGroupById, communityGroups } from '../data/communityGroups'
import {
  communityGroupIds,
  communitySearchSchema,
  type CommunityGroupId,
} from '../data/schemas'
import { Seo } from '../lib/seo'

function isGroupId(value: string): value is CommunityGroupId {
  return (communityGroupIds as readonly string[]).includes(value)
}

export const Route = createFileRoute('/community_/g/$group')({
  validateSearch: communitySearchSchema.parse,
  loader: ({ params }) => {
    if (!isGroupId(params.group)) throw notFound()
    return { groupId: params.group }
  },
  component: CommunityGroupPage,
})

function CommunityGroupPage() {
  const { groupId } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const group = communityGroupById[groupId]
  const path = `/community/g/${group.id}`
  return (
    <CommunityShell activeGroup={group.id} returnTo={path}>
      <Seo
        title={`${group.name} - Community`}
        description={`${group.description} Part of the BizLaunch community for business owners in India.`}
        path={path}
      />
      <header className="cm-group-head" key={`head-${group.id}`}>
        <span className="cm-ghost" aria-hidden="true">
          {group.number}
        </span>
        <div>
          <h1>{group.name}.</h1>
          <p>{group.description}</p>
        </div>
        <p className="cm-counter">
          <span className="sr-only">Group </span>
          <strong>{group.number}</strong> / 0{communityGroups.length}
        </p>
      </header>
      <CommunityFeed
        key={group.id}
        group={group.id}
        search={search}
        onSearchChange={(next) => void navigate({ search: next, resetScroll: false })}
      />
    </CommunityShell>
  )
}
