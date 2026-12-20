import { useState, type FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  useComments,
  useSubmitComment,
  type CommentTarget,
} from '../lib/community'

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
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const comments = commentsQuery.data ?? []

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      await submitComment.mutateAsync({
        target_type: targetType,
        ...(targetId ? { target_id: targetId } : {}),
        body: body.trim(),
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
          <p className="result-count">Loading comments…</p>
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
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write a helpful comment…"
            required
            minLength={2}
            maxLength={2000}
          />
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {message && <p className="form-note">{message}</p>}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitComment.isPending || body.trim().length < 2}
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
