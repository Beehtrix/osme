// SPDX-License-Identifier: LGPL-3.0-or-later
import { readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Where the server the browser tests start leaves what it writes to its console: next to the
 * tests, ignored by git, and readable only by whoever runs them (the command that writes it
 * sets the mask). It holds the temporary password of a test installation.
 */
export const serverOutputName = 'e2e/.server-output.log'
export const serverOutput = join(import.meta.dirname, '..', serverOutputName)

/**
 * The temporary password of the system account, as the server wrote it once to its console.
 * Read once: the file is deleted with it.
 */
export function takeTemporarySystemPassword(): string {
  const found = /temporary password of the system account[^\n]*: ([A-Za-z2-9]{5}(?:-[A-Za-z2-9]{5}){3})/.exec(readFileSync(serverOutput, 'utf8'))
  rmSync(serverOutput)
  if (!found) throw new Error(`The server wrote no temporary password to ${serverOutput}.`)
  return found[1]!
}
