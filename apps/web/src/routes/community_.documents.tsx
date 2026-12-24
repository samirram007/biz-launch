import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react'
import { Link, createFileRoute, useRouterState } from '@tanstack/react-router'
import { z } from 'zod'
import {
  File as FileIcon,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  type LucideIcon,
} from 'lucide-react'
import { AuthPanel } from '../components/AuthPanel'
import { CommentsSection } from '../components/CommentsSection'
import { FormErrorSummary } from '../components/FormErrorSummary'
import { PageError } from '../components/QueryState'
import { SkeletonRows } from '../components/Skeleton'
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

export const Route = createFileRoute('/community_/documents')({
  component: CommunityDocumentsPage,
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

function docIcon(mimeType: string): LucideIcon {
  if (mimeType.startsWith('image/')) return ImageIcon
  if (mimeType.startsWith('text/')) return FileText
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel'))
    return FileSpreadsheet
  if (mimeType.includes('zip') || mimeType.includes('compressed'))
    return FileArchive
  if (mimeType === 'application/pdf') return FileText
  return FileIcon
}

const uploadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Give the document a short name (at least 2 characters).')
    .max(160, 'Keep the name under 160 characters.'),
  description: z
    .string()
    .trim()
    .max(1000, 'Keep the description under 1000 characters.'),
})

type UploadErrors = { file?: string; name?: string; description?: string }

function CommunityDocumentsPage() {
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
  const [fieldErrors, setFieldErrors] = useState<UploadErrors>({})
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  const docs = docsQuery.data ?? []
  const myDocs = myDocsQuery.data ?? []

  // Search results link to /community/documents#document-{id}. The list loads
  // after navigation, so scroll once the matching card exists.
  const hash = useRouterState({ select: (state) => state.location.hash })
  const docsReady = docsQuery.isSuccess
  useEffect(() => {
    if (!docsReady || !/^document-\d+$/.test(hash)) return
    document.getElementById(hash)?.scrollIntoView({ block: 'center' })
  }, [docsReady, hash])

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
    const parsed = uploadSchema.safeParse({ name, description })
    const nextErrors: UploadErrors = {}
    if (!file) nextErrors.file = 'Choose a file to share.'
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key === 'name' || key === 'description') {
          if (!nextErrors[key]) nextErrors[key] = issue.message
        }
      }
    }
    setFieldErrors(nextErrors)
    if (!parsed.success || !file) return
    try {
      const response = await uploadDoc.mutateAsync({
        file,
        name: parsed.data.name,
        description: parsed.data.description,
      })
      setMessage(response.message ?? 'Document shared with the community.')
      setFile(null)
      setName('')
      setDescription('')
      setFieldErrors({})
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
        title="Community documents"
        description="Download useful documents shared by the BizLaunch community. Sign in to upload files, share your own documents and join the discussion."
        path="/community/documents"
      />
      <div className="page-head">
        <span className="eyebrow">Community</span>
        <h1>Share documents and learn from other owners</h1>
        <p>
          Browse handbooks, checklists and templates shared by members. Sign in
          to upload a file or share one of your documents with everyone.
        </p>
        <div className="account-actions">
          <Link to="/community" className="text-link">
            Back to the community feed
          </Link>
          <a href="/testimonials" className="text-link">
            Read and write testimonials →
          </a>
        </div>
      </div>

      {(message || error) && (
        <p
          className={error ? 'form-error' : 'form-note'}
          role={error ? 'alert' : 'status'}
          aria-live="polite"
        >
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
          <SkeletonRows count={3} label="Loading shared documents…" />
        ) : docsQuery.isError ? (
          <PageError
            embedded
            error={docsQuery.error}
            onRetry={() => docsQuery.refetch()}
            title="We could not load the community documents."
          />
        ) : docs.length === 0 ? (
          <div className="empty-state">
            <h3>No community documents yet</h3>
            <p>Sign in and share the first one with other owners.</p>
          </div>
        ) : (
          <div className="community-doc-grid">
            {docs.map((doc: CommunityDocument) => (
              <article
                className={`community-doc-card${
                  hash === `document-${doc.id}` ? ' is-linked' : ''
                }`}
                key={doc.id}
                id={`document-${doc.id}`}
              >
                <div className="community-doc-icon" aria-hidden="true">
                  {(() => {
                    const Icon = docIcon(doc.mimeType)
                    return <Icon size={22} />
                  })()}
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
            <form
              className="community-upload-form"
              onSubmit={handleUpload}
              noValidate
            >
              <FormErrorSummary
                title="Please fix these before sharing:"
                items={[
                  { id: 'community-dropzone', message: fieldErrors.file },
                  { id: 'community-doc-name', message: fieldErrors.name },
                  {
                    id: 'community-doc-desc',
                    message: fieldErrors.description,
                  },
                ]
                  .filter((item) => Boolean(item.message))
                  .map((item) => ({
                    id: item.id,
                    message: item.message as string,
                  }))}
              />
              {fieldErrors.file && (
                <p className="form-error" id="community-dropzone" role="alert">
                  {fieldErrors.file}
                </p>
              )}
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
              <div
                className={`form-field ${fieldErrors.name ? 'has-error' : ''}`}
              >
                <label htmlFor="community-doc-name">Display name</label>
                <input
                  id="community-doc-name"
                  type="text"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: undefined }))
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? 'community-doc-name-error' : undefined
                  }
                  placeholder="e.g. GST registration checklist.pdf"
                />
                {fieldErrors.name && (
                  <p
                    className="form-error"
                    id="community-doc-name-error"
                    role="alert"
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </div>
              <div
                className={`form-field ${
                  fieldErrors.description ? 'has-error' : ''
                }`}
              >
                <label htmlFor="community-doc-desc">Description</label>
                <textarea
                  id="community-doc-desc"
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
                      ? 'community-doc-desc-error'
                      : undefined
                  }
                  placeholder="What is inside, and who is it useful for?"
                />
                {fieldErrors.description && (
                  <p
                    className="form-error"
                    id="community-doc-desc-error"
                    role="alert"
                  >
                    {fieldErrors.description}
                  </p>
                )}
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
                <SkeletonRows count={2} label="Loading your documents…" />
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
