import { useEffect, useRef, type RefObject } from 'react'
import { X } from 'lucide-react'
import { resourceGroups, specialNav } from '../lib/nav'
import { getResourceDef, resources } from '../lib/resources'

function NavContent({
  view,
  onSelect,
}: {
  view: string
  onSelect: (key: string) => void
}) {
  return (
    <>
      <div className="admin-brand">
        <div className="admin-brand-mark" aria-hidden="true">
          BL
        </div>
        <div>
          <strong>BizLaunch Admin</strong>
          <span>Backend manager</span>
        </div>
      </div>

      <nav aria-label="Admin sections" className="admin-nav">
        <div>
          <div className="nav-group-label">Overview</div>
          <ul className="nav-list">
            <li>
              <button
                type="button"
                className={`nav-button ${view === 'overview' ? 'is-active' : ''}`}
                aria-current={view === 'overview' ? 'page' : undefined}
                onClick={() => onSelect('overview')}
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
                      aria-current={view === key ? 'page' : undefined}
                      onClick={() => onSelect(key)}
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
          <div className="nav-group-label">Site &amp; inbox</div>
          <ul className="nav-list">
            {specialNav.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  className={`nav-button ${view === item.key ? 'is-active' : ''}`}
                  aria-current={view === item.key ? 'page' : undefined}
                  onClick={() => onSelect(item.key)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <p className="admin-nav-count">{resources.length} content groups managed</p>
    </>
  )
}

export function NavDrawer({
  open,
  view,
  onSelect,
  onClose,
  triggerRef,
}: {
  open: boolean
  view: string
  onSelect: (key: string) => void
  onClose: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>('.admin-main'),
    )
    behind.forEach((node) => node.setAttribute('inert', ''))
    document.body.classList.add('nav-open')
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
      document.body.classList.remove('nav-open')
    }
  }, [open, onClose, triggerRef])

  if (!open) return null

  return (
    <div
      className="nav-drawer-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
          triggerRef.current?.focus()
        }
      }}
    >
      <div
        id="admin-nav-drawer"
        className="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
        ref={panelRef}
      >
        <button
          type="button"
          className="nav-drawer-close"
          aria-label="Close navigation"
          onClick={() => {
            onClose()
            triggerRef.current?.focus()
          }}
          ref={closeRef}
        >
          <X size={22} aria-hidden="true" />
        </button>
        <NavContent
          view={view}
          onSelect={(key) => {
            onSelect(key)
            onClose()
          }}
        />
      </div>
    </div>
  )
}

export function AdminSidebarNav({
  view,
  onSelect,
}: {
  view: string
  onSelect: (key: string) => void
}) {
  return <NavContent view={view} onSelect={onSelect} />
}
