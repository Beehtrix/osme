# Routes

Hash routing decided in `src/web/src/App.tsx`; first screen depends on session state.

| State / hash | Component | Layout |
|---|---|---|
| setup_required | SetupScreen (access.tsx) | Door wide |
| signed_out | SignInScreen (access.tsx) | Door |
| mustChangePassword | TemporaryPasswordScreen (access.tsx) | Door |
| #/password | PasswordForm | Frame |
| #/users, #/users/new, #/users/<id> | users.tsx | Frame |
| #/roles, #/roles/<id> | roles.tsx | Frame |
| #/access-settings | settings.tsx | Frame |
| #/<document>, /new, /<id> | ListScreen, FormScreen, RecordScreen (screens.tsx) | Frame |

### `src/web/src/App.tsx`

```tsx
// SPDX-License-Identifier: LGPL-3.0-or-later
import { useEffect, useSyncExternalStore } from 'react'
import { api, type SessionState, type SignedIn } from './api'
import { PasswordForm, SetupScreen, SignInScreen, TemporaryPasswordScreen } from './access'
import { Splash } from './loading'
import { t } from './messages'
import { PASSWORD_PATH } from './paths'
import { RoleScreen, RolesScreen } from './roles'
import { FormScreen, ListScreen, RecordScreen } from './screens'
import { AccountProvider, can, useSession, VIEW } from './session'
import { SettingsScreen } from './settings'
import { Frame, navigationOf, ScreenHeader } from './shell'
import { useLoad } from './useLoad'
import { NewUserScreen, UserScreen, UsersScreen } from './users'

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

/** `#/<section>`, `#/<section>/new`, `#/<section>/<id>` or `#/<section>/<id>/<action>`. A section is a document or a screen of the core. */
function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const [section = '', rest = '', action = ''] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)
  return { section, rest, action }
}

function Unreachable({ retry }: { retry: () => void }) {
  return (
    <main>
      <div role="alert" className="notice">
        <p>{t('loadFailed')}</p>
        <button type="button" onClick={retry}>
          {t('retry')}
        </button>
      </div>
    </main>
  )
}

/** The application decides its first screen from what the server says of whoever is in front of it. */
export default function App() {
  const session = useSession()

  if (session.state.status === 'loading') return <Splash />
  if (session.state.status === 'error') return <Unreachable retry={session.reload} />

  const state = session.state.data
  const leave = () => api.signOut().then(session.set, session.reload)

  if (state.state === 'setup_required') return <SetupScreen codeRequired={state.codeRequired} onDone={session.set} />
  if (state.state === 'signed_out') return <SignInScreen onDone={session.set} />
  if (state.account.mustChangePassword) return <TemporaryPasswordScreen onDone={session.set} onLeave={leave} />

  return (
    <AccountProvider value={state}>
      <Application account={state} onSignOut={leave} onChanged={session.set} />
    </AccountProvider>
  )
}

function Application({ account, onSignOut, onChanged }: { account: SignedIn; onSignOut: () => void; onChanged: (state: SessionState) => void }) {
  const { section, rest, action } = useRoute()
  const load = useLoad(account.account.id, () => Promise.all([api.documents(), api.packages()]))
  const groups = load.state.status === 'ready' ? navigationOf(account, load.state.data[0], load.state.data[1]) : []
  const first = groups[0]?.items[0]?.href

  // With nothing chosen, the application opens the first thing the account can enter.
  useEffect(() => {
    if (!section && first) window.location.replace(first)
  }, [section, first])

  if (load.state.status === 'loading') return <Splash />
  if (load.state.status === 'error') return <Unreachable retry={load.retry} />

  const documents = load.state.data[0]
  const document = documents.find((candidate) => candidate.key === section)
  const moduleLabel = groups.find((group) => group.items.some((item) => item.section === section))?.label
  const detail = rest === 'new' ? t('create') : undefined

  let screen
  if (section === 'password') {
    screen = (
      <>
        <ScreenHeader title={t('passwordTitle')} />
        <PasswordForm
          cancelHref={first ?? PASSWORD_PATH}
          onDone={(next) => {
            onChanged(next)
            if (first) window.location.hash = first
          }}
        />
      </>
    )
  } else if (section === 'users' && can(account, VIEW.users)) {
    screen = rest === '' ? <UsersScreen /> : rest === 'new' ? <NewUserScreen /> : <UserScreen key={`${rest}/${action}`} id={rest} action={action} />
  } else if (section === 'roles' && can(account, VIEW.roles)) {
    screen = rest === '' ? <RolesScreen /> : <RoleScreen key={rest} id={rest === 'new' ? null : rest} />
  } else if (section === 'access-settings' && can(account, VIEW.settings)) {
    screen = <SettingsScreen />
  } else if (document) {
    const canCreate = can(account, `${document.key}.create`)
    screen =
      rest === '' ? (
        <ListScreen key={section} documentKey={section} eyebrow={moduleLabel} canCreate={canCreate} />
      ) : rest === 'new' ? (
        <FormScreen key={section} documentKey={section} eyebrow={moduleLabel} canCreate={canCreate} />
      ) : (
        <RecordScreen documentKey={section} id={rest} eyebrow={moduleLabel} />
      )
  } else if (account.roles.length === 0) {
    // An account may exist without roles: it gets in and is told so.
    screen = <p className="notice">{t('noRoles')}</p>
  } else if (section) {
    screen = <p role="alert">{t('notFound')}</p>
  } else if (!first) {
    screen = <p className="notice">{t('noDocuments')}</p>
  }

  return (
    <Frame account={account} groups={groups} section={section} detail={detail} onSignOut={onSignOut}>
      {screen}
    </Frame>
  )
}

```

### `src/web/src/paths.ts`

```ts
// SPDX-License-Identifier: LGPL-3.0-or-later

// A document key always has a dot (package.document), so these never collide with one.
export const USERS_PATH = '#/users'
export const NEW_USER_PATH = '#/users/new'
export const ROLES_PATH = '#/roles'
export const NEW_ROLE_PATH = '#/roles/new'
export const SETTINGS_PATH = '#/access-settings'
export const PASSWORD_PATH = '#/password'

export const userPath = (id: string) => `#/users/${id}`
/** The account with the temporary password form already open. */
export const userPasswordPath = (id: string) => `#/users/${id}/password`
export const rolePath = (id: string) => `#/roles/${id}`

export const listPath = (key: string) => `#/${key}`
export const newPath = (key: string) => `#/${key}/new`
export const recordPath = (key: string, id: string) => `#/${key}/${id}`

```
