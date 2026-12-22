import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Code, Globe } from 'lucide-react'
import { api, getApiErrorMessage } from '../lib/api'
import { FormErrorSummary } from './FormErrorSummary'
import { PasswordInput } from './PasswordInput'
import { useAuth } from '../lib/auth'
import { useForgotPassword } from '../lib/account'
import {
  collectFieldErrors,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  type FieldErrors,
} from '../lib/authSchemas'
import type { AuthPayload } from '../lib/types'

type Mode = 'login' | 'register' | 'forgot'

export function AuthPanel({
  title = 'Sign in to BizLaunch',
  description = 'Book packages, write comments and testimonials, and share documents with the community.',
  redirectTo,
  initialMode = 'login',
  headingAs = 'h2',
}: {
  title?: string
  description?: string
  redirectTo?: string
  initialMode?: 'login' | 'register'
  headingAs?: 'h1' | 'h2'
}) {
  const Heading = headingAs
  const { login } = useAuth()
  const forgotPassword = useForgotPassword()
  const [mode, setMode] = useState<Mode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [socialBusy, setSocialBusy] = useState<string | null>(null)

  const socialError =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('social_error')
      : null

  const authMutation = useMutation({
    mutationFn: async () => {
      if (mode === 'login') {
        const response = await api.post<{ data: AuthPayload }>('/auth/login', {
          email: email.trim(),
          password,
        })
        return response.data.data
      }
      const response = await api.post<{ data: AuthPayload }>(
        '/auth/register',
        {
          name: name.trim(),
          email: email.trim(),
          password,
          password_confirmation: confirm,
        },
      )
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

  function switchMode(nextMode: Mode) {
    setMode(nextMode)
    setError('')
    setNotice('')
    setFieldErrors({})
  }

  function validate(): boolean {
    if (mode === 'forgot') {
      const result = forgotPasswordSchema.safeParse({ email: email.trim() })
      if (!result.success) {
        setFieldErrors(collectFieldErrors(result.error))
        return false
      }
      setFieldErrors({})
      return true
    }

    if (mode === 'login') {
      const result = loginSchema.safeParse({
        email: email.trim(),
        password,
      })
      if (!result.success) {
        setFieldErrors(collectFieldErrors(result.error))
        return false
      }
      setFieldErrors({})
      return true
    }

    const result = registerSchema.safeParse({
      name: name.trim(),
      email: email.trim(),
      password,
      password_confirmation: confirm,
    })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return false
    }
    setFieldErrors({})
    return true
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!validate()) return

    if (mode === 'forgot') {
      forgotPassword.mutate(
        { email: email.trim() },
        {
          onSuccess: (response) => setNotice(response.message),
          onError: (err) => setError(getApiErrorMessage(err)),
        },
      )
      return
    }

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

  const pending = authMutation.isPending || forgotPassword.isPending
  const errorSummary = [
    { key: 'name', id: 'auth-name', message: fieldErrors.name },
    { key: 'email', id: 'auth-email', message: fieldErrors.email },
    { key: 'password', id: 'auth-password', message: fieldErrors.password },
    {
      key: 'confirm',
      id: 'auth-confirm',
      message: fieldErrors.password_confirmation,
    },
  ]
    .filter((item) => Boolean(item.message))
    .map((item) => ({ id: item.id, message: item.message as string }))

  return (
    <div className="auth-panel">
      <div className="auth-head">
        <span className="eyebrow">Member access</span>
        <Heading>{mode === 'forgot' ? 'Reset your password' : title}</Heading>
        <p>
          {mode === 'forgot'
            ? 'Enter your account email and we will send a reset link.'
            : description}
        </p>
      </div>

      {(socialError || error) && (
        <p className="form-error" role="alert">
          {socialError || error}
        </p>
      )}
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      <FormErrorSummary items={errorSummary} />

      {mode !== 'forgot' && (
        <>
          <div className="auth-social">
            <button
              type="button"
              className="btn btn-ghost auth-social-btn"
              onClick={() => handleSocial('google')}
              disabled={socialBusy !== null}
            >
              <Globe size={16} aria-hidden="true" />
              {socialBusy === 'google'
                ? 'Opening Google…'
                : 'Continue with Google'}
            </button>
            <button
              type="button"
              className="btn btn-ghost auth-social-btn"
              onClick={() => handleSocial('github')}
              disabled={socialBusy !== null}
            >
              <Code size={16} aria-hidden="true" />
              {socialBusy === 'github'
                ? 'Opening GitHub…'
                : 'Continue with GitHub'}
            </button>
          </div>

          <div className="auth-divider">
            <span>or use email</span>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            <button
              type="button"
              role="tab"
              id="auth-tab-login"
              aria-selected={mode === 'login'}
              aria-controls="auth-form-panel"
              className={mode === 'login' ? 'is-active' : ''}
              onClick={() => switchMode('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              id="auth-tab-register"
              aria-selected={mode === 'register'}
              aria-controls="auth-form-panel"
              className={mode === 'register' ? 'is-active' : ''}
              onClick={() => switchMode('register')}
            >
              Create account
            </button>
          </div>
        </>
      )}

      <form
        className="auth-form"
        id="auth-form-panel"
        role={mode === 'forgot' ? undefined : 'tabpanel'}
        aria-labelledby={
          mode === 'forgot'
            ? undefined
            : mode === 'login'
              ? 'auth-tab-login'
              : 'auth-tab-register'
        }
        onSubmit={handleSubmit}
        noValidate
      >
        {mode === 'register' && (
          <div
            className={`form-field ${fieldErrors.name ? 'has-error' : ''}`}
          >
            <label htmlFor="auth-name">Full name</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'auth-name-error' : undefined}
            />
            {fieldErrors.name && (
              <p className="form-error" id="auth-name-error" role="alert">
                {fieldErrors.name}
              </p>
            )}
          </div>
        )}
        <div className={`form-field ${fieldErrors.email ? 'has-error' : ''}`}>
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
          />
          {fieldErrors.email && (
            <p className="form-error" id="auth-email-error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
        {mode !== 'forgot' && (
          <div
            className={`form-field ${fieldErrors.password ? 'has-error' : ''}`}
          >
            <label htmlFor="auth-password">Password</label>
            <PasswordInput
              id="auth-password"
              value={password}
              onChange={setPassword}
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
              invalid={Boolean(fieldErrors.password)}
              describedBy={
                fieldErrors.password ? 'auth-password-error' : undefined
              }
            />
            {fieldErrors.password && (
              <p className="form-error" id="auth-password-error" role="alert">
                {fieldErrors.password}
              </p>
            )}
          </div>
        )}
        {mode === 'register' && (
          <div
            className={`form-field ${
              fieldErrors.password_confirmation ? 'has-error' : ''
            }`}
          >
            <label htmlFor="auth-confirm">Confirm password</label>
            <PasswordInput
              id="auth-confirm"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              invalid={Boolean(fieldErrors.password_confirmation)}
              describedBy={
                fieldErrors.password_confirmation
                  ? 'auth-confirm-error'
                  : undefined
              }
            />
            {fieldErrors.password_confirmation && (
              <p className="form-error" id="auth-confirm-error" role="alert">
                {fieldErrors.password_confirmation}
              </p>
            )}
          </div>
        )}
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending
            ? 'Please wait…'
            : mode === 'login'
              ? 'Sign in'
              : mode === 'register'
                ? 'Create account'
                : 'Send reset link'}
        </button>
      </form>

      {mode === 'login' && (
        <p className="auth-switch">
          <button
            type="button"
            className="link-button"
            onClick={() => switchMode('forgot')}
          >
            Forgot password?
          </button>
        </p>
      )}

      {mode === 'forgot' && (
        <p className="auth-switch">
          <button
            type="button"
            className="link-button"
            onClick={() => switchMode('login')}
          >
            Back to sign in
          </button>
        </p>
      )}
    </div>
  )
}
