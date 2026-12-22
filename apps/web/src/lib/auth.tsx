import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  AUTH_TOKEN_KEY,
  api,
  setAuthEventHandlers,
} from './api'
import type { AuthPayload, AuthUser } from './types'

export type { AuthUser }

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  loading: boolean
  login: (token: string, user?: AuthUser) => void
  updateUser: (user: AuthUser) => void
  logout: () => Promise<void>
}

const AUTH_USER_KEY = 'bizlaunch.web.user'
const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined'
      ? window.localStorage.getItem(AUTH_TOKEN_KEY)
      : null,
  )
  const [user, setUser] = useState<AuthUser | null>(readStoredUser)
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(
      typeof window !== 'undefined' &&
        window.localStorage.getItem(AUTH_TOKEN_KEY),
    ),
  )

  const clearLocalSession = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_TOKEN_KEY)
      window.localStorage.removeItem(AUTH_USER_KEY)
    }
    setToken(null)
    setUser(null)
    setLoading(false)
    queryClient.clear()
  }, [queryClient])

  // Wire the API 401 handler: a refreshed token updates state; a failed
  // refresh ends the local session.
  useEffect(() => {
    setAuthEventHandlers({
      onTokenRefreshed: (nextToken) => {
        setToken(nextToken)
        setLoading(false)
      },
      onSessionExpired: clearLocalSession,
    })

    return () => setAuthEventHandlers({})
  }, [clearLocalSession])

  useEffect(() => {
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    if (user) {
      setLoading(false)
    }

    let cancelled = false
    api
      .get<{ data: AuthUser }>('/auth/me')
      .then((response) => {
        if (cancelled) return
        setUser(response.data.data)
        window.localStorage.setItem(
          AUTH_USER_KEY,
          JSON.stringify(response.data.data),
        )
      })
      .catch(() => {
        if (cancelled) return
        window.localStorage.removeItem(AUTH_TOKEN_KEY)
        window.localStorage.removeItem(AUTH_USER_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // Only re-check the session when the token changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const login = useCallback((nextToken: string, nextUser?: AuthUser) => {
    window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken)
    setToken(nextToken)
    if (nextUser) {
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser))
      setUser(nextUser)
      setLoading(false)
    } else {
      setLoading(true)
    }
  }, [])

  const updateUser = useCallback((nextUser: AuthUser) => {
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser))
    setUser(nextUser)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // The token may already be expired; local logout still succeeds.
    }
    clearLocalSession()
  }, [clearLocalSession])

  const value = useMemo(
    () => ({ user, token, loading, login, updateUser, logout }),
    [user, token, loading, login, updateUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }
  return context
}

export type { AuthPayload }
