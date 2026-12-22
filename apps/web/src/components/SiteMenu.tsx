import { useEffect, useRef, type RefObject } from 'react'
import { Link } from '@tanstack/react-router'
import { LogIn, LogOut, User, X } from 'lucide-react'

export interface MenuLink {
  to: string
  label: string
}

export function SiteMenu({
  open,
  onClose,
  links,
  moreLinks,
  user,
  onSignOut,
  triggerRef,
}: {
  open: boolean
  onClose: () => void
  links: MenuLink[]
  moreLinks: MenuLink[]
  user: { name: string } | null
  onSignOut: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Move focus in, trap Tab, close on Escape, and make the page behind inert.
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const previous = document.activeElement as HTMLElement | null
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.site-header, .site-main, .site-footer',
      ),
    ).filter((node) => !node.contains(panel))

    behind.forEach((node) => {
      node.setAttribute('inert', '')
    })
    document.body.classList.add('menu-open')
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        triggerRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      behind.forEach((node) => node.removeAttribute('inert'))
      document.body.classList.remove('menu-open')
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [open, onClose, triggerRef])

  if (!open) return null

  return (
    <div
      className="site-menu-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
          triggerRef.current?.focus()
        }
      }}
    >
      <div
        id="site-menu"
        className="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        ref={panelRef}
      >
        <div className="site-menu-head">
          <span className="brand">
            <span className="brand-mark" aria-hidden="true">
              BL
            </span>
            <span className="brand-text">BizLaunch</span>
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Close menu"
            onClick={() => {
              onClose()
              triggerRef.current?.focus()
            }}
            ref={closeRef}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="site-menu-body">
          <nav aria-label="Site menu">
            <p className="site-menu-label">Explore</p>
            <ul className="site-menu-list">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="site-menu-link"
                    onClick={onClose}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="site-menu-label">More</p>
            <ul className="site-menu-list">
              {moreLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="site-menu-link"
                    onClick={onClose}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="site-menu-actions">
          {user ? (
            <>
              <Link to="/account" className="btn btn-primary" onClick={onClose}>
                <User size={18} aria-hidden="true" />
                My account
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  onClose()
                  onSignOut()
                }}
              >
                <LogOut size={18} aria-hidden="true" />
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" onClick={onClose}>
              <LogIn size={18} aria-hidden="true" />
              Sign in
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
