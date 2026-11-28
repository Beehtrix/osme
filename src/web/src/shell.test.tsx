// SPDX-License-Identifier: LGPL-3.0-or-later
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import App from './App'
import { account, frame, grants, ok, record, request, sampleModule, serve } from './test-helpers'

const LIST = 'GET /api/docs/sample.request'
const DESCRIPTION = 'GET /api/meta/sample.request'
const screens = { [DESCRIPTION]: ok(request), [LIST]: ok([record('1', 'Only')]) }

function open(hash: string) {
  window.location.hash = hash
  render(<App />)
}

const sidebar = () => screen.getByRole('navigation', { name: 'Secciones' })
const options = () => within(sidebar()).getAllByRole('link').map((link) => link.textContent)

test('an administrator gets every option, grouped by the module that brings it', async () => {
  serve({ ...frame(), ...screens })
  open('#/sample.request')

  await screen.findByRole('cell', { name: 'Only' })

  expect(within(sidebar()).getAllByRole('button').map((button) => button.textContent)).toEqual(['Sample module', 'Acceso'])
  expect(options()).toEqual(['Request', 'Usuarios', 'Roles', 'Ajustes de acceso'])
  expect(within(sidebar()).getByRole('link', { name: 'Request' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('banner')).toHaveTextContent('Acme')
  expect(screen.getByRole('link', { name: /Ana Admin/ })).toHaveAttribute('href', '#/password')
  expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument()
  expect(screen.getByRole('navigation', { name: 'Migas de pan' })).toHaveTextContent('Acme›Sample module›Request')
})

test('an account that only sees a document gets that option and is not offered to create', async () => {
  serve({ ...frame(account({ isAdministrator: false, roles: [{ id: 'r1', name: 'Reader' }], permissions: grants('sample.request.read') })), ...screens })
  open('#/sample.request')

  await screen.findByRole('cell', { name: 'Only' })

  expect(options()).toEqual(['Request'])
  expect(within(sidebar()).queryByRole('button', { name: 'Acceso' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Nuevo' })).not.toBeInTheDocument()
})

test('an option of the core shows only to whoever has its view', async () => {
  const state = account({ isAdministrator: false, roles: [{ id: 'r1', name: 'Keeper' }], permissions: grants('sample.request.read', 'core.users') })
  serve({ ...frame(state), ...screens })
  open('#/sample.request')

  await screen.findByRole('cell', { name: 'Only' })

  expect(options()).toEqual(['Request', 'Usuarios'])
})

test('an account without roles gets in and is told it has nothing assigned', async () => {
  serve({
    'GET /api/session': ok(account({ isAdministrator: false, roles: [], permissions: [] })),
    'GET /api/meta': ok([]),
    'GET /api/packages': ok([sampleModule]),
  })
  open('')

  expect(await screen.findByText(/no tiene nada asignado/)).toBeInTheDocument()
  expect(within(sidebar()).queryAllByRole('link')).toEqual([])
  expect(screen.getByRole('button', { name: 'Salir' })).toBeInTheDocument()
})

test('a group folds and unfolds, and the browser remembers it', async () => {
  serve({ ...frame(), ...screens })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  const group = within(sidebar()).getByRole('button', { name: 'Acceso' })
  expect(group).toHaveAttribute('aria-expanded', 'true')
  await userEvent.click(group)

  expect(group).toHaveAttribute('aria-expanded', 'false')
  expect(options()).toEqual(['Request'])
  expect(JSON.parse(window.localStorage.getItem('osme.sidebar')!)).toEqual({ folded: ['core'], hidden: false })

  group.focus()
  await userEvent.keyboard('{Enter}')
  expect(options()).toEqual(['Request', 'Usuarios', 'Roles', 'Ajustes de acceso'])
})

test('the group of the screen in sight is open even if it was left folded', async () => {
  window.localStorage.setItem('osme.sidebar', JSON.stringify({ folded: ['sample', 'core'], hidden: false }))
  serve({ ...frame(), ...screens })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  expect(within(sidebar()).getByRole('button', { name: 'Sample module' })).toHaveAttribute('aria-expanded', 'true')
  expect(within(sidebar()).getByRole('button', { name: 'Acceso' })).toHaveAttribute('aria-expanded', 'false')
  expect(options()).toEqual(['Request'])
})

test('the search leaves in sight only the options that match, whatever the case and the accents', async () => {
  serve({ ...frame(), ...screens })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })
  const search = within(sidebar()).getByRole('searchbox', { name: 'Buscar opción' })

  await userEvent.type(search, 'USU')
  expect(options()).toEqual(['Usuarios'])
  expect(within(sidebar()).getAllByRole('button').map((button) => button.textContent)).toEqual(['Acceso'])

  await userEvent.clear(search)
  await userEvent.type(search, 'zzz')
  expect(within(sidebar()).getByRole('status')).toHaveTextContent('Ninguna opción coincide.')
  expect(within(sidebar()).queryAllByRole('link')).toEqual([])

  await userEvent.clear(search)
  expect(options()).toEqual(['Request', 'Usuarios', 'Roles', 'Ajustes de acceso'])
})

test('the sidebar hides and comes back with its button, and the browser remembers it', async () => {
  serve({ ...frame(), ...screens })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  await userEvent.click(screen.getByRole('button', { name: 'Ocultar el menú' }))

  expect(screen.queryByRole('navigation', { name: 'Secciones' })).not.toBeInTheDocument()
  expect(JSON.parse(window.localStorage.getItem('osme.sidebar')!).hidden).toBe(true)
  expect(screen.getByRole('cell', { name: 'Only' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Mostrar el menú' }))
  expect(sidebar()).toBeInTheDocument()
})

test('the header carries the logo and the name of the module in sight, and the logo of OSME on the screens of the core', async () => {
  serve({
    ...frame(account(), [{ ...sampleModule, hasLogo: true }]),
    ...screens,
    'GET /api/settings/access': ok({ allowMultipleSessions: true }),
  })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  const header = screen.getByRole('banner')
  expect(within(header).getByRole('img')).toHaveAttribute('src', '/api/packages/sample/logo-dark')
  expect(within(header).getByRole('img')).toHaveAccessibleName('Sample module')
  expect(header).toHaveTextContent('AcmeSample module')

  await userEvent.click(within(sidebar()).getByRole('link', { name: 'Ajustes de acceso' }))
  await screen.findByRole('heading', { name: 'Ajustes de acceso' })

  expect(within(header).getByRole('img')).toHaveAccessibleName('OSME')
  expect(within(header).getByRole('img')).not.toHaveAttribute('src', expect.stringContaining('/api/packages'))
  expect(header).not.toHaveTextContent('Sample module')
})

test('a module without a logo shows the one of OSME', async () => {
  serve({ ...frame(), ...screens })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  expect(within(screen.getByRole('banner')).getByRole('img')).toHaveAccessibleName('OSME')
})

test('a screen of the core is closed to whoever lacks its view', async () => {
  serve({ ...frame(account({ isAdministrator: false, roles: [{ id: 'r1', name: 'Reader' }], permissions: grants('sample.request.read') })), ...screens })
  open('#/users')

  expect(await screen.findByRole('alert')).toHaveTextContent('No se encontró')
})

test('leaving goes to the sign-in screen', async () => {
  const fetchMock = serve({ ...frame(), ...screens, 'DELETE /api/session': ok({ state: 'signed_out' }) })
  open('#/sample.request')
  await screen.findByRole('cell', { name: 'Only' })

  await userEvent.click(screen.getByRole('button', { name: 'Salir' }))

  expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(screen.queryByRole('navigation', { name: 'Secciones' })).not.toBeInTheDocument()
  expect(fetchMock.mock.calls.some(([url, init]) => url === '/api/session' && init?.method === 'DELETE')).toBe(true)
})
