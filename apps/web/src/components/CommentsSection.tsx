import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { z } from 'zod'
import { PageError } from './QueryState'
import { SkeletonRows } from './Skeleton'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  useComments,
  useSubmitComment,
  type CommentTarget,
} from '../lib/community'

const commentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(2, 'Write at least 2 characters.')
    .max(2000, 'Keep your comment under 2000 characters.'),
})

export function CommentsSection({
  targetType,
  targetId,
  title = 'Comments',
}: {
  targetType: CommentTarget
  targetId?: string
  title?: string
}) {
  const { user } = useAuth()
  const commentsQuery = useComments(targetType, targetId)
  const submitComment = useSubmitComment()
  const [body, setBody] = useState('')
  const [bodyError, setBodyError] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const comments = commentsQuery.data ?? []

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    const parsed = commentSchema.safeParse({ body })
    if (!parsed.success) {
      setBodyError(parsed.error.issues[0]?.message ?? 'Write a short comment.')
      return
    }
    setBodyError('')
    try {
      await submitComment.mutateAsync({
        target_type: targetType,
        ...(targetId ? { target_id: targetId } : {}),
        body: parsed.data.body,
      })
      setBody('')
      setMessage('Comment posted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <section className="comments-section" aria-labelledby={`comments-${targetType}`}>
      <div className="section-heading">
        <span className="eyebrow">Community</span>
        <h2 id={`comments-${targetType}`}>{title}</h2>
        <p>
          {comments.length === 0
            ? 'No comments yet. Start the conversation.'
            : `${comments.length} comment${comments.length === 1 ? '' : 's'}`}
        </p>
      </div>

      <div className="comments-list">
        {commentsQuery.isLoading ? (
          <SkeletonRows count={2} label="Loading comments…" />
        ) : commentsQuery.isError ? (
          <PageError
            embedded
            error={commentsQuery.error}
            onRetry={() => commentsQuery.refetch()}
            title="We could not load comments."
          />
        ) : comments.length === 0 ? (
          <p className="result-count">Be the first to share your view.</p>
        ) : (
          comments.map((comment) => (
            <article className="comment-card" key={comment.id}>
              <div className="comment-head">
                <strong>{comment.authorName ?? 'BizLaunch member'}</strong>
                <span>
                  {comment.createdAt
                    ? new Date(comment.createdAt).toLocaleDateString()
                    : ''}
                </span>
              </div>
              <p>{comment.body}</p>
            </article>
          ))
        )}
      </div>

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <label htmlFor={`comment-${targetType}-${targetId ?? 'main'}`}>
            Add a comment as {user.name}
          </label>
          <textarea
            id={`comment-${targetType}-${targetId ?? 'main'}`}
            rows={3}
            value={body}
            onChange={(event) => {
              setBody(event.target.value)
              if (bodyError) setBodyError('')
            }}
            placeholder="Write a helpful comment…"
            required
            aria-invalid={Boolean(bodyError)}
            aria-describedby={
              bodyError ? `comment-error-${targetType}` : undefined
            }
          />
          {bodyError && (
            <p
              className="form-error"
              id={`comment-error-${targetType}`}
              role="alert"
            >
              {bodyError}
            </p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="form-note" role="status" aria-live="polite">
              {message}
            </p>
          )}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitComment.isPending}
          >
            {submitComment.isPending ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <p className="form-note">
          <Link to="/login" className="text-link">
            Sign in
          </Link>{' '}
          to write a comment.
        </p>
      )}
    </section>
  )
}
