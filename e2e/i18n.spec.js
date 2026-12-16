import { test, expect } from '@playwright/test'
test.use({ reducedMotion: 'reduce' })
const domain = 'https://www.thomasansems.nl'
const article = '/blog/clawdbot-gevaren'

test('switch languages while flying, reading a project and returning to its orbit', async ({
  page,
}) => {
  await page.goto('/#scene/ai-is-a-joke')
  await expect(page.locator('#projectTitle')).toHaveText('aiisajoke.com')
  await page.locator('.languages a').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl')
  await expect(page.locator('#description')).toContainText('kerstfilm')
  await page.locator('#story').click()
  await expect(page.locator('.story h1')).toHaveText('aiisajoke.com')
  await expect(page.locator('.story-copy h2')).toContainText('Je familie')
  await expect(page.locator('video track[default]')).toHaveAttribute('srclang', 'nl')
  await page.locator('.languages a').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.story h1')).toHaveText('aiisajoke.com')
  await expect(page.locator('.story-copy h2')).toContainText('Your family')
  await expect(page.locator('video track[default]')).toHaveAttribute('srclang', 'en')
  await page.locator('.close').click()
  await expect(page.locator('#projectTitle')).toHaveText('aiisajoke.com')
  await expect(page.locator('#story')).toBeVisible()
})

test('blog preserves the article, language and metadata without sending readers off-site', async ({
  page,
}) => {
  await page.goto('/nl/blog')
  await page.waitForSelector('body[data-scene]')
  await page.getByRole('searchbox').fill('gevaren')
  await expect(page.locator('.entry')).toHaveCount(1)
  await expect(page.locator('.entry')).toHaveAttribute('href', '/nl' + article)
  await page.locator('.entry').click()
  await expect(page.locator('h1')).toContainText('Gevaren van Clawdbot')
  await expect(page.locator('.prose')).toBeVisible()
  await page.locator('.languages a').click()
  await expect(page.locator('h1')).toContainText('Risks of Clawdbot')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', domain + article)
  await expect(page.locator('link[hreflang="nl"]')).toHaveAttribute(
    'href',
    domain + '/nl' + article
  )
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
  await page.locator('footer .close').click()
  await expect(page).toHaveURL(/\/blog$/)
  await expect(page.locator('.entry')).toHaveCount(5)
})

test('original article URLs deliver full HTML without JavaScript in either language', async ({
  request,
}) => {
  for (const locale of ['en', 'nl']) {
    for (const slug of [
      'clawdbot-gevaren',
      'clawdbot-onwerkelijk',
      'why-i-built-an-n8n-skill-for-openclaw',
    ]) {
      const path = (locale === 'nl' ? '/nl' : '') + '/blog/' + slug
      const response = await request.get(path)
      expect(response.status()).toBe(200)
      const html = await response.text()
      expect(html).toContain('<html lang="' + locale + '"')
      expect(html).toContain('rel="canonical" href="' + domain + path + '"')
      expect(html).toContain('"@type":"BlogPosting"')
      expect(html).toContain('class="prose"')
      expect(html.match(/<h1[ >]/g)).toHaveLength(1)
    }
  }
})

test('blog search spans both pages and topic pages retain their language', async ({ page }) => {
  await page.goto('/nl/blog')
  await page.waitForSelector('body[data-scene]')
  await page.getByRole('searchbox').fill('passion')
  await expect(page.locator('.entry')).toHaveAttribute('href', /passioin-into-purpose/)
  await page.getByRole('searchbox').fill('')
  await page.locator('.pagination a').click()
  await expect(page.locator('.entry')).toHaveCount(1)
  await page.locator('.journal-tools a').first().click()
  await page.locator('.topics a[href="/nl/tags/ai"]').click()
  await expect(page.locator('.entry')).toHaveCount(5)
  await page.locator('.languages a').click()
  await expect(page).toHaveURL(/\/tags\/ai$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('archived links resolve to the local overview in the requested language', async ({
  request,
}) => {
  for (const root of ['', '/nl']) {
    for (const [path, destination] of [
      ['/blog/from-bmw-engineer-to-platform-builder', '/blog'],
      ['/resume', '/about'],
      ['/blog/page/1', '/blog'],
      ['/tags/heysummon', '/tags'],
    ]) {
      const res = await request.get(root + path)
      expect(new URL(res.url()).pathname).toBe(root + destination)
      expect(res.status()).toBe(200)
    }
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 720 } })
  test('the mobile navigation and articles remain usable without the scene engine', async ({
    page,
  }) => {
    await page.goto('/nl')
    await expect(page.locator('#menu')).toBeHidden()
    await expect(page.locator('nav')).toBeVisible()
    await page.locator('nav a[href="/nl/blog"]').click()
    await expect(page.locator('.entry')).toHaveCount(5)
    await page.locator('.entry').first().click()
    await expect(page.locator('.prose')).toBeVisible()
    await expect(page.locator('h1')).toContainText('n8n')
  })
})
