import { useState, type FormEvent } from 'react'
import { supportRequestSchema, type SupportRequest } from '../data/schemas'
import { useSubmitSupportRequest } from '../lib/queries'
import { getApiErrorMessage } from '../lib/api'

const topicOptions: Array<{
  value: SupportRequest['topic']
  label: string
}> = [
  { value: 'setup', label: 'Company / GST setup' },
  { value: 'compliance', label: 'Accounting & compliance' },
  { value: 'website-crm', label: 'Website, CRM or ERP' },
  { value: 'pricing', label: 'Plans & billing' },
  { value: 'existing-order', label: 'An existing order' },
  { value: 'other', label: 'Something else' },
]

const emptyRequest: SupportRequest = {
  name: '',
  email: '',
  topic: 'setup',
  message: '',
}

type FieldErrors = Partial<Record<keyof SupportRequest, string>>

export function SupportForm() {
  const mutation = useSubmitSupportRequest()
  const [values, setValues] = useState<SupportRequest>(emptyRequest)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitted, setSubmitted] = useState(false)

  function updateField<K extends keyof SupportRequest>(
    key: K,
    value: SupportRequest[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = supportRequestSchema.safeParse(values)
    if (!result.success) {
      const nextErrors: FieldErrors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (
          typeof field === 'string' &&
          field in values &&
          !nextErrors[field as keyof SupportRequest]
        ) {
          nextErrors[field as keyof SupportRequest] = issue.message
        }
      }
      setErrors(nextErrors)
      return
    }
    setErrors({})
    mutation.mutate(result.data, {
      onSuccess: () => setSubmitted(true),
    })
  }

  function resetForm() {
    setValues(emptyRequest)
    setErrors({})
    setSubmitted(false)
    mutation.reset()
  }

  if (submitted) {
    const firstName = values.name.trim().split(/\s+/)[0] || 'there'
    return (
      <div className="form-success" role="status">
        <h3>Thanks, {firstName} — your question is noted.</h3>
        <p>
          Our team has received it. A consultant picks it up on the same working
          day (Mon–Sat, 9 AM – 8 PM IST) and replies on your chat thread.
        </p>
        <button type="button" className="btn btn-ghost" onClick={resetForm}>
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form className="support-form" onSubmit={handleSubmit} noValidate>
      <h3>Send us your question</h3>

      {mutation.isError && (
        <p className="form-error" role="alert">
          {getApiErrorMessage(mutation.error)}
        </p>
      )}

      <div className="form-row">
        <div className={`form-field ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="support-name">Your name</label>
          <input
            id="support-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Anita Sharma"
            value={values.name}
            onChange={(event) => updateField('name', event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'support-name-error' : undefined}
          />
          {errors.name && (
            <span className="form-error" id="support-name-error" role="alert">
              {errors.name}
            </span>
          )}
        </div>

        <div className={`form-field ${errors.email ? 'has-error' : ''}`}>
          <label htmlFor="support-email">Email</label>
          <input
            id="support-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@business.in"
            value={values.email}
            onChange={(event) => updateField('email', event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'support-email-error' : undefined}
          />
          {errors.email && (
            <span className="form-error" id="support-email-error" role="alert">
              {errors.email}
            </span>
          )}
        </div>
      </div>

      <div className={`form-field ${errors.topic ? 'has-error' : ''}`}>
        <label htmlFor="support-topic">What is this about?</label>
        <select
          id="support-topic"
          name="topic"
          value={values.topic}
          onChange={(event) =>
            updateField('topic', event.target.value as SupportRequest['topic'])
          }
        >
          {topicOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.topic && (
          <span className="form-error" role="alert">
            {errors.topic}
          </span>
        )}
      </div>

      <div className={`form-field ${errors.message ? 'has-error' : ''}`}>
        <label htmlFor="support-message">Your question</label>
        <textarea
          id="support-message"
          name="message"
          rows={4}
          placeholder="Tell us about your business and what you need help with…"
          value={values.message}
          onChange={(event) => updateField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? 'support-message-error' : undefined
          }
        />
        {errors.message && (
          <span
            className="form-error"
            id="support-message-error"
            role="alert"
          >
            {errors.message}
          </span>
        )}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Sending…' : 'Send message'}
        </button>
        <span className="form-note">
          Your question goes straight to our support desk. A consultant replies
          the same working day.
        </span>
      </div>
    </form>
  )
}
