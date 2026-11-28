// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect, type Page } from '@playwright/test'

// The installation the browser tests build on the empty database. Values of the tests only.
export const company = 'Acme'
export const administrator = { givenName: 'Ana', firstSurname: 'Admin', username: 'admin', password: 'Administra-2026!' }

/** Signs in from the entrance screen and waits for whatever comes after it. */
export async function signIn(page: Page, username: string, password: string) {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible()
  await page.getByLabel('Usuario', { exact: true }).fill(username)
  await page.getByLabel('Contraseña', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('heading', { name: 'Entrar' })).toBeHidden()
}

/** Raises a ticket from the list of tickets and waits to be back on the list with it on top. */
export async function raiseTicket(page: Page, title: string, description: string) {
  await page.goto('/#/itdesk.ticket')
  await page.locator('a[href="#/itdesk.ticket/new"]').first().click()
  await page.getByLabel('Título').fill(title)
  await page.getByLabel('Descripción').fill(description)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('row').nth(1)).toContainText(title)
}
