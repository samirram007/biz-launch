import type { ReactNode } from 'react'
import { Inbox, TriangleAlert } from 'lucide-react'
import { getApiErrorMessage } from '../lib/api'
import { SkeletonCards, SkeletonRows } from './Skeleton'

export function PageLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="container page" aria-busy="true">
      <SkeletonCards label={label} />
    </div>
  )
}

export function PageError({
  error,
  onRetry,
  title = 'We could not load this page.',
  embedded = false,
}: {
  error: unknown
  onRetry?: () => void
  title?: string
  embedded?: boolean
}) {
  const body = (
    <div className="empty-state" role="alert">
      <TriangleAlert
        className="empty-state-icon"
        size={28}
        aria-hidden="true"
      />
      <h3>{title}</h3>
      <p>{getApiErrorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
  if (embedded) return body
  return <div className="container page">{body}</div>
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon?: ReactNode
  title: string
  description?: ReactNode
  action?: { label: string; onClick?: () => void; to?: string }
  children?: ReactNode
}) {
  return (
    <div className="empty-state">
      {icon ?? (
        <Inbox className="empty-state-icon" size={28} aria-hidden="true" />
      )}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && !action.to && (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
      {children}
    </div>
  )
}

export function InlineLoading({ label = 'Loading…' }: { label?: string }) {
  return <SkeletonRows label={label} />
}
