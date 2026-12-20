import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useLogin } from '../lib/queries'
import type { AdminUser } from '../lib/types'

export function LoginPage({
  onLogin,
}: {
  onLogin: (token: string, user: AdminUser) => void
}) {
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const payload = await login.mutateAsync({ email, password })
      onLogin(payload.accessToken, payload.user)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <h1>BizLaunch Admin</h1>
        <p>Sign in with an admin account to manage backend content.</p>

        {error && (
          <div className="notice is-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack">
          <div className="field">
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@bizlaunch.in"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={login.isPending}
          >
            {login.isPending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
