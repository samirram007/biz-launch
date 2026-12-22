import { useState } from 'react'
import { SearchSelect, type SelectOption } from '../components/ui/search-select'
import { getApiErrorMessage } from '../lib/api'
import { AdminEmpty, AdminError, AdminLoading } from '../components/States'
import {
  useAdminComments,
  useAdminTestimonials,
  useDeleteComment,
  useDeleteTestimonial,
  useUpdateTestimonial,
} from '../lib/communityAdmin'

const testimonialStatuses = ['pending', 'approved', 'rejected']

const testimonialFilterOptions: SelectOption[] = [
  { value: '', label: 'All statuses' },
  ...testimonialStatuses.map((status) => ({ value: status, label: status })),
]

const testimonialStatusOptions: SelectOption[] = testimonialStatuses.map(
  (status) => ({ value: status, label: status }),
)

const commentTargets = ['package', 'business', 'product', 'community', 'general']

const commentTargetOptions: SelectOption[] = [
  { value: '', label: 'All targets' },
  ...commentTargets.map((target) => ({ value: target, label: target })),
]

export function ReviewsPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const [testimonialSearch, setTestimonialSearch] = useState('')
  const [targetFilter, setTargetFilter] = useState('')
  const [commentSearch, setCommentSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const testimonialsQuery = useAdminTestimonials(
    statusFilter,
    testimonialSearch.trim(),
  )
  const commentsQuery = useAdminComments(targetFilter, commentSearch.trim())
  const updateTestimonial = useUpdateTestimonial()
  const deleteTestimonial = useDeleteTestimonial()
  const deleteComment = useDeleteComment()

  const testimonials = testimonialsQuery.data ?? []
  const comments = commentsQuery.data ?? []

  async function handleTestimonialStatus(id: number, status: string) {
    setMessage('')
    setError('')
    try {
      await updateTestimonial.mutateAsync({ id, status })
      setMessage('Testimonial status updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleDeleteTestimonial(id: number) {
    if (!window.confirm(`Delete testimonial #${id}?`)) return
    setMessage('')
    setError('')
    try {
      await deleteTestimonial.mutateAsync(id)
      setMessage('Testimonial deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleDeleteComment(id: number) {
    if (!window.confirm(`Delete comment #${id}?`)) return
    setMessage('')
    setError('')
    try {
      await deleteComment.mutateAsync(id)
      setMessage('Comment deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Testimonials</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Approve testimonials before they appear on the public website.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Search title or testimonial…"
            value={testimonialSearch}
            onChange={(event) => setTestimonialSearch(event.target.value)}
          />
          <SearchSelect
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={testimonialFilterOptions}
            placeholder="All statuses"
            sheetTitle="Filter testimonials by status"
            searchPlaceholder="Search statuses…"
            ariaLabel="Filter testimonials by status"
          />
          <span className="muted">
            {testimonialsQuery.isLoading
              ? 'Loading…'
              : `${testimonials.length} testimonial${testimonials.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {testimonialsQuery.isLoading ? (
          <AdminLoading label="Loading testimonials…" />
        ) : testimonialsQuery.isError ? (
          <AdminError
            error={testimonialsQuery.error}
            onRetry={() => testimonialsQuery.refetch()}
            title="We could not load testimonials."
          />
        ) : testimonials.length === 0 ? (
          <AdminEmpty
            title="No testimonials found"
            description="Published and pending testimonials from customers appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Author</th>
                  <th>Rating</th>
                  <th>Testimonial</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {testimonials.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.authorName ?? 'User'}</strong>
                    </td>
                    <td>{'★'.repeat(item.rating)}</td>
                    <td className="cell-clip">
                      {item.title && <strong>{item.title} · </strong>}
                      {item.body}
                    </td>
                    <td>
                      <SearchSelect
                        value={item.status}
                        onValueChange={(next) =>
                          handleTestimonialStatus(item.id, next)
                        }
                        options={testimonialStatusOptions}
                        sheetTitle={`Status for testimonial #${item.id}`}
                        searchPlaceholder="Search statuses…"
                        ariaLabel={`Status for testimonial ${item.id}`}
                        className="sheet-select-compact"
                      />
                    </td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => handleDeleteTestimonial(item.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Comments</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Comments posted on businesses, packages, products and community
              pages.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Search comment text…"
            value={commentSearch}
            onChange={(event) => setCommentSearch(event.target.value)}
          />
          <SearchSelect
            value={targetFilter}
            onValueChange={setTargetFilter}
            options={commentTargetOptions}
            placeholder="All targets"
            sheetTitle="Filter comments by target"
            searchPlaceholder="Search targets…"
            ariaLabel="Filter comments by target"
          />
          <span className="muted">
            {commentsQuery.isLoading
              ? 'Loading…'
              : `${comments.length} comment${comments.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {commentsQuery.isLoading ? (
          <AdminLoading label="Loading comments…" />
        ) : commentsQuery.isError ? (
          <AdminError
            error={commentsQuery.error}
            onRetry={() => commentsQuery.refetch()}
            title="We could not load comments."
          />
        ) : comments.length === 0 ? (
          <AdminEmpty
            title="No comments found"
            description="Comments left by members on businesses, products and community pages appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Author</th>
                  <th>Target</th>
                  <th>Comment</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {comments.map((comment) => (
                  <tr key={comment.id}>
                    <td>
                      <strong>{comment.authorName ?? 'User'}</strong>
                    </td>
                    <td>
                      {comment.targetType}
                      {comment.targetId ? (
                        <div className="muted">{comment.targetId}</div>
                      ) : null}
                    </td>
                    <td className="cell-clip">{comment.body}</td>
                    <td>
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
