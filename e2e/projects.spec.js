import { test, expect } from '@playwright/test'
test.use({ reducedMotion: 'reduce' })
const scenes = ['bmw', 'ai-is-a-joke', 'centraal-beheer', 'bouwmij-janssen', 'vivafloors']

test('project list contains featured work and the illustrated archive', async ({ page }) => {
  await page.goto('/projects')
  await expect(page.locator('details[name=project]')).toHaveCount(5)
  await expect(page.locator('details[name=archive]')).toHaveCount(2)
  await expect(page.locator('summary img[alt]')).toHaveCount(7)
  await expect(page.locator('#content')).not.toContainText(/heysummon/i)
  for (const id of scenes) {
    await expect(page.locator('details a[href="/projects/' + id + '"]')).toHaveCount(1)
    await expect(page.locator('details a[href="/#scene/' + id + '"]')).toHaveCount(1)
  }
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    /Selected work/
  )
})

test('each orbit leads to its own story, the bottom close restores its scene', async ({ page }) => {
  test.setTimeout(60000)
  await page.goto('/')
  await page.waitForSelector('body[data-scene]')
  for (const id of scenes) {
    await page.locator('#next').click()
    await expect(page.locator('#story')).toHaveAttribute('href', '/projects/' + id)
    const name = await page.locator('#projectTitle').textContent()
    await page.locator('#story').click()
    const label = id === 'ai-is-a-joke' ? '.story h1' : '.story-label'
    await expect(page.locator(label)).toContainText(name)
    await expect(page.locator('.story-copy p').nth(1)).toBeVisible()
    await expect(page.locator('.story-copy a[target="_blank"]')).toHaveAttribute('href', /^https:/)
    await expect(page.locator('#next')).toHaveCount(0)
    await expect(page.locator('footer .close')).toHaveAttribute('href', '/#scene/' + id)
    await page.locator('footer .close').click()
    await expect(page.locator('#story')).toBeVisible()
    await expect(page.locator('#projectTitle')).toHaveText(name)
  }
  await page.locator('#next').click()
  await expect(page.locator('#home')).toBeVisible()
})

test('the new studio has a playable example, a Christmas maker and a current screenshot', async ({
  page,
}) => {
  await page.goto('/nl/projects/ai-is-a-joke')
  await expect(page.locator('.story')).toContainText('45 seconden')
  await expect(page.locator('.movie-link')).toHaveAttribute(
    'href',
    'https://aiisajoke.com/christmas-movie?lang=nl'
  )
  await expect(page.locator('.studio img')).toHaveAttribute('src', '/static/images/aiisajoke.jpg')
  const film = page.locator('video[controls]')
  await expect(film).toHaveAttribute('poster', /christmas.webp/)
  await expect(film).toHaveAttribute('src', '/static/media/nothing-special.mp4')
  await expect(film).toHaveJSProperty('muted', false)
  await expect(film.locator('track')).toHaveCount(2)
  await expect(page.locator('.story > .project-lead')).toContainText('2022')
  await expect(page.locator('.story-copy p').first()).toContainText('Mijn favoriet is de kerstfilm')
  await expect(page.locator('.story-copy a').first()).toHaveAttribute(
    'href',
    'https://aiisajoke.com/'
  )
  const box = await page.locator('footer .close').boundingBox()
  expect(box.y).toBeGreaterThan(page.viewportSize().height * 0.8)
})

test('original bookmarks and project story URLs are still usable', async ({ page }) => {
  await page.goto('/#work/vivafloors')
  await expect(page).toHaveURL(/\/projects\/vivafloors$/)
  await expect(page.locator('.story-label')).toContainText('Vivafloors')
  await page.keyboard.press('Escape')
  await expect(page.locator('#projectTitle')).toHaveText('Vivafloors')
})

test('original experiments remain playable from the gallery', async ({ page }) => {
  await page.goto('/experiment')
  await page.waitForSelector('body[data-scene]')
  const banana = page.locator('details').filter({ hasText: 'ASCII Banana' })
  await banana.locator('summary').click()
  await expect(banana.locator('a[target="_blank"]')).toHaveAttribute('href', /codesandbox/)
  await banana.locator('a').first().click()
  await expect(page.locator('#projectTitle')).toHaveText('aiisajoke.com')
})
