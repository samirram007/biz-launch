import { useMemo, useState, type FormEvent } from 'react'
import { SearchSelect } from '../components/ui/search-select'
import { AdminEmpty, AdminError, AdminLoading } from '../components/States'
import { getApiErrorMessage } from '../lib/api'
import {
  useAdminList,
  useDeleteResource,
  useSaveResource,
} from '../lib/queries'
import { getResourceDef } from '../lib/resources'
import type { AdminRecord, FieldDef } from '../lib/types'

type FormValue = string | boolean | string[]

function toFormValue(field: FieldDef, value: unknown): FormValue {
  if (field.type === 'boolean') return Boolean(value)
  if (field.type === 'products') {
    return Array.isArray(value) ? value.map((item) => String(item)) : []
  }
  if (field.type === 'list') {
    return Array.isArray(value) ? value.map((item) => String(item)).join('\n') : ''
  }
  if (field.type === 'json') {
    return value === undefined || value === null
      ? ''
      : JSON.stringify(value, null, 2)
  }
  if (field.type === 'number') {
    return value === undefined || value === null ? '' : String(value)
  }
  return value === undefined || value === null ? '' : String(value)
}

function emptyFormValue(field: FieldDef): FormValue {
  if (field.type === 'boolean') return false
  if (field.type === 'products') return []
  return ''
}

function isValidJson(text: string): boolean {
  try {
    JSON.parse(text)
    return true
  } catch {
    return false
  }
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  const text = String(value)
  return text.length > 80 ? `${text.slice(0, 77)}…` : text
}

export function ResourcePage({ resourceKey }: { resourceKey: string }) {
  const listQuery = useAdminList(resourceKey)
  const saveMutation = useSaveResource(resourceKey)
  const deleteMutation = useDeleteResource(resourceKey)

  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<{
    mode: 'create' | 'edit'
    record?: AdminRecord
  } | null>(null)
  const [form, setForm] = useState<Record<string, FormValue>>({})
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)

  const def = getResourceDef(resourceKey)
  const needsProducts = useMemo(
    () => Boolean(def?.fields.some((field) => field.type === 'products')),
    [def],
  )
  const productsQuery = useAdminList('products')
  const products = productsQuery.data ?? []

  if (!def) {
    return <div className="card">Unknown resource.</div>
  }

  const rows = (listQuery.data ?? []).filter((row) =>
    search.trim() === ''
      ? true
      : Object.values(row).some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
        ),
  )

  function openCreate() {
    const initial: Record<string, FormValue> = {}
    for (const field of def!.fields) {
      initial[field.name] = emptyFormValue(field)
    }
    setForm(initial)
    setEditing({ mode: 'create' })
    setFormError('')
    setMessage('')
    setDirty(false)
  }

  function openEdit(record: AdminRecord) {
    const initial: Record<string, FormValue> = {}
    for (const field of def!.fields) {
      initial[field.name] = toFormValue(field, record[field.name])
    }
    setForm(initial)
    setEditing({ mode: 'edit', record })
    setFormError('')
    setMessage('')
    setDirty(false)
  }

  function setField(name: string, value: FormValue) {
    setForm((prev) => ({ ...prev, [name]: value }))
    setDirty(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    setFormError('')

    const payload: Record<string, unknown> = {}

    for (const field of def!.fields) {
      if (editing.mode === 'edit' && field.createOnly) continue
      const value = form[field.name]

      if (field.type === 'boolean') {
        payload[field.name] = Boolean(value)
      } else if (field.type === 'number') {
        const text = String(value ?? '').trim()
        payload[field.name] = text === '' ? null : Number(text)
      } else if (field.type === 'products') {
        payload[field.name] = Array.isArray(value) ? value : []
      } else if (field.type === 'list') {
        const lines = String(value ?? '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
        payload[field.name] = lines
      } else if (field.type === 'json') {
        const text = String(value ?? '').trim()
        if (text === '') {
          payload[field.name] = []
        } else {
          try {
            payload[field.name] = JSON.parse(text)
          } catch {
            setFormError(`${field.label} is not valid JSON.`)
            return
          }
        }
      } else {
        const text = String(value ?? '')
        payload[field.name] = text === '' && !field.required ? null : text
      }
    }

    try {
      const id =
        editing.mode === 'edit' && editing.record
          ? (editing.record[def!.primaryKey] as string | number)
          : undefined
      await saveMutation.mutateAsync({ id, payload })
      setEditing(null)
      setDirty(false)
      setMessage('Saved successfully.')
    } catch (err) {
      setFormError(getApiErrorMessage(err))
    }
  }

  async function handleDelete(record: AdminRecord) {
    const id = record[def!.primaryKey] as string | number
    if (!window.confirm(`Delete ${String(id)}? This cannot be undone.`)) return
    setError('')
    setMessage('')
    try {
      await deleteMutation.mutateAsync(id)
      setMessage('Deleted successfully.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function toggleProduct(fieldName: string, productId: string) {
    const current = Array.isArray(form[fieldName])
      ? (form[fieldName] as string[])
      : []
    const next = current.includes(productId)
      ? current.filter((item) => item !== productId)
      : [...current, productId]
    setField(fieldName, next)
  }


  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      <div className="card">
        <div className="section-title">
          <div>
            <h2>{def.label}</h2>
            <p className="muted" style={{ margin: '4px 0 0' }}>
              {def.description}
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + New {def.label.replace(/s$/, '')}
          </button>
        </div>

        <div className="toolbar">
          <input
            type="search"
            placeholder={`Search ${def.label.toLowerCase()}…`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className="muted">
            {listQuery.isLoading
              ? 'Loading…'
              : `${rows.length} record${rows.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {editing && (
          <form className="card form-panel resource-form" onSubmit={handleSubmit}>
            <h2>
              {editing.mode === 'create'
                ? `New ${def.label.replace(/s$/, '')}`
                : `Edit ${String(editing.record?.[def.primaryKey] ?? '')}`}
            </h2>

            {formError && (
              <div className="notice is-error" role="alert">
                {formError}
              </div>
            )}

            <div className="form-grid">
              {def.fields.map((field) => {
                const value = form[field.name]
                const isWide =
                  field.type === 'textarea' ||
                  field.type === 'json' ||
                  field.type === 'products' ||
                  field.type === 'list'
                const disabled =
                  editing.mode === 'edit' && field.createOnly === true

                return (
                  <div
                    key={field.name}
                    className={`field ${isWide ? 'is-wide' : ''}`}
                  >
                    <label htmlFor={`field-${field.name}`}>
                      {field.label}
                      {field.required ? ' *' : ''}
                    </label>

                    {field.type === 'boolean' ? (
                      <input
                        id={`field-${field.name}`}
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(event) =>
                          setField(field.name, event.target.checked)
                        }
                      />
                    ) : field.type === 'select' ? (
                      <SearchSelect
                        id={`field-${field.name}`}
                        value={String(value ?? '')}
                        disabled={disabled}
                        onValueChange={(next) => setField(field.name, next)}
                        options={[
                          { value: '', label: 'Select…' },
                          ...(field.options ?? []).map((option) => ({
                            value: option,
                            label: option,
                          })),
                        ]}
                        placeholder="Select…"
                        sheetTitle={field.label}
                        searchPlaceholder={`Search ${field.label.toLowerCase()}…`}
                      />
                    ) : field.type === 'products' ? (
                      <div className="checkbox-list">
                        {products.map((product) => {
                          const productId = String(product.id)
                          const selected = Array.isArray(value)
                            ? (value as string[]).includes(productId)
                            : false
                          return (
                            <label key={productId}>
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() =>
                                  toggleProduct(field.name, productId)
                                }
                              />
                              {String(product.name ?? productId)}
                            </label>
                          )
                        })}
                      </div>
                    ) : field.type === 'json' ? (
                      <>
                        <textarea
                          id={`field-${field.name}`}
                          value={String(value ?? '')}
                          disabled={disabled}
                          aria-invalid={
                            String(value ?? '').trim() !== '' &&
                            !isValidJson(String(value ?? ''))
                          }
                          onChange={(event) =>
                            setField(field.name, event.target.value)
                          }
                          placeholder="Enter JSON, for example [] or {}"
                        />
                        {String(value ?? '').trim() !== '' && (
                          <span
                            className={
                              isValidJson(String(value ?? ''))
                                ? 'hint'
                                : 'hint field-error'
                            }
                          >
                            {isValidJson(String(value ?? ''))
                              ? 'Valid JSON'
                              : 'Not valid JSON yet — check brackets, quotes and commas.'}
                          </span>
                        )}
                      </>
                    ) : field.type === 'list' ? (
                      <textarea
                        id={`field-${field.name}`}
                        className="short"
                        value={String(value ?? '')}
                        disabled={disabled}
                        onChange={(event) =>
                          setField(field.name, event.target.value)
                        }
                        placeholder="One item per line"
                      />
                    ) : field.type === 'textarea' ? (
                      <textarea
                        id={`field-${field.name}`}
                        className="short"
                        value={String(value ?? '')}
                        disabled={disabled}
                        onChange={(event) =>
                          setField(field.name, event.target.value)
                        }
                        placeholder={field.placeholder}
                      />
                    ) : (
                      <input
                        id={`field-${field.name}`}
                        type={field.type === 'number' ? 'number' : 'text'}
                        value={String(value ?? '')}
                        disabled={disabled}
                        onChange={(event) =>
                          setField(field.name, event.target.value)
                        }
                        placeholder={field.placeholder}
                      />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="form-actions sticky-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? 'Saving…' : 'Save'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              {dirty && (
                <span className="muted" role="status" aria-live="polite">
                  Unsaved changes
                </span>
              )}
            </div>
          </form>
        )}

        {listQuery.isLoading ? (
          <AdminLoading label={`Loading ${def.label.toLowerCase()}…`} />
        ) : listQuery.isError ? (
          <AdminError
            error={listQuery.error}
            onRetry={() => listQuery.refetch()}
            title={`We could not load ${def.label.toLowerCase()}.`}
          />
        ) : rows.length === 0 ? (
          <AdminEmpty
            title={search.trim() ? 'No matching records' : 'No records yet'}
            description={
              search.trim()
                ? 'Try a different search word, or clear the search box.'
                : 'Add the first record with the button above.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  {def.columns.map((column) => (
                    <th key={column}>{column.replace(/_/g, ' ')}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((record) => {
                  const id = String(record[def.primaryKey])
                  return (
                    <tr key={id}>
                      {def.columns.map((column) => (
                        <td key={column} className="cell-clip">
                          {formatCell(record[column])}
                        </td>
                      ))}
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-small"
                            onClick={() => openEdit(record)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-small btn-danger"
                            onClick={() => handleDelete(record)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {needsProducts && productsQuery.isLoading && (
        <p className="muted">Loading products for selection…</p>
      )}
    </div>
  )
}
