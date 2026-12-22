import type { ReactNode } from 'react'
import { Clock } from 'lucide-react'
import { formatMinutes } from '../lib/labels'

export function EffortMeter({
  spentMinutes,
  totalMinutes,
  remainingMinutes,
  label = 'Owner effort given',
  children,
}: {
  spentMinutes: number
  totalMinutes: number
  remainingMinutes?: number
  label?: string
  children?: ReactNode
}) {
  const remaining = Math.max(
    remainingMinutes ?? totalMinutes - spentMinutes,
    0,
  )
  const percent =
    totalMinutes > 0 ? Math.round((spentMinutes / totalMinutes) * 100) : 0

  return (
    <div className="effort-meter">
      <div className="effort-meter-head">
        <span className="effort-meter-label">
          <Clock size={16} aria-hidden="true" />
          Effort Meter
        </span>
        <span className="effort-meter-remaining">
          {formatMinutes(remaining)} left from you
        </span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={label}
      >
        <div
          className="progress-fill effort-meter-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="effort-meter-text">
        You gave <strong>{formatMinutes(spentMinutes)}</strong> of{' '}
        <strong>{formatMinutes(totalMinutes)}</strong> total owner time.
      </p>
      {children}
    </div>
  )
}
