// SPDX-License-Identifier: LGPL-3.0-or-later
import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { api, type AccessSettings } from './api'
import { FormProblem } from './forms'
import { t } from './messages'
import { Loaded } from './screens'
import { ScreenHeader } from './shell'
import { Notice } from './ui'
import { useLoad } from './useLoad'

/** The access settings of the installation. One for now: several sessions at once. */
export function SettingsScreen() {
  const load = useLoad('access-settings', api.accessSettings)
  return (
    <>
      <ScreenHeader icon={<SlidersHorizontal aria-hidden="true" size={22} />} title={t('accessSettings')} />
      <Loaded load={load}>{(settings) => <SettingsForm initial={settings} />}</Loaded>
    </>
  )
}

function SettingsForm({ initial }: { initial: AccessSettings }) {
  const [allow, setAllow] = useState(initial.allowMultipleSessions)
  const [problem, setProblem] = useState('')
  const [said, setSaid] = useState('')
  const [sending, setSending] = useState(false)

  async function save() {
    if (sending) return
    setSending(true)
    setProblem('')
    setSaid('')
    try {
      setAllow((await api.setAccessSettings(allow)).allowMultipleSessions)
      setSaid(t('settingsSaved'))
    } catch {
      setProblem(t('saveFailed'))
    } finally {
      setSending(false)
    }
  }

  return (
    <form
      className="form boxed"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <FormProblem problem={problem} />
      {said && (
        <Notice tone="success" role="status">
          {said}
        </Notice>
      )}
      <label className="choice">
        <input type="checkbox" checked={allow} onChange={(event) => setAllow(event.target.checked)} />
        <span>
          <strong>{t('allowMultipleSessions')}</strong>
          <span className="hint">{t('allowMultipleSessionsEffect')}</span>
        </span>
      </label>
      <div className="form-actions">
        <button type="submit" className="primary" disabled={sending}>
          {t(sending ? 'saving' : 'save')}
        </button>
      </div>
    </form>
  )
}
