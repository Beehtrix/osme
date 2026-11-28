// SPDX-License-Identifier: LGPL-3.0-or-later

/**
 * The rules of a password, evaluated while it is typed. This is a copy of the rules of the server
 * (Osme.Core.Access.PasswordRules), which still decides when saving: both are held to the same
 * examples, in password-rules.examples.json.
 */
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128

/** Every rule the password breaks, with the codes and in the order the server uses. */
export function brokenPasswordRules(password: string): string[] {
  let length = 0
  let upper = false
  let lower = false
  let digit = false
  let symbol = false

  // Character by character, not by UTF-16 unit. Classes follow Unicode: anything that is neither
  // a letter nor a decimal digit (a space included) is a symbol.
  for (const character of password) {
    length++
    if (/\p{Lu}/u.test(character)) upper = true
    else if (/\p{Ll}/u.test(character)) lower = true
    else if (/\p{Nd}/u.test(character)) digit = true
    else if (!/[\p{L}\p{Nd}]/u.test(character)) symbol = true
  }

  const broken: string[] = []
  if (length < PASSWORD_MIN_LENGTH) broken.push('too_short')
  if (length > PASSWORD_MAX_LENGTH) broken.push('too_long')
  if (!upper) broken.push('missing_uppercase')
  if (!lower) broken.push('missing_lowercase')
  if (!digit) broken.push('missing_digit')
  if (!symbol) broken.push('missing_symbol')
  return broken
}
