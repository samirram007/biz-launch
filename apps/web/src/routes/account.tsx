import { Link, createFileRoute } from '@tanstack/react-router'
import { CalendarDays, FileText, MessageSquare, Star } from 'lucide-react'
import { ChangePasswordForm, ProfileForm } from '../components/AccountForms'
import { MyJobApplications } from '../components/MyJobApplications'
import { PageError } from '../components/QueryState'
import { RequireAuth } from '../components/RequireAuth'
import { SkeletonRows } from '../components/Skeleton'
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

function bookingNextStep(status: string): string {
  switch (status) {
    case 'pending':
      return 'Next step: we will call you on WhatsApp to confirm your free launch call.'
    case 'confirmed':
      return 'Next step: your consultant will call you at the agreed time.'
    case 'completed':
      return 'Done. Your documents and takeaway notes are in your Document Vault.'
    case 'cancelled':
      return 'This booking was cancelled. You can book again any time.'
    default:
      return ''
  }
}

function AccountPage() {
  return (
    <RequireAuth>
      <AccountContent />
    </RequireAuth>
  )
}

function AccountContent() {
  const { user, logout } = useAuth()
  const bookingsQuery = useBookings(Boolean(user))
  const testimonialsQuery = useMyTestimonials(Boolean(user))
  const cancelBooking = useCancelBooking()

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
          <span className="eyebrow">Account overview</span>
          <h1>Hello, {user?.name}</h1>
          <p className="account-email">{user?.email}</p>
          <div className="account-header-actions">
            <Link to="/book" className="btn btn-primary">
              <CalendarDays size={18} aria-hidden="true" />
              Book a package
            </Link>
            <Link to="/documents" className="btn btn-ghost">
              <FileText size={18} aria-hidden="true" />
              My documents
            </Link>
            <Link to="/community" className="btn btn-ghost">
              Community
            </Link>
            <button
              type="button"
              className="btn btn-ghost account-signout"
              onClick={() => void logout()}
            >
              Sign out
            </button>
          </div>
        </section>

        <nav className="account-nav" aria-label="Account sections">
          <a href="#profile">Profile</a>
          <a href="#security">Security</a>
          <a href="#bookings">Bookings</a>
          <a href="#job-applications">Job applications</a>
          <a href="#testimonials">Testimonials</a>
          <Link to="/documents">Documents</Link>
        </nav>

        <ProfileForm />
        <ChangePasswordForm />

        <section className="account-card" id="bookings">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Bookings</span>
              <h2>My package bookings</h2>
            </div>
            <Link to="/book" className="btn btn-primary">
              + New booking
            </Link>
          </div>

          {cancelBooking.isError && (
            <p className="form-error" role="alert">
              {getApiErrorMessage(cancelBooking.error)}
            </p>
          )}
          {bookingsQuery.isLoading ? (
            <SkeletonRows count={2} label="Loading bookings…" />
          ) : bookingsQuery.isError ? (
            <PageError
              embedded
              error={bookingsQuery.error}
              onRetry={() => bookingsQuery.refetch()}
              title="We could not load your bookings."
            />
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <h3>No bookings yet</h3>
              <p>
                Choose a plan and book a free launch call. Nothing to pay until
                you approve a fixed quote.
              </p>
              <Link to="/packages" className="btn btn-primary">
                See plans
              </Link>
            </div>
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
                    {bookingNextStep(booking.status) && (
                      <p
                        className={`booking-next ${
                          booking.status === 'cancelled' ? 'is-cancelled' : ''
                        }`}
                      >
                        {bookingNextStep(booking.status)}
                      </p>
                    )}
                  </div>
                  {booking.status === 'pending' && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Cancel your booking for ${booking.packageName}?`,
                          )
                        ) {
                          cancelBooking.mutate(booking.id)
                        }
                      }}
                      disabled={cancelBooking.isPending}
                    >
                      Cancel booking
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <MyJobApplications enabled={Boolean(user)} />

        <section className="account-card" id="testimonials">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Testimonials</span>
              <h2>My testimonials</h2>
            </div>
            <Link to="/testimonials" className="btn btn-ghost">
              <MessageSquare size={18} aria-hidden="true" />
              Write a testimonial
            </Link>
          </div>
          {testimonialsQuery.isLoading ? (
            <SkeletonRows count={2} label="Loading testimonials…" />
          ) : testimonialsQuery.isError ? (
            <PageError
              embedded
              error={testimonialsQuery.error}
              onRetry={() => testimonialsQuery.refetch()}
              title="We could not load your testimonials."
            />
          ) : testimonials.length === 0 ? (
            <p className="result-count">
              <Star size={14} aria-hidden="true" /> You have not written a
              testimonial yet.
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
                    <p
                      className="account-muted"
                      aria-label={`${item.rating} out of 5 stars`}
                    >
                      {'★'.repeat(item.rating)}
                    </p>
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
