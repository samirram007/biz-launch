import { useEffect, useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { FormErrorSummary } from '../components/FormErrorSummary'
import { PageError, PageLoading } from '../components/QueryState'
import { RequireAuth } from '../components/RequireAuth'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  bookingSchema,
  collectBookingFieldErrors,
  type BookingFieldErrors,
} from '../lib/bookingSchemas'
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
  return (
    <RequireAuth>
      <BookContent />
    </RequireAuth>
  )
}

function BookContent() {
  const { user } = useAuth()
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
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({})

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name)
      setEmail((prev) => prev || user.email)
    }
  }, [user])

  useEffect(() => {
    if (search.package) setPackageId(search.package)
  }, [search.package])

  if (packagesQuery.isLoading) {
    return <PageLoading label="Loading packages…" />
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
    const result = bookingSchema.safeParse({
      package_id: packageId,
      full_name: fullName,
      email: email.trim(),
      phone: phone,
      business_name: businessName,
      city: city,
      notes: notes,
    })
    if (!result.success) {
      setFieldErrors(collectBookingFieldErrors(result.error))
      return
    }
    setFieldErrors({})
    try {
      const response = await createBooking.mutateAsync({
        package_id: result.data.package_id,
        full_name: result.data.full_name,
        email: result.data.email,
        phone: result.data.phone,
        business_name: result.data.business_name || undefined,
        city: result.data.city,
        notes: result.data.notes || undefined,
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
          <div className="form-success" role="status">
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
          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <FormErrorSummary
              items={[
                { id: 'booking-name', message: fieldErrors.full_name },
                { id: 'booking-email', message: fieldErrors.email },
                { id: 'booking-phone', message: fieldErrors.phone },
                { id: 'booking-city', message: fieldErrors.city },
                {
                  id: 'booking-package-fieldset',
                  message: fieldErrors.package_id,
                },
              ]
                .filter((item) => Boolean(item.message))
                .map((item) => ({
                  id: item.id,
                  message: item.message as string,
                }))}
            />
            <fieldset
              className="booking-package-fieldset"
              id="booking-package-fieldset"
            >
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

            {fieldErrors.package_id && (
              <p className="form-error" id="booking-package-error" role="alert">
                {fieldErrors.package_id}
              </p>
            )}
            <div className="form-row">
              <div
                className={`form-field ${
                  fieldErrors.full_name ? 'has-error' : ''
                }`}
              >
                <label htmlFor="booking-name">Full name</label>
                <input
                  id="booking-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                  aria-invalid={Boolean(fieldErrors.full_name)}
                  aria-describedby={
                    fieldErrors.full_name ? 'booking-name-error' : undefined
                  }
                />
                {fieldErrors.full_name && (
                  <p className="form-error" id="booking-name-error" role="alert">
                    {fieldErrors.full_name}
                  </p>
                )}
              </div>
              <div
                className={`form-field ${
                  fieldErrors.email ? 'has-error' : ''
                }`}
              >
                <label htmlFor="booking-email">Email</label>
                <input
                  id="booking-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'booking-email-error' : undefined
                  }
                />
                {fieldErrors.email && (
                  <p className="form-error" id="booking-email-error" role="alert">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>
            <div className="form-row">
              <div
                className={`form-field ${
                  fieldErrors.phone ? 'has-error' : ''
                }`}
              >
                <label htmlFor="booking-phone">Phone / WhatsApp</label>
                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+91 98765 43210"
                  required
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? 'booking-phone-error' : undefined
                  }
                />
                {fieldErrors.phone && (
                  <p className="form-error" id="booking-phone-error" role="alert">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
              <div
                className={`form-field ${fieldErrors.city ? 'has-error' : ''}`}
              >
                <label htmlFor="booking-city">City</label>
                <input
                  id="booking-city"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  required
                  aria-invalid={Boolean(fieldErrors.city)}
                  aria-describedby={
                    fieldErrors.city ? 'booking-city-error' : undefined
                  }
                />
                {fieldErrors.city && (
                  <p className="form-error" id="booking-city-error" role="alert">
                    {fieldErrors.city}
                  </p>
                )}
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
