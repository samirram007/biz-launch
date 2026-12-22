import { useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { PasswordInput } from '../components/PasswordInput'
import { useResetPassword } from '../lib/account'
import { getApiErrorMessage } from '../lib/api'
import {
  collectFieldErrors,
  resetPasswordSchema,
  type FieldErrors,
} from '../lib/authSchemas'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/reset-password')({
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const params =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : null
  const token = params?.get('token') ?? ''
  const email = params?.get('email') ?? ''

  const resetPassword = useResetPassword()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  const linkValid = Boolean(token && email)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const result = resetPasswordSchema.safeParse({
      password,
      password_confirmation: confirm,
    })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return
    }
    setFieldErrors({})
    resetPassword.mutate(
      {
        token,
        email,
        password,
        password_confirmation: confirm,
      },
      {
        onSuccess: (response) => setNotice(response.message),
        onError: (err) => setError(getApiErrorMessage(err)),
      },
    )
  }

  return (
    <div className="container page">
      <Seo
        title="Reset your password"
        description="Choose a new password for your BizLaunch account."
        path="/reset-password"
        robots="noindex, nofollow"
      />
      <div className="auth-page">
        <div className="auth-panel">
          <div className="auth-head">
            <span className="eyebrow">Member access</span>
            <h1>Choose a new password</h1>
            <p>Your new password needs at least 8 characters.</p>
          </div>

          {!linkValid ? (
            <p className="form-error" role="alert">
              This reset link is incomplete or invalid.{' '}
              <Link to="/login">Request a new link</Link>.
            </p>
          ) : notice ? (
            <>
              <p className="form-success" role="status">
                {notice}
              </p>
              <Link to="/login" className="btn btn-primary">
                Sign in
              </Link>
            </>
          ) : (
            <>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <div
                  className={`form-field ${
                    fieldErrors.password ? 'has-error' : ''
                  }`}
                >
                  <label htmlFor="reset-password">New password</label>
                  <PasswordInput
                    id="reset-password"
                    value={password}
                    onChange={setPassword}
                    autoComplete="new-password"
                    invalid={Boolean(fieldErrors.password)}
                    describedBy={
                      fieldErrors.password ? 'reset-password-error' : undefined
                    }
                  />
                  {fieldErrors.password && (
                    <p
                      className="form-error"
                      id="reset-password-error"
                      role="alert"
                    >
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
                <div
                  className={`form-field ${
                    fieldErrors.password_confirmation ? 'has-error' : ''
                  }`}
                >
                  <label htmlFor="reset-confirm">Confirm new password</label>
                  <PasswordInput
                    id="reset-confirm"
                    value={confirm}
                    onChange={setConfirm}
                    autoComplete="new-password"
                    invalid={Boolean(fieldErrors.password_confirmation)}
                    describedBy={
                      fieldErrors.password_confirmation
                        ? 'reset-confirm-error'
                        : undefined
                    }
                  />
                  {fieldErrors.password_confirmation && (
                    <p
                      className="form-error"
                      id="reset-confirm-error"
                      role="alert"
                    >
                      {fieldErrors.password_confirmation}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={resetPassword.isPending}
                >
                  {resetPassword.isPending ? 'Saving…' : 'Reset password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
