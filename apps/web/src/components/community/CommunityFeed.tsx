import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { MessageCircle, PenLine, SlidersHorizontal } from 'lucide-react'
import { communityGroupById } from '../../data/communityGroups'
import {
  communitySorts,
  type CommunityGroupId,
  type CommunityPostSummary,
  type CommunitySearch,
  type CommunitySort,
} from '../../data/schemas'
import { getApiErrorMessage, getApiErrorStatus } from '../../lib/api'
import { useCommunityPosts } from '../../lib/communityPosts'
import { SkeletonBlock } from '../Skeleton'
import {
  FundingNotice,
  HelpfulButton,
  PostByline,
  PostFacts,
} from './PostParts'

const sortLabels: Record<CommunitySort, string> = {
  new: 'New',
  popular: 'Popular',
  unanswered: 'Unanswered',
}

const generalPrompts = [
  'Tell us what business you want to start and in which city.',
  'What do you need help with this week?',
  'What did you learn the hard way?',
]

export function CommunityFeed({
  group,
  search,
  onSearchChange,
}: {
  group?: CommunityGroupId
  search: CommunitySearch
  onSearchChange: (next: CommunitySearch) => void
}) {
  const postsQuery = useCommunityPosts({ ...search, group })
  const sort = search.sort ?? 'new'
  const filtered = Boolean(search.q || search.city)
  const page = postsQuery.data
  const topRef = useRef<HTMLDivElement>(null)

  function goToPage(next: number) {
    onSearchChange({ ...search, page: next > 1 ? next : undefined })
    topRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <Composer />
      <div className="cm-toolbar" ref={topRef}>
        <div className="cm-sorts" role="group" aria-label="Sort posts">
          {communitySorts.map((option) => (
            <button
              type="button"
              key={option}
              className="cm-sort"
              aria-pressed={sort === option}
              onClick={() =>
                onSearchChange({
                  ...search,
                  sort: option === 'new' ? undefined : option,
                  page: undefined,
                })
              }
            >
              {sortLabels[option]}
            </button>
          ))}
        </div>
        <FeedFilters search={search} onSearchChange={onSearchChange} />
      </div>

      {postsQuery.isPending ? (
        <FeedSkeleton />
      ) : postsQuery.isError ? (
        <FeedUnavailable
          error={postsQuery.error}
          retrying={postsQuery.isFetching}
          onRetry={() => void postsQuery.refetch()}
        />
      ) : !page || page.data.length === 0 ? (
        <FeedEmpty
          group={group}
          filtered={filtered}
          sort={sort}
          pastEnd={(search.page ?? 1) > 1}
          onReset={() => onSearchChange({})}
        />
      ) : (
        <>
          {filtered && (
            <p className="cm-result-count" role="status">
              {page.meta.total} post{page.meta.total === 1 ? '' : 's'} found
            </p>
          )}
          <section
            className="cm-feed"
            aria-label={group ? `${communityGroupById[group].name} posts` : 'All posts'}
            aria-busy={postsQuery.isPlaceholderData}
          >
            {page.data.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </section>
          {page.meta.lastPage > 1 && (
            <nav className="cm-pager" aria-label="Feed pages">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page.meta.page <= 1}
                onClick={() => goToPage(page.meta.page - 1)}
              >
                Previous
              </button>
              <span className="cm-counter">
                Page <strong>{page.meta.page}</strong> of {page.meta.lastPage}
              </span>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={page.meta.page >= page.meta.lastPage}
                onClick={() => goToPage(page.meta.page + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </>
  )
}

/** The post form (/community/new) is the next build step, so this cannot open yet. */
function Composer() {
  return (
    <div className="cm-composer">
      <PenLine size={20} aria-hidden="true" />
      <p>
        <strong>What do you want to share or ask?</strong>
        <span id="cm-composer-note">Writing posts is coming soon.</span>
      </p>
      <button
        type="button"
        className="btn btn-primary"
        disabled
        aria-describedby="cm-composer-note"
      >
        Post
      </button>
    </div>
  )
}

function FeedFilters({
  search,
  onSearchChange,
}: {
  search: CommunitySearch
  onSearchChange: (next: CommunitySearch) => void
}) {
  const id = useId()
  const [open, setOpen] = useState(Boolean(search.q || search.city))
  const [q, setQ] = useState(search.q ?? '')
  const [city, setCity] = useState(search.city ?? '')

  // Follow the URL on back, forward and clear.
  useEffect(() => {
    setQ(search.q ?? '')
    setCity(search.city ?? '')
  }, [search.q, search.city])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchChange({
      ...search,
      q: q.trim() || undefined,
      city: city.trim() || undefined,
      page: undefined,
    })
  }

  const active = Number(Boolean(search.q)) + Number(Boolean(search.city))
  return (
    <>
      <button
        type="button"
        className="cm-filter-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        <SlidersHorizontal size={18} aria-hidden="true" />
        <span>Search</span>
        {active > 0 && (
          <span className="cm-count">
            {active}
            <span className="sr-only"> active</span>
          </span>
        )}
      </button>
      <form
        id={id}
        className={`cm-filters${open ? ' is-open' : ''}`}
        role="search"
        onSubmit={submit}
      >
        <div>
          <label htmlFor={`${id}-q`}>Search posts</label>
          <input
            id={`${id}-q`}
            type="search"
            maxLength={120}
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="GST, tiffin, photographer"
          />
        </div>
        <div>
          <label htmlFor={`${id}-city`}>City</label>
          <input
            id={`${id}-city`}
            type="text"
            maxLength={120}
            autoComplete="address-level2"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="Any city"
          />
        </div>
        <button type="submit" className="btn btn-ghost">
          Search
        </button>
        {active > 0 && (
          <button
            type="button"
            className="link-button"
            onClick={() =>
              onSearchChange({
                ...search,
                q: undefined,
                city: undefined,
                page: undefined,
              })
            }
          >
            Clear
          </button>
        )}
      </form>
    </>
  )
}

function PostRow({ post }: { post: CommunityPostSummary }) {
  const titleId = `cm-post-${post.id}`
  return (
    <article className="cm-post" aria-labelledby={titleId}>
      <PostByline post={post} />
      <div className="cm-post-body">
        <h2 id={titleId}>
          <Link
            to="/community/$postId"
            params={{ postId: String(post.id) }}
            className="cm-post-link"
          >
            {post.title}
          </Link>
        </h2>
        <p className="cm-excerpt">{post.excerpt}</p>
        <PostFacts post={post} />
        {post.group === 'funding' && <FundingNotice />}
        <div className="cm-actions">
          <HelpfulButton
            target={{ type: 'post', id: post.id }}
            count={post.helpfulCount}
            marked={post.markedHelpful}
            isMine={post.isMine}
          />
          <Link
            to="/community/$postId"
            params={{ postId: String(post.id) }}
            hash="comments"
            className="cm-action"
          >
            <MessageCircle size={17} aria-hidden="true" />
            {post.commentCount === 1 ? 'Comment' : 'Comments'}
            <span className="cm-count">{post.commentCount}</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading posts…</span>
      <div className="cm-feed" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <div className="cm-post cm-post-skeleton" key={index}>
            <SkeletonBlock className="cm-sk-byline" />
            <SkeletonBlock className="cm-sk-title" />
            <SkeletonBlock className="cm-sk-text" />
            <SkeletonBlock className="cm-sk-text" />
          </div>
        ))}
      </div>
    </div>
  )
}

function FeedUnavailable({
  error,
  retrying,
  onRetry,
}: {
  error: unknown
  retrying: boolean
  onRetry: () => void
}) {
  // 404 on the list itself means this server has no community feed yet.
  const notOpen = getApiErrorStatus(error) === 404
  return (
    <div className="cm-blank" role="alert">
      <div>
        <h2>{notOpen ? 'The feed is not open yet.' : 'Posts did not load.'}</h2>
        <p>
          {notOpen
            ? 'Community posts are still being set up. Shared documents and answers are open now.'
            : getApiErrorMessage(error)}
        </p>
        <div className="cm-blank-actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={retrying}
            onClick={onRetry}
          >
            {retrying ? 'Trying…' : 'Try again'}
          </button>
          <Link to="/community/documents" className="btn btn-ghost">
            Shared documents
          </Link>
          {notOpen && (
            <Link to="/answers" className="btn btn-ghost">
              Answers
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

function FeedEmpty({
  group,
  filtered,
  sort,
  pastEnd,
  onReset,
}: {
  group?: CommunityGroupId
  filtered: boolean
  sort: CommunitySort
  pastEnd: boolean
  onReset: () => void
}) {
  if (filtered || pastEnd || sort === 'unanswered') {
    return (
      <div className="cm-blank" role="status">
        <div>
          <h2>
            {pastEnd
              ? 'There is nothing on this page.'
              : filtered
                ? 'No posts match.'
                : 'No posts are waiting for an answer.'}
          </h2>
          <p>
            {filtered
              ? 'Try a shorter word, another city, or see everything.'
              : 'Go back to the newest posts.'}
          </p>
          <button type="button" className="btn btn-primary" onClick={onReset}>
            Show the newest posts
          </button>
        </div>
      </div>
    )
  }
  const prompts = group ? communityGroupById[group].prompts : generalPrompts
  return (
    <div className="cm-blank has-slips" role="status">
      <div>
        <h2>No posts here yet.</h2>
        <p>
          Writing posts is coming soon. Until then, here is something to think
          about for your first one.
        </p>
      </div>
      <ul className="cm-slips">
        {prompts.map((prompt) => (
          <li key={prompt}>{prompt}</li>
        ))}
      </ul>
    </div>
  )
}
