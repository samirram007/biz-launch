import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type ReactNode,
} from 'react'
import { Check, RotateCcw } from 'lucide-react'

// "Travelling box" scene for the home hero.
//
// Base styles (styles.css `.route-scene` / `.rs-*`) draw the FINISHED picture:
// all seven stops done, box open at the Owner stop, Takeover Kit chips visible.
// That is what reduced-motion users and browsers without offset-path see.
//
// Motion is CSS only, gated by `@media (prefers-reduced-motion: no-preference)`
// and `@supports (offset-path: path("M0 0"))`. The state machine below only
// toggles data attributes:
//   final   - finished picture, no motion (reduced motion / unsupported)
//   ready   - start frame, waiting for the scene to enter the viewport
//   playing - CSS timeline running (4.8 s, plays once)
//   paused  - scrolled out of view or tab hidden
//   done    - finished picture + Replay button

type SceneState = 'final' | 'ready' | 'playing' | 'paused' | 'done'

type SvgStop = {
  n: number
  label: string
  x: number
  y: number
  roadY: number
  labelY: number
  anchor: 'middle' | 'start'
}

const STOP_LABELS = [
  'Idea',
  'Registration',
  'GST + MSME',
  'Bank account',
  'Website + CRM',
  'Launch',
  'Owner',
]

const STOP_CAPTIONS = [
  'Structure chosen',
  'Name, PAN and DIN filed',
  'GST and Udyam certificate',
  'Bank account and payments',
  'Website and CRM ready',
  'Accounts and compliance calendar',
]

const ICONS: Record<number, ReactNode> = {
  1: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z" />
    </>
  ),
  2: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="m9 15 2 2 4-4" />
    </>
  ),
  3: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
  4: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 10v4M18 10v4" />
    </>
  ),
  5: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  6: (
    <>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </>
  ),
  7: (
    <>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 9-9M17 6l3 3M14 9l2 2" />
    </>
  ),
}

const DESKTOP_ROUTE =
  'M 66 138 H 510 C 552 138 552 296 510 296 H 214'

const DESKTOP_SEGMENTS = [
  'M 66 138 H 214',
  'M 214 138 H 362',
  'M 362 138 H 510',
  'M 510 138 C 552 138 552 296 510 296',
  'M 510 296 H 362',
  'M 362 296 H 214',
]

const DESKTOP_STOPS: SvgStop[] = [
  { n: 1, label: 'Idea', x: 66, y: 86, roadY: 138, labelY: 48, anchor: 'middle' },
  { n: 2, label: 'Registration', x: 214, y: 86, roadY: 138, labelY: 48, anchor: 'middle' },
  { n: 3, label: 'GST + MSME', x: 362, y: 86, roadY: 138, labelY: 48, anchor: 'middle' },
  { n: 4, label: 'Bank account', x: 510, y: 86, roadY: 138, labelY: 48, anchor: 'middle' },
  { n: 5, label: 'Website + CRM', x: 510, y: 348, roadY: 296, labelY: 388, anchor: 'middle' },
  { n: 6, label: 'Launch', x: 362, y: 348, roadY: 296, labelY: 388, anchor: 'middle' },
  { n: 7, label: 'Owner', x: 214, y: 348, roadY: 296, labelY: 388, anchor: 'middle' },
]

const MOBILE_ROUTE = 'M 60 34 L 60 370'

const MOBILE_SEGMENTS = [
  'M 60 34 L 60 90',
  'M 60 90 L 60 146',
  'M 60 146 L 60 202',
  'M 60 202 L 60 258',
  'M 60 258 L 60 314',
  'M 60 314 L 60 370',
]

const MOBILE_STOPS: SvgStop[] = [
  { n: 1, label: 'Idea', x: 60, y: 34, roadY: 34, labelY: 39, anchor: 'start' },
  { n: 2, label: 'Registration', x: 60, y: 90, roadY: 90, labelY: 95, anchor: 'start' },
  { n: 3, label: 'GST + MSME', x: 60, y: 146, roadY: 146, labelY: 151, anchor: 'start' },
  { n: 4, label: 'Bank account', x: 60, y: 202, roadY: 202, labelY: 207, anchor: 'start' },
  { n: 5, label: 'Website + CRM', x: 60, y: 258, roadY: 258, labelY: 263, anchor: 'start' },
  { n: 6, label: 'Launch', x: 60, y: 314, roadY: 314, labelY: 319, anchor: 'start' },
  { n: 7, label: 'Owner', x: 60, y: 370, roadY: 370, labelY: 375, anchor: 'start' },
]

const KIT_ITEMS = ['Documents', 'Logins', 'SOP Book', 'Training', '30-day support']

function motionAllowed(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
    return false
  }
  return CSS.supports('offset-path', 'path("M0 0")')
}

function Stop({
  stop,
  radius,
  labelX,
}: {
  stop: SvgStop
  radius: number
  labelX?: number
}) {
  const x = stop.x
  const y = stop.y
  return (
    <g className="rs-stop" data-stop={stop.n}>
      {stop.n > 1 || stop.roadY !== stop.y ? (
        <line className="rs-stem" x1={x} y1={y} x2={x} y2={stop.roadY} />
      ) : null}
      <circle className="rs-stopdot rs-dot-wait" cx={x} cy={stop.roadY} r="3" />
      <circle className="rs-stopdot rs-dot-done" cx={x} cy={stop.roadY} r="3" />
      <circle className="rs-badge rs-badge-wait" cx={x} cy={y} r={radius} />
      <circle className="rs-badge rs-badge-done" cx={x} cy={y} r={radius} />
      <g
        className="rs-icon"
        transform={`translate(${x - 6.6} ${y - 6.6}) scale(0.55)`}
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {ICONS[stop.n]}
        </g>
      </g>
      <path
        className="rs-tick"
        d={`M ${x - 6} ${y + 0.5} l 4.5 4.5 l 8 -9`}
      />
      <text
        className="rs-label"
        x={labelX ?? x}
        y={stop.labelY}
        textAnchor={stop.anchor}
      >
        {stop.label}
      </text>
    </g>
  )
}

function Box({ variant }: { variant: 'desktop' | 'mobile' }) {
  return (
    <g className={`rs-box rs-box-${variant}`}>
      {/* Invisible square centred on the box origin keeps the offset anchor
          (bbox centre) on the box body while the lid opens. */}
      <rect
        className="rs-anchor"
        x="-56"
        y="-56"
        width="112"
        height="112"
        fill="none"
      />
      <g
        className="rs-box-art"
        transform={variant === 'mobile' ? 'scale(0.84)' : undefined}
      >
        <g className="rs-lid">
          <rect
            className="rs-lid-rect"
            x="-28"
            y="-29"
            width="56"
            height="12"
            rx="4"
          />
        </g>
        <rect className="rs-body" x="-25" y="-20" width="50" height="40" rx="6" />
        <rect className="rs-tape" x="3" y="-20" width="9" height="40" />
        <rect className="rs-labelrect" x="-20" y="-12" width="19" height="18" rx="3" />
        <path className="rs-labelmark" d="M -16.5 -3.5 l 3 3 l 7 -7" />
      </g>
    </g>
  )
}

function RouteSvg({ variant }: { variant: 'desktop' | 'mobile' }) {
  const desktop = variant === 'desktop'
  const stops = desktop ? DESKTOP_STOPS : MOBILE_STOPS
  const segments = desktop ? DESKTOP_SEGMENTS : MOBILE_SEGMENTS
  return (
    <svg
      className={`rs-svg rs-svg-${variant}`}
      viewBox={desktop ? '0 0 580 440' : '0 0 320 400'}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <path className="rs-route" d={desktop ? DESKTOP_ROUTE : MOBILE_ROUTE} />
      <g className="rs-route-done">
        {segments.map((d, index) => (
          <path key={d} className={`rs-seg rs-seg-${index + 1}`} d={d} />
        ))}
      </g>
      {stops.map((stop) => (
        <Stop
          key={stop.n}
          stop={stop}
          radius={desktop ? 18 : 16}
          labelX={desktop ? undefined : 92}
        />
      ))}
      {desktop ? (
        <g className="rs-foryou">
          <line className="rs-foryou-link" x1="183" y1="296" x2="190" y2="296" />
          <rect x="112" y="283" width="72" height="26" rx="13" />
          <text x="148" y="300" textAnchor="middle">
            For: you
          </text>
        </g>
      ) : (
        <g className="rs-foryou">
          <rect x="144" y="356" width="72" height="26" rx="13" />
          <text x="180" y="373" textAnchor="middle">
            For: you
          </text>
        </g>
      )}
      <Box variant={variant} />
    </svg>
  )
}

export function RouteScene() {
  const [state, setState] = useState<SceneState>(() =>
    motionAllowed() ? 'ready' : 'final',
  )
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state === 'final') return
    const root = rootRef.current
    if (!root) return
    if (typeof IntersectionObserver === 'undefined') {
      setState('done')
      return
    }

    let inView = false
    const sync = () => {
      setState((prev) => {
        if (prev === 'final' || prev === 'done') return prev
        const shouldRun = inView && !document.hidden
        if (shouldRun) {
          return prev === 'ready' || prev === 'paused' ? 'playing' : prev
        }
        return prev === 'playing' ? 'paused' : prev
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        sync()
      },
      { threshold: 0.25 },
    )
    observer.observe(root)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
    // Runs once on mount; state transitions are handled inside `sync`.
  }, [])

  function handleReplay() {
    if (!motionAllowed()) return
    setState('ready')
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setState((prev) => (prev === 'ready' ? 'playing' : prev))
      })
    })
  }

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (
      event.animationName === 'rs-box-desktop' ||
      event.animationName === 'rs-box-mobile'
    ) {
      setState((prev) => (prev === 'playing' ? 'done' : prev))
    }
  }

  return (
    <div
      className="route-scene"
      ref={rootRef}
      data-state={state}
      data-motion={state === 'final' || state === 'done' ? 'off' : 'on'}
      data-paused={state === 'ready' || state === 'paused' ? 'true' : 'false'}
      onAnimationEnd={handleAnimationEnd}
    >
      <div className="route-scene-head">
        <div className="route-scene-head-main">
          <p className="route-scene-title">From idea to a business you own</p>
          <p className="route-scene-line">
            We do the running around. You answer a few questions and approve
            the result.
          </p>
        </div>
        <button
          type="button"
          className="rs-replay"
          onClick={handleReplay}
          disabled={state !== 'done'}
          tabIndex={state === 'done' ? 0 : -1}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Replay
        </button>
      </div>

      <div className="route-scene-stage">
        <RouteSvg variant="desktop" />
        <RouteSvg variant="mobile" />
      </div>

      <ol className="sr-only rs-stops">
        {STOP_LABELS.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ol>

      <div className="rs-captions">
        {STOP_CAPTIONS.map((caption, index) => (
          <p
            key={caption}
            className={`rs-caption rs-step-caption rs-step-caption-${index + 1}`}
            aria-hidden="true"
          >
            {caption}
          </p>
        ))}
        <p className="rs-caption rs-caption-final">
          Your business, your accounts, everything in one place.
        </p>
      </div>

      <div className="rs-kit-wrap">
        <span className="rs-kit-title">Takeover Kit</span>
        <ul className="rs-kit" aria-label="Takeover Kit">
          {KIT_ITEMS.map((item) => (
            <li key={item}>
              <Check size={13} strokeWidth={2.6} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <p className="rs-note">
        Example: coaching institute · 21 days · about 3.5 hours of your time.
      </p>
    </div>
  )
}
