// SPDX-License-Identifier: LGPL-3.0-or-later
import { defineConfig } from '@playwright/test'

const port = 5080

// End to end means the real server, with its real packages, on a real PostgreSQL (OSME_DB).
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: `https://localhost:${port}`,
    // The server's certificate is its own, self-signed.
    ignoreHTTPSErrors: true,
    // Set PLAYWRIGHT_CHROMIUM to use a browser already installed instead of Playwright's download.
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined },
  },
  webServer: {
    command: 'dotnet run --project ../Host',
    // The state answers without a session; everything else asks for one.
    url: `https://localhost:${port}/api/session`,
    ignoreHTTPSErrors: true,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
