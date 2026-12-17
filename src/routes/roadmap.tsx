import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { HeroFact, PageHero } from '../components/PageHero'
import { IdeaBlocks } from '../components/IdeaBlocks'
import { getSection } from '../data/ideas'
import {
  milestoneKey,
  roadmapMilestoneKeys,
  roadmapPhases,
} from '../data/roadmap'
import { roadmapProgressSchema, type RoadmapProgress } from '../data/schemas'

export const Route = createFileRoute('/roadmap')({
  component: RoadmapPage,
})

const STORAGE_KEY = 'bizlaunch.roadmap.progress.v1'

function loadProgress(): RoadmapProgress {
  if (typeof window === 'undefined') return { done: [] }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { done: [] }
    const parsed = roadmapProgressSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return { done: [] }
    const valid = new Set(roadmapMilestoneKeys)
    return { done: parsed.data.done.filter((key) => valid.has(key)) }
  } catch {
    return { done: [] }
  }
}

function RoadmapPage() {
  const timeline = getSection('timeline')
  const research = getSection('research')
  const openQuestions = getSection('open-questions')

  const [progress, setProgress] = useState<RoadmapProgress>(() =>
    loadProgress(),
  )
  const [selectedPhaseId, setSelectedPhaseId] = useState(
    roadmapPhases[0]?.id ?? '',
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Storage can be unavailable (private mode, quota) — tracker still works in memory.
    }
  }, [progress])

  const doneSet = new Set(progress.done)
  const totalMilestones = roadmapMilestoneKeys.length
  const doneMilestones = progress.done.length
  const percent = Math.round((doneMilestones / totalMilestones) * 100)

  const phaseDoneCount = (phase: (typeof roadmapPhases)[number]) =>
    phase.milestones.filter((milestone) =>
      doneSet.has(milestoneKey(phase.id, milestone.id)),
    ).length

  const phaseStatus = (phase: (typeof roadmapPhases)[number]) => {
    const done = phaseDoneCount(phase)
    if (done === phase.milestones.length) return 'complete'
    if (done > 0) return 'active'
    return 'upcoming'
  }

  const completedPhases = roadmapPhases.filter(
    (phase) => phaseStatus(phase) === 'complete',
  ).length
  const currentPhase = roadmapPhases.find(
    (phase) => phaseStatus(phase) !== 'complete',
  )

  const selectedPhase =
    roadmapPhases.find((phase) => phase.id === selectedPhaseId) ??
    roadmapPhases[0]

  if (!selectedPhase) return null

  const selectedIndex = roadmapPhases.findIndex(
    (phase) => phase.id === selectedPhase.id,
  )
  const selectedDone = phaseDoneCount(selectedPhase)
  const selectedStatus = phaseStatus(selectedPhase)

  function toggleMilestone(key: string) {
    setProgress((prev) => ({
      done: prev.done.includes(key)
        ? prev.done.filter((item) => item !== key)
        : [...prev.done, key],
    }))
  }

  function setPhaseDone(
    phase: (typeof roadmapPhases)[number],
    done: boolean,
  ) {
    const keys = phase.milestones.map((milestone) =>
      milestoneKey(phase.id, milestone.id),
    )
    setProgress((prev) => {
      const rest = prev.done.filter((key) => !keys.includes(key))
      return { done: done ? [...rest, ...keys] : rest }
    })
  }

  function resetTracker() {
    setProgress({ done: [] })
  }

  function goToPhase(index: number) {
    const next = roadmapPhases[index]
    if (next) setSelectedPhaseId(next.id)
  }

  return (
    <div className="container page">
      <PageHero
        eyebrow="Roadmap"
        title="Launch plan for 2027 — tick it off with us"
        description="Validate in Dec 2026, launch a landing page in Feb 2027, reach beta by Jul–Sep and scale by Oct–Dec. Select a phase, tick milestones as you finish them and watch the tracker move — your progress is saved in this browser."
      >
        <HeroFact value={String(roadmapPhases.length)} label="phases" />
        <HeroFact value={String(totalMilestones)} label="milestones" />
        <HeroFact value={`${percent}%`} label="tracker complete" />
      </PageHero>

      <section
        className="demo-top roadmap-tracker"
        aria-label="2027 launch tracker"
      >
        <div className="demo-top-head">
          <div>
            <span className="eyebrow">Launch tracker · 2027</span>
            <h2>From validation to scale, one milestone at a time</h2>
            <p className="demo-promise">
              Tick milestones in the phase panel below. Your progress stays on
              this device and survives navigation and reloads.
            </p>
          </div>
          <div className="demo-top-actions">
            {doneMilestones > 0 && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetTracker}
              >
                Reset tracker
              </button>
            )}
          </div>
        </div>

        <div className="demo-progress-row">
          <div className="demo-progress-label">
            <span>
              {doneMilestones} of {totalMilestones} milestones complete
            </span>
            <span>{percent}% done</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Roadmap progress"
          >
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="demo-metrics">
          <div className="demo-metric">
            <strong>
              {completedPhases} of {roadmapPhases.length}
            </strong>
            <span>Phases complete</span>
          </div>
          <div className="demo-metric">
            <strong>{currentPhase ? currentPhase.title : 'All done'}</strong>
            <span>Now working on</span>
          </div>
          <div className="demo-metric">
            <strong>
              {doneMilestones}/{totalMilestones}
            </strong>
            <span>Milestones ticked</span>
          </div>
        </div>
      </section>

      <div className="roadmap-layout">
        <ol className="phase-list" aria-label="Roadmap phases">
          {roadmapPhases.map((phase, index) => {
            const status = phaseStatus(phase)
            const done = phaseDoneCount(phase)
            const isSelected = phase.id === selectedPhase.id
            return (
              <li key={phase.id}>
                <button
                  type="button"
                  className={`phase-btn ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedPhaseId(phase.id)}
                  aria-current={isSelected ? 'step' : undefined}
                >
                  <span className="phase-emoji" aria-hidden="true">
                    {phase.emoji}
                  </span>
                  <span className="phase-btn-body">
                    <strong>
                      {index + 1}. {phase.title}
                    </strong>
                    <span>
                      {phase.when} · {done}/{phase.milestones.length} milestones
                    </span>
                  </span>
                  <span className={`phase-pill is-${status}`}>
                    {status === 'complete'
                      ? 'Done'
                      : status === 'active'
                        ? 'In progress'
                        : 'Upcoming'}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>

        <article className="phase-panel" aria-live="polite">
          <div className="step-panel-head">
            <div>
              <span className="phase-when">
                {selectedPhase.emoji} {selectedPhase.when}
              </span>
              <h3>{selectedPhase.title}</h3>
            </div>
            <span className={`phase-pill is-${selectedStatus}`}>
              {selectedStatus === 'complete'
                ? 'Phase done'
                : selectedStatus === 'active'
                  ? 'In progress'
                  : 'Upcoming'}
            </span>
          </div>

          <p className="phase-summary">{selectedPhase.summary}</p>

          <div>
            <span className="tp-label">What happens in this phase</span>
            <ul className="block-list research-questions">
              {selectedPhase.focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="checklist">
            <span className="tp-label">
              Milestones — tick as you complete ({selectedDone}/
              {selectedPhase.milestones.length})
            </span>
            <ul className="checklist-list">
              {selectedPhase.milestones.map((milestone) => {
                const key = milestoneKey(selectedPhase.id, milestone.id)
                const isChecked = doneSet.has(key)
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
                        onChange={() => toggleMilestone(key)}
                      />
                      <span>{milestone.label}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            <span className="tp-label">Success looks like</span>
            <ul className="tag-list">
              {selectedPhase.kpis.map((kpi) => (
                <li key={kpi}>{kpi}</li>
              ))}
            </ul>
          </div>

          <div className="step-panel-actions">
            {selectedDone < selectedPhase.milestones.length ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPhaseDone(selectedPhase, true)}
              >
                Mark “{selectedPhase.title}” complete
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPhaseDone(selectedPhase, false)}
              >
                Reopen this phase
              </button>
            )}
          </div>

          <div className="phase-nav">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={selectedIndex <= 0}
              onClick={() => goToPhase(selectedIndex - 1)}
            >
              ← Previous phase
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              disabled={selectedIndex >= roadmapPhases.length - 1}
              onClick={() => goToPhase(selectedIndex + 1)}
            >
              Next phase →
            </button>
          </div>
        </article>
      </div>

      {timeline && (
        <p className="result-count roadmap-note">
          Source notes:{' '}
          <Link
            to="/ideas/$sectionId"
            params={{ sectionId: timeline.id }}
            className="text-link"
          >
            Timeline To Launch 2027 section →
          </Link>
        </p>
      )}

      <div className="roadmap-columns">
        {research && (
          <section>
            <div className="roadmap-section-head">
              <h2>
                {research.emoji} {research.title}
              </h2>
              <Link
                to="/ideas/$sectionId"
                params={{ sectionId: research.id }}
                className="text-link"
              >
                Open section →
              </Link>
            </div>
            <IdeaBlocks blocks={research.blocks} />
          </section>
        )}
        {openQuestions && (
          <section>
            <div className="roadmap-section-head">
              <h2>
                {openQuestions.emoji} {openQuestions.title}
              </h2>
              <Link
                to="/ideas/$sectionId"
                params={{ sectionId: openQuestions.id }}
                className="text-link"
              >
                Open section →
              </Link>
            </div>
            <IdeaBlocks blocks={openQuestions.blocks} />
          </section>
        )}
      </div>
    </div>
  )
}
