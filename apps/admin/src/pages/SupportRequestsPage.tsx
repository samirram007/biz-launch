import { useState } from 'react'
import { SearchSelect, type SelectOption } from '../components/ui/search-select'
import { getApiErrorMessage } from '../lib/api'
import {
  useDeleteSupportRequest,
  useSupportRequests,
  useUpdateSupportRequest,
} from '../lib/queries'
import type { SupportRequestRecord } from '../lib/types'
import { AdminEmpty, AdminError, AdminLoading } from '../components/States'

const statuses = ['new', 'in_progress', 'resolved', 'closed']

const statusOptions: SelectOption[] = statuses.map((item) => ({
  value: item,
  label: item.replace('_', ' '),
}))

const statusFilterOptions: SelectOption[] = [
  { value: '', label: 'All statuses' },
  ...statusOptions,
]

export function SupportRequestsPage() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const query = useSupportRequests(status, search)
  const deleteRequest = useDeleteSupportRequest()
  const [error, setError] = useState('')

  const requests = query.data ?? []

  async function handleDelete(ticket: SupportRequestRecord) {
    if (!window.confirm(`Delete support request #${ticket.id}?`)) return
    setError('')
    try {
      await deleteRequest.mutateAsync(ticket.id)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="stack">
      {error && <div className="notice is-error">{error}</div>}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Support requests</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Messages submitted from the public contact and answers forms.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Search name, email or message…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <SearchSelect
            value={status}
            onValueChange={setStatus}
            options={statusFilterOptions}
            placeholder="All statuses"
            sheetTitle="Filter by status"
            searchPlaceholder="Search statuses…"
            ariaLabel="Filter support requests by status"
          />
          <span className="muted">
            {query.isLoading
              ? 'Loading…'
              : `${requests.length} request${requests.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {query.isLoading ? (
          <AdminLoading label="Loading support requests…" />
        ) : query.isError ? (
          <AdminError
            error={query.error}
            onRetry={() => query.refetch()}
            title="We could not load support requests."
          />
        ) : requests.length === 0 ? (
          <AdminEmpty
            title="No support requests found"
            description="Messages sent from the contact and answers pages appear here."
          />
        ) : (
          <div className="stack">
            {requests.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onDelete={() => handleDelete(ticket)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TicketCard({
  ticket,
  onDelete,
}: {
  ticket: SupportRequestRecord
  onDelete: () => void
}) {
  const updateRequest = useUpdateSupportRequest()
  const [status, setStatus] = useState(ticket.status)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function saveStatus() {
    setError('')
    setMessage('')
    try {
      await updateRequest.mutateAsync({ id: ticket.id, status })
      setMessage('Status updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <article className="ticket">
      <div className="ticket-head">
        <div>
          <strong>
            #{ticket.id} · {ticket.name}
          </strong>{' '}
          <span className="muted">({ticket.email})</span>
        </div>
        <span className={`status-pill is-${ticket.status}`}>
          {ticket.status.replace('_', ' ')}
        </span>
      </div>

      <p className="muted">
        Topic: {ticket.topic}
        {ticket.created_at
          ? ` · ${new Date(ticket.created_at).toLocaleString()}`
          : ''}
      </p>
      <p className="ticket-message">{ticket.message}</p>

      {error && <div className="notice is-error">{error}</div>}
      {message && <div className="notice is-success">{message}</div>}

      <div className="toolbar" style={{ marginBottom: 0 }}>
        <SearchSelect
          value={status}
          onValueChange={setStatus}
          options={statusOptions}
          sheetTitle="Ticket status"
          searchPlaceholder="Search statuses…"
          ariaLabel={`Status for request ${ticket.id}`}
        />
        <button
          type="button"
          className="btn btn-primary btn-small"
          onClick={saveStatus}
          disabled={updateRequest.isPending || status === ticket.status}
        >
          Save status
        </button>
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </article>
  )
}
