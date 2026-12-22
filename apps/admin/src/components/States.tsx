import type { ReactNode } from 'react'
import { Inbox, TriangleAlert } from 'lucide-react'
import { getApiErrorMessage } from '../lib/api'

export function AdminLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="admin-skeleton" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <span className="admin-skeleton-line is-lg" aria-hidden="true" />
      <span className="admin-skeleton-line" aria-hidden="true" />
      <span className="admin-skeleton-line is-short" aria-hidden="true" />
      <span className="admin-skeleton-row" aria-hidden="true" />
      <span className="admin-skeleton-row" aria-hidden="true" />
    </div>
  )
}

export function AdminError({
  error,
  onRetry,
  title = 'Could not load this data.',
}: {
  error: unknown
  onRetry?: () => void
  title?: string
}) {
  return (
    <div className="card admin-state" role="alert">
      <TriangleAlert size={26} aria-hidden="true" className="admin-state-icon" />
      <h2>{title}</h2>
      <p className="muted">{getApiErrorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function AdminEmpty({
  title,
  description,
  action,
  icon,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="admin-state admin-state-empty">
      {icon ?? <Inbox size={26} aria-hidden="true" className="admin-state-icon" />}
      <h3>{title}</h3>
      {description && <p className="muted">{description}</p>}
      {action}
    </div>
  )
}
