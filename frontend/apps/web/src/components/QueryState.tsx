import { getApiErrorMessage } from '../lib/api'

export function PageLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="container page">
      <div className="empty-state" role="status" aria-live="polite">
        <h3>{label}</h3>
        <p>Fetching the latest information from BizLaunch.</p>
      </div>
    </div>
  )
}

export function PageError({
  error,
  onRetry,
  title = 'We could not load this page.',
}: {
  error: unknown
  onRetry?: () => void
  title?: string
}) {
  return (
    <div className="container page">
      <div className="empty-state" role="alert">
        <h3>{title}</h3>
        <p>{getApiErrorMessage(error)}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  )
}

export function InlineLoading({ label = 'Loading…' }: { label?: string }) {
  return (
    <p className="result-count" role="status" aria-live="polite">
      {label}
    </p>
  )
}
