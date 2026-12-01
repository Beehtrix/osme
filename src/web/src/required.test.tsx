// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect, test } from 'vitest'
import { missingRequired } from './required'

test('blank is what the server trims to nothing: spaces of every kind and the control characters it takes for space', () => {
  const values = { spaces: ' \t\n\u00a0', controls: '\u0085\u001c\u001d\u001e\u001f', text: ' a ' }
  expect(missingRequired(['spaces', 'controls', 'text', 'absent'], values).map((error) => error.field)).toEqual(['spaces', 'controls', 'absent'])
})
