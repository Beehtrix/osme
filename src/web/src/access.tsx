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
