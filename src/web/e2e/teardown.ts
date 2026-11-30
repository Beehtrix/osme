// SPDX-License-Identifier: LGPL-3.0-or-later
import { rmSync } from 'node:fs'
import { serverOutput } from './server-output.ts'

/** What the server wrote holds a temporary password: it goes away even when no test read it. */
export default function teardown() {
  rmSync(serverOutput, { force: true })
}
