import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { HeroFact, PageHero } from '../components/PageHero'
import { SupportForm } from '../components/SupportForm'
import { PageError } from '../components/QueryState'
import { faqCategoryLabels } from '../lib/labels'
import { useAnswers } from '../lib/queries'
import { Seo } from '../lib/seo'
import { faqCategories, type FaqCategory } from '../data/schemas'

export const Route = createFileRoute('/answers')({
  component: AnswersPage,
})

function AnswersPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<FaqCategory | undefined>(undefined)
  const answersQuery = useAnswers()

  if (answersQuery.isLoading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading answers…</h3>
        </div>
      </div>
    )
  }

  if (answersQuery.isError) {
    return (
      <PageError
        error={answersQuery.error}
        onRetry={() => answersQuery.refetch()}
        title="We could not load answers and support."
      />
    )
  }

  const answers = answersQuery.data
  if (!answers) return null

  const { faqs, communitySpaces, communityThreads, supportChannels, meta } =
    answers

  const normalized = query.trim().toLowerCase()
  const filteredFaqs = faqs.filter((faq) => {
    if (category && faq.category !== category) return false
    if (!normalized) return true
    return [faq.question, faq.answer, ...(faq.tags ?? [])]
      .join(' ')
      .toLowerCase()
      .includes(normalized)
  })

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }

  return (
    <div className="container page">
      <Seo
        title="Answers, community & support"
        description="Every business question answered in one place — FAQs on setup, process, pricing and takeover, founder community threads and direct support."
        path="/answers"
        jsonLd={faqJsonLd}
      />

      <PageHero
        eyebrow="Answers, community & support"
        title="Every business question, answered in one place"
        description="Browse the FAQ, learn from other founders in the community, or reach a real person — we usually reply the same working day."
      >
        <HeroFact value={String(meta.total)} label="questions answered" />
        <HeroFact value={String(communitySpaces.length)} label="community spaces" />
        <HeroFact value={String(supportChannels.length)} label="support channels" />
      </PageHero>

      <section aria-labelledby="faq-heading">
        <div className="section-heading">
          <span className="eyebrow">FAQ</span>
          <h2 id="faq-heading">Frequently asked questions</h2>
        </div>

        <div className="filter-bar">
          <label className="search-field">
            <span className="sr-only">Search FAQs</span>
            <input
              type="search"
              placeholder="Search answers — takeover, GST, support, community…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div
            className="filter-chips"
            role="group"
            aria-label="Filter FAQs by topic"
          >
            <button
              type="button"
              className={`chip ${!category ? 'is-active' : ''}`}
              onClick={() => setCategory(undefined)}
            >
              All
            </button>
            {faqCategories.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? 'is-active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {faqCategoryLabels[item]}
              </button>
            ))}
          </div>
        </div>

        <p className="result-count">
          Showing {filteredFaqs.length} of {faqs.length} questions
        </p>

        {filteredFaqs.length === 0 ? (
          <div className="empty-state">
            <h3>No answers match that search yet.</h3>
            <p>Try another keyword, or send us the question below.</p>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setQuery('')
                setCategory(undefined)
              }}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="faq-list">
            {filteredFaqs.map((faq) => (
              <details className="faq-item" key={faq.id}>
                <summary>
                  <span className="faq-question">{faq.question}</span>
                  <span className="faq-tag">
                    {faqCategoryLabels[faq.category]}
                  </span>
                </summary>
                <p>{faq.answer}</p>
                {faq.tags && faq.tags.length > 0 && (
                  <ul className="faq-tags">
                    {faq.tags.map((tag) => (
                      <li key={tag}>#{tag}</li>
                    ))}
                  </ul>
                )}
              </details>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="community-heading">
        <div className="section-heading">
          <span className="eyebrow">Community</span>
          <h2 id="community-heading">Ask founders who have just done it</h2>
          <p>
            Real questions from owners setting up coaching institutes, cafes,
            shops and agencies — answered by peers and our CA partners.
          </p>
        </div>

        <div className="package-grid">
          {communitySpaces.map((space) => (
            <article className="package-card" key={space.id}>
              <div className="package-head">
                <span className="idea-emoji">{space.emoji}</span>
                <h3>{space.name}</h3>
              </div>
              <p className="package-summary">{space.description}</p>
              <p className="package-best">
                <strong>{space.meta}</strong>
              </p>
            </article>
          ))}
        </div>

        <h3 className="sub-heading community-feed-head">
          Recent community questions
        </h3>
        <div className="thread-list">
          {communityThreads.map((thread) => (
            <article className="thread-card" key={thread.id}>
              <div className="thread-top">
                <span className="thread-tag">{thread.tag}</span>
                <span className="thread-votes">▲ {thread.votes} helpful</span>
              </div>
              <h4>{thread.title}</h4>
              <p>{thread.body}</p>
              <div className="thread-meta">
                <span>{thread.author}</span>
                <span>
                  {thread.answers} answers
                  {thread.answeredBy
                    ? ` · top answer from ${thread.answeredBy}`
                    : ''}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="support-heading">
        <div className="section-heading">
          <span className="eyebrow">Support service</span>
          <h2 id="support-heading">Talk to a real person, fast</h2>
          <p>
            One consultant chat for everything, plus a launch call and WhatsApp
            updates. Send a message and we will get back to you.
          </p>
        </div>

        <div className="support-layout">
          <div className="support-channels">
            {supportChannels.map((channel) => (
              <article className="support-card" key={channel.id}>
                <span className="idea-emoji">{channel.emoji}</span>
                <div>
                  <h4>{channel.name}</h4>
                  <p className="support-detail">{channel.detail}</p>
                  <p className="support-availability">
                    {channel.availability}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <SupportForm />
        </div>
      </section>
    </div>
  )
}
