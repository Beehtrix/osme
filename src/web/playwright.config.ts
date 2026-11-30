// SPDX-License-Identifier: LGPL-3.0-or-later
import { defineConfig } from '@playwright/test'

const port = 5080

// End to end means the real server, with its real packages, on a real PostgreSQL (OSME_DB).
export default defineConfig({
  testDir: './e2e',
  // One installation for all the tests: access.spec.ts does the initial setup and the rest build on it.
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL: `https://localhost:${port}`,
    // The server's certificate is its own, self-signed.
    ignoreHTTPSErrors: true,
    // Set PLAYWRIGHT_CHROMIUM to use a browser already installed instead of Playwright's download.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined },
  },
  webServer: {
    // The tests start from an installation without a company: the database OSME_DB names is
    // emptied first, and everything in it is lost.
    command: 'dotnet run --project ../../tests/Osme.E2E.Reset && dotnet run --project ../Host',
    // The tool that empties the database does nothing without this: only these tests ask for it.
    env: { OSME_E2E_RESET: '1' },
    // The state answers without a session; everything else asks for one.
    url: `https://localhost:${port}/api/session`,
    ignoreHTTPSErrors: true,
    // Never a server that was already running: its database would not be empty.
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
