import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './api'
import type { ItemEnvelope, ListEnvelope } from './types'

export type DocumentRole = 'viewer' | 'editor' | 'owner'
export type DocumentSharePermission = 'view' | 'download' | 'edit'
export type DocumentAclLevel = 'viewer' | 'editor'

export interface DocumentFolder {
  id: number
  name: string
  parentId: number | null
  ownerId: number
  createdAt?: string
  updatedAt?: string
}

export interface DocumentPermission {
  id: number
  documentId: number
  userId: number
  level: DocumentAclLevel
  user?: { id: number; name: string; email: string } | null
}

export interface DocumentShare {
  id: number
  documentId: number
  token: string
  permission: DocumentSharePermission
  expiresAt?: string | null
  expired: boolean
  shareUrl: string
  createdAt?: string
}

export interface DocumentRecord {
  id: number
  name: string
  originalName?: string | null
  folderId: number | null
  ownerId: number
  owner?: { id: number; name: string; email: string }
  mimeType: string
  extension?: string | null
  size: number
  description?: string | null
  role: DocumentRole | null
  previewable: boolean
  isCommunity: boolean
  communitySharedAt?: string | null
  createdAt?: string
  updatedAt?: string
  permissions?: DocumentPermission[]
  shares?: DocumentShare[]
}

export const documentKeys = {
  folders: () => ['admin', 'documents', 'folders'] as const,
  documents: (params: DocumentListParams) =>
    ['admin', 'documents', 'list', params] as const,
  document: (id: number) => ['admin', 'documents', 'detail', id] as const,
  permissions: (id: number) =>
    ['admin', 'documents', 'permissions', id] as const,
  shares: (id: number) => ['admin', 'documents', 'shares', id] as const,
}

export interface DocumentListParams {
  folderId?: number | 'root'
  q?: string
  shared?: boolean
}

async function getData<T>(url: string): Promise<T> {
  const response = await api.get<ItemEnvelope<T>>(url)
  return response.data.data
}

async function getList<T>(url: string, params?: object): Promise<T[]> {
  const response = await api.get<ListEnvelope<T>>(url, { params })
  return response.data.data
}

export function useDocumentFolders() {
  return useQuery({
    queryKey: documentKeys.folders(),
    queryFn: () => getList<DocumentFolder>('/documents/folders'),
  })
}

export function useDocuments(params: DocumentListParams) {
  const queryParams: Record<string, string> = {}
  if (params.folderId !== undefined) {
    queryParams.folder_id = String(params.folderId)
  }
  if (params.q) queryParams.q = params.q
  if (params.shared) queryParams.shared = '1'

  return useQuery({
    queryKey: documentKeys.documents(params),
    queryFn: () => getList<DocumentRecord>('/documents', queryParams),
    placeholderData: keepPreviousData,
  })
}

export function useDocumentDetail(id: number | null) {
  return useQuery({
    queryKey: documentKeys.document(id ?? 0),
    queryFn: () => getData<DocumentRecord>(`/documents/${id}`),
    enabled: id !== null,
  })
}

export function useDocumentPermissions(id: number | null) {
  return useQuery({
    queryKey: documentKeys.permissions(id ?? 0),
    queryFn: () => getList<DocumentPermission>(`/documents/${id}/permissions`),
    enabled: id !== null,
  })
}

export function useDocumentShares(id: number | null) {
  return useQuery({
    queryKey: documentKeys.shares(id ?? 0),
    queryFn: () => getList<DocumentShare>(`/documents/${id}/shares`),
    enabled: id !== null,
  })
}

export function useCreateFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { name: string; parent_id: number | null }) => {
      const response = await api.post<ItemEnvelope<DocumentFolder>>(
        '/documents/folders',
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUpdateFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number
      payload: { name?: string; parent_id?: number | null }
    }) => {
      const response = await api.put<ItemEnvelope<DocumentFolder>>(
        `/documents/folders/${id}`,
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteFolder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/documents/folders/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUploadDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      file,
      folderId,
      description,
    }: {
      file: File
      folderId?: number | null
      description?: string
    }) => {
      const form = new FormData()
      form.append('file', file)
      if (folderId !== undefined && folderId !== null) {
        form.append('folder_id', String(folderId))
      }
      if (description) form.append('description', description)
      const response = await api.post<ItemEnvelope<DocumentRecord>>(
        '/documents',
        form,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUpdateDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number
      payload: { name?: string; description?: string | null }
    }) => {
      const response = await api.put<ItemEnvelope<DocumentRecord>>(
        `/documents/${id}`,
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useMoveDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      folderId,
    }: {
      id: number
      folderId: number | null
    }) => {
      const response = await api.post<ItemEnvelope<DocumentRecord>>(
        `/documents/${id}/move`,
        { folder_id: folderId },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useCopyDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      name,
      folderId,
    }: {
      id: number
      name?: string
      folderId?: number | null
    }) => {
      const response = await api.post<ItemEnvelope<DocumentRecord>>(
        `/documents/${id}/copy`,
        {
          ...(name ? { name } : {}),
          ...(folderId !== undefined ? { folder_id: folderId } : {}),
        },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useSetDocumentCommunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      shared,
    }: {
      id: number
      shared: boolean
    }) => {
      if (shared) {
        const response = await api.post<ItemEnvelope<DocumentRecord>>(
          `/documents/${id}/community`,
        )
        return response.data.data
      }
      const response = await api.delete<ItemEnvelope<DocumentRecord>>(
        `/documents/${id}/community`,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/documents/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useAddPermission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      email,
      level,
    }: {
      documentId: number
      email: string
      level: DocumentAclLevel
    }) => {
      const response = await api.post<ItemEnvelope<DocumentPermission>>(
        `/documents/${documentId}/permissions`,
        { email, level },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUpdatePermission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      permissionId,
      level,
    }: {
      documentId: number
      permissionId: number
      level: DocumentAclLevel
    }) => {
      const response = await api.put<ItemEnvelope<DocumentPermission>>(
        `/documents/${documentId}/permissions/${permissionId}`,
        { level },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useRemovePermission() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      permissionId,
    }: {
      documentId: number
      permissionId: number
    }) => {
      await api.delete(
        `/documents/${documentId}/permissions/${permissionId}`,
      )
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useCreateShare() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      permission,
      expiresAt,
    }: {
      documentId: number
      permission: DocumentSharePermission
      expiresAt?: string | null
    }) => {
      const response = await api.post<ItemEnvelope<DocumentShare>>(
        `/documents/${documentId}/shares`,
        {
          permission,
          ...(expiresAt ? { expires_at: expiresAt } : {}),
        },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useRevokeShare() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      shareId,
    }: {
      documentId: number
      shareId: number
    }) => {
      await api.delete(`/documents/${documentId}/shares/${shareId}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export async function fetchDocumentBlob(
  id: number,
  mode: 'preview' | 'download',
): Promise<Blob> {
  const response = await api.get<Blob>(`/documents/${id}/${mode}`, {
    responseType: 'blob',
  })
  return response.data
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  )
  const value = bytes / Math.pow(1024, index)
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export function fileIcon(mimeType: string, extension?: string | null): string {
  const mime = mimeType.toLowerCase()
  const ext = (extension ?? '').toLowerCase()
  if (mime.startsWith('image/')) return '🖼️'
  if (mime === 'application/pdf' || ext === 'pdf') return '📄'
  if (mime.startsWith('text/') || ['txt', 'md', 'csv'].includes(ext)) return '📝'
  if (
    mime.includes('spreadsheet') ||
    mime.includes('excel') ||
    ['xls', 'xlsx', 'csv'].includes(ext)
  ) {
    return '📊'
  }
  if (
    mime.includes('word') ||
    mime.includes('document') ||
    ['doc', 'docx', 'rtf'].includes(ext)
  ) {
    return '📘'
  }
  if (
    mime.includes('zip') ||
    mime.includes('rar') ||
    mime.includes('compressed') ||
    ['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)
  ) {
    return '🗜️'
  }
  if (mime.startsWith('video/')) return '🎬'
  if (mime.startsWith('audio/')) return '🎵'
  return '📎'
}
