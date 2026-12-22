import { Link, createFileRoute } from '@tanstack/react-router'
import {
  Building2,
  Headphones,
  MessagesSquare,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  type LucideIcon,
} from 'lucide-react'
import { CategoryPill } from '../components/IdeaBlocks'
import { PageError } from '../components/QueryState'
import { SkeletonCards } from '../components/Skeleton'
import { useIdeas } from '../lib/queries'
import { Seo, SITE_NAME, SITE_URL } from '../lib/seo'

export const Route = createFileRoute('/')({
  component: HomePage,
})

const modelStages = [
  {
    step: '01',
    title: 'Build',
    text: 'Day 1–30. We register the company, set up GST, bank, website, CRM/ERP, branding, SOPs and accounting. Owner spends only 3–4 hours on approvals and KYC.',
  },
  {
    step: '02',
    title: 'Operate',
    text: 'Month 1–6. We run accounting, GST filing, CRM, website and reports in the background while the owner watches the dashboard.',
  },
  {
    step: '03',
    title: 'Transfer / Continue',
    text: 'Anytime. The owner takes over with a complete Handover Kit, or keeps us as their permanent backend office.',
  },
]

const howItWorks = [
  {
    step: '1',
    title: 'Find your plan',
    text: 'Choose Zero Effort, Guided or Self. Nothing to pay to explore.',
    minutes: '5 min',
  },
  {
    step: '2',
    title: 'Free launch call',
    text: 'We confirm the scope and send a fixed quote in writing.',
    minutes: '15 min',
  },
  {
    step: '3',
    title: 'Share KYC',
    text: 'One simple checklist with your consultant. No office visits.',
    minutes: 'About 30 min',
  },
  {
    step: '4',
    title: 'We build and run it',
    text: 'Track every step in your dashboard. Take over whenever you want.',
    minutes: '0 min',
  },
]

const effortModes = [
  { name: 'Zero Effort', owner: '2–3 hrs', note: 'We do 95% of the work' },
  { name: 'Guided Effort', owner: '8–10 hrs', note: 'Calls + checklists' },
  { name: 'Self Effort', owner: '20+ hrs', note: 'Templates + 1 doubt call' },
]

const quickLinks: Array<{
  to: string
  icon: LucideIcon
  title: string
  text: string
  cta: string
}> = [
  {
    to: '/products',
    icon: Store,
    title: 'First 10 products',
    text: 'Flipkart-style listings — price, delivery time, inclusions, seller rating and reviews.',
    cta: 'Browse products',
  },
  {
    to: '/packages',
    icon: Package,
    title: 'Plans & effort modes',
    text: 'Zero Effort, Guided or Self — see what’s included, how long it takes and which fits you best.',
    cta: 'See plans',
  },
  {
    to: '/demo',
    icon: Sparkles,
    title: 'Owner dashboard demo',
    text: 'Timeline tracker, effort meter, smart suggestions, document vault and consultant chat.',
    cta: 'Open demo',
  },
  {
    to: '/answers',
    icon: MessagesSquare,
    title: 'Answers, community & support',
    text: 'FAQs, founder community questions and a direct line to a real consultant.',
    cta: 'Get answers',
  },
  {
    to: '/businesses',
    icon: Building2,
    title: '200 small business ideas',
    text: 'Ground-level ideas across local, food, agriculture, supply chain, import/export and digital — with daily earnings, risks and first steps.',
    cta: 'Explore businesses',
  },
  {
    to: '/how-we-work',
    icon: ShieldCheck,
    title: 'Transparency, research & operations',
    text: 'Our transparency promises beside our priorities, the full research plan and how we operate every day.',
    cta: 'See how we work',
  },
  {
    to: '/contact',
    icon: Headphones,
    title: 'Talk to us',
    text: 'Send a question, book a free launch call or chat with a Business Process Manager.',
    cta: 'Contact us',
  },
]

function HomePage() {
  const ideasQuery = useIdeas()
  const sections = ideasQuery.data?.items ?? []

  return (
    <>
      <Seo
        title="BizLaunch — Business Setup & Management Marketplace"
        description="Launch a business in India with zero effort and full transparency. Compare setup and management products, pick a plan, and track every step from registration to launch."
        path="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: SITE_NAME,
            url: SITE_URL,
            description:
              'Corporate marketplace for business setup and management in India.',
          },
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_NAME,
            url: SITE_URL,
          },
        ]}
      />
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Business setup in India</span>
            <h1>
              We set up and run your business. <span>You take over any time.</span>
            </h1>
            <p className="hero-lead">
              Registration, GST, bank account, website, CRM and accounting —
              handled by one team and one consultant. You give about 3 hours in
              total. We do the rest in the background.
            </p>
            <div className="hero-actions">
              <Link to="/packages" className="btn btn-primary">
                Find my package
              </Link>
              <Link to="/demo" className="btn btn-ghost">
                See the live demo
              </Link>
            </div>
            <ul className="hero-trust">
              <li>You own every account</li>
              <li>One consultant, one chat</li>
              <li>Takeover any time</li>
              <li>No hidden charges</li>
            </ul>
            <p className="hero-for">
              Built for coaching institutes, kirana shops, cafes, boutiques,
              farm businesses and agencies across India.
            </p>
          </div>

          <div className="hero-panel" aria-label="Key numbers">
            <div className="hero-panel-head">
              <span className="dot" />
              Live promise to the owner
            </div>
            <p className="hero-panel-quote">
              “Your business will be live in 21 days. You need to give only 3
              hours total. We will do the rest in background.”
            </p>
            <div className="hero-panel-progress">
              <div className="hero-panel-progress-head">
                <span>Step 5 of 8 — Brand + Website</span>
                <span>50%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: '50%' }} />
              </div>
            </div>
            <div className="hero-panel-stats">
              <div>
                <strong>18 days</strong>
                <span>Pvt Ltd + GST + Website example</span>
              </div>
              <div>
                <strong>3.5 hrs</strong>
                <span>Owner effort for that package</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section container" aria-labelledby="how-heading">
        <div className="section-heading">
          <span className="eyebrow">How it works</span>
          <h2 id="how-heading">Four simple steps. One team does the work.</h2>
        </div>
        <ol className="how-grid">
          {howItWorks.map((item) => (
            <li className="how-card" key={item.step}>
              <span className="how-step">{item.step}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="how-minutes">
                  Your time: {item.minutes}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">The model</span>
          <h2>Build → Operate → Transfer or Continue</h2>
          <p>We don’t just register a business — we hand over one that is ready to run.</p>
        </div>
        <div className="stage-grid">
          {modelStages.map((stage) => (
            <article className="stage-card" key={stage.step}>
              <span className="stage-step">{stage.step}</span>
              <h3>{stage.title}</h3>
              <p>{stage.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">Package logic</span>
          <h2>Sell effort levels, not just services</h2>
        </div>
        <div className="effort-grid">
          {effortModes.map((mode) => (
            <div className="effort-card" key={mode.name}>
              <h3>{mode.name}</h3>
              <p className="effort-owner">Owner gives {mode.owner}</p>
              <p className="effort-note">{mode.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="cta-band">
          <div className="cta-band-copy">
            <span className="eyebrow">Built for the busy owner</span>
            <h2>You focus on your business. We handle the rest.</h2>
            <p>
              Registration, GST, website, CRM and accounting are the work you
              never signed up for. Give us 3 hours — we hand you a business
              that is ready to run.
            </p>
            <div className="cta-band-actions">
              <Link to="/packages" className="btn btn-primary">
                Find your package
              </Link>
              <Link to="/demo" className="btn btn-ghost">
                See a live demo
              </Link>
            </div>
          </div>
          <ul className="cta-band-points">
            <li>
              <strong>Plain updates, no jargon</strong>
              <span>
                “Step 3 of 8 — GST Filed” instead of 40-page reports.
              </span>
            </li>
            <li>
              <strong>One person to talk to</strong>
              <span>
                Your consultant coordinates CAs, designers and developers.
              </span>
            </li>
            <li>
              <strong>Always yours</strong>
              <span>
                Documents, logins and SOPs are handed over whenever you ask.
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <span className="eyebrow">Explore the platform</span>
          <h2>More than a concept — see how it works</h2>
          <p>
            Product listings, transparent pricing and a working preview of the
            owner dashboard.
          </p>
        </div>
        <div className="quick-grid">
          {quickLinks.map((item) => {
            const Icon = item.icon
            return (
              <Link key={item.to} to={item.to} className="quick-card">
                <span className="quick-emoji">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <span className="quick-cta">{item.cta} →</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="section container">
        <div className="section-heading heading-row">
          <div>
            <span className="eyebrow">The idea in detail</span>
            <h2>Browse every section</h2>
          </div>
          <Link to="/ideas" className="text-link">
            Open the full index →
          </Link>
        </div>
        {ideasQuery.isLoading && <SkeletonCards count={6} label="Loading idea sections…" />}
        {ideasQuery.isError && (
          <PageError
            embedded
            error={ideasQuery.error}
            onRetry={() => ideasQuery.refetch()}
            title="We could not load the idea sections."
          />
        )}
        {!ideasQuery.isLoading && !ideasQuery.isError && (
          <div className="idea-grid">
            {sections.map((section) => (
              <Link
                key={section.id}
                to="/ideas/$sectionId"
                params={{ sectionId: section.id }}
                className="idea-card"
              >
                <div className="idea-card-top">
                  <span className="idea-emoji">{section.emoji}</span>
                  <span className="idea-number">
                    {String(section.number).padStart(2, '0')}
                  </span>
                </div>
                <h3>{section.title}</h3>
                <p>{section.tagline}</p>
                <div className="idea-card-foot">
                  <CategoryPill category={section.category} />
                  <span className="reading-time">
                    {section.readingMinutes} min read
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
