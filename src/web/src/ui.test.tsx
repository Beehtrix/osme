// SPDX-License-Identifier: LGPL-3.0-or-later
import { act, render, waitFor } from '@testing-library/react'
import { type SVGProps, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, test, vi } from 'vitest'
import { DocumentIcon } from './ui'

// An icon set of one icon, which arrives only when the test lets it.
// The gate opens once and the icons already fetched live as long as this file: a second test here
// naming the same icon would find it arrived and prove nothing. It needs a gate and a name of its own.
const gate = vi.hoisted(() => {
  let open = () => {}
  const opened = new Promise<void>((done) => {
    open = done
  })
  return { open, opened }
})

vi.mock('lucide-react/dynamicIconImports', () => ({
  default: {
    'slow-icon': () => gate.opened.then(() => ({ default: (props: SVGProps<SVGSVGElement>) => <svg className="slow-icon" {...props} /> })),
  },
}))

/** Lets the icon arrive once what is next to it is on the page, before its effects run. */
function LetsTheIconArrive() {
  useLayoutEffect(() => gate.open(), [])
  return null
}

// What this guards: places that share the icons already fetched, where one that skips its own fetch
// because another is fetching must still hear the arrival. A place that always fetches for itself
// passes it too. It leans on React leaving the effects for later when nothing is wrapped in `act`:
// if that changed, the icon would arrive after the effects and this would pass without proving it.
test('an icon that arrives for one place reaches every place that names it, also one painted just before', async () => {
  // The first place asks for the icon, and it is on its way.
  const first = render(<DocumentIcon name="slow-icon" />)
  await act(async () => {
    await import('lucide-react/dynamicIconImports')
    await new Promise((done) => setTimeout(done))
  })
  expect(first.container.querySelector('svg')).toHaveClass('lucide-file-text')

  // The second place is painted without it, and the icon arrives before its effects run:
  // as a browser does it, not all at once as a test does.
  const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  const before = environment.IS_REACT_ACT_ENVIRONMENT
  environment.IS_REACT_ACT_ENVIRONMENT = false
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    root.render(
      <>
        <DocumentIcon name="slow-icon" />
        <LetsTheIconArrive />
      </>,
    )

    await waitFor(() => expect(first.container.querySelector('svg')).toHaveClass('slow-icon'))
    await waitFor(() => expect(host.querySelector('svg')).toHaveClass('slow-icon'))
  } finally {
    root.unmount()
    host.remove()
    environment.IS_REACT_ACT_ENVIRONMENT = before
  }
})
