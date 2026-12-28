import { useState, type FormEvent } from 'react'
import { AdminEmpty, AdminError, AdminLoading } from '../components/States'
import { SearchSelect } from '../components/ui/search-select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../components/ui/sheet'
import { getApiErrorMessage } from '../lib/api'
import {
  applicantStatuses,
  downloadResume,
  nextStatuses,
  useAddApplicantNote,
  useApplicant,
  useApplicants,
  useEraseApplicant,
  useUpdateApplicantStatus,
  type Applicant,
} from '../lib/careers'
import { formatFileSize } from '../lib/documents'
import { Pager } from './CareerJobsPage'

const statusLabel = (status: string | null) =>
  status ? status[0].toUpperCase() + status.slice(1) : ''

const statusOptions = [
  { value: '', label: 'All statuses' },
  ...applicantStatuses.map((value) => ({ value, label: statusLabel(value) })),
]

const dateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : ''

export function CareerApplicantsPage() {
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const query = useApplicants(jobId, status, search.trim(), page)

  const applicants = query.data?.data ?? []
  const meta = query.data?.meta
  const jobOptions = [
    { value: '', label: 'All jobs' },
    ...(query.data?.options.jobs ?? []).map((job) => ({
      value: String(job.id),
      label: job.title,
      description: job.location,
    })),
  ]
  const filtered = Boolean(jobId || status || search.trim())

  return (
    <div className="stack">
      {message && <div className="notice is-success" role="status">{message}</div>}
      <div className="card">
        <div className="section-title">
          <h2>Applicants</h2>
        </div>
        <div className="toolbar">
          <input
            type="search"
            aria-label="Search applicants"
            placeholder="Search name, email, phone, city or reference…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
          <SearchSelect
            value={jobId}
            onValueChange={(value) => {
              setJobId(value)
              setPage(1)
            }}
            options={jobOptions}
            sheetTitle="Filter by job"
            ariaLabel="Filter by job"
          />
          <SearchSelect
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            options={statusOptions}
            sheetTitle="Filter by status"
            ariaLabel="Filter by status"
          />
          <span className="muted">{meta ? `${meta.total} applicants` : ''}</span>
        </div>

        {query.isLoading ? (
          <AdminLoading label="Loading applicants…" />
        ) : query.isError ? (
          <AdminError
            error={query.error}
            onRetry={() => query.refetch()}
            title="We could not load applicants."
          />
        ) : applicants.length === 0 ? (
          <AdminEmpty
            title={filtered ? 'No applicants match this filter.' : 'No applicants yet.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Job</th>
                  <th>Experience</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="muted">{item.email}</div>
                      <div className="muted">{item.city}</div>
                    </td>
                    <td>{item.job.title}</td>
                    <td>{item.experienceYears} years</td>
                    <td>
                      <span className={`status-pill is-${item.status}`}>
                        {statusLabel(item.status)}
                      </span>
                    </td>
                    <td>{dateTime(item.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small"
                        aria-label={`Open application from ${item.name}`}
                        onClick={() => {
                          setMessage('')
                          setOpenId(item.id)
                        }}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={page} lastPage={meta?.lastPage ?? 1} onPage={setPage} />
      </div>

      <Sheet
        open={openId !== null}
        onOpenChange={(open) => {
          if (!open) setOpenId(null)
        }}
      >
        <SheetContent className="applicant-sheet">
          {openId !== null && (
            <ApplicantPanel
              key={openId}
              id={openId}
              onErased={() => {
                setOpenId(null)
                setMessage('Application and resume erased.')
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function ApplicantPanel({
  id,
  onErased,
}: {
  id: number
  onErased: () => void
}) {
  const query = useApplicant(id)
  const item = query.data

  return (
    <>
      <SheetHeader>
        <SheetTitle>{item?.name ?? 'Applicant'}</SheetTitle>
        <SheetDescription>
          {item ? `${item.job.title} · ${item.reference}` : 'Application details'}
        </SheetDescription>
      </SheetHeader>
      {query.isLoading ? (
        <AdminLoading label="Loading application…" />
      ) : query.isError || !item ? (
        <AdminError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <ApplicantDetails item={item} onErased={onErased} />
      )}
    </>
  )
}

function ApplicantDetails({
  item,
  onErased,
}: {
  item: Applicant
  onErased: () => void
}) {
  const updateStatus = useUpdateApplicantStatus()
  const addNote = useAddApplicantNote()
  const erase = useEraseApplicant()
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const moves = nextStatuses[item.status] ?? []

  async function run(action: () => Promise<unknown>) {
    setError('')
    try {
      await action()
      return true
    } catch (err) {
      setError(getApiErrorMessage(err))
      return false
    }
  }

  async function submitNote(event: FormEvent) {
    event.preventDefault()
    if (!note.trim()) return
    if (await run(() => addNote.mutateAsync({ id: item.id, note: note.trim() })))
      setNote('')
  }

  const facts: Array<[string, React.ReactNode]> = [
    ['Email', <a href={`mailto:${item.email}`}>{item.email}</a>],
    ['Phone', <a href={`tel:${item.phone}`}>{item.phone}</a>],
    ['City', item.city],
    ['Experience', `${item.experienceYears} years`],
    [
      'Notice period',
      item.noticePeriodDays === null ? 'Not given' : `${item.noticePeriodDays} days`,
    ],
    [
      'Link',
      item.portfolioUrl ? (
        <a href={item.portfolioUrl} target="_blank" rel="noopener noreferrer">
          {item.portfolioUrl}
        </a>
      ) : (
        'Not given'
      ),
    ],
    ['Applied', dateTime(item.createdAt)],
  ]

  return (
    <div className="applicant-body">
      {error && <div className="notice is-error" role="alert">{error}</div>}

      <section>
        <h3>
          Status:{' '}
          <span className={`status-pill is-${item.status}`}>
            {statusLabel(item.status)}
          </span>
        </h3>
        {moves.length > 0 ? (
          <div className="form-actions">
            {moves.map((next) => (
              <button
                key={next}
                type="button"
                className={`btn btn-small ${next === 'rejected' ? 'btn-danger' : 'btn-primary'}`}
                disabled={updateStatus.isPending}
                onClick={() => {
                  // These two are final, so ask first.
                  if (
                    ['rejected', 'hired'].includes(next) &&
                    !window.confirm(
                      `Mark ${item.name} as ${next}? You can't change this later.`,
                    )
                  )
                    return
                  void run(() =>
                    updateStatus.mutateAsync({ id: item.id, status: next }),
                  )
                }}
              >
                {next === 'rejected' ? 'Reject' : `Move to ${next}`}
              </button>
            ))}
          </div>
        ) : (
          <p className="muted">This application is finished.</p>
        )}
      </section>

      <dl className="applicant-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h3>Resume</h3>
        <p className="muted">
          {item.resume.originalName} ({formatFileSize(item.resume.size)})
        </p>
        <button
          type="button"
          className="btn btn-small"
          onClick={() =>
            run(() =>
              downloadResume(item).catch(() => {
                throw new Error('We could not download this resume. Try again.')
              }),
            )
          }
        >
          Download resume
        </button>
      </section>

      {item.coverNote && (
        <section>
          <h3>Their note</h3>
          <p className="applicant-note">{item.coverNote}</p>
        </section>
      )}

      <section>
        <h3>Private notes and history</h3>
        <form className="field" onSubmit={submitNote}>
          <label htmlFor="applicant-note">Add a note (only admins see this)</label>
          <textarea
            id="applicant-note"
            className="short"
            maxLength={2000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="form-actions">
            <button
              className="btn btn-small"
              disabled={!note.trim() || addNote.isPending}
            >
              Add note
            </button>
          </div>
        </form>
        {item.events.length === 0 ? (
          <p className="muted">No history yet.</p>
        ) : (
          <ul className="applicant-events">
            {item.events.map((event) => (
              <li key={event.id}>
                {event.type === 'status_changed' && (
                  <strong>
                    {statusLabel(event.oldStatus)} to {statusLabel(event.newStatus)}
                  </strong>
                )}
                {event.note && <p className="applicant-note">{event.note}</p>}
                <span className="muted">
                  {event.by ?? 'Deleted admin'}, {dateTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <button
          type="button"
          className="btn btn-small btn-danger"
          disabled={erase.isPending}
          onClick={async () => {
            if (
              window.confirm(
                `Erase ${item.name}'s application, resume and history? This can't be undone.`,
              ) &&
              (await run(() => erase.mutateAsync(item.id)))
            )
              onErased()
          }}
        >
          Erase application
        </button>
      </section>
    </div>
  )
}
