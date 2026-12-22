import { useState } from 'react'
import { getApiErrorMessage } from '../lib/api'
import { useDeleteUser, useUpdateUser, useUsers } from '../lib/queries'
import { AdminError, AdminLoading } from '../components/States'

export function UsersPage({ currentUserId }: { currentUserId: number }) {
  const usersQuery = useUsers()
  const updateUser = useUpdateUser()
  const deleteUser = useDeleteUser()
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function toggleAdmin(id: number, next: boolean) {
    setError('')
    setMessage('')
    try {
      await updateUser.mutateAsync({ id, is_admin: next })
      setMessage('User updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return
    setError('')
    setMessage('')
    try {
      await deleteUser.mutateAsync(id)
      setMessage('User deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  if (usersQuery.isLoading) {
    return (
      <div className="card">
        <AdminLoading label="Loading users…" />
      </div>
    )
  }

  if (usersQuery.isError) {
    return (
      <AdminError
        error={usersQuery.error}
        onRetry={() => usersQuery.refetch()}
        title="We could not load users."
      />
    )
  }

  const users = usersQuery.data ?? []

  return (
    <div className="stack">
      {error && <div className="notice is-error">{error}</div>}
      {message && <div className="notice is-success">{message}</div>}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Users</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Registered accounts. Grant admin access only to trusted people.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Admin</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={user.isAdmin}
                      disabled={user.id === currentUserId || updateUser.isPending}
                      onChange={(event) =>
                        toggleAdmin(user.id, event.target.checked)
                      }
                      aria-label={`Admin access for ${user.email}`}
                    />
                    {user.id === currentUserId ? (
                      <span className="muted"> (you)</span>
                    ) : null}
                  </td>
                  <td>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : '—'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      disabled={user.id === currentUserId}
                      onClick={() => handleDelete(user.id, user.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
