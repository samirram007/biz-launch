import { useState, type FormEvent } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useLogin } from '../lib/queries'
import {
  collectFieldErrors,
  loginSchema,
  type FieldErrors,
} from '../lib/schemas'
import type { AdminUser } from '../lib/types'

export function LoginPage({
  onLogin,
  notice,
}: {
  onLogin: (token: string, user: AdminUser) => void
  notice?: string
}) {
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const result = loginSchema.safeParse({
      email: email.trim(),
      password,
    })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return
    }
    setFieldErrors({})
    try {
      const payload = await login.mutateAsync(result.data)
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

        {(notice || error) && (
          <div className="notice is-error" role="alert">
            {error || notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack" noValidate>
          <div className={`field ${fieldErrors.email ? 'has-error' : ''}`}>
            <label htmlFor="admin-email">Email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@bizlaunch.in"
              required
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && (
              <p className="notice is-error" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>
          <div className={`field ${fieldErrors.password ? 'has-error' : ''}`}>
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              aria-invalid={Boolean(fieldErrors.password)}
            />
            {fieldErrors.password && (
              <p className="notice is-error" role="alert">
                {fieldErrors.password}
              </p>
            )}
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
