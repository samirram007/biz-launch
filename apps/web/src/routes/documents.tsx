import { useState, type FormEvent } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { PageHero } from '../components/PageHero'
import { Check } from 'lucide-react'
import { PageError } from '../components/QueryState'
import { SkeletonRows } from '../components/Skeleton'
import { RequireAuth } from '../components/RequireAuth'
import { getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  documentUploadSchema,
  downloadDocumentFile,
  formatDocumentSize,
  previewDocumentFile,
  useCreateShare,
  useDeleteDocument,
  useDocumentShares,
  useRevokeShare,
  useUploadDocument,
  useVaultDocuments,
  type SharePermission,
} from '../lib/documents'
import { collectFieldErrors, type FieldErrors } from '../lib/authSchemas'
import { Seo } from '../lib/seo'
import type { DocumentItem } from '../lib/types'

export const Route = createFileRoute('/documents')({
  component: DocumentsPage,
})

function DocumentsPage() {
  return (
    <RequireAuth>
      <DocumentsContent />
    </RequireAuth>
  )
}

function DocumentsContent() {
  const { user } = useAuth()
  const documentsQuery = useVaultDocuments(Boolean(user))
  const uploadDocument = useUploadDocument()
  const deleteDocument = useDeleteDocument()

  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [shareDocumentId, setShareDocumentId] = useState<number | null>(null)

  const documents = documentsQuery.data ?? []

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const result = documentUploadSchema.safeParse({ name, description })
    if (!result.success) {
      setFieldErrors(collectFieldErrors(result.error))
      return
    }
    if (!file) {
      setFieldErrors({ file: 'Choose a file to upload.' })
      return
    }
    setFieldErrors({})
    uploadDocument.mutate(
      { file, name: result.data.name, description: result.data.description },
      {
        onSuccess: (created) => {
          setNotice(`${created.name} uploaded.`)
          setFile(null)
          setName('')
          setDescription('')
          const input = window.document.getElementById(
            'document-file',
          ) as HTMLInputElement | null
          if (input) input.value = ''
        },
        onError: (err) => setError(getApiErrorMessage(err)),
      },
    )
  }

  async function handleDelete(document: DocumentItem) {
    setError('')
    setNotice('')
    if (
      !window.confirm(`Delete “${document.name}”? This cannot be undone.`)
    ) {
      return
    }
    try {
      await deleteDocument.mutateAsync(document.id)
      setNotice(`${document.name} deleted.`)
      if (shareDocumentId === document.id) setShareDocumentId(null)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="container page">
      <Seo
        title="Your documents"
        description="Upload files to your BizLaunch Document Vault, download them and create share links."
        path="/documents"
        robots="noindex, nofollow"
      />
      <PageHero
        eyebrow="Document Vault"
        title="Your documents in one safe place"
        description="Upload files, preview or download them, and create share links with view, download or edit access."
      />

      <div className="account-layout">
        <section className="account-card">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Upload</span>
              <h2>Add a document</h2>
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
          <form className="auth-form" onSubmit={handleUpload} noValidate>
            <div
              className={`form-field ${fieldErrors.file ? 'has-error' : ''}`}
            >
              <label htmlFor="document-file">File</label>
              <input
                id="document-file"
                type="file"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                aria-invalid={Boolean(fieldErrors.file)}
              />
              {fieldErrors.file && (
                <p className="form-error" role="alert">
                  {fieldErrors.file}
                </p>
              )}
            </div>
            <div
              className={`form-field ${fieldErrors.name ? 'has-error' : ''}`}
            >
              <label htmlFor="document-name">Display name (optional)</label>
              <input
                id="document-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Defaults to the file name"
              />
              {fieldErrors.name && (
                <p className="form-error" role="alert">
                  {fieldErrors.name}
                </p>
              )}
            </div>
            <div
              className={`form-field ${
                fieldErrors.description ? 'has-error' : ''
              }`}
            >
              <label htmlFor="document-description">Description (optional)</label>
              <textarea
                id="document-description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              {fieldErrors.description && (
                <p className="form-error" role="alert">
                  {fieldErrors.description}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={uploadDocument.isPending}
            >
              {uploadDocument.isPending ? 'Uploading…' : 'Upload document'}
            </button>
          </form>
        </section>

        <section className="account-card">
          <div className="account-card-head">
            <div>
              <span className="eyebrow">Vault</span>
              <h2>My documents</h2>
            </div>
            <Link to="/community/documents" className="btn btn-ghost">
              Community documents
            </Link>
          </div>

          {documentsQuery.isLoading ? (
            <SkeletonRows count={3} label="Loading documents…" />
          ) : documentsQuery.isError ? (
            <PageError
              embedded
              error={documentsQuery.error}
              onRetry={() => documentsQuery.refetch()}
              title="We could not load your documents."
            />
          ) : documents.length === 0 ? (
            <div className="empty-state">
              <h3>No documents yet</h3>
              <p>Upload your first file with the form to keep it safe here.</p>
            </div>
          ) : (
            <div className="account-list">
              {documents.map((document) => (
                <article className="account-item" key={document.id}>
                  <div>
                    <div className="account-item-head">
                      <strong>{document.name}</strong>
                      <span className="account-muted">
                        {formatDocumentSize(document.size)}
                      </span>
                    </div>
                    {document.description && <p>{document.description}</p>}
                    <p className="account-muted">
                      {document.mimeType}
                      {document.isCommunity ? ' · shared with community' : ''}
                    </p>
                    <div className="account-actions">
                      {document.previewable && (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() =>
                            void previewDocumentFile(document).catch((err) =>
                              setError(getApiErrorMessage(err)),
                            )
                          }
                        >
                          Preview
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() =>
                          void downloadDocumentFile(document).catch((err) =>
                            setError(getApiErrorMessage(err)),
                          )
                        }
                      >
                        Download
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() =>
                          setShareDocumentId(
                            shareDocumentId === document.id
                              ? null
                              : document.id,
                          )
                        }
                      >
                        {shareDocumentId === document.id
                          ? 'Hide share links'
                          : 'Share'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => void handleDelete(document)}
                        disabled={deleteDocument.isPending}
                      >
                        Delete
                      </button>
                    </div>
                    {shareDocumentId === document.id && (
                      <SharePanel documentId={document.id} />
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function SharePanel({ documentId }: { documentId: number }) {
  const sharesQuery = useDocumentShares(documentId)
  const createShare = useCreateShare()
  const revokeShare = useRevokeShare()
  const [permission, setPermission] = useState<SharePermission>('view')
  const [error, setError] = useState('')
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const shares = sharesQuery.data ?? []

  async function handleCopy(id: number, url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      setError('Copy failed. Select the link and copy it manually.')
    }
  }

  return (
    <div className="share-panel">
      <div className="form-field">
        <label htmlFor={`share-permission-${documentId}`}>
          New share link access
        </label>
        <select
          id={`share-permission-${documentId}`}
          value={permission}
          onChange={(event) =>
            setPermission(event.target.value as SharePermission)
          }
        >
          <option value="view">Can view</option>
          <option value="download">Can view and download</option>
          <option value="edit">Can view, download and edit</option>
        </select>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={createShare.isPending}
        onClick={() => {
          setError('')
          createShare.mutate(
            { documentId, permission },
            { onError: (err) => setError(getApiErrorMessage(err)) },
          )
        }}
      >
        {createShare.isPending ? 'Creating…' : 'Create share link'}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {sharesQuery.isLoading ? (
        <SkeletonRows count={1} label="Loading share links…" />
      ) : sharesQuery.isError ? (
        <p className="form-error" role="alert">
          {getApiErrorMessage(sharesQuery.error)}
        </p>
      ) : shares.length === 0 ? (
        <p className="account-muted">No share links yet.</p>
      ) : (
        <div className="account-list">
          {shares.map((share) => (
            <div className="account-item" key={share.id}>
              <div>
                <p className="account-muted">
                  {share.permission} access
                  {share.expired ? ' · expired' : ''}
                </p>
                <input
                  type="text"
                  readOnly
                  value={share.shareUrl}
                  aria-label={`Share link with ${share.permission} access`}
                  onFocus={(event) => event.target.select()}
                />
              </div>
              <div className="account-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => void handleCopy(share.id, share.shareUrl)}
                >
                  {copiedId === share.id ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    'Copy link'
                  )}
                </button>
                <span className="sr-only" role="status" aria-live="polite">
                  {copiedId === share.id ? 'Link copied to clipboard' : ''}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  disabled={revokeShare.isPending}
                  onClick={() =>
                    revokeShare.mutate(
                      { documentId, shareId: share.id },
                      { onError: (err) => setError(getApiErrorMessage(err)) },
                    )
                  }
                >
                  Revoke
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
