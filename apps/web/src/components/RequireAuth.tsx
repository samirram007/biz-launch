import { useEffect, type ReactNode } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useAuth } from '../lib/auth'

/**
 * Protect pages that need an account. Guests are sent to /login with a
 * redirect back to the page they asked for.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) {
      const current =
        typeof window !== 'undefined'
          ? window.location.pathname + window.location.search
          : '/account'
      void navigate({ to: '/login', search: { redirect: current }, replace: true })
    }
  }, [loading, user, navigate])

  if (loading) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Checking your session…</h3>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container page">
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Redirecting to sign in…</h3>
          <p>You need an account to open this page.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
