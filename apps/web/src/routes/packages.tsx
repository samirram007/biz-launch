import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { HeroFact, PageHero } from '../components/PageHero'
import { PlanBuilder } from '../components/PlanBuilder'
import { PageError } from '../components/QueryState'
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

function PackagesPage() {
  const packagesQuery = usePackages()
  const effortModesQuery = useEffortModes()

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
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading plans…</h3>
        </div>
      </div>
    )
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
              <ul className="package-list">
                {pkg.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="package-best">
                <strong>Best for:</strong> {pkg.bestFor}
              </p>
              <Link
                to="/book"
                search={{ package: pkg.id }}
                className="btn btn-primary package-book-btn"
              >
                Book this package
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="builder-heading">
        <div className="section-heading">
          <span className="eyebrow">Plan builder</span>
          <h2 id="builder-heading">
            Choose a structure, set your capital, customise products
          </h2>
          <p>
            Pick a company structure, tell us how much capital you want to put
            in, then tick the products you need. We’ll shape the rest around
            your business.
          </p>
        </div>
        <PlanBuilder />
      </section>

      <section className="section" aria-labelledby="recommender-heading">
        <div className="section-heading">
          <span className="eyebrow">Suggestion engine</span>
          <h2 id="recommender-heading">Which effort mode fits you?</h2>
          <p>
            Answer three questions and we’ll suggest Zero Effort, Guided Effort
            or Self Effort — based on your time, speed and budget.
          </p>
        </div>

        <div className="quiz-panel">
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
              <p className="form-error" role="alert">
                Could not calculate a recommendation right now.
              </p>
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
              </>
            ) : (
              <p className="result-count" role="status">
                Calculating your fit…
              </p>
            )}
          </div>
        </div>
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
                <span className="effort-badge">Recommended for you</span>
              )}
              <h3>{item.name}</h3>
              <p className="effort-owner">
                {item.alias} · Owner gives {item.ownerHours}
              </p>
              <p className="effort-note">{item.weDo}</p>
              <ul className="package-list">
                {item.includes.map((inc) => (
                  <li key={inc}>{inc}</li>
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
