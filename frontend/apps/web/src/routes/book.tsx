import { useEffect, useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { PageError } from '../components/QueryState'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCreateBooking } from '../lib/community'
import { usePackages } from '../lib/queries'
import { Seo } from '../lib/seo'

interface BookSearch {
  package?: string
}

export const Route = createFileRoute('/book')({
  validateSearch: (search: Record<string, unknown>): BookSearch => ({
    package: typeof search.package === 'string' ? search.package : undefined,
  }),
  component: BookPage,
})

function BookPage() {
  const { user, loading } = useAuth()
  const search = Route.useSearch()
  const packagesQuery = usePackages()
  const createBooking = useCreateBooking()

  const [packageId, setPackageId] = useState(search.package ?? '')
  const [fullName, setFullName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState('')
  const [businessName, setBusinessName] = useState('')
  const [city, setCity] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name)
      setEmail((prev) => prev || user.email)
    }
  }, [user])

  useEffect(() => {
    if (search.package) setPackageId(search.package)
  }, [search.package])

  if (loading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading…</h3>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container page">
        <Seo
          title="Book a package"
          description="Sign in to book a BizLaunch package and start your business launch call."
          path="/book"
          robots="noindex, nofollow"
        />
        <div className="book-page">
          <div className="page-head">
            <h1>Book your package</h1>
            <p>
              Sign in first so we can save your booking and show it in your
              account.
            </p>
          </div>
          <div className="auth-page">
            <AuthPanel title="Sign in to book a package" />
          </div>
        </div>
      </div>
    )
  }

  if (packagesQuery.isLoading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading packages…</h3>
        </div>
      </div>
    )
  }

  if (packagesQuery.isError) {
    return (
      <PageError
        error={packagesQuery.error}
        onRetry={() => packagesQuery.refetch()}
        title="We could not load the packages."
      />
    )
  }

  const packages = packagesQuery.data ?? []
  const selectedPackage = packages.find((item) => item.id === packageId)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!packageId) {
      setError('Choose a package to book.')
      return
    }
    try {
      const response = await createBooking.mutateAsync({
        package_id: packageId,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        business_name: businessName.trim() || undefined,
        city: city.trim(),
        notes: notes.trim() || undefined,
      })
      setSuccess(
        response.message ??
          'Booking received. Our team will contact you soon.',
      )
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="container page">
      <Seo
        title="Book a package"
        description="Book a BizLaunch package and request a free launch call."
        path="/book"
        robots="noindex, nofollow"
      />
      <div className="book-page">
        <div className="page-head">
          <span className="eyebrow">Book a package</span>
          <h1>Start with the right package</h1>
          <p>
            Pick a package, share your details and our team will contact you to
            confirm the scope and quote.
          </p>
        </div>

        {success ? (
          <div className="form-success">
            <h3>Booking confirmed as pending</h3>
            <p>{success}</p>
            <div className="account-actions">
              <Link to="/account" className="btn btn-primary">
                View my bookings
              </Link>
              <Link to="/community" className="btn btn-ghost">
                Explore community
              </Link>
            </div>
          </div>
        ) : (
          <form className="booking-form" onSubmit={handleSubmit}>
            <fieldset className="booking-package-fieldset">
              <legend>Choose a package</legend>
              <div className="booking-package-options">
                {packages.map((pkg) => (
                  <button
                    type="button"
                    key={pkg.id}
                    className={`booking-package-option ${
                      packageId === pkg.id ? 'is-selected' : ''
                    }`}
                    onClick={() => setPackageId(pkg.id)}
                    aria-pressed={packageId === pkg.id}
                  >
                    <span className="booking-package-emoji" aria-hidden="true">
                      {pkg.emoji}
                    </span>
                    <strong>{pkg.name}</strong>
                    <small>
                      {pkg.price} · {pkg.billing}
                    </small>
                  </button>
                ))}
              </div>
              {selectedPackage && (
                <p className="form-note">{selectedPackage.summary}</p>
              )}
            </fieldset>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="booking-name">Full name</label>
                <input
                  id="booking-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="booking-email">Email</label>
                <input
                  id="booking-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="booking-phone">Phone / WhatsApp</label>
                <input
                  id="booking-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="booking-city">City</label>
                <input
                  id="booking-city"
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="booking-business">Business name (optional)</label>
              <input
                id="booking-business"
                type="text"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                placeholder="Not registered yet? Leave blank."
              />
            </div>
            <div className="form-field">
              <label htmlFor="booking-notes">Notes for our team</label>
              <textarea
                id="booking-notes"
                rows={4}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Tell us about your idea, timeline or questions."
              />
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createBooking.isPending || !packageId}
            >
              {createBooking.isPending ? 'Booking…' : 'Confirm booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
