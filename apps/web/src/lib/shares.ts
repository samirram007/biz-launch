import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'

export type SharePermission = 'view' | 'download' | 'edit'

export interface SharedDocumentInfo {
  token: string
  permission: SharePermission
  expiresAt?: string | null
  document: {
    id: number
    name: string
    description?: string | null
    mimeType: string
    extension?: string | null
    size: number
    updatedAt?: string
    ownerName?: string | null
  }
  canDownload: boolean
  canEdit: boolean
  previewUrl: string
  downloadUrl: string
}

interface ItemEnvelope<T> {
  data: T
}

export const shareKeys = {
  detail: (token: string) => ['share', token] as const,
}

export function useSharedDocument(token: string) {
  return useQuery({
    queryKey: shareKeys.detail(token),
    queryFn: async () => {
      const response = await api.get<ItemEnvelope<SharedDocumentInfo>>(
        `/shares/${encodeURIComponent(token)}`,
      )
      return response.data.data
    },
    retry: false,
  })
}

export function useUpdateSharedDocument(token: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      name?: string
      description?: string | null
    }) => {
      const response = await api.patch<
        ItemEnvelope<{
          id: number
          name: string
          description?: string | null
          updatedAt?: string
        }>
      >(`/shares/${encodeURIComponent(token)}`, payload)
      return response.data.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: shareKeys.detail(token) })
    },
  })
}
