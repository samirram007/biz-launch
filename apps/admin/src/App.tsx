import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Menu } from 'lucide-react'
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  getApiErrorMessage,
  getApiErrorStatus,
  setAuthEventHandlers,
} from './lib/api'
import { useAdminMe, useLogout } from './lib/queries'
import { getResourceDef } from './lib/resources'
import type { AdminUser } from './lib/types'
import { AdminSidebarNav, NavDrawer } from './components/NavDrawer'
import { LoginPage } from './components/LoginPage'
import { OverviewPage } from './pages/OverviewPage'
import { ResourcePage } from './pages/ResourcePage'
import { OperationsPage } from './pages/OperationsPage'
import { RoadmapPage } from './pages/RoadmapPage'
import { DemoPage } from './pages/DemoPage'
import { SupportRequestsPage } from './pages/SupportRequestsPage'
import { UsersPage } from './pages/UsersPage'
import { DocumentsPage } from './pages/DocumentsPage'
import { BookingsPage } from './pages/BookingsPage'
import { CareerJobsPage } from './pages/CareerJobsPage'
import { CareerApplicantsPage } from './pages/CareerApplicantsPage'
import { ReviewsPage } from './pages/ReviewsPage'

const pageTitles: Record<string, { title: string; description: string }> = {
  overview: {
    title: 'Dashboard',
    description: 'Overview of BizLaunch content and incoming support requests.',
  },
  operations: {
    title: 'How we work',
    description: 'Transparency, priority and operations playbook.',
  },
  roadmap: {
    title: 'Roadmap',
    description: '2027 launch phases and milestones.',
  },
  demo: {
    title: 'Demo project',
    description: 'Sample owner dashboard project and chat.',
  },
  bookings: {
    title: 'Bookings',
    description: 'Website package bookings and their status.',
  },
  'career-jobs': {
    title: 'Careers: jobs',
    description: 'Add, publish and close jobs on the careers page.',
  },
  'career-applicants': {
    title: 'Careers: applicants',
    description: 'Review applications and move people through hiring.',
  },
  reviews: {
    title: 'Reviews',
    description: 'Moderate customer testimonials and comments.',
  },
  documents: {
    title: 'Documents',
    description: 'Upload, organize, share and control access to files.',
  },
  'support-requests': {
    title: 'Support requests',
    description: 'Messages from the public contact and answers pages.',
  },
  users: {
    title: 'Users',
    description: 'Registered accounts and admin access.',
  },
}

function readStoredUser(): AdminUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AdminUser
  } catch {
    return null
  }
}

export function App() {
  const queryClient = useQueryClient()
  const logout = useLogout()
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined'
      ? window.localStorage.getItem(AUTH_TOKEN_KEY)
      : null,
  )
  const [user, setUser] = useState<AdminUser | null>(readStoredUser)
  const [view, setView] = useState('overview')
  const [navOpen, setNavOpen] = useState(false)
  const closeNav = useCallback(() => setNavOpen(false), [])
  const navTriggerRef = useRef<HTMLButtonElement>(null)
  const [authNotice, setAuthNotice] = useState('')

  const meQuery = useAdminMe(Boolean(token))

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
    setToken(null)
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  // Wire the API 401 handler: refresh updates the token; a failed refresh or
  // an ended session returns to the login screen with a clear message.
  useEffect(() => {
    setAuthEventHandlers({
      onTokenRefreshed: (nextToken) => {
        setToken(nextToken)
      },
      onSessionExpired: () => {
        setAuthNotice('Your session has ended. Sign in again.')
        clearSession()
      },
    })

    return () => setAuthEventHandlers({})
  }, [clearSession])

  useEffect(() => {
    if (meQuery.data) {
      if (!meQuery.data.isAdmin) {
        setAuthNotice(
          'This account does not have admin access. Sign in with an admin account.',
        )
        clearSession()
        return
      }
      setUser(meQuery.data)
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(meQuery.data))
    }
  }, [meQuery.data, clearSession])

  useEffect(() => {
    if (meQuery.isError && token) {
      const status = getApiErrorStatus(meQuery.error)
      if (status === 401 || status === 403) {
        setAuthNotice('Your session has ended. Sign in again.')
        clearSession()
      }
    }
  }, [meQuery.isError, meQuery.error, token, clearSession])

  function handleLogin(nextToken: string, nextUser: AdminUser) {
    if (!nextUser.isAdmin) {
      setAuthNotice(
        'This account does not have admin access. Sign in with an admin account.',
      )
      return
    }
    setAuthNotice('')
    window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken)
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }

  async function handleLogout() {
    try {
      await logout.mutateAsync()
    } finally {
      clearSession()
    }
  }

  if (!token) {
    return <LoginPage onLogin={handleLogin} notice={authNotice} />
  }

  if (meQuery.isLoading) {
    return (
      <div className="login-shell">
        <div className="card">Checking admin session…</div>
      </div>
    )
  }

  if (meQuery.isError && getApiErrorStatus(meQuery.error) !== 401 && getApiErrorStatus(meQuery.error) !== 403) {
    return (
      <div className="login-shell">
        <div className="card">
          <div className="notice is-error" role="alert">
            {getApiErrorMessage(meQuery.error)}
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => meQuery.refetch()}
            >
              Try again
            </button>
            <button type="button" className="btn" onClick={clearSession}>
              Sign out
            </button>
          </div>
        </div>
      </div>
    )
  }

  const activeUser = user ?? meQuery.data
  const titleInfo = pageTitles[view] ?? {
    title: getResourceDef(view)?.label ?? 'Admin',
    description: getResourceDef(view)?.description ?? '',
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <AdminSidebarNav
          view={view}
          onSelect={(key) => {
            setView(key)
            setNavOpen(false)
          }}
        />
      </aside>

      <NavDrawer
        open={navOpen}
        view={view}
        onSelect={setView}
        onClose={closeNav}
        triggerRef={navTriggerRef}
      />

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-title">
            <button
              type="button"
              className="icon-button nav-toggle"
              aria-label="Open navigation"
              aria-expanded={navOpen}
              aria-controls="admin-nav-drawer"
              onClick={() => setNavOpen(true)}
              ref={navTriggerRef}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
            <div>
              <h1>{titleInfo.title}</h1>
              {titleInfo.description && <p>{titleInfo.description}</p>}
            </div>
          </div>
          <div className="user-chip">
            <span>
              {activeUser?.name ?? 'Admin'}
              {activeUser?.email ? ` · ${activeUser.email}` : ''}
            </span>
            <button
              type="button"
              className="btn btn-small"
              onClick={handleLogout}
            >
              Sign out
            </button>
          </div>
        </header>

        {view === 'overview' && <OverviewPage />}
        {view === 'operations' && <OperationsPage />}
        {view === 'roadmap' && <RoadmapPage />}
        {view === 'demo' && <DemoPage />}
        {view === 'bookings' && <BookingsPage />}
        {view === 'career-jobs' && <CareerJobsPage />}
        {view === 'career-applicants' && <CareerApplicantsPage />}
        {view === 'reviews' && <ReviewsPage />}
        {view === 'documents' && <DocumentsPage />}
        {view === 'support-requests' && <SupportRequestsPage />}
        {view === 'users' && (
          <UsersPage currentUserId={activeUser?.id ?? 0} />
        )}
        {getResourceDef(view) && <ResourcePage key={view} resourceKey={view} />}
      </main>
    </div>
  )
}
