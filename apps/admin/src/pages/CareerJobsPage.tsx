import { useState, type FormEvent } from 'react'
import { AdminEmpty, AdminError, AdminLoading } from '../components/States'
import { SearchSelect } from '../components/ui/search-select'
import { getApiErrorMessage } from '../lib/api'
import {
  fetchAdminJob,
  useAdminJobs,
  useDeleteJob,
  useSaveJob,
  type AdminJob,
  type AdminJobSummary,
  type JobStatus,
} from '../lib/careers'

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
]
const workModes = [
  { value: 'onsite', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'remote', label: 'Remote' },
]
const jobTypes = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'part_time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
]
const salaryPeriods = [
  { value: 'year', label: 'Per year' },
  { value: 'month', label: 'Per month' },
]
const labelOf = (options: typeof workModes, value: string) =>
  options.find((option) => option.value === value)?.label ?? value

export function CareerJobsPage() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState<AdminJob | 'new' | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const jobsQuery = useAdminJobs(status, search.trim(), page)
  const saveJob = useSaveJob()
  const deleteJob = useDeleteJob()

  const jobs = jobsQuery.data?.data ?? []
  const meta = jobsQuery.data?.meta

  async function run(action: () => Promise<unknown>, done: string) {
    setMessage('')
    setError('')
    try {
      await action()
      setMessage(done)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function changeStatus(job: AdminJobSummary, next: JobStatus) {
    const question =
      next === 'published'
        ? `Publish "${job.title}"? It will appear on the website.`
        : `Close "${job.title}"? People will no longer be able to apply.`
    if (!window.confirm(question)) return
    void run(
      () => saveJob.mutateAsync({ id: job.id, data: { status: next } }),
      next === 'published' ? 'Job published.' : 'Job closed.',
    )
  }

  if (editing) {
    return (
      <JobForm
        job={editing === 'new' ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={(text) => {
          setEditing(null)
          setError('')
          setMessage(text)
        }}
      />
    )
  }

  return (
    <div className="stack">
      {message && <div className="notice is-success" role="status">{message}</div>}
      {error && <div className="notice is-error" role="alert">{error}</div>}
      <div className="card">
        <div className="section-title">
          <h2>Job openings</h2>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setMessage('')
              setEditing('new')
            }}
          >
            Add job
          </button>
        </div>

        <div className="toolbar">
          <input
            type="search"
            aria-label="Search jobs"
            placeholder="Search title, department or location…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
          <SearchSelect
            value={status}
            onValueChange={(value) => {
              setStatus(value)
              setPage(1)
            }}
            options={statusOptions}
            sheetTitle="Filter jobs by status"
            ariaLabel="Filter jobs by status"
          />
          <span className="muted">{meta ? `${meta.total} jobs` : ''}</span>
        </div>

        {jobsQuery.isLoading ? (
          <AdminLoading label="Loading jobs…" />
        ) : jobsQuery.isError ? (
          <AdminError
            error={jobsQuery.error}
            onRetry={() => jobsQuery.refetch()}
            title="We could not load jobs."
          />
        ) : jobs.length === 0 ? (
          <AdminEmpty
            title={search || status ? 'No jobs match this filter.' : 'No jobs yet.'}
            description={
              search || status
                ? undefined
                : 'Add a job, then publish it to show it on the careers page.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Closes</th>
                  <th>Applicants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => {
                  const expired = job.status === 'published' && !job.isOpen
                  return (
                    <tr key={job.id}>
                      <td>
                        <strong>{job.title}</strong>
                        <div className="muted">
                          {job.department} · {job.location}
                        </div>
                      </td>
                      <td>
                        {labelOf(jobTypes, job.employmentType)}
                        <div className="muted">
                          {labelOf(workModes, job.workMode)}
                        </div>
                      </td>
                      <td>
                        <span className={`status-pill is-${job.status}`}>
                          {expired ? 'expired' : job.status}
                        </span>
                      </td>
                      <td>
                        {job.closesAt
                          ? new Date(job.closesAt).toLocaleDateString('en-IN')
                          : 'No date'}
                      </td>
                      <td>{job.applicantCount ?? 0}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-small"
                            onClick={() =>
                              run(
                                async () => setEditing(await fetchAdminJob(job.id)),
                                '',
                              )
                            }
                          >
                            Edit
                          </button>
                          {job.status === 'published' ? (
                            <button
                              type="button"
                              className="btn btn-small"
                              disabled={saveJob.isPending}
                              onClick={() => changeStatus(job, 'closed')}
                            >
                              Close
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-small"
                              disabled={saveJob.isPending}
                              onClick={() => changeStatus(job, 'published')}
                            >
                              Publish
                            </button>
                          )}
                          {!job.applicantCount && (
                            <button
                              type="button"
                              className="btn btn-small btn-danger"
                              onClick={() => {
                                if (window.confirm(`Delete "${job.title}"?`)) {
                                  void run(
                                    () => deleteJob.mutateAsync(job.id),
                                    'Job deleted.',
                                  )
                                }
                              }}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={page} lastPage={meta?.lastPage ?? 1} onPage={setPage} />
      </div>
    </div>
  )
}

export function Pager({
  page,
  lastPage,
  onPage,
}: {
  page: number
  lastPage: number
  onPage: (page: number) => void
}) {
  if (lastPage <= 1) return null
  return (
    <div className="form-actions">
      <button
        type="button"
        className="btn btn-small"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        Previous
      </button>
      <span className="muted">
        Page {page} of {lastPage}
      </span>
      <button
        type="button"
        className="btn btn-small"
        disabled={page >= lastPage}
        onClick={() => onPage(page + 1)}
      >
        Next
      </button>
    </div>
  )
}

function localDate(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  const pad = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function JobForm({
  job,
  onCancel,
  onSaved,
}: {
  job: AdminJob | null
  onCancel: () => void
  onSaved: (message: string) => void
}) {
  const saveJob = useSaveJob()
  const [error, setError] = useState('')
  const [values, setValues] = useState({
    title: job?.title ?? '',
    department: job?.department ?? '',
    location: job?.location ?? '',
    workMode: job?.workMode ?? 'onsite',
    employmentType: job?.employmentType ?? 'full_time',
    experienceMin: job?.experienceMin?.toString() ?? '',
    experienceMax: job?.experienceMax?.toString() ?? '',
    salaryMin: job?.salary?.min?.toString() ?? '',
    salaryMax: job?.salary?.max?.toString() ?? '',
    salaryPeriod: job?.salary?.period ?? 'year',
    openings: String(job?.openingsCount ?? 1),
    closesAt: localDate(job?.closesAt ?? null),
    summary: job?.summary ?? '',
    description: job?.description ?? '',
    responsibilities: job?.responsibilities.join('\n') ?? '',
    requirements: job?.requirements.join('\n') ?? '',
    niceToHave: job?.niceToHave.join('\n') ?? '',
  })
  type Key = keyof typeof values

  const set = (key: Key) => (value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }))
  const number = (value: string) => (value.trim() === '' ? null : Number(value))
  const lines = (value: string) =>
    value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null
    const status = (submitter?.value || job?.status || 'draft') as JobStatus
    setError('')
    try {
      await saveJob.mutateAsync({
        id: job?.id,
        data: {
          title: values.title.trim(),
          department: values.department.trim(),
          location: values.location.trim(),
          work_mode: values.workMode,
          employment_type: values.employmentType,
          experience_min: number(values.experienceMin),
          experience_max: number(values.experienceMax),
          salary_min: number(values.salaryMin),
          salary_max: number(values.salaryMax),
          salary_period: values.salaryPeriod,
          openings_count: number(values.openings) ?? 1,
          // The job stays open until the end of the chosen day.
          closes_at: values.closesAt
            ? new Date(`${values.closesAt}T23:59:59`).toISOString()
            : null,
          summary: values.summary.trim(),
          description: values.description.trim(),
          responsibilities: lines(values.responsibilities),
          requirements: lines(values.requirements),
          nice_to_have: lines(values.niceToHave),
          status,
        },
      })
      onSaved(
        status === 'published' ? 'Job saved and published.' : `Job saved as ${status}.`,
      )
    } catch (err) {
      setError(getApiErrorMessage(err))
      window.scrollTo({ top: 0 })
    }
  }

  const input = (
    key: Key,
    label: string,
    props: React.ComponentProps<'input'> = {},
  ) => (
    <div className="field">
      <label htmlFor={`job-${key}`}>{label}</label>
      <input
        id={`job-${key}`}
        type="text"
        value={values[key]}
        onChange={(event) => set(key)(event.target.value)}
        {...props}
      />
    </div>
  )
  const area = (
    key: Key,
    label: string,
    props: React.ComponentProps<'textarea'> = {},
  ) => (
    <div className="field is-wide">
      <label htmlFor={`job-${key}`}>{label}</label>
      <textarea
        id={`job-${key}`}
        className="short"
        value={values[key]}
        onChange={(event) => set(key)(event.target.value)}
        {...props}
      />
    </div>
  )
  const select = (key: Key, label: string, options: typeof workModes) => (
    <div className="field">
      <label htmlFor={`job-${key}`}>{label}</label>
      <SearchSelect
        id={`job-${key}`}
        value={values[key]}
        onValueChange={set(key)}
        options={options}
        sheetTitle={label}
      />
    </div>
  )

  return (
    <form className="card" onSubmit={submit}>
      <div className="section-title">
        <h2>{job ? `Edit ${job.title}` : 'Add job'}</h2>
      </div>
      {error && <div className="notice is-error" role="alert">{error}</div>}
      <div className="form-grid">
        {input('title', 'Job title', { required: true, minLength: 3, maxLength: 160 })}
        {input('department', 'Department', { required: true, maxLength: 120 })}
        {input('location', 'Location', { required: true, maxLength: 120 })}
        {select('workMode', 'Work mode', workModes)}
        {select('employmentType', 'Job type', jobTypes)}
        {input('openings', 'Number of openings', { type: 'number', min: 1, max: 100, required: true })}
        {input('experienceMin', 'Minimum experience in years (optional)', { type: 'number', min: 0, max: 70 })}
        {input('experienceMax', 'Maximum experience in years (optional)', { type: 'number', min: 0, max: 70 })}
        {input('salaryMin', 'Minimum salary in ₹ (optional)', { type: 'number', min: 0 })}
        {input('salaryMax', 'Maximum salary in ₹ (optional)', { type: 'number', min: 0 })}
        {select('salaryPeriod', 'Salary period', salaryPeriods)}
        {input('closesAt', 'Last day to apply (optional)', { type: 'date' })}
        {area('summary', 'Short summary, shown in the job list (at least 20 characters)', { required: true, minLength: 20, maxLength: 2000 })}
        {area('description', 'About the role (at least 50 characters)', { required: true, minLength: 50, rows: 6 })}
        {area('responsibilities', 'What they will do (one per line)')}
        {area('requirements', 'What they need (one per line)')}
        {area('niceToHave', 'Nice to have (one per line)')}
      </div>
      <div className="form-actions">
        {job?.status === 'published' ? (
          <button className="btn btn-primary" value="published" disabled={saveJob.isPending}>
            Save changes
          </button>
        ) : (
          <>
            <button className="btn btn-primary" value="published" disabled={saveJob.isPending}>
              Save and publish
            </button>
            <button className="btn" value={job?.status ?? 'draft'} disabled={saveJob.isPending}>
              {job?.status === 'closed' ? 'Save, keep closed' : 'Save as draft'}
            </button>
          </>
        )}
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
