import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  Check,
  Lightbulb,
  Lock,
  MessageCircle,
  PartyPopper,
} from 'lucide-react'
import { EffortMeter } from '../components/EffortMeter'
import { HeroFact, PageHero } from '../components/PageHero'
import { PageError, PageLoading } from '../components/QueryState'
import { useAuth } from '../lib/auth'
import { useDemoProject, useDemoProgress, useSaveDemoProgress } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'
import { formatMinutes } from '../lib/labels'
import { demoProgressSchema, type DemoProgress } from '../data/schemas'
import type { DemoProject } from '../lib/types'

export const Route = createFileRoute('/demo')({
  component: DemoPage,
})

const STORAGE_KEY = 'bizlaunch.demo.progress.v1'

function initialProgress(project: DemoProject): DemoProgress {
  return {
    doneCount: project.initialDone,
    selectedId: project.steps[project.initialDone]?.id,
    checked: [],
  }
}

function normalizeProgress(
  project: DemoProject,
  raw: { doneCount: number; selectedId?: string | null; checked?: string[] },
): DemoProgress {
  const stepIds = project.steps.map((step) => step.id)
  const doneCount = Math.min(Math.max(raw.doneCount, 0), stepIds.length)
  const savedId = raw.selectedId ?? undefined
  const selectedId =
    savedId && stepIds.includes(savedId)
      ? savedId
      : doneCount < stepIds.length
        ? (stepIds[doneCount] ?? savedId)
        : (stepIds[stepIds.length - 1] ?? savedId)

  const validChecks = new Set(
    project.steps.flatMap((step) =>
      step.checklist.map((_, index) => `${step.id}:${index}`),
    ),
  )
  const checked = (raw.checked ?? []).filter((key) => validChecks.has(key))

  return { doneCount, selectedId, checked }
}

function loadProgress(project: DemoProject): DemoProgress {
  const fallback = initialProgress(project)
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = demoProgressSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return fallback
    return normalizeProgress(project, parsed.data)
  } catch {
    return fallback
  }
}

function DemoPage() {
  const projectQuery = useDemoProject()

  if (projectQuery.isLoading) {
    return <PageLoading label="Loading dashboard demo…" />
  }

  if (projectQuery.isError) {
    return (
      <PageError
        error={projectQuery.error}
        onRetry={() => projectQuery.refetch()}
        title="We could not load the dashboard demo."
      />
    )
  }

  const project = projectQuery.data
  if (!project) return null

  return <DemoContent project={project} />
}

function DemoContent({ project }: { project: DemoProject }) {
  const steps = project.steps
  const totalSteps = steps.length
  const totalMinutes = steps.reduce((sum, step) => sum + step.ownerMinutes, 0)

  const { user } = useAuth()
  const isLoggedIn = Boolean(user)
  const remoteProgress = useDemoProgress(isLoggedIn)
  const saveProgress = useSaveDemoProgress()
  const remoteAvailable = isLoggedIn && remoteProgress.isSuccess
  const [remoteReady, setRemoteReady] = useState(false)
  const lastSyncedRef = useRef('')

  const [progress, setProgress] = useState<DemoProgress>(() =>
    loadProgress(project),
  )
  const { doneCount, selectedId } = progress
  const checkedItems = progress.checked ?? []

  // Logged-in users load their saved progress from the API.
  useEffect(() => {
    if (!remoteAvailable || remoteReady) return
    const doneCount = Math.min(
      Math.max(remoteProgress.data?.doneCount ?? project.initialDone, 0),
      totalSteps,
    )
    const normalized = normalizeProgress(project, {
      doneCount,
      selectedId: remoteProgress.data?.selectedId ?? null,
      checked: remoteProgress.data?.checked ?? [],
    })
    lastSyncedRef.current = JSON.stringify(normalized)
    setProgress(normalized)
    setRemoteReady(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteAvailable, remoteReady, remoteProgress.data])

  // Logged-in users save progress to the API; guests stay in localStorage.
  useEffect(() => {
    if (remoteAvailable && remoteReady) {
      const payload = JSON.stringify(progress)
      if (payload === lastSyncedRef.current) return
      lastSyncedRef.current = payload
      saveProgress.mutate({
        doneCount: progress.doneCount,
        selectedId: progress.selectedId ?? null,
        checked: progress.checked ?? [],
      })
      return
    }
    if (isLoggedIn && !remoteProgress.isError) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Storage can be unavailable (private mode, quota) — demo works in memory.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, remoteAvailable, remoteReady, isLoggedIn, remoteProgress.isError])

  const selectedIndex = Math.max(
    0,
    steps.findIndex((step) => step.id === selectedId),
  )
  const selected = steps[selectedIndex] ?? steps[0]

  const spentMinutes = steps
    .slice(0, doneCount)
    .reduce((sum, step) => sum + step.ownerMinutes, 0)
  const remainingMinutes = totalMinutes - spentMinutes
  const progressPercent = Math.round((doneCount / totalSteps) * 100)
  const allDone = doneCount >= totalSteps
  const activeStep = allDone ? undefined : steps[doneCount]
  const verifiedDocs = project.documents.filter(
    (doc) => doc.status === 'verified',
  ).length
  const isDirty =
    doneCount !== project.initialDone || checkedItems.length > 0

  if (!selected) return null

  const selectedStatus =
    selectedIndex < doneCount
      ? 'done'
      : selectedIndex === doneCount
        ? 'active'
        : 'upcoming'

  function selectStep(id: string) {
    setProgress((prev) => ({ ...prev, selectedId: id }))
  }

  function toggleCheck(key: string) {
    setProgress((prev) => {
      const checked = prev.checked ?? []
      return {
        ...prev,
        checked: checked.includes(key)
          ? checked.filter((item) => item !== key)
          : [...checked, key],
      }
    })
  }

  function completeActiveStep() {
    if (!activeStep) return
    setProgress((prev) => {
      const next = Math.min(prev.doneCount + 1, totalSteps)
      return {
        ...prev,
        doneCount: next,
        selectedId: steps[next]?.id ?? activeStep.id,
      }
    })
  }

  function undoLastStep() {
    setProgress((prev) => {
      const next = Math.max(prev.doneCount - 1, 0)
      return {
        ...prev,
        doneCount: next,
        selectedId: steps[next]?.id ?? prev.selectedId,
      }
    })
  }

  function resetDemo() {
    setProgress(initialProgress(project))
  }

  return (
    <div className="container page">
      <Seo
        title="Owner dashboard demo"
        description={
          isLoggedIn
            ? 'Try the Timeline Tracker, Effort Meter, smart suggestions, Document Vault and consultant chat on a sample business — your progress is saved to your account.'
            : 'Try the Timeline Tracker, Effort Meter, smart suggestions, Document Vault and consultant chat on a sample business — no login needed.'
        }
        path="/demo"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'BizLaunch owner dashboard demo',
          url: absoluteUrl('/demo'),
          applicationCategory: 'BusinessApplication',
        }}
      />

      <PageHero
        eyebrow="Interactive demo"
        title="Inside the owner dashboard"
        description={
          isLoggedIn
            ? 'Try the Timeline Tracker, Effort Meter, smart suggestions, Document Vault and consultant chat on a sample business. Tick your checklist, mark the current step complete and undo it — your progress is saved to your account.'
            : 'Try the Timeline Tracker, Effort Meter, smart suggestions, Document Vault and consultant chat on a sample business. Tick your checklist, mark the current step complete and undo it — your progress is saved in this browser and stays with you across pages.'
        }
      >
        <HeroFact value={`${doneCount}/${totalSteps}`} label="steps complete" />
        <HeroFact value={formatMinutes(totalMinutes)} label="total owner effort" />
        <HeroFact value={`${progressPercent}%`} label="launch progress" />
      </PageHero>

      <section className="demo-top" aria-label="Project summary">
        <div className="demo-top-head">
          <div>
            <span className="eyebrow">{project.package}</span>
            <h2>{project.name}</h2>
            <p className="demo-promise">{project.promise}</p>
          </div>
          <div className="demo-top-actions">
            {doneCount > project.initialDone && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={undoLastStep}
              >
                ← Undo last step
              </button>
            )}
            {isDirty && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetDemo}
              >
                Reset demo
              </button>
            )}
          </div>
        </div>

        <div className="demo-progress-row">
          <h3 className="tracker-headline" aria-live="polite">
            {allDone
              ? `All ${totalSteps} steps complete`
              : `Step ${doneCount + 1} of ${totalSteps} — ${activeStep?.title ?? ''}`}
          </h3>
          <div className="demo-progress-label">
            <span>{progressPercent}% complete</span>
            <span>Launch target: {project.launchBy}</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            aria-label="Launch progress"
          >
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="demo-metrics demo-metrics-meter">
          <EffortMeter
            spentMinutes={spentMinutes}
            totalMinutes={totalMinutes}
            remainingMinutes={remainingMinutes}
          />
          <div className="demo-metric">
            <strong>
              {verifiedDocs} of {project.documents.length}
            </strong>
            <span>Documents verified in vault</span>
          </div>
        </div>
      </section>

      <div className="demo-layout">
        <ol className="tracker" aria-label="Process steps">
          {steps.map((step, index) => {
            const status =
              index < doneCount
                ? 'done'
                : index === doneCount
                  ? 'active'
                  : 'upcoming'
            const isSelected = step.id === selected.id
            return (
              <li key={step.id}>
                <button
                  type="button"
                  className={`tracker-step is-${status} ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  onClick={() => selectStep(step.id)}
                  aria-current={isSelected ? 'step' : undefined}
                >
                  <span className="step-dot" aria-hidden="true">
                    {status === 'done' ? <Check size={16} /> : index + 1}
                  </span>
                  <span className="tracker-step-body">
                    <strong>{step.title}</strong>
                    <span>
                      {status === 'done'
                        ? 'Completed · '
                        : status === 'active'
                          ? 'Current step · '
                          : 'Upcoming · '}
                      {step.when} · {step.ownerMinutes} min owner effort
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <article className="step-panel">
          <p className="sr-only" role="status" aria-live="polite">
            Selected step: {selected.title} —{' '}
            {selectedStatus === 'done'
              ? 'completed'
              : selectedStatus === 'active'
                ? 'in progress'
                : 'upcoming'}
          </p>
          <div className="step-panel-head">
            <h3>{selected.title}</h3>
            <span className={`step-status is-${selectedStatus}`}>
              {selectedStatus === 'done'
                ? 'Completed'
                : selectedStatus === 'active'
                  ? 'In progress'
                  : 'Upcoming'}
            </span>
          </div>
          {!allDone && activeStep && (
            <p className="next-step-card">
              <strong>Next from you:</strong>{' '}
              {selectedStatus === 'done'
                ? `now on “${activeStep.title}” (${activeStep.ownerMinutes} min)`
                : activeStep.id === selected.id
                  ? `${selected.ownerAction} (${selected.ownerMinutes} min)`
                  : `finish “${activeStep.title}” first (${activeStep.ownerMinutes} min)`}
            </p>
          )}

          <dl className="step-details">
            <div className="step-row">
              <dt>When</dt>
              <dd>{selected.when}</dd>
            </div>
            <div className="step-row">
              <dt>Your part · {selected.ownerMinutes} min</dt>
              <dd>{selected.ownerAction}</dd>
            </div>
            <div className="step-row">
              <dt>Done in background</dt>
              <dd>{selected.background}</dd>
            </div>
            <div className="step-row">
              <dt>Owner</dt>
              <dd>{selected.consultant}</dd>
            </div>
          </dl>

          <p className="nudge">
            <Lightbulb size={16} aria-hidden="true" />{' '}
            <strong>Smart suggestion:</strong>{' '}
            {allDone
              ? 'All steps complete — your Handover Kit and Login Vault are ready in the Document Vault.'
              : selected.nudge}
          </p>

          <div className="checklist">
            <span className="tp-label">Your checklist for this step</span>
            <ul className="checklist-list">
              {selected.checklist.map((item, index) => {
                const key = `${selected.id}:${index}`
                const isChecked = checkedItems.includes(key)
                return (
                  <li key={key}>
                    <label
                      className={`checklist-item ${
                        isChecked ? 'is-done' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCheck(key)}
                      />
                      <span>{item}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="step-panel-actions">
            {selectedStatus === 'active' && activeStep && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={completeActiveStep}
              >
                Mark “{activeStep.title}” complete →
              </button>
            )}
            {selectedStatus === 'done' && !allDone && (
              <span className="step-done-note">
                Completed and verified — nothing needed from you.
              </span>
            )}
            {allDone && (
              <span className="step-done-note">
                <PartyPopper size={16} aria-hidden="true" /> Demo complete —
                launch approved.
              </span>
            )}
          </div>
        </article>
      </div>

      <div className="demo-two-col">
        <section className="vault-card" aria-labelledby="vault-heading">
          <h3 id="vault-heading">
            <Lock size={18} aria-hidden="true" /> Document Vault
          </h3>
          <ul className="vault-list">
            {project.documents.map((doc) => (
              <li className="vault-item" key={doc.id}>
                <div>
                  <strong>{doc.name}</strong>
                  <span>
                    {doc.kind} · {doc.note}
                  </span>
                </div>
                <span className={`vault-status is-${doc.status}`}>
                  {doc.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="chat-card" aria-labelledby="chat-heading">
          <h3 id="chat-heading">
            <MessageCircle size={18} aria-hidden="true" /> Consultant Chat
          </h3>
          <div className="chat-thread">
            {project.messages.map((message) => (
              <div
                key={message.id}
                className={`chat-bubble is-${message.from}`}
              >
                {message.text}
                <span className="chat-meta">
                  {message.from === 'consultant'
                    ? project.consultant
                    : project.owner}{' '}
                  · {message.time}
                </span>
              </div>
            ))}
          </div>
          <p className="chat-note">
            One chat for everything — no calls to CAs, designers or banks.
          </p>
        </section>
      </div>
    </div>
  )
}
