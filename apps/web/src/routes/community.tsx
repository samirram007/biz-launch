import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AuthPanel } from '../components/AuthPanel'
import { CommentsSection } from '../components/CommentsSection'
import { API_BASE_URL, getApiErrorMessage } from '../lib/api'
import { useAuth } from '../lib/auth'
import {
  useCommunityDocuments,
  useMyDocuments,
  useSetCommunityShare,
  useUploadCommunityDocument,
  type CommunityDocument,
} from '../lib/community'
import { Seo } from '../lib/seo'

export const Route = createFileRoute('/community')({
  component: CommunityPage,
})

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  )
  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

function docIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '🖼️'
  if (mimeType === 'application/pdf') return '📄'
  if (mimeType.startsWith('text/')) return '📝'
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊'
  if (mimeType.includes('word') || mimeType.includes('document')) return '📘'
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return '🗜️'
  return '📎'
}

function CommunityPage() {
  const { user, loading } = useAuth()
  const [search, setSearch] = useState('')
  const docsQuery = useCommunityDocuments(search)
  const myDocsQuery = useMyDocuments(Boolean(user))
  const uploadDoc = useUploadCommunityDocument()
  const setCommunityShare = useSetCommunityShare()

  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  const docs = docsQuery.data ?? []
  const myDocs = myDocsQuery.data ?? []

  function pickFile(nextFile: File | undefined) {
    if (nextFile) {
      setFile(nextFile)
      setMessage('')
      setError('')
      if (!name.trim()) setName(nextFile.name)
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    pickFile(event.target.files?.[0])
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragOver(false)
    if (!user) return
    pickFile(event.dataTransfer.files?.[0])
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')
    if (!file) {
      setError('Choose a file to share.')
      return
    }
    try {
      const response = await uploadDoc.mutateAsync({
        file,
        name,
        description,
      })
      setMessage(response.message ?? 'Document shared with the community.')
      setFile(null)
      setName('')
      setDescription('')
      setFileInputKey((key) => key + 1)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function toggleShare(id: number, shared: boolean) {
    setMessage('')
    setError('')
    try {
      await setCommunityShare.mutateAsync({ id, shared })
      setMessage(
        shared
          ? 'Document shared with the community.'
          : 'Document removed from the community.',
      )
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <div className="container page">
      <Seo
        title="Community documents, testimonials and comments"
        description="Download useful documents shared by the BizLaunch community. Sign in to upload files, share your own documents and join the discussion."
        path="/community"
      />
      <div className="page-head">
        <span className="eyebrow">Community</span>
        <h1>Share documents and learn from other owners</h1>
        <p>
          Browse handbooks, checklists and templates shared by members. Sign in
          to upload a file or share one of your documents with everyone.
        </p>
        <div className="account-actions">
          <a href="/testimonials" className="text-link">
            Read and write testimonials →
          </a>
        </div>
      </div>

      {(message || error) && (
        <p className={error ? 'form-error' : 'form-note'} role="status">
          {error || message}
        </p>
      )}

      <section aria-labelledby="community-docs-heading">
        <div className="community-head">
          <div>
            <h2 id="community-docs-heading" className="sub-heading">
              Community documents
            </h2>
            <p className="result-count">
              {docs.length} shared document{docs.length === 1 ? '' : 's'}
            </p>
          </div>
          <input
            type="search"
            className="community-search"
            placeholder="Search shared documents…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search community documents"
          />
        </div>

        {docsQuery.isLoading ? (
          <p className="result-count">Loading shared documents…</p>
        ) : docsQuery.isError ? (
          <p className="form-error">{getApiErrorMessage(docsQuery.error)}</p>
        ) : docs.length === 0 ? (
          <p className="result-count">
            No community documents yet. Sign in and share the first one.
          </p>
        ) : (
          <div className="community-doc-grid">
            {docs.map((doc: CommunityDocument) => (
              <article
                className="community-doc-card"
                key={doc.id}
                id={`document-${doc.id}`}
              >
                <div className="community-doc-icon" aria-hidden="true">
                  {docIcon(doc.mimeType)}
                </div>
                <div className="community-doc-body">
                  <h3>{doc.name}</h3>
                  {doc.description && <p>{doc.description}</p>}
                  <p className="account-muted">
                    {formatSize(doc.size)} · Shared by{' '}
                    {doc.ownerName ?? 'BizLaunch member'}
                    {doc.communitySharedAt
                      ? ` · ${new Date(doc.communitySharedAt).toLocaleDateString()}`
                      : ''}
                  </p>
                  <div className="community-doc-actions">
                    <a
                      className="btn btn-ghost"
                      href={`${API_BASE_URL}${doc.previewUrl}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Preview
                    </a>
                    <a
                      className="btn btn-primary"
                      href={`${API_BASE_URL}${doc.downloadUrl}`}
                    >
                      Download
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="community-share" aria-labelledby="upload-community-heading">
        <div className="section-heading">
          <span className="eyebrow">Share a document</span>
          <h2 id="upload-community-heading">Upload to the community library</h2>
          <p>
            PDF, images, documents, spreadsheets or text files up to 50 MB.
            Never upload private or sensitive information.
          </p>
        </div>

        {loading ? (
          <p className="result-count">Checking your session…</p>
        ) : !user ? (
          <div className="auth-page">
            <AuthPanel title="Sign in to share documents" />
          </div>
        ) : (
          <div className="community-share-grid">
            <form className="community-upload-form" onSubmit={handleUpload}>
              <div
                className={`community-dropzone ${dragOver ? 'is-dragover' : ''}`}
                onDragOver={(event) => {
                  event.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    fileInputRef.current?.click()
                  }
                }}
              >
                <strong>{file ? file.name : 'Drop a file here or click to choose'}</strong>
                <span>
                  {file
                    ? `${formatSize(file.size)} selected`
                    : 'Any file type · up to 50 MB'}
                </span>
                <input
                  key={fileInputKey}
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>
              <div className="form-field">
                <label htmlFor="community-doc-name">Display name</label>
                <input
                  id="community-doc-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. GST registration checklist.pdf"
                />
              </div>
              <div className="form-field">
                <label htmlFor="community-doc-desc">Description</label>
                <textarea
                  id="community-doc-desc"
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What is inside, and who is it useful for?"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={uploadDoc.isPending || !file}
              >
                {uploadDoc.isPending ? 'Uploading…' : 'Share with community'}
              </button>
            </form>

            <div className="community-my-docs">
              <h3>Share from my documents</h3>
              <p className="form-note">
                These are the documents in your BizLaunch vault. Toggle one to
                show it in the community library.
              </p>
              {myDocsQuery.isLoading ? (
                <p className="result-count">Loading your documents…</p>
              ) : myDocs.length === 0 ? (
                <p className="result-count">
                  You have no documents yet. Upload one with the form to share
                  it here.
                </p>
              ) : (
                <div className="community-my-list">
                  {myDocs.map((doc) => (
                    <div className="community-my-item" key={doc.id}>
                      <div>
                        <strong>{doc.name}</strong>
                        <span className="account-muted">
                          {formatSize(doc.size)} ·{' '}
                          {doc.isCommunity ? 'Shared publicly' : 'Private'}
                        </span>
                      </div>
                      <button
                        type="button"
                        className={`btn ${
                          doc.isCommunity ? 'btn-ghost' : 'btn-primary'
                        }`}
                        disabled={
                          setCommunityShare.isPending ||
                          (doc.role !== 'owner' && doc.role !== null)
                        }
                        onClick={() => toggleShare(doc.id, !doc.isCommunity)}
                      >
                        {doc.isCommunity ? 'Remove' : 'Share'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <CommentsSection
        targetType="community"
        title="Community discussion"
      />
    </div>
  )
}
