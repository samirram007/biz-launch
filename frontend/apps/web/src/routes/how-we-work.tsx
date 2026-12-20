import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { HeroFact, PageHero } from '../components/PageHero'
import { PageError } from '../components/QueryState'
import { useOperationsPlaybook } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'

export const Route = createFileRoute('/how-we-work')({
  component: OperationsPage,
})

function OperationsPage() {
  const [focus, setFocus] = useState<'both' | 'transparency' | 'priority'>(
    'both',
  )
  const playbookQuery = useOperationsPlaybook()

  if (playbookQuery.isLoading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading how we work…</h3>
        </div>
      </div>
    )
  }

  if (playbookQuery.isError) {
    return (
      <PageError
        error={playbookQuery.error}
        onRetry={() => playbookQuery.refetch()}
        title="We could not load the operations playbook."
      />
    )
  }

  const playbook = playbookQuery.data
  if (!playbook) return null

  const {
    promise,
    transparency,
    researchTracks,
    businessTypes,
    operationSteps,
    rhythms,
    benchmarks,
  } = playbook

  return (
    <div className="container page">
      <Seo
        title="How we work — transparency, priority & research"
        description="Every BizLaunch promise has a matching priority behind it. See the transparency board, operating rhythm, research tracks and process maps by business type."
        path="/how-we-work"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'How BizLaunch works',
          url: absoluteUrl('/how-we-work'),
        }}
      />

      <PageHero
        eyebrow="Transparency, priority & research"
        title="See what we see — and exactly how we operate"
        description="Every promise we make to an owner has a matching priority behind it. Below: transparency and priority side by side, the operating rhythm that runs your account, and our research plan in full detail."
      >
        <HeroFact
          value={String(transparency.length)}
          label="transparency promises"
        />
        <HeroFact
          value={String(researchTracks.length)}
          label="research tracks"
        />
        <HeroFact
          value={String(operationSteps.length)}
          label="step operation flow"
        />
      </PageHero>

      <section aria-labelledby="tp-heading">
        <div className="section-heading">
          <span className="eyebrow">Side by side</span>
          <h2 id="tp-heading">Transparency and priority work together</h2>
          <p>
            Left is what you can always see. Right is the standard we hold
            ourselves to when nobody is watching.
          </p>
        </div>

        <div className="filter-chips tp-toggle" role="group" aria-label="Focus the transparency board">
          <button
            type="button"
            className={`chip ${focus === 'both' ? 'is-active' : ''}`}
            aria-pressed={focus === 'both'}
            onClick={() => setFocus('both')}
          >
            Side by side
          </button>
          <button
            type="button"
            className={`chip ${focus === 'transparency' ? 'is-active' : ''}`}
            aria-pressed={focus === 'transparency'}
            onClick={() => setFocus('transparency')}
          >
            Focus on transparency
          </button>
          <button
            type="button"
            className={`chip ${focus === 'priority' ? 'is-active' : ''}`}
            aria-pressed={focus === 'priority'}
            onClick={() => setFocus('priority')}
          >
            Focus on priority
          </button>
        </div>

        <div className={`tp-board focus-${focus}`}>
          <div className="tp-head" aria-hidden="true">
            <span />
            <span className="tp-column-label is-transparency">
              Transparency · what you see
            </span>
            <span className="tp-column-label is-priority">
              Priority · what we protect
            </span>
          </div>
          {transparency.map((row) => (
            <article className="tp-row" key={row.area}>
              <div className="tp-area">
                <span className="idea-emoji">{row.emoji}</span>
                <strong>{row.area}</strong>
              </div>
              <div className="tp-cell is-transparency">
                <span className="tp-label tp-label-transparency">You see</span>
                <p>{row.transparency}</p>
              </div>
              <div className="tp-cell is-priority">
                <span className="tp-label tp-label-priority">
                  We prioritise
                </span>
                <p>{row.priority}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="section"
        aria-labelledby="operations-heading"
      >
        <div className="section-heading">
          <span className="eyebrow">How we operate</span>
          <h2 id="operations-heading">One owner, one manager, a quiet engine</h2>
          <p>
            You talk to one Business Process Manager. Behind them, a system and
            a verified network move every task without bothering you.
          </p>
        </div>

        <div className="ops-flow">
          {operationSteps.map((step) => (
            <article className="ops-step" key={step.step}>
              <div className="ops-step-head">
                <span className="step-index">{step.step}</span>
                <span className="ops-cadence">{step.cadence}</span>
              </div>
              <h4>{step.title}</h4>
              <dl className="step-details">
                <div className="step-row">
                  <dt>Who</dt>
                  <dd>{step.owner}</dd>
                </div>
                <div className="step-row">
                  <dt>System</dt>
                  <dd>{step.system}</dd>
                </div>
                <div className="step-row">
                  <dt>Output</dt>
                  <dd>{step.output}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <h3 className="sub-heading community-feed-head">
          Our operating promise
        </h3>
        <div className="promise-grid">
          {promise.map((item) => (
            <div className="stat" key={item.label}>
              <span className="stat-value">{item.value}</span>
              <span className="stat-label">{item.label}</span>
            </div>
          ))}
        </div>

        <h3 className="sub-heading community-feed-head">
          The rhythm we run on
        </h3>
        <div className="rhythm-grid">
          {rhythms.map((rhythm) => (
            <article className="rhythm-card" key={rhythm.cadence}>
              <span className="eyebrow">{rhythm.cadence}</span>
              <h4>{rhythm.title}</h4>
              <ul className="package-list">
                {rhythm.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="research-heading">
        <div className="section-heading">
          <span className="eyebrow">Research in detail</span>
          <h2 id="research-heading">What we are studying before we scale</h2>
          <p>
            Four tracks run in the background: processes, owner effort,
            professional costs and standard timelines.
          </p>
        </div>

        <div className="research-grid">
          {researchTracks.map((track) => (
            <article className="research-card" key={track.id}>
              <div className="research-head">
                <span className="idea-emoji">{track.emoji}</span>
                <div>
                  <h3>{track.title}</h3>
                  <span className="research-status">{track.status}</span>
                </div>
              </div>
              <p className="research-method">{track.method}</p>
              <p className="research-sample">
                <strong>Sample:</strong> {track.sample}
              </p>
              <div className="research-progress">
                <div className="demo-progress-label">
                  <span>Research progress</span>
                  <span>{track.progress}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${track.progress}%` }}
                  />
                </div>
              </div>
              <div>
                <span className="tp-label">Questions we are answering</span>
                <ul className="block-list research-questions">
                  {track.questions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <h3 className="sub-heading community-feed-head">
          Standard Timeline Database — working benchmarks
        </h3>
        <div className="table-wrap">
          <table className="block-table">
            <thead>
              <tr>
                <th scope="col">Task</th>
                <th scope="col">Standard days</th>
                <th scope="col">Owner effort</th>
              </tr>
            </thead>
            <tbody>
              {benchmarks.map((item) => (
                <tr key={item.task}>
                  <td>{item.task}</td>
                  <td>{item.days}</td>
                  <td>{item.ownerEffort}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="sub-heading community-feed-head">
          Process maps by business type
        </h3>
        <div className="map-grid">
          {businessTypes.map((type) => (
            <article className="map-card" key={type.id}>
              <div className="map-head">
                <span className="idea-emoji">{type.emoji}</span>
                <div>
                  <h4>{type.name}</h4>
                  <p className="map-meta">
                    {type.timeline} · Owner gives {type.ownerEffort}
                  </p>
                </div>
              </div>
              <div className="map-cols">
                <div>
                  <span className="map-stage is-build">Build</span>
                  <ul>
                    {type.build.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="map-stage is-operate">Operate</span>
                  <ul>
                    {type.operate.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="map-stage is-takeover">Takeover</span>
                  <ul>
                    {type.takeover.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
