import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const baseURL = 'http://localhost:5173'
const channel = existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined
export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  workers: 1,
  reporter: 'list',
  use: { baseURL, browserName: 'chromium', channel, headless: true },
  webServer: {
    command: 'npm run dev -- --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60000,
  },
})
