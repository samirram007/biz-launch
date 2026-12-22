import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'

export const AUTH_TOKEN_KEY = 'bizlaunch.auth.token'
export const AUTH_USER_KEY = 'bizlaunch.admin.user'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    Accept: 'application/json',
  },
})

interface AuthEventHandlers {
  onTokenRefreshed?: (token: string) => void
  onSessionExpired?: () => void
}

let authEventHandlers: AuthEventHandlers = {}

export function setAuthEventHandlers(handlers: AuthEventHandlers): void {
  authEventHandlers = handlers
}

const AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
]

function isAuthEndpoint(url: string): boolean {
  return AUTH_ENDPOINTS.some((endpoint) => url.endsWith(endpoint))
}

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

type RetryRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean }

let refreshPromise: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<{ data: { accessToken: string } }>('/auth/refresh')
      .then((response) => {
        const nextToken = response.data.data.accessToken
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken)
        authEventHandlers.onTokenRefreshed?.(nextToken)
        return nextToken
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryRequestConfig | undefined
    const url = config?.url ?? ''

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retry ||
      isAuthEndpoint(url)
    ) {
      return Promise.reject(error)
    }

    const storedToken =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(AUTH_TOKEN_KEY)
        : null

    if (!storedToken) {
      authEventHandlers.onSessionExpired?.()
      return Promise.reject(error)
    }

    config._retry = true

    // Another request already refreshed while this one was in flight: retry
    // with the newer token instead of refreshing again.
    const sentAuthorization = String(config.headers?.Authorization ?? '')
    const sentToken = sentAuthorization.replace(/^Bearer\s+/i, '')
    if (sentToken !== '' && sentToken !== storedToken) {
      config.headers.Authorization = `Bearer ${storedToken}`
      return api(config)
    }

    try {
      const nextToken = await refreshAccessToken()
      config.headers.Authorization = `Bearer ${nextToken}`
      return api(config)
    } catch (refreshError) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(AUTH_TOKEN_KEY)
      }
      authEventHandlers.onSessionExpired?.()
      return Promise.reject(
        refreshError instanceof AxiosError ? refreshError : error,
      )
    }
  },
)

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as
      | { message?: string; errors?: Record<string, string[]> }
      | undefined
    if (data?.errors) {
      const first = Object.values(data.errors).flat()[0]
      if (first) return first
    }
    if (data?.message) return data.message
    if (error.response?.status === 403) {
      return 'Admin access is required for this action.'
    }
    if (error.code === 'ECONNABORTED') {
      return 'The request took too long. Please try again.'
    }
    if (!error.response) {
      return 'Could not reach the BizLaunch API. Check that the backend is running.'
    }
  }
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return error instanceof AxiosError ? error.response?.status : undefined
}
