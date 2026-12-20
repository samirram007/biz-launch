import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { api, getApiErrorMessage } from '../lib/api'
import { useAuth, type AuthUser } from '../lib/auth'

interface AuthResponse {
  data: {
    accessToken: string
    user: AuthUser
  }
}

export function AuthPanel({
  title = 'Sign in to BizLaunch',
  description = 'Book packages, write comments and testimonials, and share documents with the community.',
  redirectTo,
  initialMode = 'login',
}: {
  title?: string
  description?: string
  redirectTo?: string
  initialMode?: 'login' | 'register'
}) {
  const { login } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [socialBusy, setSocialBusy] = useState<string | null>(null)

  const socialError =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('social_error')
      : null

  const authMutation = useMutation({
    mutationFn: async () => {
      if (mode === 'login') {
        const response = await api.post<AuthResponse>('/auth/login', {
          email: email.trim(),
          password,
        })
        return response.data.data
      }
      const response = await api.post<AuthResponse>('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: confirm,
      })
      return response.data.data
    },
    onSuccess: (payload) => {
      login(payload.accessToken, payload.user)
      if (redirectTo) {
        window.location.assign(redirectTo)
      }
    },
    onError: (err) => setError(getApiErrorMessage(err)),
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    authMutation.mutate()
  }

  async function handleSocial(provider: 'google' | 'github') {
    setError('')
    setSocialBusy(provider)
    try {
      const response = await api.get<{ data: { url: string } }>(
        `/auth/social/${provider}/redirect`,
      )
      window.location.href = response.data.data.url
    } catch (err) {
      setError(getApiErrorMessage(err))
      setSocialBusy(null)
    }
  }

  return (
    <div className="auth-panel">
      <div className="auth-head">
        <span className="eyebrow">Member access</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      {(socialError || error) && (
        <p className="form-error" role="alert">
          {socialError || error}
        </p>
      )}

      <div className="auth-social">
        <button
          type="button"
          className="btn btn-ghost auth-social-btn"
          onClick={() => handleSocial('google')}
          disabled={socialBusy !== null}
        >
          <span aria-hidden="true">G</span>
          {socialBusy === 'google' ? 'Opening Google…' : 'Continue with Google'}
        </button>
        <button
          type="button"
          className="btn btn-ghost auth-social-btn"
          onClick={() => handleSocial('github')}
          disabled={socialBusy !== null}
        >
          <span aria-hidden="true">⌥</span>
          {socialBusy === 'github' ? 'Opening GitHub…' : 'Continue with GitHub'}
        </button>
      </div>

      <div className="auth-divider">
        <span>or use email</span>
      </div>

      <div className="auth-tabs" role="tablist" aria-label="Account mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'is-active' : ''}
          onClick={() => {
            setMode('login')
            setError('')
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={mode === 'register' ? 'is-active' : ''}
          onClick={() => {
            setMode('register')
            setError('')
          }}
        >
          Create account
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor="auth-name">Full name</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
            />
          </div>
        )}
        <div className="form-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <div className="form-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={mode === 'register' ? 8 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </div>
        {mode === 'register' && (
          <div className="form-field">
            <label htmlFor="auth-confirm">Confirm password</label>
            <input
              id="auth-confirm"
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
        )}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={authMutation.isPending}
        >
          {authMutation.isPending
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign in'
              : 'Create account'}
        </button>
      </form>
    </div>
  )
}
