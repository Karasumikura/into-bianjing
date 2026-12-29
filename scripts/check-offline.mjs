import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { once } from 'node:events'

const channel = existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined
const browser = await chromium.launch({ channel })
const server = spawn(process.execPath, ['scripts/serve.mjs'], { windowsHide: true })
try {
  const [line] = await once(server.stdout, 'data')
  const url = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url)
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('heading', { name: /入画汴京/ }).waitFor()
  await page.locator('.bottom-nav').getByRole('link', { name: '长卷漫游' }).click()
  await page.locator('.scroll-stage').waitFor()
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.scroll-art-layer>img')].every(
      (img) => img.complete && img.naturalWidth > 0,
    ),
  )
  assert.equal(await page.locator('.scroll-art-layer>img').count(), 16)
  await page.goto(url + '#/story/h7')
  await page.getByText('写鉴赏笔记').click()
  await page.getByText(/使用演示账号/).click()
  await page.getByPlaceholder('输入笔记标题').fill('虹桥漫笔')
  await page.locator('textarea').fill('桥下一叶舟，桥上百种人。')
  await page.getByText('保存笔记').click()
  await page.locator('.note-title').waitFor()
  await page.reload()
  await page.getByText('虹桥漫笔').waitFor()
  await page.waitForTimeout(600)
  await page.screenshot({ path: 'test-results/offline-notes.png', fullPage: true })
  assert.deepEqual(errors, [])
  console.log('PASS: built app, 16 scroll tiles, sign-in and persistent notes work offline.')
} finally {
  server.kill()
  await browser.close()
}
