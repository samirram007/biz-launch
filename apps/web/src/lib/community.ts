import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './api'

type DataEnvelope<T> = { data: T }
type ListEnvelope<T> = { data: T[] }

export interface PackageBooking {
  id: number
  packageId: string
  packageName: string
  package?: { id: string; name: string; price: string; billing: string } | null
  fullName: string
  email: string
  phone: string
  businessName?: string | null
  city: string
  notes?: string | null
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | string
  createdAt?: string
  updatedAt?: string
}

export interface BookingPayload {
  package_id: string
  full_name: string
  email: string
  phone: string
  business_name?: string
  city: string
  notes?: string
}

export interface TestimonialItem {
  id: number
  userId: number
  authorName?: string | null
  rating: number
  title?: string | null
  body: string
  status: 'pending' | 'approved' | 'rejected' | string
  createdAt?: string
}

export type CommentTarget = 'package' | 'business' | 'product' | 'community' | 'general'

export interface CommentItem {
  id: number
  userId: number
  authorName?: string | null
  targetType: CommentTarget | string
  targetId?: string | null
  body: string
  status: string
  createdAt?: string
}

export interface CommunityDocument {
  id: number
  name: string
  description?: string | null
  ownerName?: string | null
  mimeType: string
  extension?: string | null
  size: number
  previewable: boolean
  communitySharedAt?: string
  updatedAt?: string
  previewUrl: string
  downloadUrl: string
}

export interface MyDocument {
  id: number
  name: string
  description?: string | null
  mimeType: string
  extension?: string | null
  size: number
  isCommunity: boolean
  role?: string | null
  updatedAt?: string
}

export interface SearchResultItem {
  id: string | number
  type: string
  title: string
  description: string
  meta?: string
  url: string
}

export interface SearchGroup {
  key: string
  label: string
  type: string
  items: SearchResultItem[]
}

export interface SearchData {
  query: string
  total: number
  groups: SearchGroup[]
}

async function getData<T>(url: string, params?: object): Promise<T> {
  const response = await api.get<DataEnvelope<T>>(url, { params })
  return response.data.data
}

async function getList<T>(url: string, params?: object): Promise<T[]> {
  const response = await api.get<ListEnvelope<T>>(url, { params })
  return response.data.data
}

export const accountKeys = {
  bookings: () => ['bookings'] as const,
  testimonials: () => ['testimonials'] as const,
  myTestimonials: () => ['testimonials', 'mine'] as const,
  comments: (targetType: string, targetId?: string) =>
    ['comments', targetType, targetId ?? ''] as const,
  communityDocuments: (q: string) =>
    ['community', 'documents', q] as const,
  myDocuments: () => ['documents', 'mine'] as const,
  search: (q: string) => ['search', q] as const,
}

export function useBookings(enabled: boolean) {
  return useQuery({
    queryKey: accountKeys.bookings(),
    queryFn: () => getList<PackageBooking>('/bookings'),
    enabled,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: BookingPayload) => {
      const response = await api.post<
        DataEnvelope<PackageBooking> & { message?: string }
      >('/bookings', payload)
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountKeys.bookings() })
    },
  })
}

export function useCancelBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/bookings/${id}`)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: accountKeys.bookings() })
    },
  })
}

export function useTestimonials() {
  return useQuery({
    queryKey: accountKeys.testimonials(),
    queryFn: () => getList<TestimonialItem>('/testimonials'),
  })
}

export function useMyTestimonials(enabled: boolean) {
  return useQuery({
    queryKey: accountKeys.myTestimonials(),
    queryFn: () => getList<TestimonialItem>('/testimonials/mine'),
    enabled,
  })
}

export function useSubmitTestimonial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      rating: number
      title?: string
      body: string
    }) => {
      const response = await api.post<
        DataEnvelope<TestimonialItem> & { message?: string }
      >('/testimonials', payload)
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['testimonials'] })
    },
  })
}

export function useComments(targetType: CommentTarget, targetId?: string) {
  return useQuery({
    queryKey: accountKeys.comments(targetType, targetId),
    queryFn: () =>
      getList<CommentItem>('/comments', {
        target_type: targetType,
        ...(targetId ? { target_id: targetId } : {}),
      }),
  })
}

export function useSubmitComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      target_type: CommentTarget
      target_id?: string
      body: string
    }) => {
      const response = await api.post<
        DataEnvelope<CommentItem> & { message?: string }
      >('/comments', payload)
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['comments'] })
    },
  })
}

export function useCommunityDocuments(q: string) {
  return useQuery({
    queryKey: accountKeys.communityDocuments(q),
    queryFn: () =>
      getList<CommunityDocument>('/community/documents', q.trim() ? { q: q.trim() } : undefined),
  })
}

export function useUploadCommunityDocument() {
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
      const response = await api.post<
        DataEnvelope<CommunityDocument> & { message?: string }
      >('/community/documents', form)
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['community', 'documents'] })
      void queryClient.invalidateQueries({ queryKey: accountKeys.myDocuments() })
    },
  })
}

export function useMyDocuments(enabled: boolean) {
  return useQuery({
    queryKey: accountKeys.myDocuments(),
    queryFn: () => getList<MyDocument>('/documents'),
    enabled,
  })
}

export function useSetCommunityShare() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, shared }: { id: number; shared: boolean }) => {
      if (shared) {
        const response = await api.post<DataEnvelope<MyDocument>>(
          `/documents/${id}/community`,
        )
        return response.data.data
      }
      const response = await api.delete<DataEnvelope<MyDocument>>(
        `/documents/${id}/community`,
      )
      return response.data.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['community', 'documents'] })
      void queryClient.invalidateQueries({ queryKey: accountKeys.myDocuments() })
    },
  })
}

export function useSearchResults(q: string) {
  const term = q.trim()
  return useQuery({
    queryKey: accountKeys.search(term),
    queryFn: () => getData<SearchData>('/search', { q: term }),
    enabled: term.length >= 2,
    retry: false,
  })
}
