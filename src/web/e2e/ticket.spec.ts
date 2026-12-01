// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect } from '@playwright/test'
import { administrator, REQUIRED, sentToServer, signIn, test } from './support.ts'

// The administrator is the one access.spec.ts leaves after the initial setup.
test.beforeEach(async ({ page }) => {
  await signIn(page, administrator.username, administrator.password)
  // Once inside, the application takes itself to its first screen: wait for that before going anywhere.
  await expect(page).toHaveURL(/#\/itdesk\.ticket$/)
})

test('a ticket raised in the browser shows up on top of the list', async ({ page }) => {
  const title = `No imprime la impresora ${Date.now()}`

  await page.goto('/#/itdesk.ticket')
  // The list goes by the plural the module declares.
  await expect(page.getByRole('heading', { name: 'Tickets', exact: true })).toBeVisible()
  await page.locator('a[href="#/itdesk.ticket/new"]').first().click()

  await page.getByLabel('Título').fill(title)
  await page.getByLabel('Descripción').fill('Desde ayer no sale nada por la bandeja 2.')
  await page.getByRole('button', { name: 'Guardar' }).click()

  const firstRow = page.getByRole('row').nth(1)
  await expect(firstRow).toContainText(title)
  await expect(firstRow).toContainText('Normal')
  await expect(firstRow.locator('time')).toBeVisible()

  await firstRow.getByRole('link', { name: title }).click()
  await expect(page.getByText('Desde ayer no sale nada por la bandeja 2.')).toBeVisible()
})

test('a ticket without a title is not saved and the title is marked as required', async ({ page }) => {
  await page.goto('/#/itdesk.ticket/new')
  await page.getByLabel('Descripción').fill('Desde ayer no sale nada por la bandeja 2.')
  const sent = sentToServer(page)

  await page.getByRole('button', { name: 'Guardar' }).click()

  // The form holds it back (decision 0033): the title is marked, the cursor goes to it and nothing travels.
  await expect(page.getByLabel('Título')).toHaveAccessibleDescription(REQUIRED)
  await expect(page.getByLabel('Título')).toBeFocused()
  await expect(page).toHaveURL(/#\/itdesk\.ticket\/new$/)
  await expect(page.getByLabel('Descripción')).toHaveValue('Desde ayer no sale nada por la bandeja 2.')
  expect(sent).toEqual([])
})
