// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect, test } from '@playwright/test'
import { administrator, company, raiseTicket, signIn } from './support.ts'

// Runs first (files go in alphabetical order, one at a time): it is the one that does the initial
// setup on the empty database, and what follows signs in with the administrator it leaves.
test('from an empty installation to a requester who only sees their own tickets', async ({ page }) => {
  const requester = { username: 'sofia.solis', temporary: 'Temporal-1234', password: 'Propia-5678!' }
  const administratorTicket = 'El proyector de la sala no enciende'
  const requesterTicket = 'No imprime la impresora del segundo piso'

  // Initial setup, in four steps, from the server's own machine: no installation code is asked.
  await page.goto('/')
  await expect(page.getByRole('heading', { name: '¿Cómo se llama tu empresa?' })).toBeVisible()
  await page.getByLabel('Nombre de la empresa').fill(company)
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByLabel('Nombre', { exact: true }).fill(administrator.givenName)
  await page.getByLabel('Apellido paterno').fill(administrator.firstSurname)
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await expect(page.getByLabel('Código de instalación')).toHaveCount(0)
  await page.getByLabel('Usuario', { exact: true }).fill(administrator.username)
  await page.getByLabel('Contraseña', { exact: true }).fill(administrator.password)
  await page.getByLabel('Repetir contraseña').fill(administrator.password)
  await page.getByRole('button', { name: 'Siguiente' }).click()
  // The review: what was typed, and never the password.
  await expect(page.getByRole('heading', { name: 'Revisa antes de crear' })).toBeVisible()
  await expect(page.getByRole('main')).toContainText(company)
  await expect(page.getByRole('main')).toContainText(administrator.username)
  await expect(page.getByRole('main')).not.toContainText(administrator.password)
  await page.getByRole('button', { name: 'Crear empresa y entrar' }).click()

  const sections = page.getByRole('navigation', { name: 'Secciones' })
  await expect(sections.getByRole('link', { name: 'Usuarios' })).toBeVisible()

  // The ticket the requester must not see later.
  await raiseTicket(page, administratorTicket, 'Se queda con la luz en naranja.')

  // A role made to measure, that would see every ticket and raise none: here it is only created.
  await sections.getByRole('link', { name: 'Roles' }).click()
  await page.getByRole('link', { name: 'Nuevo rol' }).click()
  await page.getByLabel('Nombre', { exact: true }).fill('Consulta de tickets')
  await page.getByRole('group', { name: /: Ver$/ }).getByLabel('Todos').check()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('heading', { name: 'Consulta de tickets' })).toBeVisible()
  await page.getByRole('link', { name: 'Volver a la lista' }).click()
  await expect(page.getByRole('link', { name: 'Consulta de tickets' })).toBeVisible()

  // An account with the factory role of requester, in four steps.
  await sections.getByRole('link', { name: 'Usuarios' }).click()
  await page.getByRole('link', { name: 'Nuevo usuario' }).click()
  await page.getByLabel('Nombre', { exact: true }).fill('Sofía')
  await page.getByLabel('Apellido paterno').fill('Solís')
  await page.getByLabel('Usuario', { exact: true }).fill(requester.username)
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByLabel('Solicitante').check()
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByLabel('Contraseña temporal').fill(requester.temporary)
  await page.getByRole('button', { name: 'Siguiente' }).click()
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByRole('heading', { name: 'Cuenta creada' })).toBeVisible()

  // Leaving is in the menu of the account, behind its name in the top bar.
  await page.getByRole('button', { name: `${administrator.givenName} ${administrator.firstSurname}` }).click()
  await page.getByRole('menuitem', { name: 'Salir' }).click()

  // With the temporary password the only thing to do is change it.
  await signIn(page, requester.username, requester.temporary)
  await expect(page.getByText('Tu contraseña es temporal. Cámbiala para continuar.')).toBeVisible()
  await page.getByLabel('Contraseña actual').fill(requester.temporary)
  await page.getByLabel('Contraseña nueva', { exact: true }).fill(requester.password)
  await page.getByLabel('Repetir contraseña nueva').fill(requester.password)
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click()

  // A requester has no view of the core, and sees the tickets they raise and no one else's.
  await expect(sections).toBeVisible()
  await expect(sections.getByRole('link', { name: 'Usuarios' })).toHaveCount(0)
  await raiseTicket(page, requesterTicket, 'Desde ayer no sale nada por la bandeja 2.')
  await expect(page.getByRole('row')).toHaveCount(2)
  await expect(page.getByText(administratorTicket)).toHaveCount(0)
})

test('whoever asks without encryption gets no data', async ({ playwright, baseURL }) => {
  const plain = await playwright.request.newContext()
  // The server only speaks TLS on its one port: a plain request is cut, never answered.
  await expect(plain.get(baseURL!.replace('https://', 'http://') + '/api/session')).rejects.toThrow()
  await plain.dispose()
})
