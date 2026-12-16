import { test, expect } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.waitForSelector('body[data-scene="0"]')
})

test('the name appears once, with the web architect role and the language beside Contact', async ({
  page,
}) => {
  await expect(page.locator('h1')).toContainText('Thomas')
  await expect(page.locator('#home')).toContainText('Web architect')
  await expect(page.locator('.brand')).toBeHidden()
  await expect(page.locator('nav > a')).toHaveText([
    'Work',
    'Experiments',
    'Blog',
    'About',
    'Contact',
  ])
  await expect(page.locator('.contact + .languages a')).toHaveAccessibleName('Nederlands')
  await expect(page.locator('#stage')).toHaveAccessibleName(/ASCII planet/)
})

test('the arrows, keyboard and wordmark navigate the universe', async ({ page }) => {
  await page.locator('#next').click()
  await expect(page.locator('#projectTitle')).toHaveText('BMW Group')
  await expect(page.locator('.brand')).toContainText('Ansems.')
  await page.locator('#prev').click()
  await expect(page.locator('#home')).toBeVisible()
  await page.keyboard.press('End')
  await expect(page.locator('#number')).toHaveText('06')
  await page.locator('.brand').click()
  await expect(page.locator('#number')).toHaveText('01')
})

test('wheel flies once and scrolling the blog never moves the planet', async ({ page }) => {
  await page.mouse.wheel(0, 200)
  await expect(page.locator('#projectTitle')).toHaveText('BMW Group')
  await page.locator('nav a[href="/blog"]').click()
  await expect(page.locator('.entry')).toHaveCount(5)
  await page.mouse.move(260, 450)
  await page.mouse.wheel(0, 520)
  await expect.poll(() => page.locator('#reader').evaluate((el) => el.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('#reader')).toBeHidden()
  await expect(page.locator('#projectTitle')).toHaveText('BMW Group')
})

test('sound is opt-in and persists across pages', async ({ page }) => {
  const sound = page.locator('#sound')
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.contact').click()
  await expect(page.locator('.email')).toHaveAttribute('href', 'mailto:me@thomasansems.nl')
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
})

test('mobile menu leads to a translated project and has an accessible close', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#menu').click()
  await page.locator('nav .languages a').click()
  await expect(page.locator('#home')).toContainText('Webarchitect')
  await expect(page.locator('nav')).toBeHidden()
  await page.locator('#menu').click()
  await page.locator('nav a[href="/nl/projects"]').click()
  await expect(page.locator('#reader h1')).toHaveText('Projecten')
  await page.locator('details summary').first().click()
  await page.locator('details[open] .links a').first().click()
  await expect(page.locator('.story')).toBeVisible()
  await expect(page.locator('footer .close')).toHaveAccessibleName('Terug naar scène')
  await expect(page.locator('#sound')).toBeVisible()
  await expect(
    page.locator('#reader').evaluate((el) => el.scrollWidth <= el.clientWidth)
  ).resolves.toBeTruthy()
  await page.locator('footer .close').click()
  await expect(page.locator('#projectTitle')).toHaveText('BMW Group')
})

test('navigation and images keep accessible names', async ({ page }) => {
  await page.locator('nav a[href="/about"]').click()
  await expect(page.locator('.portrait img').first()).toBeVisible()
  await expect(page.locator('img:not([alt])')).toHaveCount(0)
  for (const a of await page.locator('a:visible').all()) await expect(a).toHaveAccessibleName(/\S/)
})
