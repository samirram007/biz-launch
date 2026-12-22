import { useState, type FormEvent } from 'react'
import { useChangePassword, useUpdateProfile } from '../lib/account'
import { getApiErrorMessage } from '../lib/api'
import { FormErrorSummary } from './FormErrorSummary'
import { PasswordInput } from './PasswordInput'
import { useAuth } from '../lib/auth'
import {
  changePasswordSchema,
  collectFieldErrors,
  profileSchema,
  type FieldErrors,
} from '../lib/authSchemas'

export function ProfileForm() {
  const { user, updateUser } = useAuth()
  const updateProfile = useUpdateProfile()
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const result = profileSchema.safeParse({
      name: name.trim(),
      email: email.trim(),
    })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return
    }
    setFieldErrors({})
    updateProfile.mutate(result.data, {
      onSuccess: (nextUser) => {
        updateUser(nextUser)
        setNotice('Profile updated.')
      },
      onError: (err) => setError(getApiErrorMessage(err)),
    })
  }

  const profileErrors = [
    { key: 'name', id: 'account-name', message: fieldErrors.name },
    { key: 'email', id: 'account-email', message: fieldErrors.email },
  ]
    .filter((item) => Boolean(item.message))
    .map((item) => ({ id: item.id, message: item.message as string }))

  return (
    <section className="account-card" id="profile">
      <div className="account-card-head">
        <div>
          <span className="eyebrow">Profile</span>
          <h2>Your details</h2>
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      <FormErrorSummary items={profileErrors} />
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className={`form-field ${fieldErrors.name ? 'has-error' : ''}`}>
          <label htmlFor="account-name">Full name</label>
          <input
            id="account-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name)}
          />
          {fieldErrors.name && (
            <p className="form-error" id="account-name-error" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>
        <div className={`form-field ${fieldErrors.email ? 'has-error' : ''}`}>
          <label htmlFor="account-email">Email</label>
          <input
            id="account-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'account-email-error' : undefined}
          />
          {fieldErrors.email && (
            <p className="form-error" id="account-email-error" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={updateProfile.isPending}
        >
          {updateProfile.isPending ? 'Saving…' : 'Save profile'}
        </button>
      </form>
    </section>
  )
}

export function ChangePasswordForm() {
  const changePassword = useChangePassword()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const result = changePasswordSchema.safeParse({
      current_password: current,
      password: next,
      password_confirmation: confirm,
    })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return
    }
    setFieldErrors({})
    changePassword.mutate(result.data, {
      onSuccess: (response) => {
        setNotice(response.message)
        setCurrent('')
        setNext('')
        setConfirm('')
      },
      onError: (err) => setError(getApiErrorMessage(err)),
    })
  }

  const passwordErrors = [
    {
      key: 'current_password',
      id: 'current-password',
      message: fieldErrors.current_password,
    },
    { key: 'password', id: 'new-password', message: fieldErrors.password },
    {
      key: 'confirm',
      id: 'confirm-password',
      message: fieldErrors.password_confirmation,
    },
  ]
    .filter((item) => Boolean(item.message))
    .map((item) => ({ id: item.id, message: item.message as string }))

  return (
    <section className="account-card" id="security">
      <div className="account-card-head">
        <div>
          <span className="eyebrow">Security</span>
          <h2>Change password</h2>
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="form-success" role="status">
          {notice}
        </p>
      )}
      <FormErrorSummary items={passwordErrors} />
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div
          className={`form-field ${
            fieldErrors.current_password ? 'has-error' : ''
          }`}
        >
          <label htmlFor="current-password">Current password</label>
          <PasswordInput
            id="current-password"
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            invalid={Boolean(fieldErrors.current_password)}
            describedBy={
              fieldErrors.current_password
                ? 'current-password-error'
                : undefined
            }
          />
          {fieldErrors.current_password && (
            <p
              className="form-error"
              id="current-password-error"
              role="alert"
            >
              {fieldErrors.current_password}
            </p>
          )}
        </div>
        <div
          className={`form-field ${fieldErrors.password ? 'has-error' : ''}`}
        >
          <label htmlFor="new-password">New password</label>
          <PasswordInput
            id="new-password"
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            invalid={Boolean(fieldErrors.password)}
            describedBy={
              fieldErrors.password ? 'new-password-error' : undefined
            }
          />
          {fieldErrors.password && (
            <p className="form-error" id="new-password-error" role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>
        <div
          className={`form-field ${
            fieldErrors.password_confirmation ? 'has-error' : ''
          }`}
        >
          <label htmlFor="confirm-password">Confirm new password</label>
          <PasswordInput
            id="confirm-password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            invalid={Boolean(fieldErrors.password_confirmation)}
            describedBy={
              fieldErrors.password_confirmation
                ? 'confirm-password-error'
                : undefined
            }
          />
          {fieldErrors.password_confirmation && (
            <p
              className="form-error"
              id="confirm-password-error"
              role="alert"
            >
              {fieldErrors.password_confirmation}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={changePassword.isPending}
        >
          {changePassword.isPending ? 'Saving…' : 'Change password'}
        </button>
      </form>
    </section>
  )
}
