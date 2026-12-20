import { useEffect, useState, type FormEvent } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { PageError } from '../components/QueryState'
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
        <div className="empty-state" role="status" aria-live="polite">
          <h3>Loading shared document…</h3>
        </div>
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
            <h3>
              {status === 410
                ? 'This share link has expired.'
                : 'This share link is not available.'}
            </h3>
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
    try {
      await updateShare.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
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
          <form className="share-edit" onSubmit={handleSave}>
            <h2>Edit document details</h2>
            <p className="share-meta">
              This link allows editing the display name and description.
            </p>
            <label>
              <span>Name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
            <label>
              <span>Description</span>
              <textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            {savedNote && <p className="share-success">{savedNote}</p>}
            {saveError && <p className="share-error">{saveError}</p>}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={updateShare.isPending || !name.trim()}
            >
              {updateShare.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
