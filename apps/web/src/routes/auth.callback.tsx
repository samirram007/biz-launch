import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useAuth } from '../lib/auth'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const { login, user } = useAuth()
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    if (!token) {
      setError('The social login response did not include a token.')
      return
    }
    login(token)
  }, [login])

  useEffect(() => {
    if (user) {
      window.location.assign('/account')
    }
  }, [user])

  return (
    <div className="container page">
      <Seo
        title="Signing in"
        description="Completing social sign in."
        path="/auth/callback"
        robots="noindex, nofollow"
      />
      <div className="empty-state" role="status" aria-live="polite">
        {error ? (
          <>
            <h3>Could not sign you in.</h3>
            <p>{error}</p>
            <Link to="/login" className="btn btn-primary">
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            <h3>Signing you in…</h3>
            <p>Please wait while we open your account.</p>
          </>
        )}
      </div>
    </div>
  )
}
