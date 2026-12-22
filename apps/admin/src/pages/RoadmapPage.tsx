import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../lib/api'
import {
  useDeletePhase,
  useRoadmapAdmin,
  useSavePhase,
} from '../lib/queries'
import type { RoadmapMilestoneAdmin, RoadmapPhaseAdmin } from '../lib/types'
import { AdminError, AdminLoading } from '../components/States'

export function RoadmapPage() {
  const query = useRoadmapAdmin()
  const deletePhase = useDeletePhase()
  const [editing, setEditing] = useState<RoadmapPhaseAdmin | 'new' | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleDelete(phase: RoadmapPhaseAdmin) {
    if (!window.confirm(`Delete phase "${phase.title}" and its milestones?`)) {
      return
    }
    setMessage('')
    setError('')
    try {
      await deletePhase.mutateAsync(phase.id)
      if (editing !== 'new' && editing?.id === phase.id) setEditing(null)
      setMessage('Phase deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  if (query.isLoading) {
    return (
      <div className="card">
        <AdminLoading label="Loading roadmap…" />
      </div>
    )
  }

  if (query.isError) {
    return (
      <AdminError
        error={query.error}
        onRetry={() => query.refetch()}
        title="We could not load the roadmap."
      />
    )
  }

  const phases = query.data ?? []

  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      {editing && (
        <RoadmapPhaseForm
          key={editing === 'new' ? 'new' : editing.id}
          phase={editing === 'new' ? undefined : editing}
          onDone={(saved) => {
            setEditing(null)
            setMessage(saved)
          }}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Roadmap phases & milestones</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Manage the 2027 launch phases and their milestone checklists.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setEditing('new')}
          >
            + New phase
          </button>
        </div>

        {phases.length === 0 ? (
          <p className="muted">No phases yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>ID</th>
                  <th>Period</th>
                  <th>Title</th>
                  <th>Milestones</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {phases.map((phase) => (
                  <tr key={phase.id}>
                    <td>{phase.position ?? '—'}</td>
                    <td>{phase.id}</td>
                    <td>{phase.period}</td>
                    <td>
                      {phase.emoji} {phase.title}
                    </td>
                    <td>{phase.milestones?.length ?? 0}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-small"
                          onClick={() => setEditing(phase)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          onClick={() => handleDelete(phase)}
                        >
                          Delete
                        </button>
                      </div>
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

function RoadmapPhaseForm({
  phase,
  onDone,
  onCancel,
}: {
  phase?: RoadmapPhaseAdmin
  onDone: (message: string) => void
  onCancel: () => void
}) {
  const savePhase = useSavePhase()
  const [id, setId] = useState(phase?.id ?? '')
  const [position, setPosition] = useState(
    phase?.position === undefined ? '' : String(phase.position),
  )
  const [period, setPeriod] = useState(phase?.period ?? '')
  const [title, setTitle] = useState(phase?.title ?? '')
  const [emoji, setEmoji] = useState(phase?.emoji ?? '')
  const [summary, setSummary] = useState(phase?.summary ?? '')
  const [focus, setFocus] = useState((phase?.focus ?? []).join('\n'))
  const [kpis, setKpis] = useState((phase?.kpis ?? []).join('\n'))
  const [milestones, setMilestones] = useState<RoadmapMilestoneAdmin[]>(
    phase?.milestones?.map((item) => ({
      milestone_key: item.milestone_key,
      label: item.label,
      position: item.position,
    })) ?? [{ milestone_key: 'm1', label: '' }],
  )
  const [error, setError] = useState('')

  function updateMilestone(
    index: number,
    patch: Partial<RoadmapMilestoneAdmin>,
  ) {
    setMilestones((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    )
  }

  function addMilestone() {
    setMilestones((prev) => [
      ...prev,
      { milestone_key: `m${prev.length + 1}`, label: '' },
    ])
  }

  function removeMilestone(index: number) {
    setMilestones((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload: Record<string, unknown> = {
      position: position.trim() === '' ? null : Number(position),
      period,
      title,
      emoji,
      summary,
      focus: focus
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      kpis: kpis
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      milestones: milestones.map((item, index) => ({
        milestone_key: item.milestone_key.trim(),
        label: item.label.trim(),
        position: index + 1,
      })),
    }
    if (!phase) payload.id = id.trim()

    try {
      await savePhase.mutateAsync({ id: phase?.id, payload })
      onDone(phase ? 'Phase updated.' : 'Phase created.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2 style={{ marginTop: 0 }}>
        {phase ? `Edit phase: ${phase.title}` : 'New roadmap phase'}
      </h2>
      {error && (
        <div className="notice is-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-grid">
        <div className="field">
          <label htmlFor="phase-id">ID (slug) *</label>
          <input
            id="phase-id"
            type="text"
            value={id}
            disabled={Boolean(phase)}
            onChange={(event) => setId(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phase-position">Position</label>
          <input
            id="phase-position"
            type="number"
            value={position}
            onChange={(event) => setPosition(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="phase-period">Period *</label>
          <input
            id="phase-period"
            type="text"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phase-title">Title *</label>
          <input
            id="phase-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phase-emoji">Emoji *</label>
          <input
            id="phase-emoji"
            type="text"
            value={emoji}
            onChange={(event) => setEmoji(event.target.value)}
            required
          />
        </div>
        <div className="field is-wide">
          <label htmlFor="phase-summary">Summary *</label>
          <textarea
            id="phase-summary"
            className="short"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="phase-focus">Focus (one per line)</label>
          <textarea
            id="phase-focus"
            className="short"
            value={focus}
            onChange={(event) => setFocus(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="phase-kpis">KPIs (one per line)</label>
          <textarea
            id="phase-kpis"
            className="short"
            value={kpis}
            onChange={(event) => setKpis(event.target.value)}
          />
        </div>
      </div>

      <div className="field is-wide" style={{ marginTop: 14 }}>
        <label>Milestones</label>
        {milestones.map((milestone, index) => (
          <div className="milestone-row" key={index}>
            <input
              type="text"
              placeholder="Key (e.g. m1)"
              value={milestone.milestone_key}
              onChange={(event) =>
                updateMilestone(index, { milestone_key: event.target.value })
              }
              required
            />
            <input
              type="text"
              placeholder="Label"
              value={milestone.label}
              onChange={(event) =>
                updateMilestone(index, { label: event.target.value })
              }
              required
            />
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => removeMilestone(index)}
            >
              Remove
            </button>
          </div>
        ))}
        <div>
          <button type="button" className="btn btn-small" onClick={addMilestone}>
            + Add milestone
          </button>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={savePhase.isPending}
        >
          {savePhase.isPending ? 'Saving…' : 'Save phase'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
