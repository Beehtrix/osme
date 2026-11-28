// SPDX-License-Identifier: LGPL-3.0-or-later
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import App from './App'
import { account, frame, ok, record, rejected, request, serve, signedOut } from './test-helpers'

const SESSION = 'GET /api/session'
const screens = { 'GET /api/meta/sample.request': ok(request), 'GET /api/docs/sample.request': ok([record('1', 'Only')]) }
const temporary = account({ account: { id: 'me', username: 'rsoto', name: 'Rosa Soto', mustChangePassword: true } })

const bodyOf = (fetchMock: ReturnType<typeof serve>, method: string, url: string) =>
  JSON.parse(fetchMock.mock.calls.find(([u, init]) => u === url && init?.method === method)![1]!.body as string)

// ---- The first screen comes from what the server says ----

test('an installation without company shows the initial setup, and asks for the code only when the server wants it', async () => {
  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  const first = render(<App />)

  expect(await screen.findByRole('heading', { name: 'Crea tu empresa y tu cuenta de administrador' })).toBeInTheDocument()
  expect(screen.queryByLabelText('Código de instalación')).not.toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  first.unmount()

  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: true }) })
  render(<App />)

  expect(await screen.findByLabelText('Código de instalación')).toHaveAccessibleDescription(/consola del servidor/)
})

test('nobody signed in shows the sign-in screen and nothing else', async () => {
  serve({ [SESSION]: ok(signedOut) })
  render(<App />)

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(screen.getByLabelText('Usuario')).toBeInTheDocument()
  expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password')
  expect(screen.getByText(/Pide una temporal/)).toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})

test('with a temporary password the only screen is the one that changes it', async () => {
  serve({ [SESSION]: ok(temporary) })
  render(<App />)

  expect(await screen.findByText('Tu contraseña es temporal. Cámbiala para continuar.')).toBeInTheDocument()
  expect(screen.getByLabelText('Contraseña actual')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument()
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})

test('a signed-in account lands in the application', async () => {
  serve({ ...frame(), ...screens })
  render(<App />)

  expect(await screen.findByRole('cell', { name: 'Only' })).toBeInTheDocument()
})

test('when the server does not answer at the start the application says so and retries', async () => {
  let alive = false
  serve({
    [SESSION]: () => {
      if (!alive) throw new TypeError('Failed to fetch')
      return ok(signedOut)
    },
  })
  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo hablar con el servidor')
  alive = true
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
})

test('an answer of no session on any screen leads to the sign-in screen', async () => {
  let signedIn = true
  serve({
    ...frame(),
    [SESSION]: () => ok(signedIn ? account() : signedOut),
    'GET /api/meta/sample.request': ok(request),
    'GET /api/docs/sample.request': () => {
      signedIn = false
      return rejected('unauthenticated')
    },
  })
  window.location.hash = '#/sample.request'
  render(<App />)

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
})

// ---- The half that carries the brand ----

test('the sign-in screen says which company is entered, with the logo of the module, a welcome and the licence', async () => {
  serve({ [SESSION]: ok(signedOut) })
  render(<App />)

  const brand = await screen.findByRole('banner')
  expect(within(brand).getByRole('img', { name: 'OSME IT Desk' })).toHaveAttribute('src', '/api/packages/itdesk/logo-dark')
  expect(within(brand).getByText('Empresa')).toBeInTheDocument()
  expect(within(brand).getByText('Acme')).toBeInTheDocument()
  expect(within(brand).getByText('Mesa de ayuda de TI interno. Entra con tu usuario para ver y registrar tickets.')).toBeInTheDocument()
  expect(within(brand).getByText('OSME · LGPL-3.0-or-later')).toBeInTheDocument()
  expect(within(screen.getByRole('main')).getByText('TI interno')).toBeInTheDocument()
  expect(screen.getByText('Conexión cifrada')).toBeInTheDocument()
})

test('when the module brings no logo the screens before a session show the one of OSME', async () => {
  serve({ [SESSION]: ok(signedOut) })
  render(<App />)

  fireEvent.error(await screen.findByRole('img', { name: 'OSME IT Desk' }))

  expect(screen.getByRole('img', { name: 'OSME' })).not.toHaveAttribute('src', expect.stringContaining('/api/'))
  expect(screen.queryByRole('img', { name: 'OSME IT Desk' })).not.toBeInTheDocument()
})

test('the initial setup and the temporary password carry the same half, without the welcome of the sign-in', async () => {
  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  const first = render(<App />)

  const setup = await screen.findByRole('banner')
  expect(within(setup).getByRole('img', { name: 'OSME IT Desk' })).toBeInTheDocument()
  expect(within(setup).getByText('OSME · LGPL-3.0-or-later')).toBeInTheDocument()
  expect(within(setup).queryByText('Empresa')).not.toBeInTheDocument()
  expect(screen.queryByText(/Mesa de ayuda/)).not.toBeInTheDocument()
  first.unmount()

  serve({ [SESSION]: ok(temporary) })
  render(<App />)

  const change = await screen.findByRole('banner')
  expect(within(change).getByRole('img', { name: 'OSME IT Desk' })).toBeInTheDocument()
  expect(within(change).getByText('Acme')).toBeInTheDocument()
  expect(screen.queryByText(/Mesa de ayuda/)).not.toBeInTheDocument()
})

// ---- Signing in ----

test('the password of the sign-in can be shown and hidden again, and only there', async () => {
  serve({ [SESSION]: ok(signedOut) })
  const first = render(<App />)
  const password = await screen.findByLabelText('Contraseña')
  const show = screen.getByRole('button', { name: 'Mostrar contraseña' })
  await userEvent.type(password, 'Abcdef1!')

  expect(show).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(show)
  expect(password).toHaveAttribute('type', 'text')
  expect(password).toHaveValue('Abcdef1!')
  expect(show).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(show)
  expect(password).toHaveAttribute('type', 'password')
  first.unmount()

  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  render(<App />)
  await screen.findByLabelText('Contraseña')
  expect(screen.queryByRole('button', { name: 'Mostrar contraseña' })).not.toBeInTheDocument()
})


test('the right username and password get into the application, from the keyboard', async () => {
  const fetchMock = serve({ ...frame(), [SESSION]: ok(signedOut), 'POST /api/session': ok(account()), ...screens })
  render(<App />)

  await userEvent.type(await screen.findByLabelText('Usuario'), 'admin')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'Abcdef1!{Enter}')

  expect(await screen.findByRole('cell', { name: 'Only' })).toBeInTheDocument()
  expect(bodyOf(fetchMock, 'POST', '/api/session')).toEqual({ username: 'admin', password: 'Abcdef1!' })
})

test('a refused sign-in says so without saying which was wrong, and can be tried again', async () => {
  serve({ [SESSION]: ok(signedOut), 'POST /api/session': rejected('invalid_credentials') })
  render(<App />)

  await userEvent.type(await screen.findByLabelText('Usuario'), 'admin')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'nope')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('El usuario o la contraseña no son correctos.')
  expect(screen.getByLabelText('Usuario')).toHaveValue('admin')
  expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
})

// ---- Initial setup ----

async function fillSetup(password = 'Abcdef1!', repeat = password) {
  await userEvent.type(await screen.findByLabelText('Nombre de la empresa'), 'Acme')
  await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
  await userEvent.type(screen.getByLabelText('Apellido paterno'), 'Admin')
  await userEvent.type(screen.getByLabelText('Usuario'), 'admin')
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Repetir contraseña'), repeat)
}

test('the setup shows the rules of the password and of the username before anything is typed', async () => {
  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  render(<App />)

  const password = await screen.findByLabelText('Contraseña')
  expect(password).toHaveAccessibleDescription(/De 8 a 128 caracteres.*Una mayúscula.*Una minúscula.*Un número.*Un símbolo/)
  expect(screen.getByLabelText('Usuario')).toHaveAccessibleDescription(/De 3 a 50 caracteres/)
  expect(screen.getByLabelText('Apellido materno (opcional)')).toBeInTheDocument()
})

test('a complete setup creates the company and leaves the administrator inside', async () => {
  const fetchMock = serve({
    ...frame(),
    [SESSION]: ok({ state: 'setup_required', codeRequired: true }),
    'POST /api/setup': ok(account()),
    ...screens,
  })
  render(<App />)

  await fillSetup()
  await userEvent.type(screen.getByLabelText('Código de instalación'), 'K7QM-2XPD')
  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))

  expect(await screen.findByRole('cell', { name: 'Only' })).toBeInTheDocument()
  expect(bodyOf(fetchMock, 'POST', '/api/setup')).toEqual({
    company_name: 'Acme', given_name: 'Ana', first_surname: 'Admin', second_surname: '', username: 'admin', password: 'Abcdef1!', code: 'K7QM-2XPD',
  })
})

test('passwords that do not match stop the setup before it is sent', async () => {
  const fetchMock = serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  render(<App />)

  await fillSetup('Abcdef1!', 'Abcdef1?')
  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))

  const repeat = screen.getByLabelText('Repetir contraseña')
  expect(repeat).toBeInvalid()
  expect(repeat).toHaveAccessibleDescription('No coincide con la contraseña.')
  expect(repeat).toHaveFocus()
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(0)
})

test('a rejected setup marks each broken rule and each field, and keeps what was typed', async () => {
  serve({
    [SESSION]: ok({ state: 'setup_required', codeRequired: false }),
    'POST /api/setup': rejected('validation', [
      { field: 'username', code: 'invalid_format' },
      { field: 'password', code: 'missing_uppercase' },
      { field: 'password', code: 'missing_symbol' },
    ]),
  })
  render(<App />)

  await fillSetup('abcdefg1')
  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Hay datos por corregir.')
  const username = screen.getByLabelText('Usuario')
  expect(username).toBeInvalid()
  expect(username).toHaveAccessibleDescription(/Tiene caracteres que no se permiten\./)
  expect(username).toHaveFocus()
  const password = screen.getByLabelText('Contraseña')
  expect(password).toBeInvalid()
  expect(password).toHaveValue('abcdefg1')
  const broken = within(document.getElementById('f-password-rules')!).getAllByRole('listitem').filter((rule) => rule.className === 'broken')
  expect(broken.map((rule) => rule.textContent)).toEqual(['Falta: Una mayúscula', 'Falta: Un símbolo'])
})

test('a wrong installation code and an exhausted one are told apart', async () => {
  let answer = rejected('invalid_code')
  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: true }), 'POST /api/setup': () => answer })
  render(<App />)
  await fillSetup()

  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('El código de instalación no es correcto.')

  answer = rejected('code_attempts_exhausted')
  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Reinicia el servidor')
})

test('the rules are marked as kept while the password is typed, before anything is sent', async () => {
  const fetchMock = serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  render(<App />)
  const password = await screen.findByLabelText('Contraseña')
  const kept = () =>
    within(document.getElementById('f-password-rules')!).getAllByRole('listitem').filter((rule) => rule.className === 'kept').map((rule) => rule.textContent)

  expect(kept()).toEqual([])
  await userEvent.type(password, 'ab')
  expect(kept()).toEqual(['Cumple: Una minúscula'])
  expect(password).not.toBeInvalid()

  await userEvent.type(password, 'C1')
  expect(kept()).toEqual(['Cumple: Una mayúscula', 'Cumple: Una minúscula', 'Cumple: Un número'])

  await userEvent.type(password, 'defg!')
  expect(kept()).toEqual(['Cumple: De 8 a 128 caracteres', 'Cumple: Una mayúscula', 'Cumple: Una minúscula', 'Cumple: Un número', 'Cumple: Un símbolo'])

  await userEvent.clear(password)
  expect(kept()).toEqual([])
  expect(document.querySelector('.rules .broken')).toBeNull()
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(0)
})

test('a rule the server rejected stays red until what is typed keeps it', async () => {
  serve({
    [SESSION]: ok({ state: 'setup_required', codeRequired: false }),
    'POST /api/setup': rejected('validation', [{ field: 'password', code: 'missing_uppercase' }, { field: 'password', code: 'missing_symbol' }]),
  })
  render(<App />)
  await fillSetup('abcdefg1')
  await userEvent.click(screen.getByRole('button', { name: 'Crear empresa y entrar' }))
  await screen.findByRole('alert')
  const rule = (text: string) => screen.getByText(text).closest('li')!

  expect(rule('Una mayúscula')).toHaveClass('broken')
  expect(rule('Un símbolo')).toHaveClass('broken')
  expect(rule('Un número')).toHaveClass('kept')

  await userEvent.type(screen.getByLabelText('Contraseña'), 'Z')

  expect(rule('Una mayúscula')).toHaveClass('kept')
  expect(rule('Un símbolo')).toHaveClass('broken')
})

test('repeating the password says whether it matches as soon as something is typed', async () => {
  serve({ [SESSION]: ok({ state: 'setup_required', codeRequired: false }) })
  render(<App />)
  const repeat = await screen.findByLabelText('Repetir contraseña')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'Abcdef1!')

  expect(repeat).not.toBeInvalid()
  expect(screen.queryByText('Coincide con la contraseña.')).not.toBeInTheDocument()

  await userEvent.type(repeat, 'Abc')
  expect(repeat).toBeInvalid()
  expect(repeat).toHaveAccessibleDescription('No coincide con la contraseña.')

  await userEvent.type(repeat, 'def1!')
  expect(repeat).not.toBeInvalid()
  expect(screen.getByText('Coincide con la contraseña.')).toBeInTheDocument()

  await userEvent.type(screen.getByLabelText('Contraseña'), 'x')
  expect(repeat).toBeInvalid()
})

// ---- Changing the password ----

test('changing a temporary password opens the application', async () => {
  const fetchMock = serve({ ...frame(), [SESSION]: ok(temporary), 'POST /api/session/password': ok(account()), ...screens })
  render(<App />)

  await userEvent.type(await screen.findByLabelText('Contraseña actual'), 'Tempor4l!')
  await userEvent.type(screen.getByLabelText('Contraseña nueva'), 'Qwerty2#')
  await userEvent.type(screen.getByLabelText('Repetir contraseña nueva'), 'Qwerty2#')
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

  expect(await screen.findByRole('cell', { name: 'Only' })).toBeInTheDocument()
  expect(bodyOf(fetchMock, 'POST', '/api/session/password')).toEqual({ current_password: 'Tempor4l!', password: 'Qwerty2#' })
})

test('a wrong current password and a new one equal to it are said on their fields', async () => {
  let answer = rejected('validation', [{ field: 'current_password', code: 'wrong_password' }])
  serve({ [SESSION]: ok(temporary), 'POST /api/session/password': () => answer })
  render(<App />)

  await userEvent.type(await screen.findByLabelText('Contraseña actual'), 'Wrong000!')
  await userEvent.type(screen.getByLabelText('Contraseña nueva'), 'Qwerty2#')
  await userEvent.type(screen.getByLabelText('Repetir contraseña nueva'), 'Qwerty2#')
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))

  const current = screen.getByLabelText('Contraseña actual')
  await screen.findByRole('alert')
  expect(current).toHaveAccessibleDescription('La contraseña actual no es correcta.')
  expect(current).toHaveFocus()

  answer = rejected('validation', [{ field: 'password', code: 'same_as_current' }])
  await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }))
  expect(await screen.findByText('La contraseña nueva debe ser distinta de la actual.')).toBeInTheDocument()
})

test('with a temporary password one can still leave', async () => {
  serve({ [SESSION]: ok(temporary), 'DELETE /api/session': ok(signedOut) })
  render(<App />)

  await userEvent.click(await screen.findByRole('button', { name: 'Salir' }))

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
})

test('a signed-in account changes its own password from inside the application and can cancel', async () => {
  serve({ ...frame(), ...screens, 'POST /api/session/password': ok(account()) })
  window.location.hash = '#/password'
  render(<App />)

  expect(await screen.findByRole('heading', { name: 'Cambiar contraseña' })).toBeInTheDocument()
  expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Cancelar' })).toHaveAttribute('href', '#/sample.request')
})
