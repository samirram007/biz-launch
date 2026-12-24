import { useEffect, useState } from 'react'
import {
  Link,
  createFileRoute,
  notFound,
  useRouterState,
} from '@tanstack/react-router'
import { ArrowLeft, Link2 } from 'lucide-react'
import { FeedSkeleton } from '../components/community/CommunityFeed'
import { CommunityShell } from '../components/community/CommunityShell'
import { PostComments } from '../components/community/PostComments'
import {
  FundingNotice,
  HelpfulButton,
  PostByline,
  PostFacts,
} from '../components/community/PostParts'
import { communityGroupById } from '../data/communityGroups'
import type { CommunityPost } from '../data/schemas'
import { getApiErrorMessage, getApiErrorStatus } from '../lib/api'
import { communitySamplesOn, useCommunityPost } from '../lib/communityPosts'
import { Seo, absoluteUrl } from '../lib/seo'

export const Route = createFileRoute('/community_/$postId')({
  // Only numbers are posts, so other /community/... words get the 404 page.
  loader: ({ params }) => {
    if (!/^[1-9]\d{0,14}$/.test(params.postId)) throw notFound()
    return { id: Number(params.postId) }
  },
  component: CommunityPostPage,
})

function CommunityPostPage() {
  const { id } = Route.useLoaderData()
  const postQuery = useCommunityPost(id)
  const post = postQuery.data
  const path = `/community/${id}`
  const group = post && communityGroupById[post.group]
  const missing = getApiErrorStatus(postQuery.error) === 404

  return (
    <CommunityShell activeGroup={post?.group} returnTo={path}>
      <Seo
        title={post ? post.title : 'Community post'}
        description={
          post
            ? post.excerpt.slice(0, 160)
            : 'A post in the BizLaunch community for business owners.'
        }
        path={path}
        type="article"
        robots={post && !communitySamplesOn ? undefined : 'noindex, follow'}
      />
      {group ? (
        <Link
          to="/community/g/$group"
          params={{ group: group.id }}
          className="cm-back"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          {group.name}
        </Link>
      ) : (
        <Link to="/community" className="cm-back">
          <ArrowLeft size={18} aria-hidden="true" />
          All posts
        </Link>
      )}
      {postQuery.isPending ? (
        <FeedSkeleton count={1} />
      ) : post ? (
        <PostDetail key={post.id} post={post} path={path} />
      ) : (
        <div className="cm-blank" role="alert">
          <div>
            <h1>{missing ? 'This post is not here.' : 'The post did not load.'}</h1>
            <p>
              {missing
                ? 'It may have been removed, or the link may be wrong.'
                : getApiErrorMessage(postQuery.error)}
            </p>
            <div className="cm-blank-actions">
              {!missing && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={postQuery.isFetching}
                  onClick={() => void postQuery.refetch()}
                >
                  {postQuery.isFetching ? 'Trying…' : 'Try again'}
                </button>
              )}
              <Link to="/community" className="btn btn-ghost">
                Go to the feed
              </Link>
            </div>
          </div>
        </div>
      )}
    </CommunityShell>
  )
}

function PostDetail({ post, path }: { post: CommunityPost; path: string }) {
  const hash = useRouterState({ select: (state) => state.location.hash })
  const [shareNote, setShareNote] = useState('')

  // The comments heading appears only after the post has loaded.
  useEffect(() => {
    if (hash === 'comments') {
      document.getElementById('comments')?.scrollIntoView()
    }
  }, [hash])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(absoluteUrl(path))
      setShareNote('Link copied.')
    } catch {
      setShareNote('Copying is blocked. Use the address bar to copy the link.')
    }
  }

  return (
    <>
      <article className="cm-detail">
        <PostByline post={post} />
        <h1>{post.title}</h1>
        <p className="cm-text">{post.body}</p>
        <PostFacts post={post} />
        {post.group === 'funding' && <FundingNotice />}
        <div className="cm-actions">
          <HelpfulButton
            target={{ type: 'post', id: post.id }}
            count={post.helpfulCount}
            marked={post.markedHelpful}
            isMine={post.isMine}
          />
          <button
            type="button"
            className="cm-action"
            onClick={() => void copyLink()}
          >
            <Link2 size={17} aria-hidden="true" />
            Copy link
          </button>
          <span className="cm-share-note" role="status">
            {shareNote}
          </span>
        </div>
      </article>
      <PostComments postId={post.id} count={post.commentCount} />
    </>
  )
}
