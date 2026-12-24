import { useState } from 'react'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { ThumbsUp } from 'lucide-react'
import { FUNDING_NOTICE, communityGroupById } from '../../data/communityGroups'
import type {
  CommunityAmountRange,
  CommunityFundingStage,
  CommunityPostSummary,
} from '../../data/schemas'
import { getApiErrorMessage } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useSetHelpful, type HelpfulTarget } from '../../lib/communityPosts'

const stageLabels: Record<CommunityFundingStage, string> = {
  idea: 'Only an idea so far',
  started: 'Just started',
  earning: 'Already earning',
  growing: 'Growing',
}

const amountLabels: Record<CommunityAmountRange, string> = {
  'under-5-lakh': 'Under 5 lakh',
  '5-25-lakh': '5-25 lakh',
  '25-lakh-1-crore': '25 lakh - 1 crore',
  'over-1-crore': 'Over 1 crore',
  discuss: 'Open to discuss',
}

const relative = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' })

function timeAgo(date: Date): string {
  const minutes = Math.round((date.getTime() - Date.now()) / 60_000)
  if (minutes > -1) return 'Just now'
  if (minutes > -60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relative.format(hours, 'hour')
  const days = Math.round(hours / 24)
  if (days > -30) return relative.format(days, 'day')
  return date.toLocaleDateString('en-IN', { dateStyle: 'medium' })
}

export function TimeAgo({ value }: { value: string }) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return (
    <time dateTime={value} title={date.toLocaleString('en-IN')}>
      {timeAgo(date)}
    </time>
  )
}

export function Monogram({ name }: { name: string }) {
  return (
    <span className="cm-monogram" aria-hidden="true">
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}

export function PostByline({ post }: { post: CommunityPostSummary }) {
  const group = communityGroupById[post.group]
  const place = [post.city, post.remote ? 'Remote' : null]
    .filter(Boolean)
    .join(' or ')
  return (
    <div className="cm-byline">
      <Monogram name={post.author.displayName} />
      <p>
        <strong>{post.author.displayName}</strong>
        <span className="cm-byline-meta">
          {place && <span>{place}</span>}
          <TimeAgo value={post.createdAt} />
        </span>
      </p>
      <Link
        to="/community/g/$group"
        params={{ group: group.id }}
        className="cm-tag"
      >
        <span className="cm-num" aria-hidden="true">
          {group.number}
        </span>
        {group.name}
      </Link>
    </div>
  )
}

/** The extra fields that only some groups have. */
export function PostFacts({ post }: { post: CommunityPostSummary }) {
  const facts: Array<[label: string, value: string | string[] | null]> = []
  if (post.group === 'find-a-partner') {
    facts.push(
      ['I have', post.details.skillsHave],
      ['I need', post.details.skillsNeed],
      ['Time I can give', post.details.timeCommitment],
    )
  } else if (post.group === 'funding') {
    const seeking = post.details.side === 'seeking'
    facts.push(
      ['Post type', seeking ? 'Looking for money' : 'Wants to invest'],
      ['Amount', amountLabels[post.details.amountRange]],
      [
        seeking ? 'Stage' : 'Preferred stage',
        post.details.stage && stageLabels[post.details.stage],
      ],
      ['What it is for', post.details.purpose],
    )
  } else if (post.group === 'hire-and-work') {
    facts.push(
      ['Post type', post.details.side === 'hiring' ? 'Hiring' : 'Available for work'],
      ['Skills', post.details.skills],
    )
  }
  const shown = facts.filter(([, value]) => value && value.length > 0)
  if (shown.length === 0) return null
  return (
    <dl className="cm-facts">
      {shown.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{Array.isArray(value) ? value.join(', ') : value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function FundingNotice() {
  return (
    <p className="cm-funding-notice" role="note">
      {FUNDING_NOTICE}
    </p>
  )
}

export function HelpfulButton({
  target,
  count,
  marked,
  isMine,
}: {
  target: HelpfulTarget
  count: number
  marked: boolean
  isMine: boolean
}) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const href = useRouterState({ select: (state) => state.location.href })
  const setHelpful = useSetHelpful(target)
  const [error, setError] = useState('')

  async function toggle() {
    setError('')
    if (!user) {
      void navigate({ to: '/login', search: { redirect: href } })
      return
    }
    try {
      await setHelpful.mutateAsync(!marked)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <>
      <button
        type="button"
        className={`cm-action${marked ? ' is-marked' : ''}`}
        aria-pressed={marked}
        disabled={setHelpful.isPending || isMine}
        title={
          isMine
            ? 'You cannot mark your own words as helpful'
            : user
              ? undefined
              : 'Sign in to mark this as helpful'
        }
        onClick={() => void toggle()}
      >
        <ThumbsUp size={17} aria-hidden="true" />
        Helpful
        <span className="cm-count">{count}</span>
      </button>
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </>
  )
}
