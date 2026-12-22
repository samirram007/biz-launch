import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useDemoAdmin, useSaveDemo } from '../lib/queries'
import { AdminError, AdminLoading } from '../components/States'

const textFields: Array<{ key: string; label: string; textarea?: boolean }> = [
  { key: 'name', label: 'Project name' },
  { key: 'owner', label: 'Owner label' },
  { key: 'consultant', label: 'Consultant label' },
  { key: 'package', label: 'Package label' },
  { key: 'promise', label: 'Promise', textarea: true },
  { key: 'launch_by', label: 'Launch by' },
]

const jsonFields: Array<{ key: string; label: string; hint: string }> = [
  {
    key: 'steps',
    label: 'Steps',
    hint: 'Array of { id, title, when, ownerMinutes, ownerAction, background, consultant, checklist, nudge }',
  },
  {
    key: 'documents',
    label: 'Documents',
    hint: 'Array of { id, name, kind, status, note }',
  },
  {
    key: 'messages',
    label: 'Messages',
    hint: 'Array of { id, from, text, time }',
  },
]

export function DemoPage() {
  const query = useDemoAdmin()

  if (query.isLoading) {
    return (
      <div className="card">
        <AdminLoading label="Loading demo project…" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <AdminError
        error={query.error}
        onRetry={() => query.refetch()}
        title="We could not load the demo project."
      />
    )
  }

  return <DemoForm initial={query.data ?? {}} />
}

function DemoForm({ initial }: { initial: Record<string, unknown> }) {
  const save = useSaveDemo()
  const [values, setValues] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {}
    for (const field of textFields) {
      next[field.key] = String(initial[field.key] ?? '')
    }
    next.initial_done = String(initial.initial_done ?? 0)
    for (const field of jsonFields) {
      next[field.key] = JSON.stringify(initial[field.key] ?? [], null, 2)
    }
    return next
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    const payload: Record<string, unknown> = {}

    for (const field of textFields) {
      payload[field.key] = values[field.key] ?? ''
    }
    payload.initial_done = Number(values.initial_done ?? 0)

    for (const field of jsonFields) {
      try {
        payload[field.key] = JSON.parse(values[field.key] ?? '[]')
      } catch {
        setError(`${field.label} is not valid JSON.`)
        return
      }
    }

    try {
      await save.mutateAsync(payload)
      setMessage('Demo project saved.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="section-title">
        <div>
          <h2>Dashboard demo project</h2>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            Controls the sample project, steps, document vault and chat shown on
            the public demo page.
          </p>
        </div>
      </div>

      {error && (
        <div className="notice is-error" role="alert">
          {error}
        </div>
      )}
      {message && <div className="notice is-success">{message}</div>}

      <div className="form-grid">
        {textFields.map((field) => (
          <div
            className={`field ${field.textarea ? 'is-wide' : ''}`}
            key={field.key}
          >
            <label htmlFor={`demo-${field.key}`}>{field.label}</label>
            {field.textarea ? (
              <textarea
                id={`demo-${field.key}`}
                className="short"
                value={values[field.key] ?? ''}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.key]: event.target.value,
                  }))
                }
              />
            ) : (
              <input
                id={`demo-${field.key}`}
                type="text"
                value={values[field.key] ?? ''}
                onChange={(event) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.key]: event.target.value,
                  }))
                }
              />
            )}
          </div>
        ))}

        <div className="field">
          <label htmlFor="demo-initial-done">Initial completed steps</label>
          <input
            id="demo-initial-done"
            type="number"
            min={0}
            value={values.initial_done ?? '0'}
            onChange={(event) =>
              setValues((prev) => ({
                ...prev,
                initial_done: event.target.value,
              }))
            }
          />
        </div>

        {jsonFields.map((field) => (
          <div className="field is-wide" key={field.key}>
            <label htmlFor={`demo-${field.key}`}>
              {field.label} <span className="hint">({field.hint})</span>
            </label>
            <textarea
              id={`demo-${field.key}`}
              value={values[field.key] ?? ''}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [field.key]: event.target.value,
                }))
              }
              style={{ minHeight: 150 }}
            />
          </div>
        ))}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={save.isPending}
        >
          {save.isPending ? 'Saving…' : 'Save demo project'}
        </button>
      </div>
    </form>
  )
}
