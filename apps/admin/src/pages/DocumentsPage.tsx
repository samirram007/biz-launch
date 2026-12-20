import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { SearchSelect, type SelectOption } from '../components/ui/search-select'
import { getApiErrorMessage } from '../lib/api'
import {
  fetchDocumentBlob,
  fileIcon,
  formatFileSize,
  useAddPermission,
  useCopyDocument,
  useCreateFolder,
  useCreateShare,
  useDeleteDocument,
  useDeleteFolder,
  useDocumentFolders,
  useDocumentPermissions,
  useDocumentShares,
  useDocuments,
  useMoveDocument,
  useRemovePermission,
  useRevokeShare,
  useUpdateDocument,
  useUpdateFolder,
  useSetDocumentCommunity,
  useUpdatePermission,
  useUploadDocument,
  type DocumentAclLevel,
  type DocumentFolder,
  type DocumentRecord,
  type DocumentSharePermission,
} from '../lib/documents'

type FolderSelection = 'all' | 'shared' | 'root' | number

const aclOptions: SelectOption[] = [
  { value: 'viewer', label: 'Viewer', description: 'Can preview and download' },
  { value: 'editor', label: 'Editor', description: 'Can also rename and copy' },
]

const sharePermissionOptions: SelectOption[] = [
  { value: 'view', label: 'View only (preview)' },
  { value: 'download', label: 'View + download' },
  { value: 'edit', label: 'View + download + rename' },
]

const folderSelectOptions = (
  folders: DocumentFolder[],
  excludeId?: number,
): SelectOption[] => [
  { value: '', label: 'Root (no parent)' },
  ...folders
    .filter((folder) => folder.id !== excludeId)
    .map((folder) => ({
      value: String(folder.id),
      label: folderLabel(folder, folders),
    })),
]

const folderLabel = (folder: DocumentFolder, folders: DocumentFolder[]): string => {
  const names: string[] = [folder.name]
  let parentId = folder.parentId
  let guard = 0
  while (parentId !== null && guard < 20) {
    const parent = folders.find((item) => item.id === parentId)
    if (!parent) break
    names.unshift(parent.name)
    parentId = parent.parentId
    guard += 1
  }
  return names.join(' / ')
}

type ContextMenuPayload =
  | { kind: 'document'; doc: DocumentRecord }
  | { kind: 'folder'; folder: DocumentFolder }
  | { kind: 'background' }

type ContextMenuState = ContextMenuPayload & { x: number; y: number }

function hasDragPayload(event: DragEvent<HTMLElement>): boolean {
  const types = Array.from(event.dataTransfer.types)
  return (
    types.includes('Files') ||
    types.includes('application/x-bizlaunch-doc') ||
    types.includes('application/x-bizlaunch-folder')
  )
}

export function DocumentsPage() {
  const foldersQuery = useDocumentFolders()
  const upload = useUploadDocument()
  const createFolder = useCreateFolder()
  const updateFolder = useUpdateFolder()
  const deleteFolder = useDeleteFolder()
  const updateDocument = useUpdateDocument()
  const moveDocument = useMoveDocument()
  const copyDocument = useCopyDocument()
  const deleteDocument = useDeleteDocument()
  const setDocumentCommunity = useSetDocumentCommunity()

  const uploadInputRef = useRef<HTMLInputElement>(null)
  const newFolderInputRef = useRef<HTMLInputElement>(null)

  const [selection, setSelection] = useState<FolderSelection>('all')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [newFolderName, setNewFolderName] = useState('')
  const [newFolderParent, setNewFolderParent] = useState<string>('')
  const [folderEdit, setFolderEdit] = useState<DocumentFolder | null>(null)
  const [folderEditName, setFolderEditName] = useState('')
  const [folderEditParent, setFolderEditParent] = useState('')

  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null)
  const [editDoc, setEditDoc] = useState<DocumentRecord | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [moveDoc, setMoveDoc] = useState<DocumentRecord | null>(null)
  const [moveTarget, setMoveTarget] = useState('')
  const [copyDoc, setCopyDoc] = useState<DocumentRecord | null>(null)
  const [copyName, setCopyName] = useState('')
  const [copyTarget, setCopyTarget] = useState('')
  const [shareDoc, setShareDoc] = useState<DocumentRecord | null>(null)
  const [sharedOnly] = useState(false)
  const [dragOverMain, setDragOverMain] = useState(false)
  const [dragOverTarget, setDragOverTarget] = useState<number | 'root' | null>(null)
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)

  const folders = foldersQuery.data ?? []
  const selectedFolderId =
    typeof selection === 'number' ? selection : selection === 'root' ? 'root' : undefined

  const listParams: {
    folderId?: number | 'root'
    q?: string
    shared?: boolean
  } = {
    q: search.trim() || undefined,
  }
  if (selection === 'shared' || sharedOnly) {
    listParams.shared = true
  } else if (selectedFolderId !== undefined) {
    listParams.folderId = selectedFolderId
  }

  const documentsQuery = useDocuments(listParams)
  const documents = documentsQuery.data ?? []

  const numericFolderId = typeof selection === 'number' ? selection : null
  const uploadFolderId = numericFolderId

  const activeFolder = useMemo(
    () => folders.find((item) => item.id === numericFolderId) ?? null,
    [folders, numericFolderId],
  )

  useEffect(() => {
    if (selection === 'root' || selection === 'shared' || selection === 'all') {
      setNewFolderParent('')
    } else if (typeof selection === 'number') {
      setNewFolderParent(String(selection))
    }
  }, [selection])

  useEffect(() => {
    if (!contextMenu) return
    function close() {
      setContextMenu(null)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', handleKey)
    }
  }, [contextMenu])

  function selectFolder(next: FolderSelection) {
    setSelection(next)
    setMessage('')
    setError('')
  }

  async function handleCreateFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!newFolderName.trim()) return
    setError('')
    setMessage('')
    try {
      await createFolder.mutateAsync({
        name: newFolderName.trim(),
        parent_id: newFolderParent ? Number(newFolderParent) : null,
      })
      setNewFolderName('')
      setMessage('Folder created.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function openFolderEdit(folder: DocumentFolder) {
    setFolderEdit(folder)
    setFolderEditName(folder.name)
    setFolderEditParent(folder.parentId === null ? '' : String(folder.parentId))
  }

  async function handleFolderUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!folderEdit) return
    setError('')
    setMessage('')
    try {
      await updateFolder.mutateAsync({
        id: folderEdit.id,
        payload: {
          name: folderEditName.trim(),
          parent_id: folderEditParent ? Number(folderEditParent) : null,
        },
      })
      setFolderEdit(null)
      setMessage('Folder updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleFolderDelete(folder: DocumentFolder) {
    if (
      !window.confirm(
        `Delete folder "${folder.name}" and everything inside it? This cannot be undone.`,
      )
    ) {
      return
    }
    setError('')
    setMessage('')
    try {
      await deleteFolder.mutateAsync(folder.id)
      if (selection === folder.id) setSelection('all')
      setMessage('Folder deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function uploadFiles(files: File[], folderId: number | null) {
    if (files.length === 0) return
    setError('')
    setMessage('')
    let uploaded = 0
    try {
      for (const file of files) {
        await upload.mutateAsync({
          file,
          folderId,
        })
        uploaded += 1
      }
      setMessage(`${uploaded} file${uploaded === 1 ? '' : 's'} uploaded.`)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    const list = Array.from(files)
    event.target.value = ''
    await uploadFiles(list, uploadFolderId)
  }

  function openMenu(
    event: MouseEvent<HTMLElement>,
    payload: ContextMenuPayload,
  ) {
    event.preventDefault()
    event.stopPropagation()
    const maxHeight = payload.kind === 'document' ? 420 : payload.kind === 'folder' ? 240 : 190
    setContextMenu({
      ...payload,
      x: Math.max(8, Math.min(event.clientX, window.innerWidth - 250)),
      y: Math.max(8, Math.min(event.clientY, window.innerHeight - maxHeight)),
    })
  }

  function openMenuFromButton(
    event: MouseEvent<HTMLButtonElement>,
    payload: ContextMenuPayload,
  ) {
    event.preventDefault()
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    const maxHeight = payload.kind === 'document' ? 420 : payload.kind === 'folder' ? 240 : 190
    setContextMenu({
      ...payload,
      x: Math.max(8, Math.min(rect.left, window.innerWidth - 250)),
      y: Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - maxHeight)),
    })
  }

  async function handleDropOnTarget(
    event: DragEvent<HTMLElement>,
    targetFolderId: number | null,
    targetFolder: DocumentFolder | null = null,
  ) {
    event.preventDefault()
    event.stopPropagation()
    setDragOverMain(false)
    setDragOverTarget(null)

    const files = event.dataTransfer.files
    if (files && files.length > 0) {
      await uploadFiles(Array.from(files), targetFolderId)
      return
    }

    const docId = event.dataTransfer.getData('application/x-bizlaunch-doc')
    if (docId) {
      const doc = documents.find((item) => String(item.id) === docId)
      if (!doc) return
      if (doc.role !== 'owner') {
        setError('Only the document owner can move this document.')
        return
      }
      setError('')
      setMessage('')
      try {
        await moveDocument.mutateAsync({ id: doc.id, folderId: targetFolderId })
        setMessage(`Moved "${doc.name}".`)
      } catch (err) {
        setError(getApiErrorMessage(err))
      }
      return
    }

    const folderIdValue = event.dataTransfer.getData(
      'application/x-bizlaunch-folder',
    )
    if (folderIdValue) {
      const folder = folders.find((item) => String(item.id) === folderIdValue)
      if (!folder) return
      if (targetFolder && targetFolder.id === folder.id) return
      setError('')
      setMessage('')
      try {
        await updateFolder.mutateAsync({
          id: folder.id,
          payload: { parent_id: targetFolderId },
        })
        setMessage(`Moved folder "${folder.name}".`)
      } catch (err) {
        setError(getApiErrorMessage(err))
      }
    }
  }

  async function handleCommunityToggle(doc: DocumentRecord) {
    setError('')
    setMessage('')
    try {
      await setDocumentCommunity.mutateAsync({
        id: doc.id,
        shared: !doc.isCommunity,
      })
      setMessage(
        doc.isCommunity
          ? 'Document removed from the community.'
          : 'Document shared with the community.',
      )
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handlePreviewDownload(doc: DocumentRecord) {
    setError('')
    try {
      const blob = await fetchDocumentBlob(doc.id, 'download')
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = doc.name
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function openEdit(doc: DocumentRecord) {
    setEditDoc(doc)
    setEditName(doc.name)
    setEditDescription(doc.description ?? '')
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editDoc) return
    setError('')
    setMessage('')
    try {
      await updateDocument.mutateAsync({
        id: editDoc.id,
        payload: {
          name: editName.trim(),
          description: editDescription.trim() || null,
        },
      })
      setEditDoc(null)
      setMessage('Document updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function openMove(doc: DocumentRecord) {
    setMoveDoc(doc)
    setMoveTarget(doc.folderId === null ? '' : String(doc.folderId))
  }

  async function handleMoveSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!moveDoc) return
    setError('')
    setMessage('')
    try {
      await moveDocument.mutateAsync({
        id: moveDoc.id,
        folderId: moveTarget === '' ? null : Number(moveTarget),
      })
      setMoveDoc(null)
      setMessage('Document moved.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  function openCopy(doc: DocumentRecord) {
    setCopyDoc(doc)
    setCopyName(`Copy of ${doc.name}`)
    setCopyTarget(doc.folderId === null ? '' : String(doc.folderId))
  }

  async function handleCopySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!copyDoc) return
    setError('')
    setMessage('')
    try {
      await copyDocument.mutateAsync({
        id: copyDoc.id,
        name: copyName.trim() || undefined,
        folderId: copyTarget === '' ? null : Number(copyTarget),
      })
      setCopyDoc(null)
      setMessage('Document copied.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleDelete(doc: DocumentRecord) {
    if (!window.confirm(`Delete "${doc.name}"? This cannot be undone.`)) return
    setError('')
    setMessage('')
    try {
      await deleteDocument.mutateAsync(doc.id)
      setMessage('Document deleted.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }


  return (
    <div className="stack">
      {message && <div className="notice is-success">{message}</div>}
      {error && <div className="notice is-error">{error}</div>}

      <div className="docs-layout">
        <aside className="card docs-sidebar">
          <h2 style={{ marginTop: 0, fontSize: 16 }}>Folders</h2>
          <ul className="folder-list">
            <li>
              <button
                type="button"
                className={`folder-item ${selection === 'all' ? 'is-active' : ''}`}
                onClick={() => selectFolder('all')}
              >
                📁 All documents
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`folder-item ${selection === 'shared' ? 'is-active' : ''}`}
                onClick={() => selectFolder('shared')}
              >
                🤝 Shared with me
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`folder-item ${selection === 'root' ? 'is-active' : ''} ${
                  dragOverTarget === 'root' ? 'is-dragover' : ''
                }`}
                onClick={() => selectFolder('root')}
                onDragOver={(event) => {
                  if (!hasDragPayload(event)) return
                  event.preventDefault()
                  setDragOverTarget('root')
                }}
                onDragLeave={() => setDragOverTarget(null)}
                onDrop={(event) => void handleDropOnTarget(event, null, null)}
              >
                🗂️ Unfiled (root)
              </button>
            </li>
          </ul>

          <p className="nav-group-label" style={{ padding: '12px 0 4px' }}>
            My folders
          </p>
          {foldersQuery.isLoading ? (
            <p className="muted">Loading folders…</p>
          ) : folders.length === 0 ? (
            <p className="muted">No folders yet.</p>
          ) : (
            <ul className="folder-list">
              {folders.map((folder) => (
                <li key={folder.id}>
                  <div
                    className={`folder-row ${
                      dragOverTarget === folder.id ? 'is-dragover' : ''
                    }`}
                    onDragOver={(event) => {
                      if (!hasDragPayload(event)) return
                      event.preventDefault()
                      setDragOverTarget(folder.id)
                    }}
                    onDragLeave={() => setDragOverTarget(null)}
                    onDrop={(event) =>
                      void handleDropOnTarget(event, folder.id, folder)
                    }
                    onContextMenu={(event) =>
                      openMenu(event, { kind: 'folder', folder })
                    }
                  >
                    <button
                      type="button"
                      className={`folder-item ${
                        selection === folder.id ? 'is-active' : ''
                      }`}
                      onClick={() => selectFolder(folder.id)}
                      title={folderLabel(folder, folders)}
                      draggable
                      onDragStart={(event) => {
                        event.stopPropagation()
                        event.dataTransfer.setData(
                          'application/x-bizlaunch-folder',
                          String(folder.id),
                        )
                        event.dataTransfer.effectAllowed = 'move'
                      }}
                    >
                      📁 {folder.name}
                    </button>
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => openFolderEdit(folder)}
                      title="Rename or move folder"
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleFolderDelete(folder)}
                      title="Delete folder"
                    >
                      ×
                    </button>
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={(event) =>
                        openMenuFromButton(event, { kind: 'folder', folder })
                      }
                      title="More folder actions"
                      aria-label={`More actions for folder ${folder.name}`}
                    >
                      ⋯
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form
            className="stack"
            style={{ marginTop: 14, gap: 8 }}
            onSubmit={handleCreateFolder}
          >
            <input
              ref={newFolderInputRef}
              type="text"
              placeholder="New folder name"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              className="input"
            />
            <SearchSelect
              value={newFolderParent}
              onValueChange={setNewFolderParent}
              options={folderSelectOptions(folders)}
              placeholder="Root (no parent)"
              sheetTitle="Parent folder"
              searchPlaceholder="Search folders…"
              ariaLabel="Parent folder for new folder"
            />
            <button
              type="submit"
              className="btn btn-primary btn-small"
              disabled={createFolder.isPending || !newFolderName.trim()}
            >
              + Create folder
            </button>
          </form>
        </aside>

        <section className="stack" style={{ minWidth: 0 }}>
          <div
            className={`card docs-dropzone ${dragOverMain ? 'is-dragover' : ''}`}
            onDragOver={(event) => {
              if (selection === 'shared') return
              if (!hasDragPayload(event)) return
              event.preventDefault()
              setDragOverMain(true)
            }}
            onDragLeave={(event) => {
              if (
                !event.currentTarget.contains(event.relatedTarget as Node | null)
              ) {
                setDragOverMain(false)
              }
            }}
            onDrop={(event) => {
              if (selection === 'shared') {
                event.preventDefault()
                setError('Drag and drop is not available in Shared with me.')
                return
              }
              void handleDropOnTarget(event, numericFolderId, activeFolder)
            }}
            onContextMenu={(event) => {
              const target = event.target as HTMLElement
              if (
                target.closest(
                  'tr, button, input, select, textarea, a, label, .sheet-select-trigger',
                )
              ) {
                return
              }
              openMenu(event, { kind: 'background' })
            }}
          >
            <div className="section-title">
              <div>
                <h2>
                  {selection === 'all'
                    ? 'All documents'
                    : selection === 'shared'
                      ? 'Shared with me'
                      : selection === 'root'
                        ? 'Unfiled documents'
                        : activeFolder
                          ? folderLabel(activeFolder, folders)
                          : 'Folder'}
                </h2>
                <p className="muted" style={{ margin: '4px 0 0' }}>
                  Drop files anywhere here to upload. Drag a document or folder
                  onto a folder to move it. Right-click for actions.
                </p>
              </div>
              {selection !== 'shared' && (
                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  {upload.isPending ? 'Uploading…' : '+ Upload file'}
                  <input
                    ref={uploadInputRef}
                    type="file"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleUpload}
                    disabled={upload.isPending}
                  />
                </label>
              )}
            </div>

            <div className="toolbar">
              <input
                type="search"
                placeholder="Search documents by name or description…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <span className="muted">
                {documentsQuery.isLoading
                  ? 'Loading…'
                  : `${documents.length} file${documents.length === 1 ? '' : 's'}`}
              </span>
            </div>

            {dragOverMain && selection !== 'shared' && (
              <div className="docs-drop-hint">
                Drop files to upload here, or drop a document to move it to this
                folder.
              </div>
            )}

            {activeFolder && selection === activeFolder.id && (
              <div className="toolbar">
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => openFolderEdit(activeFolder)}
                >
                  Rename / move folder
                </button>
                <button
                  type="button"
                  className="btn btn-small btn-danger"
                  onClick={() => handleFolderDelete(activeFolder)}
                >
                  Delete folder
                </button>
              </div>
            )}

            {documentsQuery.isError ? (
              <div className="notice is-error">
                {getApiErrorMessage(documentsQuery.error)}
              </div>
            ) : !documentsQuery.isLoading && documents.length === 0 ? (
              <div className="empty-docs">
                <p className="muted">No documents found here yet.</p>
                {selection !== 'shared' && (
                  <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                    Upload your first file
                    <input
                      type="file"
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleUpload}
                    />
                  </label>
                )}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Size</th>
                      <th>Owner</th>
                      <th>Access</th>
                      <th>Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((doc) => {
                      const isOwner = doc.role === 'owner'
                      return (
                        <tr
                          key={doc.id}
                          className="doc-row"
                          draggable={isOwner}
                          onDragStart={(event) => {
                            if (!isOwner) return
                            event.stopPropagation()
                            event.dataTransfer.setData(
                              'application/x-bizlaunch-doc',
                              String(doc.id),
                            )
                            event.dataTransfer.effectAllowed = 'move'
                          }}
                          onDragEnd={() => setDragOverTarget(null)}
                          onContextMenu={(event) =>
                            openMenu(event, { kind: 'document', doc })
                          }
                          title="Right-click for actions. Drag to a folder to move."
                        >
                          <td className="cell-clip">
                            <div className="doc-name-cell">
                              <span className="doc-icon">
                                {fileIcon(doc.mimeType, doc.extension)}
                              </span>
                              <div>
                                <strong>{doc.name}</strong>{' '}
                                {doc.isCommunity && (
                                  <span className="status-pill role-editor">
                                    community
                                  </span>
                                )}
                                {doc.description && (
                                  <div className="muted">{doc.description}</div>
                                )}
                                <div className="muted">
                                  {doc.mimeType}
                                  {doc.originalName &&
                                  doc.originalName !== doc.name
                                    ? ` · ${doc.originalName}`
                                    : ''}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{formatFileSize(doc.size)}</td>
                          <td>
                            {doc.owner?.name ?? `User #${doc.ownerId}`}
                            {doc.owner?.email ? (
                              <div className="muted">{doc.owner.email}</div>
                            ) : null}
                          </td>
                          <td>
                            <span className={`status-pill role-${doc.role ?? 'none'}`}>
                              {doc.role ?? 'no access'}
                            </span>
                          </td>
                          <td>
                            {doc.updatedAt
                              ? new Date(doc.updatedAt).toLocaleString()
                              : '—'}
                          </td>
                          <td>
                            <div className="row-actions doc-actions">
                              <button
                                type="button"
                                className="btn btn-small"
                                onClick={() => setPreviewDoc(doc)}
                              >
                                Preview
                              </button>
                              <button
                                type="button"
                                className="btn btn-small"
                                onClick={() => handlePreviewDownload(doc)}
                              >
                                Download
                              </button>
                              {(isOwner || doc.role === 'editor') && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-small"
                                    onClick={() => openEdit(doc)}
                                  >
                                    Rename
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-small"
                                    onClick={() => openCopy(doc)}
                                  >
                                    Copy
                                  </button>
                                </>
                              )}
                              {isOwner && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-small"
                                    onClick={() => openMove(doc)}
                                  >
                                    Move
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-small btn-primary"
                                    onClick={() => setShareDoc(doc)}
                                  >
                                    Share
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-small btn-danger"
                                    onClick={() => handleDelete(doc)}
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                className="btn btn-small"
                                title="More actions"
                                aria-label={`More actions for ${doc.name}`}
                                onClick={(event) =>
                                  openMenuFromButton(event, {
                                    kind: 'document',
                                    doc,
                                  })
                                }
                              >
                                ⋯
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
        </section>
      </div>

      {contextMenu && (
        <div
          className="context-menu"
          role="menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onPointerDown={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          {contextMenu.kind === 'document' &&
            (() => {
              const doc = contextMenu.doc
              const isOwner = doc.role === 'owner'
              const canEdit = isOwner || doc.role === 'editor'
              return (
                <>
                  <div className="context-menu-label">{doc.name}</div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      setPreviewDoc(doc)
                    }}
                  >
                    👁 Preview
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      void handlePreviewDownload(doc)
                    }}
                  >
                    ⬇ Download
                  </button>
                  {canEdit && (
                    <>
                      <div className="context-menu-sep" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setContextMenu(null)
                          openEdit(doc)
                        }}
                      >
                        ✎ Rename
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setContextMenu(null)
                          openCopy(doc)
                        }}
                      >
                        ⧉ Copy
                      </button>
                    </>
                  )}
                  {isOwner && (
                    <>
                      <div className="context-menu-sep" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setContextMenu(null)
                          openMove(doc)
                        }}
                      >
                        📁 Move
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setContextMenu(null)
                          setShareDoc(doc)
                        }}
                      >
                        🔗 Share
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setContextMenu(null)
                          void handleCommunityToggle(doc)
                        }}
                      >
                        {doc.isCommunity
                          ? '🌐 Remove from community'
                          : '🌐 Share to community'}
                      </button>
                      <div className="context-menu-sep" />
                      <button
                        type="button"
                        role="menuitem"
                        className="is-danger"
                        onClick={() => {
                          setContextMenu(null)
                          void handleDelete(doc)
                        }}
                      >
                        🗑 Delete
                      </button>
                    </>
                  )}
                </>
              )
            })()}
          {contextMenu.kind === 'folder' &&
            (() => {
              const folder = contextMenu.folder
              return (
                <>
                  <div className="context-menu-label">{folder.name}</div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      selectFolder(folder.id)
                    }}
                  >
                    📂 Open
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      selectFolder(folder.id)
                      setNewFolderParent(String(folder.id))
                      setTimeout(() => {
                        newFolderInputRef.current?.focus()
                        newFolderInputRef.current?.scrollIntoView({
                          block: 'center',
                        })
                      }, 50)
                    }}
                  >
                    📁 New subfolder
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setContextMenu(null)
                      openFolderEdit(folder)
                    }}
                  >
                    ✎ Rename / move
                  </button>
                  <div className="context-menu-sep" />
                  <button
                    type="button"
                    role="menuitem"
                    className="is-danger"
                    onClick={() => {
                      setContextMenu(null)
                      void handleFolderDelete(folder)
                    }}
                  >
                    🗑 Delete folder
                  </button>
                </>
              )
            })()}
          {contextMenu.kind === 'background' && (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setContextMenu(null)
                  uploadInputRef.current?.click()
                }}
              >
                ⬆ Upload files here
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setContextMenu(null)
                  newFolderInputRef.current?.focus()
                  newFolderInputRef.current?.scrollIntoView({
                    block: 'center',
                  })
                }}
              >
                📁 New folder
              </button>
              <div className="context-menu-sep" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setContextMenu(null)
                  void foldersQuery.refetch()
                  void documentsQuery.refetch()
                }}
              >
                ↻ Refresh
              </button>
            </>
          )}
        </div>
      )}

      {folderEdit && (
        <Modal title="Rename or move folder" onClose={() => setFolderEdit(null)}>
          <form className="stack" onSubmit={handleFolderUpdate}>
            <div className="field">
              <label htmlFor="folder-edit-name">Folder name</label>
              <input
                id="folder-edit-name"
                type="text"
                value={folderEditName}
                onChange={(event) => setFolderEditName(event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="folder-edit-parent">Parent folder</label>
              <SearchSelect
                id="folder-edit-parent"
                value={folderEditParent}
                onValueChange={setFolderEditParent}
                options={folderSelectOptions(folders, folderEdit.id)}
                placeholder="Root (no parent)"
                sheetTitle="Parent folder"
                searchPlaceholder="Search folders…"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Save folder
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setFolderEdit(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {previewDoc && (
        <Modal
          title={`Preview: ${previewDoc.name}`}
          onClose={() => setPreviewDoc(null)}
          wide
        >
          <DocumentPreview doc={previewDoc} />
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handlePreviewDownload(previewDoc)}
            >
              Download file
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setPreviewDoc(null)}
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {editDoc && (
        <Modal title="Rename document" onClose={() => setEditDoc(null)}>
          <form className="stack" onSubmit={handleEditSubmit}>
            <div className="field">
              <label htmlFor="doc-edit-name">Name</label>
              <input
                id="doc-edit-name"
                type="text"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="doc-edit-description">Description</label>
              <textarea
                id="doc-edit-description"
                className="short"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
              <button type="button" className="btn" onClick={() => setEditDoc(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {moveDoc && (
        <Modal title={`Move: ${moveDoc.name}`} onClose={() => setMoveDoc(null)}>
          <form className="stack" onSubmit={handleMoveSubmit}>
            <div className="field">
              <label htmlFor="doc-move-target">Destination folder</label>
              <SearchSelect
                id="doc-move-target"
                value={moveTarget}
                onValueChange={setMoveTarget}
                options={folderSelectOptions(folders)}
                placeholder="Unfiled (root)"
                sheetTitle="Destination folder"
                searchPlaceholder="Search folders…"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Move document
              </button>
              <button type="button" className="btn" onClick={() => setMoveDoc(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {copyDoc && (
        <Modal title={`Copy: ${copyDoc.name}`} onClose={() => setCopyDoc(null)}>
          <form className="stack" onSubmit={handleCopySubmit}>
            <div className="field">
              <label htmlFor="doc-copy-name">New name</label>
              <input
                id="doc-copy-name"
                type="text"
                value={copyName}
                onChange={(event) => setCopyName(event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="doc-copy-target">Destination folder</label>
              <SearchSelect
                id="doc-copy-target"
                value={copyTarget}
                onValueChange={setCopyTarget}
                options={folderSelectOptions(folders)}
                placeholder="Unfiled (root)"
                sheetTitle="Destination folder"
                searchPlaceholder="Search folders…"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Create copy
              </button>
              <button type="button" className="btn" onClick={() => setCopyDoc(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {shareDoc && (
        <SharePanel document={shareDoc} onClose={() => setShareDoc(null)} />
      )}
    </div>
  )
}

function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`modal card ${wide ? 'is-wide' : ''}`}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-small" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function DocumentPreview({ doc }: { doc: DocumentRecord }) {
  const [url, setUrl] = useState<string | null>(null)
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let objectUrl: string | null = null
    let cancelled = false
    setUrl(null)
    setText(null)
    setError('')

    fetchDocumentBlob(doc.id, 'preview')
      .then(async (blob) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
        const mime = doc.mimeType.toLowerCase()
        if (
          mime.startsWith('text/') ||
          mime === 'application/json' ||
          ['txt', 'md', 'csv', 'json'].includes((doc.extension ?? '').toLowerCase())
        ) {
          const content = await blob.text()
          if (!cancelled) setText(content.slice(0, 20000))
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err))
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [doc.id, doc.mimeType, doc.extension])

  if (error) {
    return <div className="notice is-error">{error}</div>
  }
  if (!url) {
    return <p className="muted">Loading preview…</p>
  }

  const mime = doc.mimeType.toLowerCase()
  if (mime.startsWith('image/')) {
    return (
      <img
        src={url}
        alt={doc.name}
        style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: 8 }}
      />
    )
  }
  if (text !== null) {
    return <pre className="preview-text">{text}</pre>
  }
  if (doc.previewable) {
    return (
      <iframe
        src={url}
        title={doc.name}
        className="preview-frame"
      />
    )
  }
  return (
    <p className="muted">
      This file type cannot be previewed in the browser. Use Download to open it.
    </p>
  )
}

function SharePanel({
  document,
  onClose,
}: {
  document: DocumentRecord
  onClose: () => void
}) {
  const permissionsQuery = useDocumentPermissions(document.id)
  const sharesQuery = useDocumentShares(document.id)
  const addPermission = useAddPermission()
  const updatePermission = useUpdatePermission()
  const removePermission = useRemovePermission()
  const createShare = useCreateShare()
  const revokeShare = useRevokeShare()

  const [email, setEmail] = useState('')
  const [level, setLevel] = useState<DocumentAclLevel>('viewer')
  const [sharePermission, setSharePermission] =
    useState<DocumentSharePermission>('view')
  const [expiresAt, setExpiresAt] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const permissions = permissionsQuery.data ?? []
  const shares = sharesQuery.data ?? []

  async function handleAddPermission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      await addPermission.mutateAsync({
        documentId: document.id,
        email: email.trim(),
        level,
      })
      setEmail('')
      setMessage('User permission added.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleLevelChange(permissionId: number, next: DocumentAclLevel) {
    setError('')
    setMessage('')
    try {
      await updatePermission.mutateAsync({
        documentId: document.id,
        permissionId,
        level: next,
      })
      setMessage('Permission updated.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleRemovePermission(permissionId: number) {
    setError('')
    setMessage('')
    try {
      await removePermission.mutateAsync({
        documentId: document.id,
        permissionId,
      })
      setMessage('Permission removed.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleCreateShare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const share = await createShare.mutateAsync({
        documentId: document.id,
        permission: sharePermission,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      })
      setExpiresAt('')
      setMessage(`Share link created: ${share.shareUrl}`)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function handleRevokeShare(shareId: number) {
    setError('')
    setMessage('')
    try {
      await revokeShare.mutateAsync({ documentId: document.id, shareId })
      setMessage('Share link revoked.')
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied to clipboard.')
    } catch {
      setMessage(`Copy this link: ${url}`)
    }
  }

  return (
    <Modal title={`Share: ${document.name}`} onClose={onClose} wide>
      {error && <div className="notice is-error">{error}</div>}
      {message && <div className="notice is-success">{message}</div>}

      <div className="share-grid">
        <section className="stack">
          <h3>People with access</h3>
          <p className="muted">
            Viewer can read and download. Editor can also rename and copy. Owner
            has full control. The owner always has access.
          </p>

          {permissionsQuery.isLoading ? (
            <p className="muted">Loading permissions…</p>
          ) : permissions.length === 0 ? (
            <p className="muted">No extra people have access yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Level</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {permissions.map((permission) => (
                    <tr key={permission.id}>
                      <td>
                        {permission.user?.name ?? `User #${permission.userId}`}
                        {permission.user?.email ? (
                          <div className="muted">{permission.user.email}</div>
                        ) : null}
                      </td>
                      <td>
                        <SearchSelect
                          value={permission.level}
                          onValueChange={(next) =>
                            handleLevelChange(
                              permission.id,
                              next as DocumentAclLevel,
                            )
                          }
                          options={aclOptions}
                          sheetTitle="Access level"
                          searchPlaceholder="Search levels…"
                          ariaLabel={`Access level for ${permission.user?.name ?? `user ${permission.userId}`}`}
                          className="sheet-select-compact"
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-small btn-danger"
                          onClick={() => handleRemovePermission(permission.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <form className="toolbar" onSubmit={handleAddPermission}>
            <input
              type="email"
              placeholder="User email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <SearchSelect
              value={level}
              onValueChange={(next) => setLevel(next as DocumentAclLevel)}
              options={aclOptions}
              sheetTitle="Access level"
              searchPlaceholder="Search levels…"
              ariaLabel="Access level for new user"
            />
            <button
              type="submit"
              className="btn btn-primary btn-small"
              disabled={addPermission.isPending}
            >
              Add user
            </button>
          </form>
        </section>

        <section className="stack">
          <h3>Share links</h3>
          <p className="muted">
            Anyone with the link gets the selected access until you revoke it or
            it expires.
          </p>

          <form className="stack" style={{ gap: 8 }} onSubmit={handleCreateShare}>
            <div className="field">
              <label htmlFor="share-permission">Link permission</label>
              <SearchSelect
                id="share-permission"
                value={sharePermission}
                onValueChange={(next) =>
                  setSharePermission(next as DocumentSharePermission)
                }
                options={sharePermissionOptions}
                sheetTitle="Link permission"
                searchPlaceholder="Search permissions…"
              />
            </div>
            <div className="field">
              <label htmlFor="share-expiry">Expires at (optional)</label>
              <input
                id="share-expiry"
                type="datetime-local"
                value={expiresAt}
                onChange={(event) => setExpiresAt(event.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-small"
              disabled={createShare.isPending}
            >
              Create share link
            </button>
          </form>

          {sharesQuery.isLoading ? (
            <p className="muted">Loading share links…</p>
          ) : shares.length === 0 ? (
            <p className="muted">No share links yet.</p>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {shares.map((share) => (
                <div className="ticket" key={share.id}>
                  <div className="ticket-head">
                    <span className={`status-pill is-${share.permission}`}>
                      {share.permission}
                    </span>
                    <span className="muted">
                      {share.expiresAt
                        ? `${share.expired ? 'Expired' : 'Expires'} ${new Date(share.expiresAt).toLocaleString()}`
                        : 'No expiry'}
                    </span>
                  </div>
                  <p className="muted" style={{ wordBreak: 'break-all' }}>
                    {share.shareUrl}
                  </p>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => copyLink(share.shareUrl)}
                    >
                      Copy link
                    </button>
                    <a
                      className="btn btn-small"
                      href={share.shareUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open
                    </a>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleRevokeShare(share.id)}
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="form-actions">
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </Modal>
  )
}
