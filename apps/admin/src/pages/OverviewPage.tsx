import { useState } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useDashboard, useFlushCache } from '../lib/queries'
import { AdminError, AdminLoading } from '../components/States'

export function OverviewPage() {
  const dashboard = useDashboard()
  const flushCache = useFlushCache()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleFlush() {
    setMessage('')
    setError('')
    try {
      const result = await flushCache.mutateAsync()
      setMessage(result.message)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  if (dashboard.isLoading) {
    return (
      <div className="card">
        <AdminLoading label="Loading dashboard…" />
      </div>
    )
  }

  if (dashboard.isError) {
    return (
      <AdminError
        error={dashboard.error}
        onRetry={() => dashboard.refetch()}
        title="We could not load the dashboard."
      />
    )
  }

  const data = dashboard.data
  if (!data) return null

  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <strong>{data.products}</strong>
          <span>Products</span>
        </div>
        <div className="stat-card">
          <strong>{data.businesses}</strong>
          <span>Businesses</span>
        </div>
        <div className="stat-card">
          <strong>{data.ideas}</strong>
          <span>Idea sections</span>
        </div>
        <div className="stat-card">
          <strong>{data.faqs}</strong>
          <span>FAQs</span>
        </div>
        <div className="stat-card">
          <strong>{data.packages}</strong>
          <span>Packages</span>
        </div>
        <div className="stat-card">
          <strong>{data.supportRequests}</strong>
          <span>Support requests</span>
        </div>
        <div className="stat-card">
          <strong>{data.newSupportRequests}</strong>
          <span>New support requests</span>
        </div>
        <div className="stat-card">
          <strong>{data.users}</strong>
          <span>Users ({data.admins} admin)</span>
        </div>
      </div>

      <section className="card">
        <div className="section-title">
          <h2>Cache</h2>
          <button
            type="button"
            className="btn"
            onClick={handleFlush}
            disabled={flushCache.isPending}
          >
            {flushCache.isPending ? 'Clearing…' : 'Clear file cache'}
          </button>
        </div>
        <p className="muted">
          Content changes already clear the API file cache. Use this button to
          force a clear at any time.
        </p>
      </section>

      <section className="card">
        <div className="section-title">
          <h2>Recent support requests</h2>
        </div>
        {data.recentSupportRequests.length === 0 ? (
          <p className="muted">
            No support requests yet. New messages from the contact and answers
            pages will appear here.
          </p>
        ) : (
          <div className="stack">
            {data.recentSupportRequests.map((ticket) => (
              <article className="ticket" key={ticket.id}>
                <div className="ticket-head">
                  <strong>
                    #{ticket.id} · {ticket.name} ({ticket.email})
                  </strong>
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
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
