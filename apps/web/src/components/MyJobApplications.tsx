import { Link } from '@tanstack/react-router'
import { getApiErrorMessage } from '../lib/api'
import {
  applicationStatusLabels,
  canWithdraw,
  formatJobDate,
  useMyJobApplications,
  useWithdrawApplication,
} from '../lib/careers'
import { PageError } from './QueryState'
import { SkeletonRows } from './Skeleton'

export function MyJobApplications({ enabled }: { enabled: boolean }) {
  const query = useMyJobApplications(enabled)
  const withdraw = useWithdrawApplication()
  const applications = query.data ?? []

  return (
    <section className="account-card" id="job-applications">
      <div className="account-card-head">
        <div>
          <span className="eyebrow">Careers</span>
          <h2>My job applications</h2>
        </div>
        <Link to="/careers" className="btn btn-ghost">
          See open jobs
        </Link>
      </div>

      {withdraw.isError && (
        <p className="form-error" role="alert">
          {getApiErrorMessage(withdraw.error)}
        </p>
      )}
      {query.isLoading ? (
        <SkeletonRows count={2} label="Loading job applications…" />
      ) : query.isError ? (
        <PageError
          embedded
          error={query.error}
          onRetry={() => query.refetch()}
          title="We could not load your job applications."
        />
      ) : applications.length === 0 ? (
        <p className="result-count">
          You have no job applications here. Only applications you send while
          signed in are listed.
        </p>
      ) : (
        <div className="account-list">
          {applications.map((item) => (
            <article className="account-item" key={item.id}>
              <div>
                <div className="account-item-head">
                  <strong>{item.job.title ?? 'Job'}</strong>
                  <span className={`booking-status cr-status is-${item.status}`}>
                    {applicationStatusLabels[item.status] ?? item.status}
                  </span>
                </div>
                <p className="account-muted">
                  {item.job.location} · Applied {formatJobDate(item.createdAt)}
                </p>
                <p className="account-muted">Reference: {item.reference}</p>
              </div>
              {canWithdraw(item.status) && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={withdraw.isPending}
                  onClick={() => {
                    if (
                      window.confirm(
                        `Withdraw your application for ${item.job.title}? You can't undo this or apply for this job again with the same email.`,
                      )
                    ) {
                      withdraw.mutate(item.reference)
                    }
                  }}
                >
                  Withdraw
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
