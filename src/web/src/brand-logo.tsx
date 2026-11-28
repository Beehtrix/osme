// SPDX-License-Identifier: LGPL-3.0-or-later
import { useState } from 'react'
import osmeLogoDark from './brand/osme-logo-dark.svg'
import { t } from './messages'

/** The module whose logo the screens before the application carry (decision 0027): fixed for now. */
const FRONT_MODULE = 'itdesk'

/**
 * The logo for a petrol background on the screens before the application: the one of the module,
 * served by the installation, and the one of OSME when the module brings none.
 */
export function FrontLogo() {
  const [missing, setMissing] = useState(false)
  if (missing) return <img className="logo" src={osmeLogoDark} alt={t('appName')} />
  return <img className="logo" src={`/api/packages/${FRONT_MODULE}/logo-dark`} alt={t('doorModuleLogo')} onError={() => setMissing(true)} />
}
