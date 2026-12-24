import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { Reply } from 'lucide-react'
import {
  communityCommentBodySchema,
  communityCommentDraftsSchema,
  type CommunityReply,
} from '../../data/schemas'
import { getApiErrorMessage } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import {
  useAddCommunityComment,
  useCommunityComments,
} from '../../lib/communityPosts'
import { PageError } from '../QueryState'
import { SkeletonRows } from '../Skeleton'
import { HelpfulButton, Monogram, TimeAgo } from './PostParts'

const DRAFT_KEY = 'bizlaunch.community.comment-draft.v1'

function readDrafts(): Record<string, string> {
  try {
    const parsed = communityCommentDraftsSchema.safeParse(
      JSON.parse(window.sessionStorage.getItem(DRAFT_KEY) ?? '{}'),
    )
    return parsed.success ? parsed.data : {}
  } catch {
    return {}
  }
}

function saveDraft(box: string, text: string) {
  try {
    const drafts = readDrafts()
    if (text) drafts[box] = text
    else delete drafts[box]
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(drafts))
  } catch {
    // Storage can be blocked. The text stays in the box.
  }
}

export function PostComments({
  postId,
  count,
}: {
  postId: number
  count: number
}) {
  const commentsQuery = useCommunityComments(postId, true)
  const [replyTo, setReplyTo] = useState<number | null>(() => {
    // Reopen the reply box a guest was writing in before signing in.
    const box = Object.keys(readDrafts()).find((key) =>
      key.startsWith(`${postId}:`),
    )
    return box ? Number(box.split(':')[1]) : null
  })
  const [notice, setNotice] = useState('')
  const comments = commentsQuery.data ?? []

  function posted(message: string) {
    setReplyTo(null)
    setNotice(message)
  }

  return (
    <section className="cm-comments" id="comments" aria-labelledby="cm-comments-title">
      <h2 id="cm-comments-title">
        Comments <span className="cm-count">{count}</span>
      </h2>
      <CommentForm postId={postId} onPosted={() => posted('Comment posted.')} />
      <p className="form-note" role="status">
        {notice}
      </p>

      {commentsQuery.isPending ? (
        <SkeletonRows count={2} label="Loading comments…" />
      ) : commentsQuery.isError ? (
        <PageError
          embedded
          error={commentsQuery.error}
          onRetry={() => void commentsQuery.refetch()}
          title="Comments did not load."
        />
      ) : comments.length === 0 ? (
        <p className="cm-comments-empty">
          No comments yet. What would you tell a friend who asked this?
        </p>
      ) : (
        <ol className="cm-thread">
          {comments.map((comment) => (
            <li key={comment.id}>
              <CommentBody
                comment={comment}
                postId={postId}
                replying={replyTo === comment.id}
                onReply={() =>
                  setReplyTo((open) => (open === comment.id ? null : comment.id))
                }
              />
              {comment.replies.length > 0 && (
                <ol className="cm-replies">
                  {comment.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentBody comment={reply} postId={postId} />
                    </li>
                  ))}
                </ol>
              )}
              {replyTo === comment.id && (
                <CommentForm
                  key={comment.id}
                  postId={postId}
                  parentId={comment.id}
                  replyName={comment.author.displayName}
                  onPosted={() => posted('Reply posted.')}
                />
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function CommentBody({
  comment,
  postId,
  replying,
  onReply,
}: {
  comment: CommunityReply
  postId: number
  replying?: boolean
  onReply?: () => void
}) {
  return (
    <article className="cm-comment">
      <Monogram name={comment.author.displayName} />
      <div>
        <p className="cm-comment-head">
          <strong>{comment.author.displayName}</strong>
          <TimeAgo value={comment.createdAt} />
        </p>
        <p className="cm-text">{comment.body}</p>
        <div className="cm-actions">
          <HelpfulButton
            target={{ type: 'comment', id: comment.id, postId }}
            count={comment.helpfulCount}
            marked={comment.markedHelpful}
            isMine={comment.isMine}
          />
          {onReply && (
            <button
              type="button"
              className="cm-action"
              aria-expanded={replying}
              onClick={onReply}
            >
              <Reply size={17} aria-hidden="true" />
              Reply
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function CommentForm({
  postId,
  parentId,
  replyName,
  onPosted,
}: {
  postId: number
  parentId?: number
  replyName?: string
  onPosted: () => void
}) {
  const box = parentId ? `${postId}:${parentId}` : String(postId)
  const { user } = useAuth()
  const addComment = useAddCommunityComment(postId)
  const [body, setBody] = useState(() => readDrafts()[box] ?? '')
  const [error, setError] = useState('')
  const fieldId = `cm-comment-${parentId ?? 'new'}`

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = communityCommentBodySchema.safeParse(body)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check your comment.')
      document.getElementById(fieldId)?.focus()
      return
    }
    setError('')
    try {
      await addComment.mutateAsync({ body: parsed.data, parentId })
      setBody('')
      saveDraft(box, '')
      onPosted()
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <form className="cm-comment-form" onSubmit={submit} noValidate>
      <label htmlFor={fieldId}>
        {replyName ? `Reply to ${replyName}` : 'Add a comment'}
      </label>
      <textarea
        id={fieldId}
        rows={parentId ? 2 : 3}
        value={body}
        autoFocus={Boolean(parentId)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        onChange={(event) => {
          setBody(event.target.value)
          saveDraft(box, event.target.value)
          if (error) setError('')
        }}
      />
      {error && (
        <p className="form-error" id={`${fieldId}-error`} role="alert">
          {error}
        </p>
      )}
      <div className="cm-comment-submit">
        {user ? (
          <button
            type="submit"
            className="btn btn-primary"
            disabled={addComment.isPending}
          >
            {addComment.isPending
              ? 'Posting…'
              : parentId
                ? 'Post reply'
                : 'Post comment'}
          </button>
        ) : (
          <>
            <Link
              to="/login"
              search={{ redirect: `/community/${postId}` }}
              className="btn btn-primary"
            >
              Sign in to {parentId ? 'reply' : 'comment'}
            </Link>
            <span>Your text is kept in this tab.</span>
          </>
        )}
      </div>
    </form>
  )
}
