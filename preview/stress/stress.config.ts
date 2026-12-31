import { defineConfig } from '@playwright/test'

const home = process.env.STRESS_FIREFOX_HOME
export default defineConfig({
  testDir: './e2e/stress',
  workers: 3,
  retries: 0,
  reporter: 'list',
  use: { baseURL: process.env.STRESS_ORIGIN },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        launchOptions: home ? { env: { ...process.env, HOME: home, CFFIXED_USER_HOME: home } } : {},
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
