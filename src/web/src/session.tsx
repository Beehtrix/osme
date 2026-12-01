// SPDX-License-Identifier: LGPL-3.0-or-later
import { createContext, useContext, useEffect, useState } from 'react'
import { api, SESSION_LOST, type SessionState, type SignedIn } from './api'
import { type Load, useLoad } from './useLoad'

/**
 * Where the application stands with the server: no company yet, nobody signed in, or an account.
 * Asked at the start and again whenever any answer says the session is gone.
 */
export function useSession(): { state: Load<SessionState>; set: (next: SessionState) => void; reload: () => void } {
  const load = useLoad('session', api.session)
  // What a screen was just told (after signing in, out, or the setup) is newer than what was loaded.
  const [told, setTold] = useState<SessionState>()

  const reload = () => {
    setTold(undefined)
    load.retry()
  }

  useEffect(() => {
    window.addEventListener(SESSION_LOST, reload)
    return () => window.removeEventListener(SESSION_LOST, reload)
    // `reload` is a fresh closure on every render and always does the same.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { state: told ? { status: 'ready', data: told } : load.state, set: setTold, reload }
}

/** The signed-in account, handed down by whoever draws the frame. */
export const AccountContext = createContext<SignedIn | null>(null)

/** The signed-in account. Only the screens behind the frame use it. */
export function useAccount(): SignedIn {
  const account = useContext(AccountContext)
  if (!account) throw new Error('This screen needs a signed-in account.')
  return account
}

export const can = (account: SignedIn, permission: string) => account.permissions.some((p) => p.key === permission)

export const VIEW = {
  users: 'core.users',
  roles: 'core.roles',
  settings: 'core.access_settings',
  changeLog: 'core.change_log',
  changeLogExport: 'core.change_log_export',
} as const
