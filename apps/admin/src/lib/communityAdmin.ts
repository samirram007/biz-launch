import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './api'
import type { ItemEnvelope, ListEnvelope } from './types'

export interface BookingRecord {
  id: number
  userId: number
  user?: { id: number; name: string; email: string } | null
  packageId: string
  packageName: string
  package?: { id: string; name: string; price: string; billing: string } | null
  fullName: string
  email: string
  phone: string
  businessName?: string | null
  city: string
  notes?: string | null
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface TestimonialRecord {
  id: number
  userId: number
  authorName?: string | null
  rating: number
  title?: string | null
  body: string
  status: string
  createdAt?: string
}

export interface CommentRecord {
  id: number
  userId: number
  authorName?: string | null
  targetType: string
  targetId?: string | null
  body: string
  status: string
  createdAt?: string
}

async function getList<T>(url: string, params?: object): Promise<T[]> {
  const response = await api.get<ListEnvelope<T>>(url, { params })
  return response.data.data
}

export function useAdminBookings(status: string, q: string) {
  return useQuery({
    queryKey: ['admin', 'bookings', status, q],
    queryFn: () =>
      getList<BookingRecord>('/admin/bookings', {
        ...(status ? { status } : {}),
        ...(q ? { q } : {}),
      }),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await api.patch<ItemEnvelope<BookingRecord>>(
        `/admin/bookings/${id}`,
        { status },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/bookings/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useAdminTestimonials(status: string, q: string) {
  return useQuery({
    queryKey: ['admin', 'testimonials', status, q],
    queryFn: () =>
      getList<TestimonialRecord>('/admin/testimonials', {
        ...(status ? { status } : {}),
        ...(q ? { q } : {}),
      }),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateTestimonial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await api.patch<ItemEnvelope<TestimonialRecord>>(
        `/admin/testimonials/${id}`,
        { status },
      )
      return response.data.data
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useDeleteTestimonial() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/testimonials/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}

export function useAdminComments(targetType: string, q: string) {
  return useQuery({
    queryKey: ['admin', 'comments', targetType, q],
    queryFn: () =>
      getList<CommentRecord>('/admin/comments', {
        ...(targetType ? { target_type: targetType } : {}),
        ...(q ? { q } : {}),
      }),
    placeholderData: keepPreviousData,
  })
}

export function useDeleteComment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/comments/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
