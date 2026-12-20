import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  getApiErrorMessage,
  getApiErrorStatus,
} from './lib/api'
import { useAdminMe, useLogout } from './lib/queries'
import { getResourceDef, resources } from './lib/resources'
import type { AdminUser } from './lib/types'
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
import { ReviewsPage } from './pages/ReviewsPage'

const resourceGroups: Array<{ label: string; keys: string[] }> = [
  {
    label: 'Catalog',
    keys: ['products', 'packages', 'effort-modes'],
  },
  {
    label: 'Plan builder',
    keys: ['company-structures', 'investment-options', 'plan-presets'],
  },
  {
    label: 'Businesses',
    keys: ['businesses', 'business-playbooks'],
  },
  {
    label: 'Site content',
    keys: ['ideas', 'faqs', 'community-spaces', 'community-threads', 'support-channels'],
  },
]

const specialNav: Array<{ key: string; label: string }> = [
  { key: 'operations', label: 'How we work' },
  { key: 'roadmap', label: 'Roadmap' },
  { key: 'demo', label: 'Demo project' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'documents', label: 'Documents' },
  { key: 'support-requests', label: 'Support requests' },
  { key: 'users', label: 'Users' },
]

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

  const meQuery = useAdminMe(Boolean(token))

  function clearSession() {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    window.localStorage.removeItem(AUTH_USER_KEY)
    setToken(null)
    setUser(null)
    queryClient.clear()
  }

  useEffect(() => {
    if (meQuery.data) {
      setUser(meQuery.data)
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(meQuery.data))
      if (!meQuery.data.isAdmin) {
        clearSession()
      }
    }
  }, [meQuery.data])

  useEffect(() => {
    if (meQuery.isError && token) {
      const status = getApiErrorStatus(meQuery.error)
      if (status === 401 || status === 403) {
        clearSession()
      }
    }
  }, [meQuery.isError, meQuery.error, token])

  function handleLogin(nextToken: string, nextUser: AdminUser) {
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
    return <LoginPage onLogin={handleLogin} />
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
        <div className="admin-brand">
          <div className="admin-brand-mark">BL</div>
          <div>
            <strong>BizLaunch Admin</strong>
            <span>Backend manager</span>
          </div>
        </div>

        <div>
          <div className="nav-group-label">Overview</div>
          <ul className="nav-list">
            <li>
              <button
                type="button"
                className={`nav-button ${view === 'overview' ? 'is-active' : ''}`}
                onClick={() => setView('overview')}
              >
                Dashboard
              </button>
            </li>
          </ul>
        </div>

        {resourceGroups.map((group) => (
          <div key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            <ul className="nav-list">
              {group.keys.map((key) => {
                const def = getResourceDef(key)
                if (!def) return null
                return (
                  <li key={key}>
                    <button
                      type="button"
                      className={`nav-button ${view === key ? 'is-active' : ''}`}
                      onClick={() => setView(key)}
                    >
                      {def.label}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}

        <div>
          <div className="nav-group-label">Site & inbox</div>
          <ul className="nav-list">
            {specialNav.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  className={`nav-button ${view === item.key ? 'is-active' : ''}`}
                  onClick={() => setView(item.key)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <p className="muted" style={{ padding: '0 10px', color: '#8aa1ca' }}>
          {resources.length} content groups managed
        </p>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{titleInfo.title}</h1>
            {titleInfo.description && <p>{titleInfo.description}</p>}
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
