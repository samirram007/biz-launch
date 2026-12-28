import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { AxiosError } from 'axios'
import { jobApplicationSchema } from '../data/schemas'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useApplyForJob, type JobDetail } from '../lib/careers'
import { FormErrorSummary } from './FormErrorSummary'

const emptyValues = {
  name: '',
  email: '',
  phone: '',
  city: '',
  experience_years: '',
  notice_period_days: '',
  portfolio_url: '',
  cover_note: '',
  resume: null as File | null,
  consent: false,
}

type Values = typeof emptyValues
type Field = keyof Values
type Errors = Partial<Record<Field, string>>

const fieldOrder = Object.keys(emptyValues) as Field[]

function fileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function focusFirstError(errors: Errors) {
  const first = fieldOrder.find((field) => errors[field])
  if (!first) return
  // Wait until the messages are on the page, so nothing shifts afterwards.
  requestAnimationFrame(() => {
    const element = document.getElementById(`job-${first}`)
    element?.focus({ preventScroll: true })
    element?.scrollIntoView({ block: 'center' })
  })
}

export function JobApplicationForm({ job }: { job: JobDetail }) {
  const { user } = useAuth()
  const apply = useApplyForJob(job.slug)
  const [values, setValues] = useState<Values>(emptyValues)
  const [errors, setErrors] = useState<Errors>({})
  const [website, setWebsite] = useState('')
  const sending = useRef(false)
  const successRef = useRef<HTMLHeadingElement>(null)

  // Fill in what we already know about a signed-in user, without overwriting.
  useEffect(() => {
    if (!user) return
    setValues((prev) => ({
      ...prev,
      name: prev.name || user.name,
      email: prev.email || user.email,
    }))
  }, [user])

  useEffect(() => {
    if (apply.isSuccess) successRef.current?.focus()
  }, [apply.isSuccess])

  function update<K extends Field>(key: K, value: Values[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return

    const result = jobApplicationSchema.safeParse(values)
    if (!result.success) {
      const next: Errors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as Field
        next[field] ??= issue.message
      }
      setErrors(next)
      focusFirstError(next)
      return
    }

    setErrors({})
    sending.current = true
    apply.mutate(
      { values: result.data, website },
      {
        onError: (error) => {
          const fields =
            error instanceof AxiosError
              ? (error.response?.data as { errors?: Record<string, string[]> })
                  ?.errors
              : undefined
          if (!fields) return
          const next: Errors = {}
          for (const field of fieldOrder) {
            if (fields[field]?.[0]) next[field] = fields[field][0]
          }
          setErrors(next)
          focusFirstError(next)
        },
        onSettled: () => {
          sending.current = false
        },
      },
    )
  }

  if (apply.isSuccess) {
    return (
      <div className="cr-sent" role="status">
        <h2 id="apply-title" tabIndex={-1} ref={successRef}>
          Application sent.
        </h2>
        <p>Your reference for {job.title} is:</p>
        <p className="cr-reference">{apply.data.reference}</p>
        <p>Keep it in case you need to contact us about this application.</p>
        {user ? (
          <Link to="/account" hash="job-applications" className="btn btn-primary">
            Track your application
          </Link>
        ) : (
          <Link to="/careers" className="btn btn-ghost">
            See other jobs
          </Link>
        )}
      </div>
    )
  }

  const summary = fieldOrder
    .filter((field) => errors[field])
    .map((field) => ({ id: `job-${field}`, message: errors[field] as string }))

  function control(field: Field, hint?: boolean) {
    return {
      id: `job-${field}`,
      name: field,
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby':
        [hint && `job-${field}-hint`, errors[field] && `job-${field}-error`]
          .filter(Boolean)
          .join(' ') || undefined,
    }
  }

  return (
    <form className="cr-form" onSubmit={handleSubmit} noValidate>
      <h2 id="apply-title">Apply for this job</h2>

      <FormErrorSummary items={summary} />
      {apply.isError && summary.length === 0 && (
        <p className="form-error cr-send-error" role="alert">
          {getApiErrorMessage(apply.error)} Your details are still here.
        </p>
      )}

      <FormField field="name" label="Full name" error={errors.name}>
        <input
          {...control('name')}
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(event) => update('name', event.target.value)}
        />
      </FormField>
      <FormField field="email" label="Email" error={errors.email}>
        <input
          {...control('email')}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={(event) => update('email', event.target.value)}
        />
      </FormField>
      <div className="form-row">
        <FormField field="phone" label="Phone" error={errors.phone}>
          <input
            {...control('phone')}
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => update('phone', event.target.value)}
          />
        </FormField>
        <FormField field="city" label="City" error={errors.city}>
          <input
            {...control('city')}
            type="text"
            autoComplete="address-level2"
            value={values.city}
            onChange={(event) => update('city', event.target.value)}
          />
        </FormField>
      </div>
      <div className="form-row">
        <FormField
          field="experience_years"
          label="Experience (years)"
          error={errors.experience_years}
        >
          <input
            {...control('experience_years')}
            type="text"
            inputMode="numeric"
            value={values.experience_years}
            onChange={(event) => update('experience_years', event.target.value)}
          />
        </FormField>
        <FormField
          field="notice_period_days"
          label="Notice days (optional)"
          error={errors.notice_period_days}
        >
          <input
            {...control('notice_period_days')}
            type="text"
            inputMode="numeric"
            value={values.notice_period_days}
            onChange={(event) =>
              update('notice_period_days', event.target.value)
            }
          />
        </FormField>
      </div>

      <FormField
        field="resume"
        label="Resume"
        hint="PDF, DOC or DOCX, up to 5 MB"
        error={errors.resume}
      >
        <input
          {...control('resume', true)}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(event) => update('resume', event.target.files?.[0] ?? null)}
        />
        {values.resume && (
          <span className="cr-file">
            {values.resume.name} ({fileSize(values.resume.size)})
          </span>
        )}
      </FormField>

      <FormField
        field="portfolio_url"
        label="Portfolio or LinkedIn link (optional)"
        error={errors.portfolio_url}
      >
        <input
          {...control('portfolio_url')}
          type="url"
          placeholder="https://"
          value={values.portfolio_url}
          onChange={(event) => update('portfolio_url', event.target.value.trim())}
        />
      </FormField>
      <FormField
        field="cover_note"
        label="Why this role? (optional)"
        error={errors.cover_note}
      >
        <textarea
          {...control('cover_note')}
          rows={4}
          value={values.cover_note}
          onChange={(event) => update('cover_note', event.target.value)}
        />
      </FormField>

      {/* Hidden from people. Bots that fill it in are rejected by the API. */}
      <div className="cr-trap" aria-hidden="true">
        <label htmlFor="job-website">Leave this empty</label>
        <input
          id="job-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <div className={`cr-consent ${errors.consent ? 'has-error' : ''}`}>
        <input
          {...control('consent')}
          type="checkbox"
          checked={values.consent}
          onChange={(event) => update('consent', event.target.checked)}
        />
        <label htmlFor="job-consent">
          BizLaunch may store my details and resume, and use them to review this
          application and contact me about it.
        </label>
        {errors.consent && (
          <span className="form-error" id="job-consent-error">
            {errors.consent}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-block"
        disabled={apply.isPending}
      >
        {apply.isPending ? 'Sending…' : 'Send application'}
      </button>
    </form>
  )
}

function FormField({
  field,
  label,
  hint,
  error,
  children,
}: {
  field: Field
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={`job-${field}`}>{label}</label>
      {hint && (
        <span className="cr-hint" id={`job-${field}-hint`}>
          {hint}
        </span>
      )}
      {children}
      {error && (
        <span className="form-error" id={`job-${field}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}
