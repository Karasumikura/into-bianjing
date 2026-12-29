import { test, expect } from '@playwright/test'

const demo = (page) => page.getByText(/使用演示账号/).click()
test('filter URL, dynamic story, favorite, guard, notes and logout', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/#/explore')
  await page.getByText('高级筛选', { exact: false }).click()
  await page.getByPlaceholder('输入故事标题或内容').fill('虹桥')
  await page.locator('select').nth(0).selectOption('建筑')
  await page.locator('select').nth(1).selectOption('bridge')
  await page.getByText('查看结果').click()
  await expect(page.locator('.story-card')).toHaveCount(1)
  await page.reload()
  await expect(page.getByLabel('搜索故事')).toHaveValue('虹桥')
  await page.locator('.entry').first().click()
  await expect(page).toHaveURL(/story\/h7/)
  await page.getByText('收藏故事').click()
  await page.reload()
  await expect(page.getByText('取消收藏')).toBeVisible()
  await page.getByText('写鉴赏笔记').click()
  await expect(page).toHaveURL(/login\?redirect/)
  await demo(page)
  await expect(page.locator('.el-select')).toContainText('虹桥结构')
  await page.getByText('保存笔记').click()
  await expect(page.locator('.el-form-item__error')).toHaveCount(2)
  await page.getByPlaceholder('输入笔记标题').fill('木拱的弧线')
  await page.locator('textarea').fill('桥下留出的空间方便船只通航。')
  await page.getByText('保存笔记').click()
  await expect(page.locator('.note-title')).toHaveText('木拱的弧线')
  await page.reload()
  await page.getByText('编辑', { exact: true }).click()
  await page.locator('textarea').fill('桥的弧线也引导了视线。')
  await page.getByText('保存笔记').click()
  await page.locator('.note-title').click()
  await expect(page).toHaveURL(/notes\/[\w-]+$/)
  await page.reload()
  await expect(page.locator('.note-body')).toContainText('引导了视线')
  await page.getByText('删除', { exact: true }).click()
  await page.getByText('确认删除').click()
  await expect(page.locator('.note-title')).toHaveCount(0)
  await page.getByLabel('个人中心').click()
  await page.getByText('退出登录').click()
  await page.goto('/#/profile')
  await expect(page).toHaveURL(/login\?redirect/)
  await page.goto('/#/stats')
  await page.getByRole('button', { name: '建筑', exact: true }).click()
  await expect(page.locator('.donut')).toHaveText('25%')
  await page.screenshot({ path: 'test-results/stats.png' })
  expect(errors).toEqual([])
})

test('nickname isolation, page size, tabs and search', async ({ page }) => {
  await page.goto('/#/settings')
  await page.locator('select').last().selectOption('3')
  await page.getByText('查看笔记').click()
  await demo(page)
  for (let i = 1; i <= 4; i++) {
    await page.goto('/#/notes/new?story=h' + i)
    await page.getByPlaceholder('输入笔记标题').fill('手记第' + i + '篇')
    await page.locator('textarea').fill('沿河两岸的观察与思考')
    await page.getByText('保存笔记').click()
    await expect(page.locator('.note-title').first()).toHaveText('手记第' + i + '篇')
  }
  await page.reload()
  await expect(page.locator('.note-title')).toHaveCount(3)
  await page.locator('.btn-next').click()
  await expect(page.locator('.note-title')).toHaveCount(1)
  await page.getByRole('tab', { name: '人物' }).click()
  await expect(page.locator('.note-title')).toHaveCount(2)
  await page.getByPlaceholder('搜索标题、故事或正文').fill('第4')
  await page.reload()
  await expect(page.locator('.note-title')).toHaveText('手记第4篇')
  await page.goto('/#/profile')
  await page.getByText('退出登录').click()
  await page.goto('/#/notes')
  await page.getByText('注册新昵称').click()
  await page.getByPlaceholder('输入 2 至 12 个字符').fill('虹桥过客')
  await page.getByText('注册并登录').click()
  await expect(page.locator('.el-table')).toContainText('暂无符合条件的笔记')
})
test('new views fit tablet and phone, invalid paths have a return link', async ({ page }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/#/login')
  await demo(page)
  for (const width of [768, 390, 320]) {
    await page.setViewportSize({ width, height: 880 })
    for (const path of [
      'profile',
      'notes',
      'notes/new',
      'notes/categories',
      'about',
      'stats',
      'search',
      'story/h7',
      'settings',
      'explore',
      'collection',
      'quests',
    ]) {
      await page.goto('/#/' + path)
      await page.locator('main').waitFor()
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect.soft(overflow, width + ' ' + path).toBeLessThanOrEqual(1)
    }
  }
  for (const path of ['bad/path', 'story/unknown', 'notes/unknown/edit']) {
    await page.goto('/#/' + path)
    await page.getByText('返回首页').click()
    await expect(page.locator('.hero')).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('home ripple, full scroll and returning to a detail', async ({ page }) => {
  await page.addInitScript(() => {
    const ellipse = CanvasRenderingContext2D.prototype.ellipse
    window.rings = []
    CanvasRenderingContext2D.prototype.ellipse = function (...args) {
      if (this.canvas.closest('.hero')) window.rings.push(args.slice(0, 3))
      return ellipse.apply(this, args)
    }
  })
  await page.goto('/')
  await page.locator('.hero').hover({ position: { x: 630, y: 158 } })
  await expect.poll(() => page.evaluate(() => window.rings.some((r) => r[2] > 6))).toBeTruthy()
  await page.getByText('查看全卷').click()
  const overview = page.locator('.full-painting img')
  await overview.evaluate((el) => el.decode())
  const rect = await overview.boundingBox()
  expect(rect.width / rect.height).toBeCloseTo(21.34, 0)
  await page.mouse.click(rect.x + rect.width * 0.18, rect.y + rect.height / 2)
  await expect(page.locator('.chapter-tabs .active')).toContainText('城门')
  await page.getByRole('button', { name: '全卷', exact: true }).click()
  await page.getByRole('button', { name: '返回局部' }).click()
  await expect(page.locator('.scroll-stage')).toBeVisible()
  await page.goto('/#/')
  await page.getByRole('button', { name: '自动导览', exact: true }).click()
  await expect(page.locator('.tour-bar')).toBeVisible()
})
