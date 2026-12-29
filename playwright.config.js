import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // A retry in CI records a trace. A test that only passes on the retry is reported as flaky.
  retries: isCI ? 1 : 0,
  workers: isCI ? '100%' : undefined,
  // allure-playwright writes the raw results that `pnpm test:report` and CI turn into a report
  reporter: [['list'], ['allure-playwright'], ...(isCI ? [['github']] : [])],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    video: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Also makes the hero's test runner finish sooner
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // The closest Playwright gets to Safari
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  // Test the production build, which is what gets deployed
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
