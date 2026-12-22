import { useState } from 'react'
import { SearchSelect, type SelectOption } from '../components/ui/search-select'
import { getApiErrorMessage } from '../lib/api'
import { AdminError, AdminLoading } from '../components/States'
import {
  useAdminBookings,
  useDeleteBooking,
  useUpdateBooking,
} from '../lib/communityAdmin'

const bookingStatuses = ['pending', 'confirmed', 'completed', 'cancelled']

const filterOptions: SelectOption[] = [
  { value: '', label: 'All statuses' },
  ...bookingStatuses.map((status) => ({
    value: status,
    label: status.replace('_', ' '),
  })),
]

const statusOptions: SelectOption[] = bookingStatuses.map((status) => ({
  value: status,
  label: status.replace('_', ' '),
}))

export function BookingsPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const bookingsQuery = useAdminBookings(statusFilter, search.trim())
  const updateBooking = useUpdateBooking()
  const deleteBooking = useDeleteBooking()

  const bookings = bookingsQuery.data ?? []

  async function handleStatus(id: number, status: string) {
    setMessage('')
    setError('')
    try {
      await updateBooking.mutateAsync({ id, status })
      setMessage('Booking status updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm(`Delete booking #${id}?`)) return
    setMessage('')
    setError('')
    try {
      await deleteBooking.mutateAsync(id)
      setMessage('Booking deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>Package bookings</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              Bookings created by signed-in website users. Update status as the
              team follows up.
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder="Search name, email, phone, city or package…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <SearchSelect
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={filterOptions}
            placeholder="All statuses"
            sheetTitle="Filter bookings by status"
            searchPlaceholder="Search statuses…"
            ariaLabel="Filter bookings by status"
          />
          <span className="muted">
            {bookingsQuery.isLoading
              ? 'Loading…'
              : `${bookings.length} booking${bookings.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {bookingsQuery.isLoading ? (
          <AdminLoading label="Loading bookings…" />
        ) : bookingsQuery.isError ? (
          <AdminError
            error={bookingsQuery.error}
            onRetry={() => bookingsQuery.refetch()}
            title="We could not load bookings."
          />
        ) : bookings.length === 0 ? (
          <p className="muted">
            No bookings found{search.trim() || statusFilter ? ' for this filter' : ''}.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <strong>#{booking.id}</strong>
                      <div className="muted">
                        {booking.city}
                        {booking.businessName
                          ? ` · ${booking.businessName}`
                          : ''}
                      </div>
                      {booking.notes && (
                        <div className="muted">{booking.notes}</div>
                      )}
                    </td>
                    <td>
                      <strong>{booking.fullName}</strong>
                      <div className="muted">{booking.email}</div>
                      <div className="muted">{booking.phone}</div>
                    </td>
                    <td>
                      <strong>{booking.packageName}</strong>
                      {booking.package && (
                        <div className="muted">
                          {booking.package.price} · {booking.package.billing}
                        </div>
                      )}
                    </td>
                    <td>
                      <SearchSelect
                        value={booking.status}
                        onValueChange={(next) => handleStatus(booking.id, next)}
                        options={statusOptions}
                        sheetTitle={`Status for booking #${booking.id}`}
                        searchPlaceholder="Search statuses…"
                        ariaLabel={`Status for booking ${booking.id}`}
                        className="sheet-select-compact"
                      />
                    </td>
                    <td>
                      {booking.createdAt
                        ? new Date(booking.createdAt).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-small btn-danger"
                        onClick={() => handleDelete(booking.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
