// SPDX-License-Identifier: LGPL-3.0-or-later
import { expect, test } from 'vitest'
import { brokenPasswordRules } from './password-rules'
import examplesText from './password-rules.examples.json?raw'

const examples = JSON.parse(examplesText) as { password: string; broken: string[] }[]

// The server runs these same examples (PasswordTests): the two copies of the rules cannot drift apart unnoticed.
test.each(examples)('the interface judges $password as the server does', ({ password, broken }) => {
  expect(brokenPasswordRules(password)).toEqual(broken)
})

test('there are examples of every rule, kept and broken', () => {
  const codes = new Set(examples.flatMap((example) => example.broken))

  expect([...codes].sort()).toEqual(['missing_digit', 'missing_lowercase', 'missing_symbol', 'missing_uppercase', 'too_long', 'too_short'])
  expect(examples.some((example) => example.broken.length === 0)).toBe(true)
})
