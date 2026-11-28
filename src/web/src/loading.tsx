// SPDX-License-Identifier: LGPL-3.0-or-later
import { useEffect, useState } from 'react'
import { FrontLogo } from './brand-logo'
import { t } from './messages'

/** How long an answer may take before saying that it is loading: a fast one shows nothing, so nothing blinks. */
export const LOADING_DELAY_MS = 300

function useDelayed(): boolean {
  const [due, setDue] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setDue(true), LOADING_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])
  return due
}

function Progress() {
  return <div className="progress" aria-hidden="true" />
}

/** The application starting: the whole screen in the colour of the header, with the logo of the module at its centre. */
export function Splash() {
  if (!useDelayed()) return null
  return (
    <div className="splash" role="status">
      <FrontLogo />
      <Progress />
      <p>{t('loading')}</p>
      <p className="licence">{t('doorLicence')}</p>
    </div>
  )
}

/** A screen of the application waiting for its data: the same bar, where the content will be. */
export function Loading() {
  if (!useDelayed()) return null
  return (
    <div className="loading" role="status">
      <Progress />
      <p>{t('loading')}</p>
    </div>
  )
}
