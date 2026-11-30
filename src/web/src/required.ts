// SPDX-License-Identifier: LGPL-3.0-or-later
import type { FieldError } from './api'

// What must be filled is asked for before anything is sent (decision 0033). The server still
// rejects what comes empty: this only says it sooner and in its place.

const REQUIRED = 'required'
const isBlank = (value: string | undefined) => (value ?? '').trim() === ''

/** Of what must be filled, what was left empty or with spaces only, as the rejections the server would give. */
export function missingRequired(required: readonly string[], values: Record<string, string>): FieldError[] {
  return required.filter((name) => isBlank(values[name])).map((field) => ({ field, code: REQUIRED }))
}

/** A field asked to be filled stops saying so as soon as it has something; every other rejection stays. */
export function standing(errors: FieldError[], value: string): FieldError[] {
  return errors.filter((error) => error.code !== REQUIRED || isBlank(value))
}

/** True when all that is marked is what was left empty: filling it settles the form. */
export function onlyMissing(errors: FieldError[]): boolean {
  return errors.every((error) => error.code === REQUIRED)
}

export function focusField(within: ParentNode | null, field: string) {
  within?.querySelector<HTMLElement>(`[name="${CSS.escape(field)}"]`)?.focus()
}
