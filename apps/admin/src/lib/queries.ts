import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './api'
import type {
  AdminRecord,
  AdminUser,
  DashboardData,
  ItemEnvelope,
  ListEnvelope,
  LoginResponse,
  RoadmapPhaseAdmin,
  SupportRequestRecord,
} from './types'

async function getData<T>(url: string, params?: object): Promise<T> {
  const response = await api.get<ItemEnvelope<T>>(url, { params })
  return response.data.data
}

async function getList<T>(url: string, params?: object): Promise<T[]> {
  const response = await api.get<ListEnvelope<T>>(url, { params })
  return response.data.data
}

export function useAdminMe(enabled: boolean) {
  return useQuery({
    queryKey: ['admin', 'me'],
    queryFn: () => getData<AdminUser>('/auth/me'),
    enabled,
    retry: false,
  })
}

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await api.post<LoginResponse>('/auth/login', credentials)
      const payload = response.data.data
      if (!payload.user.isAdmin) {
        // Refuse the session and invalidate the token the login just issued.
        try {
          await api.post('/auth/logout', undefined, {
            headers: { Authorization: `Bearer ${payload.accessToken}` },
          })
        } catch {
          // The token expires on its own.
        }
        throw new Error(
          'This account does not have admin access. Sign in with an admin account.',
        )
      }
      return payload
    },
  })
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      try {
        await api.post('/auth/logout')
      } catch {
        // Token may already be expired; local logout still succeeds.
      }
    },
  })
}

export function useDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => getData<DashboardData>('/admin/dashboard'),
  })
}

export function useFlushCache() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const response = await api.post<{ message: string }>('/admin/cache/flush')
      return response.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useAdminList(resource: string, q = '') {
  return useQuery({
    queryKey: ['admin', 'content', resource, q],
    queryFn: () =>
      getList<AdminRecord>(`/admin/content/${resource}`, q ? { q } : undefined),
    placeholderData: keepPreviousData,
  })
}

export function useSaveResource(resource: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id?: string | number
      payload: Record<string, unknown>
    }) => {
      if (id === undefined) {
        const response = await api.post<ItemEnvelope<AdminRecord>>(
          `/admin/content/${resource}`,
          payload,
        )
        return response.data.data
      }
      const response = await api.put<ItemEnvelope<AdminRecord>>(
        `/admin/content/${resource}/${encodeURIComponent(String(id))}`,
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteResource(resource: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string | number) => {
      await api.delete(
        `/admin/content/${resource}/${encodeURIComponent(String(id))}`,
      )
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useOperationsAdmin() {
  return useQuery({
    queryKey: ['admin', 'operations'],
    queryFn: () => getData<Record<string, unknown>>('/admin/operations'),
  })
}

export function useSaveOperations() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const response = await api.put<ItemEnvelope<Record<string, unknown>>>(
        '/admin/operations',
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDemoAdmin() {
  return useQuery({
    queryKey: ['admin', 'demo'],
    queryFn: () => getData<Record<string, unknown>>('/admin/demo'),
  })
}

export function useSaveDemo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const response = await api.put<ItemEnvelope<Record<string, unknown>>>(
        '/admin/demo',
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useRoadmapAdmin() {
  return useQuery({
    queryKey: ['admin', 'roadmap'],
    queryFn: () => getList<RoadmapPhaseAdmin>('/admin/roadmap'),
  })
}

export function useSavePhase() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id?: string
      payload: Record<string, unknown>
    }) => {
      if (id === undefined) {
        const response = await api.post<ItemEnvelope<RoadmapPhaseAdmin>>(
          '/admin/roadmap/phases',
          payload,
        )
        return response.data.data
      }
      const response = await api.put<ItemEnvelope<RoadmapPhaseAdmin>>(
        `/admin/roadmap/phases/${encodeURIComponent(id)}`,
        payload,
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeletePhase() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/admin/roadmap/phases/${encodeURIComponent(id)}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useSupportRequests(status = '', q = '') {
  return useQuery({
    queryKey: ['admin', 'support-requests', status, q],
    queryFn: () =>
      getList<SupportRequestRecord>('/admin/support-requests', {
        ...(status ? { status } : {}),
        ...(q ? { q } : {}),
      }),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateSupportRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await api.patch<ItemEnvelope<SupportRequestRecord>>(
        `/admin/support-requests/${id}`,
        { status },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteSupportRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/support-requests/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useUsers() {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => getList<AdminUser>('/admin/users'),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, is_admin }: { id: number; is_admin: boolean }) => {
      const response = await api.patch<ItemEnvelope<AdminUser>>(
        `/admin/users/${id}`,
        { is_admin },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/users/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
