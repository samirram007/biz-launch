import { useEffect, useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { z } from 'zod'
import { FormErrorSummary } from '../components/FormErrorSummary'
import { PageError } from '../components/QueryState'
import { SkeletonDetail } from '../components/Skeleton'
import {
  API_BASE_URL,
  api,
  getApiErrorStatus,
} from '../lib/api'
import {
  useSharedDocument,
  useUpdateSharedDocument,
} from '../lib/shares'
import { Seo } from '../lib/seo'

const shareEditSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name for the document.')
    .max(160, 'Keep the name under 160 characters.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Keep the description under 1000 characters.'),
})

export const Route = createFileRoute('/share/$token')({
  component: SharedDocumentPage,
})

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  )
  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

function permissionLabel(permission: string): string {
  if (permission === 'edit') return 'View, download and edit'
  if (permission === 'download') return 'View and download'
  return 'View only'
}

function SharedDocumentPage() {
  const { token } = Route.useParams()
  const shareQuery = useSharedDocument(token)
  const updateShare = useUpdateSharedDocument(token)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [savedNote, setSavedNote] = useState('')
  const [saveError, setSaveError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string
    description?: string
  }>({})
  const [textPreview, setTextPreview] = useState<string | null>(null)
  const [textError, setTextError] = useState('')

  const share = shareQuery.data
  const document = share?.document

  useEffect(() => {
    if (!document) return
    setName(document.name)
    setDescription(document.description ?? '')
  }, [document?.name, document?.description])

  const mime = (document?.mimeType ?? '').toLowerCase()
  const extension = (document?.extension ?? '').toLowerCase()
  const isImage = mime.startsWith('image/')
  const isText =
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    ['txt', 'md', 'csv', 'json', 'log'].includes(extension)
  const isPdf = mime === 'application/pdf' || extension === 'pdf'

  useEffect(() => {
    if (!share || !isText) {
      setTextPreview(null)
      setTextError('')
      return
    }
    let cancelled = false
    setTextPreview(null)
    setTextError('')
    api
      .get<string>(share.previewUrl, {
        responseType: 'text',
        transformResponse: [(data: string) => data],
      })
      .then((response) => {
        if (!cancelled) setTextPreview(String(response.data).slice(0, 20000))
      })
      .catch(() => {
        if (!cancelled) setTextError('Could not load the text preview.')
      })
    return () => {
      cancelled = true
    }
  }, [share?.previewUrl, isText])

  if (shareQuery.isLoading) {
    return (
      <div className="container page">
        <SkeletonDetail label="Loading shared document…" />
      </div>
    )
  }

  if (shareQuery.isError) {
    const status = getApiErrorStatus(shareQuery.error)
    if (status === 404 || status === 410) {
      return (
        <div className="container page">
          <Seo
            title="Shared document unavailable"
            description="This shared document link is invalid, revoked or expired."
            path={`/share/${token}`}
            robots="noindex, nofollow"
          />
          <div className="empty-state">
            <h1>
              {status === 410
                ? 'This share link has expired.'
                : 'This share link is not available.'}
            </h1>
            <p>
              Ask the document owner for a new link, or go back to the BizLaunch
              home page.
            </p>
            <Link to="/" className="btn btn-primary">
              ← Back to home
            </Link>
          </div>
        </div>
      )
    }
    return (
      <PageError
        error={shareQuery.error}
        onRetry={() => shareQuery.refetch()}
        title="We could not load this shared document."
      />
    )
  }

  if (!share || !document) return null

  const previewSrc = `${API_BASE_URL}${share.previewUrl}`
  const downloadSrc = `${API_BASE_URL}${share.downloadUrl}`

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaveError('')
    setSavedNote('')
    const parsed = shareEditSchema.safeParse({ name, description })
    if (!parsed.success) {
      const next: { name?: string; description?: string } = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key === 'name' || key === 'description') {
          if (!next[key]) next[key] = issue.message
        }
      }
      setFieldErrors(next)
      return
    }
    setFieldErrors({})
    try {
      await updateShare.mutateAsync({
        name: parsed.data.name,
        description: parsed.data.description || null,
      })
      setSavedNote('Document details saved.')
    } catch {
      setSaveError('Could not save changes. Check the name and try again.')
    }
  }

  return (
    <div className="container page">
      <Seo
        title={document.name}
        description={
          document.description ??
          `Shared document on BizLaunch: ${document.name}`
        }
        path={`/share/${token}`}
        robots="noindex, nofollow"
      />

      <section className="share-page">
        <div className="share-head">
          <div>
            <span className="eyebrow">Shared document</span>
            <h1>{document.name}</h1>
            <p className="share-meta">
              {formatFileSize(document.size)}
              {document.ownerName ? ` · Shared by ${document.ownerName}` : ''}
              {` · ${permissionLabel(share.permission)}`}
            </p>
            {document.description && (
              <p className="share-description">{document.description}</p>
            )}
            {share.expiresAt && (
              <p className="share-meta">
                Link expires {new Date(share.expiresAt).toLocaleString()}
              </p>
            )}
          </div>
          <div className="share-actions">
            {share.canDownload && (
              <a className="btn btn-primary" href={downloadSrc}>
                Download file
              </a>
            )}
          </div>
        </div>

        <div className="share-preview-card">
          {isImage ? (
            <img
              className="share-image"
              src={previewSrc}
              alt={document.name}
            />
          ) : isPdf ? (
            <iframe
              className="share-frame"
              src={previewSrc}
              title={document.name}
            />
          ) : isText ? (
            textError ? (
              <p className="share-note">{textError}</p>
            ) : textPreview === null ? (
              <p className="share-note">Loading preview…</p>
            ) : (
              <pre className="share-text">{textPreview}</pre>
            )
          ) : (
            <div className="share-unsupported">
              <p>
                This file type cannot be previewed in the browser.
                {share.canDownload
                  ? ' Use the download button to open it.'
                  : ' The owner only allowed preview for this link.'}
              </p>
            </div>
          )}
        </div>

        {share.canEdit && (
          <form className="share-edit" onSubmit={handleSave} noValidate>
            <h2>Edit document details</h2>
            <p className="share-meta">
              This link allows editing the display name and description.
            </p>
            <FormErrorSummary
              items={[
                { id: 'share-edit-name', message: fieldErrors.name },
                { id: 'share-edit-description', message: fieldErrors.description },
              ]
                .filter((item) => Boolean(item.message))
                .map((item) => ({
                  id: item.id,
                  message: item.message as string,
                }))}
            />
            <label htmlFor="share-edit-name">
              <span>Name</span>
              <input
                id="share-edit-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }))
                  }
                }}
                required
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? 'share-edit-name-error' : undefined
                }
              />
              {fieldErrors.name && (
                <p
                  className="form-error"
                  id="share-edit-name-error"
                  role="alert"
                >
                  {fieldErrors.name}
                </p>
              )}
            </label>
            <label htmlFor="share-edit-description">
              <span>Description</span>
              <textarea
                id="share-edit-description"
                rows={3}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      description: undefined,
                    }))
                  }
                }}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description
                    ? 'share-edit-description-error'
                    : undefined
                }
              />
              {fieldErrors.description && (
                <p
                  className="form-error"
                  id="share-edit-description-error"
                  role="alert"
                >
                  {fieldErrors.description}
                </p>
              )}
            </label>
            {savedNote && (
              <p className="share-success" role="status" aria-live="polite">
                {savedNote}
              </p>
            )}
            {saveError && (
              <p className="share-error" role="alert">
                {saveError}
              </p>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={updateShare.isPending}
            >
              {updateShare.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
