import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useOperationsAdmin, useSaveOperations } from '../lib/queries'
import { AdminError, AdminLoading } from '../components/States'

const sections: Array<{ key: string; label: string; hint: string }> = [
  { key: 'promise', label: 'Promise stats', hint: 'Array of { value, label }' },
  {
    key: 'transparency',
    label: 'Transparency board',
    hint: 'Array of { area, emoji, transparency, priority }',
  },
  {
    key: 'research_tracks',
    label: 'Research tracks',
    hint: 'Array of { id, title, emoji, method, sample, questions, status, progress }',
  },
  {
    key: 'business_types',
    label: 'Business type maps',
    hint: 'Array of { id, name, emoji, timeline, ownerEffort, build, operate, takeover }',
  },
  {
    key: 'operation_steps',
    label: 'Operation steps',
    hint: 'Array of { step, title, owner, system, output, cadence }',
  },
  {
    key: 'rhythms',
    label: 'Rhythms',
    hint: 'Array of { cadence, title, items }',
  },
  {
    key: 'benchmarks',
    label: 'Benchmarks',
    hint: 'Array of { task, days, ownerEffort }',
  },
]

export function OperationsPage() {
  const query = useOperationsAdmin()

  if (query.isLoading) {
    return (
      <div className="card">
        <AdminLoading label="Loading operations playbook…" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <AdminError
        error={query.error}
        onRetry={() => query.refetch()}
        title="We could not load the operations playbook."
      />
    )
  }

  return <OperationsForm initial={query.data ?? {}} />
}

function OperationsForm({ initial }: { initial: Record<string, unknown> }) {
  const save = useSaveOperations()
  const [values, setValues] = useState<Record<string, string>>(() => {
    const next: Record<string, string> = {}
    for (const section of sections) {
      next[section.key] = JSON.stringify(initial[section.key] ?? [], null, 2)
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

    for (const section of sections) {
      try {
        payload[section.key] = JSON.parse(values[section.key] ?? '[]')
      } catch {
        setError(`${section.label} is not valid JSON.`)
        return
      }
    }

    try {
      await save.mutateAsync(payload)
      setMessage('Operations playbook saved.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="section-title">
        <div>
          <h2>How we work playbook</h2>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            Edit each JSON block shown on the public “How we work” page.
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
        {sections.map((section) => (
          <div className="field is-wide" key={section.key}>
            <label htmlFor={`ops-${section.key}`}>
              {section.label} <span className="hint">({section.hint})</span>
            </label>
            <textarea
              id={`ops-${section.key}`}
              value={values[section.key] ?? ''}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [section.key]: event.target.value,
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
          {save.isPending ? 'Saving…' : 'Save playbook'}
        </button>
      </div>
    </form>
  )
}
