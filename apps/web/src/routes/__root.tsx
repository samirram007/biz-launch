import {
  Link,
  Outlet,
  createRootRoute,
  type LinkComponentProps,
} from '@tanstack/react-router'
import { useAuth } from '../lib/auth'

const navItems: Array<{
  to: LinkComponentProps['to']
  label: string
  exact?: boolean
}> = [
  { to: '/', label: 'Home', exact: true },
  { to: '/ideas', label: 'Ideas' },
  { to: '/products', label: 'Products' },
  { to: '/packages', label: 'Plans' },
  { to: '/businesses', label: 'Businesses' },
  { to: '/how-we-work', label: 'How we work' },
  { to: '/demo', label: 'Demo' },
  { to: '/answers', label: 'Answers' },
  { to: '/community', label: 'Community' },
  { to: '/search', label: 'Search' },
  { to: '/contact', label: 'Contact' },
  { to: '/roadmap', label: 'Roadmap' },
]

function NotFound() {
  return (
    <section className="not-found">
      <span className="eyebrow">404</span>
      <h1>This page doesn’t exist</h1>
      <p>The idea you were looking for could not be found.</p>
      <Link to="/ideas" className="btn btn-primary">
        Browse all ideas
      </Link>
    </section>
  )
}

function RootLayout() {
  const { user, loading } = useAuth()

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">BL</span>
            <span className="brand-text">BizLaunch Ideas</span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="nav-link"
                activeOptions={{ exact: item.exact ?? false }}
                activeProps={{ className: 'nav-link is-active' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            {!loading &&
              (user ? (
                <Link to="/account" className="header-account">
                  <span aria-hidden="true">👤</span>{' '}
                  {user.name.split(' ')[0]}
                </Link>
              ) : (
                <Link to="/login" className="btn btn-primary header-signin">
                  Sign in
                </Link>
              ))}
          </div>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Business Setup &amp; Management Platform — idea workspace, 2027.</p>
          <p className="footer-muted">
            Structured notes rendered from a Zod-validated content model.
          </p>
        </div>
      </footer>
    </div>
  )
}

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})
