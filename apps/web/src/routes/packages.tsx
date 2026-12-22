import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Check, Clock, Headphones } from 'lucide-react'
import { HeroFact, PageHero } from '../components/PageHero'
import { PlanBuilder } from '../components/PlanBuilder'
import { PageError, PageLoading } from '../components/QueryState'
import { useEffortModes, usePackages, useRecommendEffort } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'
import type { EffortQuiz } from '../data/schemas'

export const Route = createFileRoute('/packages')({
  component: PackagesPage,
})

const timelineOptions: Array<{
  days: EffortQuiz['launchDays']
  label: string
}> = [
  { days: 15, label: 'Within 15 days' },
  { days: 21, label: 'About 21 days' },
  { days: 30, label: '30+ days' },
]

const budgetOptions: Array<{
  value: EffortQuiz['budget']
  label: string
}> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const startSteps = [
  {
    title: 'Choose a package',
    text: 'Zero Effort, Guided or Self. Nothing to pay to explore.',
  },
  {
    title: 'Free launch call',
    text: 'We confirm scope and send a fixed quote in writing.',
  },
  {
    title: 'You approve the quote',
    text: 'No surprises later. You approve before any work starts.',
  },
  {
    title: 'We build, you track',
    text: 'Follow every step in your dashboard. Take over any time.',
  },
]

function PackagesPage() {
  const packagesQuery = usePackages()
  const effortModesQuery = useEffortModes()

  const [tool, setTool] = useState<'fit' | 'build'>('fit')
  const [quiz, setQuiz] = useState<EffortQuiz>({
    hoursPerWeek: 3,
    launchDays: 21,
    budget: 'medium',
  })
  const recommendationQuery = useRecommendEffort(quiz)

  const packages = packagesQuery.data ?? []
  const effortModes = effortModesQuery.data ?? []
  const recommendation = recommendationQuery.data
  const mode = recommendation?.mode
  const reasons = recommendation?.reasons ?? []
  const totalFreeHours = recommendation?.totalFreeHours ?? 0

  function updateQuiz(patch: Partial<EffortQuiz>) {
    setQuiz((prev) => ({ ...prev, ...patch }))
  }

  if (packagesQuery.isLoading || effortModesQuery.isLoading) {
    return <PageLoading label="Loading plans…" />
  }

  if (packagesQuery.isError) {
    return (
      <PageError
        error={packagesQuery.error}
        onRetry={() => packagesQuery.refetch()}
        title="We could not load the plans."
      />
    )
  }

  if (effortModesQuery.isError) {
    return (
      <PageError
        error={effortModesQuery.error}
        onRetry={() => effortModesQuery.refetch()}
        title="We could not load the effort modes."
      />
    )
  }

  return (
    <div className="container page">
      <Seo
        title="Plans, effort modes & plan builder"
        description="See how Zero Effort, Guided Effort and Self Effort work, compare ways to start, and build a custom plan by structure, capital and services."
        path="/packages"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'BizLaunch plans and effort modes',
          url: absoluteUrl('/packages'),
        }}
      />

      <PageHero
        eyebrow="Plans & effort modes"
        title="Start with clarity — pay only when you’re ready"
        description="See how we work together, what’s included and how much of your time it takes. There’s nothing to pay to explore: a free launch call ends with a fixed, all-inclusive quote in writing that you approve before anything starts."
      >
        <HeroFact value={String(packages.length)} label="ways to work with us" />
        <HeroFact value={String(effortModes.length)} label="effort modes" />
        <HeroFact value="Free" label="launch call, no obligation" />
      </PageHero>

      <div className="page-cta-row">
        <Link to="/contact" className="btn btn-primary">
          <Headphones size={18} aria-hidden="true" />
          Talk to a consultant — free
        </Link>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setTool('build')
            document
              .getElementById('plan-tools')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        >
          Build my plan
        </button>
      </div>

      <section aria-labelledby="start-heading" className="package-strip">
        <h2 id="start-heading" className="sub-heading">
          How starting works
        </h2>
        <ol className="start-steps">
          {startSteps.map((item, index) => (
            <li key={item.title}>
              <span className="start-step-num">{index + 1}</span>
              <div>
                <strong>{item.title}</strong>
                <span>{item.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="packages-heading">
        <h2 id="packages-heading" className="sub-heading">
          Ways to start
        </h2>
        <div className="package-grid">
          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className={`package-card ${pkg.featured ? 'is-featured' : ''}`}
            >
              {pkg.featured && (
                <span className="package-badge">
                  <Check size={14} aria-hidden="true" />
                  Recommended
                </span>
              )}
              <div className="package-head">
                <span className="idea-emoji">{pkg.emoji}</span>
                <h3>{pkg.name}</h3>
              </div>
              <div className="package-price">
                {pkg.price}
                <small>
                  {pkg.billing}
                  {pkg.priceNote ? ` · ${pkg.priceNote}` : ''}
                </small>
              </div>
              <p className="package-summary">{pkg.summary}</p>
              <p className="package-choose">
                <strong>Choose this if:</strong> you want{' '}
                {pkg.bestFor.toLowerCase()}
              </p>
              <ul className="package-list">
                {pkg.includes.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="package-best">
                <strong>Best for:</strong> {pkg.bestFor}
              </p>
              <Link
                to="/book"
                search={{ package: pkg.id }}
                className={`btn ${pkg.featured ? 'btn-primary' : 'btn-ghost'} package-book-btn`}
              >
                Book this package
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="plan-tools" aria-labelledby="tools-heading">
        <div className="section-heading">
          <span className="eyebrow">Tools</span>
          <h2 id="tools-heading">Find your fit or build your plan</h2>
          <p>
            Answer three quick questions to see which effort mode suits you, or
            shape a custom plan by structure, capital and services.
          </p>
        </div>

        <div className="tool-tabs" role="tablist" aria-label="Plan tools">
          <button
            type="button"
            role="tab"
            id="tab-fit"
            aria-selected={tool === 'fit'}
            aria-controls="panel-fit"
            className={tool === 'fit' ? 'is-active' : ''}
            onClick={() => setTool('fit')}
          >
            Find your fit
          </button>
          <button
            type="button"
            role="tab"
            id="tab-build"
            aria-selected={tool === 'build'}
            aria-controls="panel-build"
            className={tool === 'build' ? 'is-active' : ''}
            onClick={() => setTool('build')}
          >
            Build your plan
          </button>
        </div>

        {tool === 'fit' ? (
          <div
            id="panel-fit"
            role="tabpanel"
            aria-labelledby="tab-fit"
            className="quiz-panel"
          >
            <div className="quiz-fields">
              <div className="quiz-field">
                <label htmlFor="quiz-hours">
                  Free time per week:{' '}
                  <span className="quiz-value">{quiz.hoursPerWeek} hrs</span>
                </label>
                <input
                  id="quiz-hours"
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={quiz.hoursPerWeek}
                  onChange={(event) =>
                    updateQuiz({ hoursPerWeek: Number(event.target.value) })
                  }
                />
              </div>

              <div className="quiz-field">
                <span className="quiz-label">
                  How fast do you want to launch?
                </span>
                <div
                  className="quiz-options"
                  role="group"
                  aria-label="Launch timeline"
                >
                  {timelineOptions.map((option) => (
                    <button
                      key={option.days}
                      type="button"
                      className={`chip ${
                        quiz.launchDays === option.days ? 'is-active' : ''
                      }`}
                      aria-pressed={quiz.launchDays === option.days}
                      onClick={() => updateQuiz({ launchDays: option.days })}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="quiz-field">
                <span className="quiz-label">Budget for getting it done</span>
                <div className="quiz-options" role="group" aria-label="Budget">
                  {budgetOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`chip ${
                        quiz.budget === option.value ? 'is-active' : ''
                      }`}
                      aria-pressed={quiz.budget === option.value}
                      onClick={() => updateQuiz({ budget: option.value })}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="quiz-result" aria-live="polite">
              {recommendationQuery.isError ? (
                <div>
                  <p className="form-error" role="alert">
                    Could not calculate a recommendation right now.
                  </p>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => recommendationQuery.refetch()}
                  >
                    Try again
                  </button>
                </div>
              ) : mode ? (
                <>
                  <span className="eyebrow">We suggest</span>
                  <h3>{mode.name}</h3>
                  <p className="quiz-result-sub">
                    {mode.alias} · {mode.recommendedFor}
                  </p>
                  <div className="quiz-result-stats">
                    <div>
                      <strong>{mode.ownerHours}</strong>
                      <span>Owner gives</span>
                    </div>
                    <div>
                      <strong>{totalFreeHours} hrs</strong>
                      <span>Free time before launch</span>
                    </div>
                  </div>
                  <p className="quiz-result-we">{mode.weDo}</p>
                  <ul className="quiz-reasons">
                    {reasons.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                  <Link to="/contact" className="btn btn-primary">
                    Talk to a consultant
                  </Link>
                </>
              ) : (
                <p className="result-count" role="status">
                  Calculating your fit…
                </p>
              )}
            </div>
          </div>
        ) : (
          <div id="panel-build" role="tabpanel" aria-labelledby="tab-build">
            <PlanBuilder />
          </div>
        )}
      </section>

      <section aria-labelledby="modes-heading">
        <div className="section-heading">
          <span className="eyebrow">Compare effort modes</span>
          <h2 id="modes-heading">Zero, Guided or Self</h2>
        </div>
        <div className="effort-grid">
          {effortModes.map((item) => (
            <article
              key={item.id}
              className={`effort-card ${
                mode?.id === item.id ? 'is-recommended' : ''
              }`}
            >
              {mode?.id === item.id && (
                <span className="effort-badge">
                  <Check size={14} aria-hidden="true" />
                  Recommended for you
                </span>
              )}
              <h3>{item.name}</h3>
              <p className="effort-owner">
                <Clock size={15} aria-hidden="true" /> {item.alias} · Owner
                gives {item.ownerHours}
              </p>
              <p className="effort-note">{item.weDo}</p>
              <ul className="package-list">
                {item.includes.map((inc) => (
                  <li key={inc}>
                    <Check size={15} aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
              <p className="effort-note effort-pricing">
                <strong>Best for:</strong> {item.recommendedFor}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
