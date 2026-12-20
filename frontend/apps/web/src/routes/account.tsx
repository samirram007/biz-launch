import { Link, createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  useBookings,
  useCancelBooking,
  useMyTestimonials,
} from '../lib/community'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/account')({
  component: AccountPage,
})

function AccountPage() {
  const { user, loading, logout } = useAuth()
  const bookingsQuery = useBookings(Boolean(user))
  const testimonialsQuery = useMyTestimonials(Boolean(user))
  const cancelBooking = useCancelBooking()

  if (loading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading your account…</h3>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container page">
        <Seo
          title="Your account"
          description="Sign in to manage package bookings, testimonials and shared documents."
          path="/account"
          robots="noindex, nofollow"
        />
        <div className="auth-page">
          <AuthPanel title="Sign in to your account" />
        </div>
      </div>
    )
  }

  const bookings = bookingsQuery.data ?? []
  const testimonials = testimonialsQuery.data ?? []

  return (
    <div className="container page">
      <Seo
        title="Your account"
        description="Manage your BizLaunch package bookings, testimonials and community activity."
        path="/account"
        robots="noindex, nofollow"
      />

      <div className="account-layout">
        <section className="account-card account-profile">
          <span className="eyebrow">Account</span>
          <h1>Hello, {user.name}</h1>
          <p className="account-email">{user.email}</p>
          <div className="account-actions">
            <Link to="/book" className="btn btn-primary">
              Book a package
            </Link>
            <Link to="/community" className="btn btn-ghost">
              Community documents
            </Link>
            <button type="button" className="btn btn-ghost" onClick={() => void logout()}>
              Sign out
            </button>
          </div>
        </section>

        <section className="account-card">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Bookings</span>
              <h2>My package bookings</h2>
            </div>
            <Link to="/book" className="btn btn-primary">
              + New booking
            </Link>
          </div>

          {bookingsQuery.isLoading ? (
            <p className="result-count">Loading bookings…</p>
          ) : bookingsQuery.isError ? (
            <p className="form-error">{getApiErrorMessage(bookingsQuery.error)}</p>
          ) : bookings.length === 0 ? (
            <p className="result-count">
              You have no bookings yet. Choose a plan and book a free launch
              call.
            </p>
          ) : (
            <div className="account-list">
              {bookings.map((booking) => (
                <article className="account-item" key={booking.id}>
                  <div>
                    <div className="account-item-head">
                      <strong>{booking.packageName}</strong>
                      <span className={`booking-status is-${booking.status}`}>
                        {booking.status}
                      </span>
                    </div>
                    <p>
                      {booking.package?.price
                        ? `${booking.package.price} · ${booking.package.billing}`
                        : `Package: ${booking.packageName}`}
                    </p>
                    <p className="account-muted">
                      Contact: {booking.fullName} · {booking.phone} ·{' '}
                      {booking.city}
                      {booking.businessName ? ` · ${booking.businessName}` : ''}
                    </p>
                    {booking.notes && (
                      <p className="account-muted">Notes: {booking.notes}</p>
                    )}
                    {booking.createdAt && (
                      <p className="account-muted">
                        Booked {new Date(booking.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                  {booking.status === 'pending' && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={cancelBooking.isPending}
                      onClick={() => {
                        if (window.confirm('Cancel this booking?')) {
                          void cancelBooking.mutateAsync(booking.id)
                        }
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="account-card">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Testimonials</span>
              <h2>My testimonials</h2>
            </div>
            <Link to="/testimonials" className="btn btn-ghost">
              Write a testimonial
            </Link>
          </div>
          {testimonialsQuery.isLoading ? (
            <p className="result-count">Loading testimonials…</p>
          ) : testimonials.length === 0 ? (
            <p className="result-count">
              You have not written a testimonial yet.
            </p>
          ) : (
            <div className="account-list">
              {testimonials.map((item) => (
                <article className="account-item" key={item.id}>
                  <div>
                    <div className="account-item-head">
                      <strong>{item.title || 'Testimonial'}</strong>
                      <span className={`booking-status is-${item.status}`}>
                        {item.status}
                      </span>
                    </div>
                    <p>{item.body}</p>
                    <p className="account-muted">{'★'.repeat(item.rating)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
