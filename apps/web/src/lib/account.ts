import { useMutation } from '@tanstack/react-query'
import { api } from './api'
import type { AuthUser, MessageResponse } from './types'

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (payload: { name: string; email: string }) => {
      const response = await api.put<{ data: AuthUser }>('/auth/me', payload)
      return response.data.data
    },
  })
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (payload: {
      current_password: string
      password: string
      password_confirmation: string
    }) => {
      const response = await api.put<MessageResponse>('/auth/password', payload)
      return response.data
    },
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async (payload: { email: string }) => {
      const response = await api.post<MessageResponse>(
        '/auth/forgot-password',
        payload,
      )
      return response.data
    },
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (payload: {
      token: string
      email: string
      password: string
      password_confirmation: string
    }) => {
      const response = await api.post<MessageResponse>(
        '/auth/reset-password',
        payload,
      )
      return response.data
    },
  })
}
