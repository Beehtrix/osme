// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect, test } from 'vitest'

// Everything the interface is made of, as text: the page, the styles, the code and the drawings.
const sources: Record<string, string> = {
  ...import.meta.glob('../index.html', { query: '?raw', import: 'default', eager: true }),
  ...import.meta.glob(['./**/*.{css,ts,tsx,svg}', '!./**/*.test.{ts,tsx}'], { query: '?raw', import: 'default', eager: true }),
}

// The name of the SVG format is an identifier, not an address anything is fetched from.
const NAMES = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xlink']

test('the interface asks nothing of a server other than its own installation', () => {
  expect(Object.keys(sources)).toEqual(expect.arrayContaining(['../index.html', './styles.css', './App.tsx', './brand/osme-logo-dark.svg']))

  const found = Object.entries(sources).flatMap(([file, text]) =>
    (text.match(/(?:https?:)?\/\/[\w-]+(?:\.[\w-]+)+[^\s"'`)]*/g) ?? []).filter((address) => !NAMES.includes(address)).map((address) => `${file}: ${address}`),
  )

  expect(found).toEqual([])
})

test('the typography is served by the installation, with its licence next to it', () => {
  const fonts = Object.keys(import.meta.glob('./fonts/*'))

  expect(fonts).toEqual(expect.arrayContaining(['./fonts/OFL.txt', './fonts/public-sans-latin-wght-normal.woff2', './fonts/public-sans-latin-ext-wght-normal.woff2']))
  expect(sources['./styles.css']).toContain("url('./fonts/public-sans-latin-wght-normal.woff2')")
})

test('the tab of the browser carries the icon of OSME, served by the installation', () => {
  const served = Object.keys(import.meta.glob('../public/*'))

  expect(sources['../index.html']).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />')
  expect(served).toContain('../public/favicon.svg')
})
