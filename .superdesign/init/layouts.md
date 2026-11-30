# Layouts

- `Frame` (`src/web/src/shell.tsx`): signed-in frame — petrol header (logo of the current module, company, account, sign out), 260px collapsible sidebar grouped by module with search, breadcrumb band, main. `ScreenHeader`: eyebrow + 28px title + main action, 2px petrol rule.

### `src/web/src/shell.tsx`

```tsx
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

```

- `Door` (`src/web/src/access.tsx`): screens without a session — two halves, petrol brand half with logo, form half, note at the bottom right.

### `src/web/src/access.tsx`

```tsx
// SPDX-License-Identifier: LGPL-3.0-or-later
import { type ReactNode, useState } from 'react'
import { api, type SessionState, type SignedIn } from './api'
import osmeLogoDark from './brand/osme-logo-dark.svg'
import { FormProblem, PasswordField, RepeatField, TextField, useSubmit } from './forms'
import { t } from './messages'

/**
 * The screens before the application: no sidebar, the logo on one half and one thing to do on the
 * other. A form with many fields asks for the whole half, to lay them in two columns.
 */
function Door({ right, wide, children }: { right?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'door wide' : 'door'}>
      <header className="door-brand">
        <img className="logo" src={osmeLogoDark} alt={t('appName')} />
      </header>
      <div className="door-side">
        <main>{children}</main>
        <div className="door-note">{right ?? t('encrypted')}</div>
      </div>
    </div>
  )
}

const mismatch = (field: string) => [{ field, code: 'mismatch' }]

export function SignInScreen({ onDone }: { onDone: (state: SignedIn) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const send = useSubmit(() => api.signIn(username, password), onDone, { invalid_credentials: 'invalidCredentials' })

  return (
    <Door>
      <form ref={send.form} onSubmit={send.submit} noValidate className="form">
        <h1>{t('signInTitle')}</h1>
        <FormProblem problem={send.problem} />
        <TextField name="username" label={t('username')} value={username} onChange={setUsername} autoComplete="username" />
        <TextField
          name="password"
          label={t('password')}
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />
        <div className="form-actions">
          <button type="submit" className="primary" disabled={send.sending}>
            {t(send.sending ? 'signingIn' : 'signIn')}
          </button>
        </div>
        <p className="hint">{t('forgotPassword')}</p>
      </form>
    </Door>
  )
}

export function SetupScreen({ codeRequired, onDone }: { codeRequired: boolean; onDone: (state: SignedIn) => void }) {
  const [values, setValues] = useState({ company_name: '', given_name: '', first_surname: '', second_surname: '', username: '', password: '', repeat: '', code: '' })
  const set = (field: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [field]: value }))
  const send = useSubmit(
    () => {
      const { repeat: _repeat, code, ...form } = values
      return api.setup(codeRequired ? { ...form, code } : form)
    },
    onDone,
    { invalid_code: 'invalidCode', code_attempts_exhausted: 'codeExhausted' },
  )

  function submit(event: React.FormEvent) {
    event.preventDefault()
    // The only thing the interface checks by itself: what was typed twice must match.
    if (values.repeat !== values.password) send.refuse(mismatch('repeat'))
    else void send.submit()
  }

  return (
    <Door wide>
      <form ref={send.form} onSubmit={submit} noValidate className="form">
        <div>
          <h1>{t('setupTitle')}</h1>
          <p className="lead">{t('setupLead')}</p>
        </div>
        <FormProblem problem={send.problem} />
        <TextField
          name="company_name"
          label={t('companyName')}
          value={values.company_name}
          onChange={set('company_name')}
          errors={send.of('company_name')}
          autoComplete="organization"
        />
        <TextField
          name="given_name"
          label={t('personName')}
          value={values.given_name}
          onChange={set('given_name')}
          errors={send.of('given_name')}
          autoComplete="given-name"
        />
        <TextField
          name="first_surname"
          label={t('firstSurname')}
          value={values.first_surname}
          onChange={set('first_surname')}
          errors={send.of('first_surname')}
          autoComplete="family-name"
        />
        <TextField
          name="second_surname"
          label={t('secondSurname')}
          value={values.second_surname}
          onChange={set('second_surname')}
          errors={send.of('second_surname')}
          autoComplete="off"
          optional
        />
        <TextField
          name="username"
          label={t('username')}
          value={values.username}
          onChange={set('username')}
          errors={send.of('username')}
          hint={t('usernameRule')}
          autoComplete="username"
        />
        <PasswordField
          name="password"
          label={t('password')}
          value={values.password}
          onChange={set('password')}
          errors={send.of('password')}
          autoComplete="new-password"
        />
        <RepeatField
          password={values.password}
          name="repeat"
          label={t('repeatPassword')}
          value={values.repeat}
          onChange={set('repeat')}
          errors={send.of('repeat')}
          autoComplete="new-password"
        />
        {codeRequired && (
          <TextField
            name="code"
            label={t('installationCode')}
            value={values.code}
            onChange={set('code')}
            errors={send.of('code')}
            hint={t('installationCodeHint')}
            autoComplete="off"
          />
        )}
        <div className="form-actions">
          <button type="submit" className="primary" disabled={send.sending}>
            {t(send.sending ? 'setupSubmitting' : 'setupSubmit')}
          </button>
        </div>
      </form>
    </Door>
  )
}

/**
 * Changing the own password. With a temporary one it is the only screen there is, and the only
 * other thing to do is leave; otherwise it lives inside the application and can be cancelled.
 */
export function PasswordForm({ onDone, cancelHref }: { onDone: (state: SignedIn) => void; cancelHref?: string }) {
  const [values, setValues] = useState({ current_password: '', password: '', repeat: '' })
  const set = (field: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [field]: value }))
  const send = useSubmit(() => api.changePassword(values.current_password, values.password), onDone)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (values.repeat !== values.password) send.refuse(mismatch('repeat'))
    else void send.submit()
  }

  return (
    <form ref={send.form} onSubmit={submit} noValidate className="form">
      <FormProblem problem={send.problem} />
      <TextField
        name="current_password"
        label={t('currentPassword')}
        type="password"
        value={values.current_password}
        onChange={set('current_password')}
        errors={send.of('current_password')}
        autoComplete="current-password"
      />
      <PasswordField
        name="password"
        label={t('newPassword')}
        value={values.password}
        onChange={set('password')}
        errors={send.of('password')}
        autoComplete="new-password"
      />
      <RepeatField
        password={values.password}
        name="repeat"
        label={t('repeatNewPassword')}
        value={values.repeat}
        onChange={set('repeat')}
        errors={send.of('repeat')}
        autoComplete="new-password"
      />
      <div className="form-actions">
        <button type="submit" className="primary" disabled={send.sending}>
          {t(send.sending ? 'changingPassword' : 'changePassword')}
        </button>
        {cancelHref && (
          <a className="button" href={cancelHref}>
            {t('cancel')}
          </a>
        )}
      </div>
    </form>
  )
}

export function TemporaryPasswordScreen({ onDone, onLeave }: { onDone: (state: SessionState) => void; onLeave: () => void }) {
  return (
    <Door
      right={
        <button type="button" className="plain" onClick={onLeave}>
          {t('signOut')}
        </button>
      }
    >
      <div className="form">
        <div>
          <h1>{t('passwordTitle')}</h1>
          <p className="lead" role="status">
            {t('temporaryPassword')}
          </p>
        </div>
        <PasswordForm onDone={onDone} />
      </div>
    </Door>
  )
}

```
