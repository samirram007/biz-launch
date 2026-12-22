import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { api } from './api'
import type { DocumentItem, DocumentShareItem, MessageResponse } from './types'

type DataEnvelope<T> = { data: T }
type ListEnvelope<T> = { data: T[] }

export type SharePermission = 'view' | 'download' | 'edit'

export const documentKeys = {
  mine: () => ['documents', 'mine'] as const,
  shares: (documentId: number) => ['documents', 'shares', documentId] as const,
}

export const documentUploadSchema = z.object({
  name: z.string().trim().max(255, 'Name is too long.'),
  description: z.string().trim().max(5000, 'Description is too long.'),
})

export function formatDocumentSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  )
  const value = bytes / 1024 ** index
  return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`
}

function invalidateDocuments(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: documentKeys.mine() })
  void queryClient.invalidateQueries({ queryKey: ['community', 'documents'] })
}

export function useVaultDocuments(enabled: boolean) {
  return useQuery({
    queryKey: documentKeys.mine(),
    queryFn: async () => {
      const response = await api.get<ListEnvelope<DocumentItem>>('/documents')
      return response.data.data
    },
    enabled,
  })
}

export function useUploadDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      file,
      name,
      description,
    }: {
      file: File
      name?: string
      description?: string
    }) => {
      const form = new FormData()
      form.append('file', file)
      if (name?.trim()) form.append('name', name.trim())
      if (description?.trim()) form.append('description', description.trim())
      const response = await api.post<DataEnvelope<DocumentItem>>(
        '/documents',
        form,
      )
      return response.data.data
    },
    onSuccess: () => invalidateDocuments(queryClient),
  })
}

export function useDeleteDocument() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (documentId: number) => {
      const response = await api.delete<MessageResponse>(
        `/documents/${documentId}`,
      )
      return response.data
    },
    onSuccess: () => invalidateDocuments(queryClient),
  })
}

export function useDocumentShares(documentId: number | null) {
  return useQuery({
    queryKey: documentKeys.shares(documentId ?? 0),
    queryFn: async () => {
      const response = await api.get<ListEnvelope<DocumentShareItem>>(
        `/documents/${documentId}/shares`,
      )
      return response.data.data
    },
    enabled: documentId !== null,
  })
}

export function useCreateShare() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      documentId,
      permission,
    }: {
      documentId: number
      permission: SharePermission
    }) => {
      const response = await api.post<DataEnvelope<DocumentShareItem>>(
        `/documents/${documentId}/shares`,
        { permission },
      )
      return response.data.data
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: documentKeys.shares(variables.documentId),
      })
    },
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
      const response = await api.delete<MessageResponse>(
        `/documents/${documentId}/shares/${shareId}`,
      )
      return response.data
    },
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: documentKeys.shares(variables.documentId),
      })
    },
  })
}

async function fetchDocumentBlob(
  documentId: number,
  mode: 'download' | 'preview',
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/documents/${documentId}/${mode}`,
    { responseType: 'blob' },
  )
  return response.data
}

export async function downloadDocumentFile(document: DocumentItem) {
  const blob = await fetchDocumentBlob(document.id, 'download')
  const url = URL.createObjectURL(blob)
  const link = window.document.createElement('a')
  link.href = url
  link.download = document.name
  window.document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function previewDocumentFile(document: DocumentItem) {
  const popup = window.open('', '_blank', 'noopener,noreferrer')
  try {
    const blob = await fetchDocumentBlob(document.id, 'preview')
    const url = URL.createObjectURL(blob)
    if (popup) {
      popup.location.href = url
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  } catch (error) {
    popup?.close()
    throw error
  }
}
