import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { PageError } from '../components/QueryState'
import { SkeletonRows } from '../components/Skeleton'
import {
  careersSearchSchema,
  jobEmploymentTypes,
  jobWorkModes,
  type CareersSearch,
} from '../data/schemas'
import {
  employmentTypeLabels,
  experienceLabel,
  formatJobDate,
  salaryLabel,
  useJobs,
  workModeLabels,
  type JobSummary,
} from '../lib/careers'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/careers')({
  validateSearch: (search) => careersSearchSchema.parse(search),
  component: CareersPage,
})

function CareersPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/careers' })
  const jobsQuery = useJobs(search)

  const jobs = jobsQuery.data?.data ?? []
  const meta = jobsQuery.data?.meta
  const options = jobsQuery.data?.options
  const page = search.page ?? 1
  const filtered = Boolean(
    search.q?.trim() ||
      search.department ||
      search.location ||
      search.mode ||
      search.type,
  )
  const noOpenJobs =
    jobsQuery.isSuccess && !filtered && page === 1 && meta?.total === 0

  function update(patch: Partial<CareersSearch>) {
    navigate({
      search: (prev) => ({ ...prev, page: undefined, ...patch }),
      replace: true,
      resetScroll: false,
    })
  }

  return (
    <div className="container page cr-page">
      <Seo
        title="Careers"
        description="Open jobs at BizLaunch. See the role, location and requirements, then apply online with your resume."
        path="/careers"
      />

      <header className="cr-head">
        <span className="eyebrow">Careers at BizLaunch</span>
        <h1>Help new businesses open their doors.</h1>
        <p>
          We register, set up and run businesses for owners across India. Find a
          role below and apply with your resume. You don’t need an account.
        </p>
      </header>

      {jobsQuery.isError ? (
        <PageError
          embedded
          error={jobsQuery.error}
          onRetry={() => jobsQuery.refetch()}
          title="We could not load the open jobs."
        />
      ) : noOpenJobs ? (
        <section className="cr-empty">
          <h2>No open jobs right now.</h2>
          <p>
            New roles are listed here as soon as they open. If you have a
            question about working with us, send us a message.
          </p>
          <Link to="/contact" className="btn btn-primary">
            Contact us
          </Link>
        </section>
      ) : (
        <>
          <div className="cr-filters" role="search" aria-label="Find a job">
            <label className="cr-field cr-field-search">
              <span>Search</span>
              <input
                type="search"
                placeholder="Job title or keyword"
                value={search.q ?? ''}
                onChange={(event) =>
                  update({ q: event.target.value || undefined })
                }
              />
            </label>
            <FilterSelect
              label="Department"
              value={search.department}
              options={(options?.departments ?? []).map((v) => [v, v])}
              onChange={(department) => update({ department })}
            />
            <FilterSelect
              label="Location"
              value={search.location}
              options={(options?.locations ?? []).map((v) => [v, v])}
              onChange={(location) => update({ location })}
            />
            <FilterSelect
              label="Work mode"
              value={search.mode}
              options={jobWorkModes.map((v) => [v, workModeLabels[v]])}
              onChange={(value) =>
                update({ mode: value as CareersSearch['mode'] })
              }
            />
            <FilterSelect
              label="Job type"
              value={search.type}
              options={jobEmploymentTypes.map((v) => [
                v,
                employmentTypeLabels[v],
              ])}
              onChange={(value) =>
                update({ type: value as CareersSearch['type'] })
              }
            />
          </div>

          {jobsQuery.isLoading ? (
            <SkeletonRows count={3} label="Loading open jobs…" />
          ) : (
            <>
              <div className="cr-count">
                <p aria-live="polite">
                  {meta?.total ?? 0} open {meta?.total === 1 ? 'job' : 'jobs'}
                </p>
                {filtered && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => navigate({ search: {}, replace: true })}
                  >
                    Clear filters
                  </button>
                )}
              </div>
              {jobs.length === 0 ? (
                <section className="cr-empty">
                  <h2>No jobs match this search.</h2>
                  <p>Try another keyword, or clear the filters.</p>
                </section>
              ) : (
                <ul className="cr-list">
                  {jobs.map((job) => (
                    <JobRow job={job} key={job.id} />
                  ))}
                </ul>
              )}
              {meta && meta.lastPage > 1 && (
                <nav className="cr-pager" aria-label="Job pages">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={page <= 1}
                    onClick={() =>
                      update({ page: page > 2 ? page - 1 : undefined })
                    }
                  >
                    Previous
                  </button>
                  <span>
                    Page {page} of {meta.lastPage}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={page >= meta.lastPage}
                    onClick={() => update({ page: page + 1 })}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value?: string
  options: Array<[string, string]>
  onChange: (value: string | undefined) => void
}) {
  // Keep a value from the URL visible even if no open job uses it any more.
  const shown =
    value && !options.some(([key]) => key === value)
      ? [...options, [value, value] as [string, string]]
      : options
  return (
    <label className="cr-field">
      <span>{label}</span>
      <select
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || undefined)}
      >
        <option value="">Any</option>
        {shown.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

function JobRow({ job }: { job: JobSummary }) {
  const extras = [experienceLabel(job), salaryLabel(job)].filter(Boolean)
  return (
    <li className="cr-row">
      <div className="cr-row-main">
        <h2>
          <Link to="/careers/$slug" params={{ slug: job.slug }}>
            {job.title}
          </Link>
        </h2>
        <p className="cr-row-facts">
          {job.location} · {workModeLabels[job.workMode] ?? job.workMode} ·{' '}
          {employmentTypeLabels[job.employmentType] ?? job.employmentType}
        </p>
        <p className="cr-row-summary">{job.summary}</p>
      </div>
      <div className="cr-row-side">
        <strong>{job.department}</strong>
        {extras.map((item) => (
          <span key={item}>{item}</span>
        ))}
        {job.closesAt && <span>Closes {formatJobDate(job.closesAt)}</span>}
      </div>
    </li>
  )
}
