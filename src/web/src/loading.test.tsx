// SPDX-License-Identifier: LGPL-3.0-or-later
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import { LOADING_DELAY_MS } from './loading'
import { frame, ok, record, request, serve, signedOut } from './test-helpers'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

/** An answer that arrives when the test says so. */
function held<T>(answer: T) {
  let release = () => {}
  const waiting = new Promise<T>((resolve) => (release = () => resolve(answer)))
  return { answer: () => waiting, release }
}

test('a slow start shows the whole screen with the logo and the bar, and only after the wait', async () => {
  const session = held(ok(signedOut))
  serve({ 'GET /api/session': session.answer })
  render(<App />)

  await pass(LOADING_DELAY_MS - 1)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()

  await pass(1)
  const splash = screen.getByRole('status')
  expect(splash).toHaveClass('splash')
  expect(splash).toHaveTextContent('Cargando…')
  expect(within(splash).getByRole('img', { name: 'OSME IT Desk' })).toHaveAttribute('src', '/api/packages/itdesk/logo-dark')
  expect(splash.querySelector('.progress')).not.toBeNull()
  expect(within(splash).getByText('OSME · LGPL-3.0-or-later')).toBeInTheDocument()

  // A module without a logo: the one of OSME takes its place.
  fireEvent.error(within(splash).getByRole('img'))
  expect(within(splash).getByRole('img', { name: 'OSME' })).not.toHaveAttribute('src', expect.stringContaining('/api/'))

  session.release()
  await pass(0)
  expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('a start that answers before the wait never shows the loading screen', async () => {
  serve({ 'GET /api/session': ok(signedOut) })
  render(<App />)

  await pass(0)
  expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  await pass(LOADING_DELAY_MS * 2)
  expect(document.querySelector('.splash')).toBeNull()
})

test('a slow screen shows the same bar where its content will be, inside the frame', async () => {
  const list = held(ok([record('1', 'Only')]))
  serve({ ...frame(), 'GET /api/meta/sample.request': ok(request), 'GET /api/docs/sample.request': list.answer })
  window.location.hash = '#/sample.request'
  render(<App />)

  // The frame arrives at once; the wait counts from the moment the screen starts asking.
  await pass(0)
  await pass(0)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
  await pass(LOADING_DELAY_MS)
  const loading = screen.getByRole('status')
  expect(loading).toHaveClass('loading')
  expect(loading).toHaveTextContent('Cargando…')
  expect(screen.getByRole('main')).toContainElement(loading)
  expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument()

  list.release()
  await pass(0)
  expect(screen.getByRole('cell', { name: 'Only' })).toBeInTheDocument()
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('the loading screens are drawn: the stylesheet lays out the whole screen, the bar and its movement', async () => {
  vi.useRealTimers()
  const styles = (await import('./styles.css?raw')).default

  for (const rule of ['.splash {', '.progress {', '.progress::before {', '.loading {', '@keyframes progress-travel']) {
    expect(styles).toContain(rule)
  }
  expect(styles).toMatch(/\.splash \{[^}]*min-height: 100vh;[^}]*background: var\(--petrol\);/)
  // With less movement asked from the system the bar does not travel, but it is never still: it beats where it is.
  const calm = styles.slice(styles.indexOf('@media (prefers-reduced-motion: reduce)'))
  expect(calm).toMatch(/\.progress::before \{[^}]*animation: progress-beat [^;]*infinite[^;]*;/)
  expect(calm).not.toMatch(/\.progress::before \{[^}]*animation: none;/)
  expect(styles).toMatch(/@keyframes progress-beat \{[^@]*opacity:/)
  expect(styles.match(/@keyframes progress-beat \{[\s\S]*?\n\}/)![0]).not.toContain('transform')
  // What comes in fades instead of rising, and nothing slides.
  expect(calm).toMatch(/animation-name: fade;/)
  expect(styles.match(/@keyframes fade \{[\s\S]*?\n\}/)![0]).not.toContain('transform')
  expect(calm).toMatch(/\.sidebar[^{]*\{[^}]*transition: none;/)
})
