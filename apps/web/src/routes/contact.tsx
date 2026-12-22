import { createFileRoute } from '@tanstack/react-router'
import { HeroFact, PageHero } from '../components/PageHero'
import { Mail } from 'lucide-react'
import { SkeletonRows } from '../components/Skeleton'
import { SupportForm } from '../components/SupportForm'
import { useSupportChannels } from '../lib/queries'
import { Seo, absoluteUrl } from '../lib/seo'

export const Route = createFileRoute('/contact')({
  component: ContactPage,
})

function ContactPage() {
  const channelsQuery = useSupportChannels()
  const supportChannels = channelsQuery.data ?? []

  return (
    <div className="container page">
      <Seo
        title="Contact BizLaunch"
        description="Send a question, book a free 15-minute launch call or chat with a Business Process Manager. Mon–Sat, 9 AM – 8 PM IST."
        path="/contact"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          name: 'Contact BizLaunch',
          url: absoluteUrl('/contact'),
        }}
      />

      <PageHero
        eyebrow="Contact us"
        title="Tell us about your business — we’ll show you the next step"
        description="Send a question, book a free 15-minute launch call or chat with a Business Process Manager. No payment, no pressure — just a clear answer for your business type."
      >
        <HeroFact value="Free" label="15-minute launch call" />
        <HeroFact value="~15 min" label="typical chat reply" />
        <HeroFact value="Mon–Sat" label="9 AM – 8 PM IST" />
      </PageHero>

      <section aria-labelledby="contact-heading">
        <div className="section-heading">
          <span className="eyebrow">Talk to us</span>
          <h2 id="contact-heading">Pick whatever is easiest for you</h2>
          <p>
            One chat for everything, or send the form and we will get back the
            same working day.
          </p>
        </div>

        <div className="support-layout">
          <div className="support-channels">
            <article className="support-card">
              <span className="support-icon">
                <Mail size={20} aria-hidden="true" />
              </span>
              <div>
                <h4>Reach us directly</h4>
                <ul className="vault-list contact-list">
                  <li className="vault-item">
                    <div>
                      <strong>Email</strong>
                      <span>hello@bizlaunch.in · same working day</span>
                    </div>
                  </li>
                  <li className="vault-item">
                    <div>
                      <strong>Phone / WhatsApp</strong>
                      <span>
                        Our phone and WhatsApp number will be published here at
                        launch. Until then, use email or the form.
                      </span>
                    </div>
                  </li>
                  <li className="vault-item">
                    <div>
                      <strong>Where we are</strong>
                      <span>
                        Kolkata &amp; Mathura (first test cities) · pan-India
                        online
                      </span>
                    </div>
                  </li>
                </ul>
              </div>
            </article>

            {channelsQuery.isLoading && (
              <SkeletonRows count={2} label="Loading support channels…" />
            )}
            {!channelsQuery.isLoading &&
              supportChannels.map((channel) => (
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
