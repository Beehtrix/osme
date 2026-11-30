// SPDX-License-Identifier: LGPL-3.0-or-later
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

// Only the clocks are faked, so a test can let time pass without waiting: timers stay real.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'performance'] })
})

afterEach(() => {
  cleanup()
  window.location.hash = ''
  window.localStorage.clear()
  vi.useRealTimers()
})
