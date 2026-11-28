// SPDX-License-Identifier: LGPL-3.0-or-later
import { type ReactNode, useState } from 'react'
import type { DocumentSummary, PackageSummary, SignedIn } from './api'
import osmeLogoDark from './brand/osme-logo-dark.svg'
import { t } from './messages'
import { listPath, PASSWORD_PATH, ROLES_PATH, SETTINGS_PATH, USERS_PATH } from './paths'
import { can, VIEW } from './session'

export interface NavItem {
  href: string
  label: string
  /** The first part of the route this option owns. */
  section: string
}

export interface NavGroup {
  key: string
  label: string
  /** The package behind the group, when it is one: the header shows its logo. */
  module?: PackageSummary
  items: NavItem[]
}

export const CORE_GROUP = 'core'

/**
 * What the account can enter, grouped by the module that brings it. Nothing here is a list of
 * modules written in the interface: the groups are whatever the server delivers.
 */
export function navigationOf(account: SignedIn, documents: DocumentSummary[], packages: PackageSummary[]): NavGroup[] {
  const groups: NavGroup[] = []
  for (const module of [...packages].sort((a, b) => a.label.localeCompare(b.label))) {
    const items = documents
      .filter((document) => document.package === module.name)
      .map((document) => ({ href: listPath(document.key), label: document.label, section: document.key }))
    if (items.length > 0) groups.push({ key: module.name, label: module.label, module, items })
  }

  const core: NavItem[] = []
  if (can(account, VIEW.users)) core.push({ href: USERS_PATH, label: t('users'), section: 'users' })
  if (can(account, VIEW.roles)) core.push({ href: ROLES_PATH, label: t('roles'), section: 'roles' })
  if (can(account, VIEW.settings)) core.push({ href: SETTINGS_PATH, label: t('accessSettings'), section: 'access-settings' })
  if (core.length > 0) groups.push({ key: CORE_GROUP, label: t('coreGroup'), items: core })
  return groups
}

const STORAGE_KEY = 'osme.sidebar'

interface Remembered {
  folded: string[]
  hidden: boolean
}

/** What this browser remembers of the sidebar. Storage may be unavailable: then nothing is remembered. */
function remembered(): Remembered {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<Remembered>
    return { folded: Array.isArray(stored.folded) ? stored.folded : [], hidden: stored.hidden === true }
  } catch {
    return { folded: [], hidden: false }
  }
}

function remember(state: Remembered) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Without storage the sidebar simply starts open every time.
  }
}

/** Lowercase and without accents, so "usu" finds "Usuarios" and "ajus" finds "Ajustes". */
const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function Chevron() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2.5 4.5 6 8l3.5-3.5" />
    </svg>
  )
}

interface FrameProps {
  account: SignedIn
  groups: NavGroup[]
  /** The first part of the current route. */
  section: string
  /** What goes after the option in the breadcrumbs, such as "Nuevo". */
  detail?: string
  onSignOut: () => void
  children: ReactNode
}

/** The frame of every screen with a session: header, sidebar, breadcrumbs and the screen itself. */
export function Frame({ account, groups, section, detail, onSignOut, children }: FrameProps) {
  const [state, setState] = useState(remembered)
  const [query, setQuery] = useState('')

  const update = (next: Remembered) => {
    setState(next)
    remember(next)
  }

  const currentGroup = groups.find((group) => group.items.some((item) => item.section === section))
  const currentItem = currentGroup?.items.find((item) => item.section === section)
  const module = currentGroup?.module

  const wanted = plain(query.trim())
  const shown = groups
    .map((group) => ({ ...group, items: wanted ? group.items.filter((item) => plain(item.label).includes(wanted)) : group.items }))
    .filter((group) => group.items.length > 0)

  // The group of the screen in sight is always open; while searching, every match is in sight.
  const isOpen = (group: NavGroup) => wanted !== '' || group.key === currentGroup?.key || !state.folded.includes(group.key)

  const toggle = (group: NavGroup) =>
    update({
      ...state,
      folded: state.folded.includes(group.key) ? state.folded.filter((key) => key !== group.key) : [...state.folded, group.key],
    })

  return (
    <div className="frame">
      <header className="app-header">
        <button
          type="button"
          className="icon"
          aria-label={t(state.hidden ? 'showSidebar' : 'hideSidebar')}
          aria-expanded={!state.hidden}
          aria-controls="sidebar"
          onClick={() => update({ ...state, hidden: !state.hidden })}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 4.5h14M2 9h14M2 13.5h14" />
          </svg>
        </button>
        {module?.hasLogo ? (
          <img className="logo" src={`/api/packages/${encodeURIComponent(module.name)}/logo-dark`} alt={module.label} />
        ) : (
          <img className="logo" src={osmeLogoDark} alt={t('appName')} />
        )}
        <p className="where">
          <strong>{account.company.name}</strong>
          {module?.label}
        </p>
        <div className="account">
          <a className="account-link" href={PASSWORD_PATH}>
            <strong>{account.account.name}</strong>
            <span>{t('changePasswordLink')}</span>
          </a>
          <button type="button" onClick={onSignOut}>
            {t('signOut')}
          </button>
        </div>
      </header>

      <div className="frame-body">
        {!state.hidden && (
          <nav id="sidebar" className="sidebar" aria-label={t('mainNavigation')}>
            <div className="search">
              <label className="visually-hidden" htmlFor="sidebar-search">
                {t('searchOptions')}
              </label>
              <input
                id="sidebar-search"
                type="search"
                placeholder={t('searchOptions')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            {shown.length === 0 && (
              <p className="nothing" role="status">
                {t('noOptionsFound')}
              </p>
            )}
            {shown.map((group) => {
              const open = isOpen(group)
              return (
                <div key={group.key}>
                  <button
                    type="button"
                    className="group-title plain"
                    aria-expanded={open}
                    aria-controls={`nav-${group.key}`}
                    onClick={() => toggle(group)}
                  >
                    <Chevron />
                    {group.label}
                  </button>
                  {open && (
                    <ul id={`nav-${group.key}`}>
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <a href={item.href} aria-current={item.section === section ? 'page' : undefined}>
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </nav>
        )}

        <div className="frame-main">
          <nav className="crumbs" aria-label={t('breadcrumbs')}>
            <span>{account.company.name}</span>
            {currentGroup && (
              <>
                <span aria-hidden="true">›</span>
                <span>{currentGroup.label}</span>
              </>
            )}
            {currentItem && (
              <>
                <span aria-hidden="true">›</span>
                {detail ? <a href={currentItem.href}>{currentItem.label}</a> : <span aria-current="page">{currentItem.label}</span>}
              </>
            )}
            {detail && (
              <>
                <span aria-hidden="true">›</span>
                <span aria-current="page">{detail}</span>
              </>
            )}
          </nav>
          <main>{children}</main>
        </div>
      </div>
    </div>
  )
}

/** The title of a screen: a small label of where it belongs, the title, and its main action. */
export function ScreenHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="screen-header">
      <div className="titles">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
      {children}
    </div>
  )
}
