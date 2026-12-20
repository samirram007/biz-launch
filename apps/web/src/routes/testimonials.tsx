import { useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { PageError } from '../components/QueryState'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  useMyTestimonials,
  useSubmitTestimonial,
  useTestimonials,
} from '../lib/community'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/testimonials')({
  component: TestimonialsPage,
})

function Stars({ rating }: { rating: number }) {
  return (
    <span className="testimonial-stars" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(rating)}
      <span className="testimonial-stars-empty">{'☆'.repeat(5 - rating)}</span>
    </span>
  )
}

function TestimonialsPage() {
  const { user, loading } = useAuth()
  const testimonialsQuery = useTestimonials()
  const mineQuery = useMyTestimonials(Boolean(user))
  const submitTestimonial = useSubmitTestimonial()

  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const testimonials = testimonialsQuery.data ?? []
  const mine = mineQuery.data ?? []

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const response = await submitTestimonial.mutateAsync({
        rating,
        title: title.trim() || undefined,
        body: body.trim(),
      })
      setMessage(
        response.message ??
          'Thanks! Your testimonial is waiting for approval.',
      )
      setTitle('')
      setBody('')
      setRating(5)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="container page">
      <Seo
        title="Customer testimonials and reviews"
        description="Read what business owners say about BizLaunch packages, support and launch experience. Share your own testimonial."
        path="/testimonials"
      />
      <div className="page-head">
        <span className="eyebrow">Testimonials</span>
        <h1>What owners say about BizLaunch</h1>
        <p>
          Honest notes from founders who used our packages and support. Sign in
          to add your own testimonial.
        </p>
      </div>

      <section aria-labelledby="testimonials-list-heading">
        <h2 id="testimonials-list-heading" className="sub-heading">
          Published testimonials
        </h2>
        {testimonialsQuery.isLoading ? (
          <p className="result-count">Loading testimonials…</p>
        ) : testimonialsQuery.isError ? (
          <PageError
            error={testimonialsQuery.error}
            onRetry={() => testimonialsQuery.refetch()}
            title="We could not load testimonials."
          />
        ) : testimonials.length === 0 ? (
          <p className="result-count">
            No approved testimonials yet. Be the first to share your story.
          </p>
        ) : (
          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <article className="testimonial-card" key={item.id}>
                <Stars rating={item.rating} />
                {item.title && <h3>{item.title}</h3>}
                <p>{item.body}</p>
                <footer>
                  <strong>{item.authorName ?? 'BizLaunch member'}</strong>
                  {item.createdAt && (
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  )}
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="testimonial-write" aria-labelledby="write-testimonial-heading">
        <div className="section-heading">
          <span className="eyebrow">Share your experience</span>
          <h2 id="write-testimonial-heading">Write a testimonial</h2>
          <p>
            Your testimonial goes to our team for approval before it appears on
            this page.
          </p>
        </div>

        {loading ? (
          <p className="result-count">Checking your session…</p>
        ) : user ? (
          <div className="testimonial-write-grid">
            <form className="testimonial-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="testimonial-rating">Rating</label>
                <div className="testimonial-rating-picker" role="group" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={value <= rating ? 'is-active' : ''}
                      onClick={() => setRating(value)}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      aria-pressed={value === rating}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="testimonial-title">Title (optional)</label>
                <input
                  id="testimonial-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={160}
                  placeholder="Smooth launch in 21 days"
                />
              </div>
              <div className="form-field">
                <label htmlFor="testimonial-body">Your experience</label>
                <textarea
                  id="testimonial-body"
                  rows={5}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  required
                  minLength={10}
                  maxLength={3000}
                  placeholder="What did we help you with, and how did it go?"
                />
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              {message && <p className="form-note">{message}</p>}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitTestimonial.isPending || body.trim().length < 10}
              >
                {submitTestimonial.isPending ? 'Sending…' : 'Submit testimonial'}
              </button>
            </form>

            <div className="testimonial-mine">
              <h3>Your testimonials</h3>
              {mine.length === 0 ? (
                <p className="result-count">You have not written one yet.</p>
              ) : (
                mine.map((item) => (
                  <article className="testimonial-mini" key={item.id}>
                    <div className="account-item-head">
                      <strong>{item.title || 'Testimonial'}</strong>
                      <span className={`booking-status is-${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                    <p>{item.body}</p>
                  </article>
                ))
              )}
              <Link to="/account" className="text-link">
                Go to your account →
              </Link>
            </div>
          </div>
        ) : (
          <div className="auth-page">
            <AuthPanel title="Sign in to write a testimonial" />
          </div>
        )}
      </section>
    </div>
  )
}
