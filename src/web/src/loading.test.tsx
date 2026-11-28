// SPDX-License-Identifier: LGPL-3.0-or-later
import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import { LOADING_DELAY_MS } from './loading'
import { frame, ok, record, request, serve } from './test-helpers'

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
  const session = held(ok({ state: 'signed_out' }))
  serve({ 'GET /api/session': session.answer })
  render(<App />)

  await pass(LOADING_DELAY_MS - 1)
  expect(screen.queryByRole('status')).not.toBeInTheDocument()

  await pass(1)
  const splash = screen.getByRole('status')
  expect(splash).toHaveClass('splash')
  expect(splash).toHaveTextContent('Cargando…')
  expect(within(splash).getByRole('img', { name: 'OSME' })).toBeInTheDocument()
  expect(splash.querySelector('.progress')).not.toBeNull()

  session.release()
  await pass(0)
  expect(screen.getByRole('heading', { name: 'Entrar' })).toBeInTheDocument()
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('a start that answers before the wait never shows the loading screen', async () => {
  serve({ 'GET /api/session': ok({ state: 'signed_out' }) })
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
