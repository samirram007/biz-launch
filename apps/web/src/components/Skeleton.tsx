export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      aria-hidden="true"
    />
  )
}

export function SkeletonCards({
  count = 3,
  label = 'Loading…',
}: {
  count?: number
  label?: string
}) {
  return (
    <div
      className="skeleton-wrap"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <div className="skeleton-grid" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <div className="skeleton-card" key={index}>
            <SkeletonBlock className="is-media" />
            <SkeletonBlock className="is-line is-lg" />
            <SkeletonBlock className="is-line" />
            <SkeletonBlock className="is-line is-short" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function SkeletonRows({
  count = 4,
  label = 'Loading…',
}: {
  count?: number
  label?: string
}) {
  return (
    <div
      className="skeleton-wrap"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <div className="skeleton-rows" aria-hidden="true">
        {Array.from({ length: count }).map((_, index) => (
          <SkeletonBlock className="is-row" key={index} />
        ))}
      </div>
    </div>
  )
}

export function SkeletonDetail({
  label = 'Loading…',
}: {
  label?: string
}) {
  return (
    <div
      className="skeleton-wrap"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      <div className="skeleton-detail" aria-hidden="true">
        <SkeletonBlock className="is-media" />
        <div className="skeleton-detail-copy">
          <SkeletonBlock className="is-line is-lg" />
          <SkeletonBlock className="is-line" />
          <SkeletonBlock className="is-line is-short" />
          <SkeletonBlock className="is-row" />
        </div>
      </div>
    </div>
  )
}
