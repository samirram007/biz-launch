import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { FileText } from 'lucide-react'
import { communityGroups } from '../../data/communityGroups'
import type { CommunityGroupId } from '../../data/schemas'
import { useAuth } from '../../lib/auth'
import { communitySamplesOn } from '../../lib/communityPosts'

const rules = [
  {
    title: 'Say what you need',
    text: 'One clear ask, with your city, gets better answers.',
  },
  {
    title: 'Keep contacts private',
    text: 'No phone numbers, emails, bank, PAN or Aadhaar details in public.',
  },
  {
    title: 'Check before you pay',
    text: 'Never send money to someone you have not checked yourself.',
  },
  {
    title: 'Be useful, be kind',
    text: 'Disagree with the idea, not the person. No spam.',
  },
]

/** Groups, main column and side column shared by every feed page. */
export function CommunityShell({
  activeGroup,
  allActive = false,
  returnTo,
  children,
}: {
  activeGroup?: CommunityGroupId
  allActive?: boolean
  /** Where to return after signing in from the profile box. */
  returnTo: string
  children: ReactNode
}) {
  return (
    <div className="container cm-shell">
      <GroupNav activeGroup={activeGroup} allActive={allActive} />
      <div className="cm-main">
        {communitySamplesOn && (
          <p className="cm-sample-note" role="note">
            <strong>Sample data.</strong> These posts and people are made up for
            local development.
          </p>
        )}
        {children}
      </div>
      <aside className="cm-side" aria-label="About the community">
        <ProfileBox returnTo={returnTo} />
        <section className="cm-rules" aria-labelledby="cm-rules-title">
          <h2 id="cm-rules-title">House rules.</h2>
          <ol>
            {rules.map((rule, index) => (
              <li key={rule.title}>
                <span className="cm-num" aria-hidden="true">
                  0{index + 1}
                </span>
                <div>
                  <h3>{rule.title}</h3>
                  <p>{rule.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <Link to="/community/documents" className="cm-docs">
          <span className="cm-docs-sheets" aria-hidden="true">
            <i />
            <i />
            <i>
              <FileText size={20} />
            </i>
          </span>
          <span>
            <strong>Shared documents</strong>
            <span>Checklists and templates from other owners</span>
          </span>
        </Link>
      </aside>
    </div>
  )
}

function GroupNav({
  activeGroup,
  allActive,
}: {
  activeGroup?: CommunityGroupId
  allActive: boolean
}) {
  const listRef = useRef<HTMLUListElement>(null)

  // On phones the row scrolls sideways: bring the open group into view.
  useLayoutEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('.is-active')
    if (list && active) {
      list.scrollLeft =
        active.offsetLeft - (list.clientWidth - active.clientWidth) / 2
    }
  }, [activeGroup, allActive])

  return (
    <nav className="cm-groups" aria-label="Community groups">
      <ul ref={listRef}>
        <li>
          <Link
            to="/community"
            className={`cm-group${allActive ? ' is-active' : ''}`}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            <span className="cm-num" aria-hidden="true">
              00
            </span>
            <span className="cm-group-copy">
              <strong>All posts</strong>
              <span>Everything, from every group.</span>
            </span>
          </Link>
        </li>
        {communityGroups.map((group) => (
          <li key={group.id}>
            <Link
              to="/community/g/$group"
              params={{ group: group.id }}
              className={`cm-group${
                group.id === activeGroup ? ' is-active' : ''
              }`}
              activeOptions={{ exact: true, includeSearch: false }}
            >
              <span className="cm-num" aria-hidden="true">
                {group.number}
              </span>
              <span className="cm-group-copy">
                <strong>{group.name}</strong>
                <span>{group.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function ProfileBox({ returnTo }: { returnTo: string }) {
  const { user, loading } = useAuth()
  return (
    <section className="cm-profile" aria-labelledby="cm-profile-title">
      <h2 id="cm-profile-title">Your profile</h2>
      {loading ? (
        <p>Checking your session…</p>
      ) : user ? (
        <>
          <p>
            Signed in as <strong>{user.name.split(' ')[0]}</strong>. Public
            member profiles are coming soon.
          </p>
          <Link to="/account" className="btn btn-ghost">
            Open my account
          </Link>
        </>
      ) : (
        <>
          <p>Anyone can read. Sign in to comment and mark posts as helpful.</p>
          <Link
            to="/login"
            search={{ redirect: returnTo }}
            className="btn btn-ghost"
          >
            Sign in
          </Link>
        </>
      )}
    </section>
  )
}
