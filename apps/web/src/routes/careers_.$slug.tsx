import { createFileRoute, Link } from '@tanstack/react-router'
import { JobApplicationForm } from '../components/JobApplicationForm'
import { PageError, PageLoading } from '../components/QueryState'
import { getApiErrorStatus } from '../lib/api'
import {
  employmentTypeLabels,
  experienceLabel,
  formatJobDate,
  salaryLabel,
  useJob,
  workModeLabels,
  type JobDetail,
} from '../lib/careers'
import { Seo, absoluteUrl } from '../lib/seo'

export const Route = createFileRoute('/careers_/$slug')({
  component: JobPage,
})

const schemaEmploymentTypes: Record<string, string> = {
  full_time: 'FULL_TIME',
  part_time: 'PART_TIME',
  contract: 'CONTRACTOR',
  internship: 'INTERN',
}

function jobPostingJsonLd(job: JobDetail): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: [
      job.description,
      ...job.responsibilities,
      ...job.requirements,
    ].join('\n'),
    datePosted: job.publishedAt,
    ...(job.closesAt ? { validThrough: job.closesAt } : {}),
    employmentType: schemaEmploymentTypes[job.employmentType],
    totalJobOpenings: job.openingsCount,
    url: absoluteUrl(`/careers/${job.slug}`),
    hiringOrganization: {
      '@type': 'Organization',
      name: 'BizLaunch',
      sameAs: absoluteUrl('/'),
    },
    ...(job.workMode === 'remote'
      ? { jobLocationType: 'TELECOMMUTE' }
      : {
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: job.location,
              addressCountry: 'IN',
            },
          },
        }),
    ...(job.salary
      ? {
          baseSalary: {
            '@type': 'MonetaryAmount',
            currency: 'INR',
            value: {
              '@type': 'QuantitativeValue',
              ...(job.salary.min !== null ? { minValue: job.salary.min } : {}),
              ...(job.salary.max !== null ? { maxValue: job.salary.max } : {}),
              unitText: job.salary.period === 'month' ? 'MONTH' : 'YEAR',
            },
          },
        }
      : {}),
  }
}

function JobPage() {
  const { slug } = Route.useParams()
  const jobQuery = useJob(slug)

  if (jobQuery.isLoading) return <PageLoading label="Loading job…" />

  if (jobQuery.isError || !jobQuery.data) {
    if (getApiErrorStatus(jobQuery.error) === 404) {
      return (
        <div className="container page cr-page">
          <Seo
            title="Job not found"
            description="This job is not available."
            path={`/careers/${slug}`}
            robots="noindex, follow"
          />
          <section className="cr-empty">
            <h1>We can’t find this job.</h1>
            <p>The link may be wrong, or the job may have been removed.</p>
            <Link to="/careers" className="btn btn-primary">
              See open jobs
            </Link>
          </section>
        </div>
      )
    }
    return (
      <PageError
        error={jobQuery.error}
        onRetry={() => jobQuery.refetch()}
        title="We could not load this job."
      />
    )
  }

  const job = jobQuery.data
  const facts: Array<[string, string]> = [
    ['Location', job.location],
    ['Work mode', workModeLabels[job.workMode] ?? job.workMode],
    ['Job type', employmentTypeLabels[job.employmentType] ?? job.employmentType],
    ['Department', job.department],
    ['Experience', experienceLabel(job)],
    ['Salary', salaryLabel(job)],
    ['Openings', job.openingsCount > 1 ? String(job.openingsCount) : ''],
    [
      job.isOpen ? 'Apply by' : 'Closed on',
      job.isOpen || (job.closesAt && new Date(job.closesAt) < new Date())
        ? formatJobDate(job.closesAt)
        : '',
    ],
  ]

  return (
    <div className="container page cr-page">
      <Seo
        title={`${job.title}, ${job.location}`}
        description={job.summary.slice(0, 160)}
        path={`/careers/${job.slug}`}
        robots={job.isOpen ? 'index, follow' : 'noindex, follow'}
        jsonLd={job.isOpen ? jobPostingJsonLd(job) : undefined}
      />

      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/careers">Careers</Link>
        <span aria-hidden="true">/</span>
        <span>{job.title}</span>
      </nav>

      <header className="cr-head">
        <h1>{job.title}</h1>
        <p>{job.summary}</p>
        {job.isOpen && (
          <a href="#apply" className="btn btn-primary cr-jump">
            Apply for this job
          </a>
        )}
      </header>

      <dl className="cr-facts">
        {facts
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>

      <div className="cr-detail">
        <article className="cr-copy">
          <h2>About the role</h2>
          <p className="cr-description">{job.description}</p>
          <JobList title="What you will do" items={job.responsibilities} />
          <JobList title="What you need" items={job.requirements} />
          <JobList title="Nice to have" items={job.niceToHave} />
        </article>

        <section className="cr-apply" id="apply" aria-labelledby="apply-title">
          {job.isOpen ? (
            <JobApplicationForm job={job} key={job.slug} />
          ) : (
            <>
              <h2 id="apply-title">This job is closed.</h2>
              <p>We are no longer taking applications for this role.</p>
              <Link to="/careers" className="btn btn-primary">
                See open jobs
              </Link>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

function JobList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <>
      <h2>{title}</h2>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </>
  )
}
