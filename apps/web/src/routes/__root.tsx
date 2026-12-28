import { useCallback, useRef, useState } from 'react'
import {
  Link,
  Outlet,
  createRootRoute,
  useRouterState,
  type LinkComponentProps,
} from '@tanstack/react-router'
import { Menu, Search, User } from 'lucide-react'
import { SiteMenu, type MenuLink } from '../components/SiteMenu'
import { useAuth } from '../lib/auth'

const primaryNav: Array<{
  to: LinkComponentProps['to']
  label: string
  exact?: boolean
}> = [
  { to: '/packages', label: 'Plans' },
  { to: '/products', label: 'Products' },
  { to: '/businesses', label: 'Businesses' },
  { to: '/demo', label: 'Demo' },
  { to: '/community', label: 'Community' },
  { to: '/answers', label: 'Answers' },
]

const menuLinks: MenuLink[] = [
  { to: '/', label: 'Home' },
  { to: '/packages', label: 'Plans' },
  { to: '/products', label: 'Products' },
  { to: '/businesses', label: 'Businesses' },
  { to: '/demo', label: 'Demo' },
  { to: '/community', label: 'Community' },
  { to: '/answers', label: 'Answers' },
]

const moreLinks: MenuLink[] = [
  { to: '/ideas', label: 'Ideas' },
  { to: '/how-we-work', label: 'How we work' },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/careers', label: 'Careers' },
  { to: '/contact', label: 'Contact' },
  { to: '/search', label: 'Search' },
]

const footerLinks: MenuLink[] = [
  { to: '/packages', label: 'Plans' },
  { to: '/products', label: 'Products' },
  { to: '/businesses', label: 'Businesses' },
  { to: '/how-we-work', label: 'How we work' },
  { to: '/demo', label: 'Demo' },
]

const footerMoreLinks: MenuLink[] = [
  { to: '/answers', label: 'Answers' },
  { to: '/contact', label: 'Contact' },
  { to: '/search', label: 'Search' },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/community', label: 'Community' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/careers', label: 'Careers' },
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
  const { user, loading, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuTriggerRef = useRef<HTMLButtonElement>(null)
  const locationHref = useRouterState({
    select: (state) => state.location.href,
  })

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // Close the drawer on every route change.
  const [lastHref, setLastHref] = useState(locationHref)
  if (locationHref !== lastHref) {
    setLastHref(locationHref)
    if (menuOpen) setMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="BizLaunch home">
            <span className="brand-mark" aria-hidden="true">
              BL
            </span>
            <span className="brand-text">BizLaunch</span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            {primaryNav.map((item) => (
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
            <button
              type="button"
              className="nav-link nav-more-btn"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen(true)}
            >
              More
            </button>
          </nav>
          <div className="header-actions">
            <Link
              to="/search"
              className="icon-button header-search"
              aria-label="Search BizLaunch"
            >
              <Search size={20} aria-hidden="true" />
            </Link>
            {!loading &&
              (user ? (
                <Link
                  to="/account"
                  className="header-account"
                  aria-label={`Account for ${user.name}`}
                >
                  <User size={18} aria-hidden="true" />
                  <span className="header-account-name">
                    {user.name.split(' ')[0]}
                  </span>
                </Link>
              ) : (
                <Link to="/login" className="btn btn-primary header-signin">
                  Sign in
                </Link>
              ))}
            <button
              type="button"
              className="icon-button menu-toggle"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen(true)}
              ref={menuTriggerRef}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="site-main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>

      <SiteMenu
        open={menuOpen}
        onClose={closeMenu}
        links={menuLinks}
        moreLinks={moreLinks}
        user={user}
        onSignOut={() => void logout()}
        triggerRef={menuTriggerRef}
      />

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <span className="brand">
              <span className="brand-mark" aria-hidden="true">
                BL
              </span>
              <span className="brand-text">BizLaunch</span>
            </span>
            <p>
              We register, set up and run your business. You take over any time.
            </p>
            <p className="footer-muted">
              Mon–Sat, 9 AM – 8 PM IST · Kolkata &amp; Mathura (first test
              cities) · pan-India online
            </p>
          </div>
          <nav className="footer-col" aria-label="Footer: explore">
            <p className="footer-heading">Explore</p>
            <ul>
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="footer-col" aria-label="Footer: help">
            <p className="footer-heading">Help &amp; updates</p>
            <ul>
              {footerMoreLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="container footer-bottom">
          <p>© 2026 BizLaunch. You own every account and document.</p>
        </div>
      </footer>
    </div>
  )
}

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})
