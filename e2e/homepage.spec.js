import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('loads homepage successfully', async ({ page }) => {
    await page.goto('/')

    // Check that the page loads
    await expect(page).toHaveTitle(/Thomas Ansems/)
  })

  test('has visible navigation', async ({ page }) => {
    await page.goto('/')

    // Check navigation links exist (may be hidden on mobile, so check for existence)
    const nav = page.locator('nav')
    await expect(nav).toHaveCount(1)
  })

  test('footer lets visitors fly to BMW and back', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const footer = page.locator('footer')
    await expect(footer).toBeVisible()
    await footer.getByRole('button', { name: 'Next scene' }).click()
    await expect(page.locator('#projectTitle')).toHaveText('BMW Group')
    await footer.getByRole('button', { name: 'Previous scene' }).click()
    await expect(page.locator('#home')).toBeVisible()
  })

  test('sound starts muted and can be toggled', async ({ page }) => {
    await page.goto('/')
    const sound = page.getByRole('button', { name: 'Sound' })
    await expect(sound).toHaveAttribute('aria-pressed', 'false')
    await sound.click()
    await expect(sound).toHaveAttribute('aria-pressed', 'true')
    await sound.click()
    await expect(sound).toHaveAttribute('aria-pressed', 'false')
  })

  test('the original localized footer and theme switch still work', async ({ page }) => {
    await page.goto('/nl')
    await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()))
    const themeButton = page.getByRole('button', { name: 'Toggle Dark Mode' })
    await themeButton.click()
    await expect(page.locator('html')).toHaveAttribute('class', /dark|light/)
  })
})

test.describe('Navigation', () => {
  test('work shows images and links to the project archive', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Work' }).click()
    await expect(page.locator('details img')).toHaveCount(6)
    await page.getByRole('link', { name: 'All projects' }).click()
    await expect(page).toHaveURL(/\/projects$/)
  })

  test('HeySummon is last and links to the article', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#work')
    const project = page.locator('details').last()
    await expect(project.locator('summary')).toContainText('HeySummon')
    await project.locator('summary').click()
    const article = '/blog/from-bmw-engineer-to-platform-builder'
    await expect(project.getByRole('link')).toHaveAttribute('href', article)
    await project.getByRole('button', { name: 'Fly to project' }).click()
    await expect(page.locator('#projectTitle')).toHaveText('HeySummon')
    await expect(page.locator('#visit')).toHaveAttribute('href', article)
    await page.goto(article)
    await expect(
      page.getByText('HeySummon is now offline.', { exact: false }).first()
    ).toBeVisible()
  })

  test('can navigate to the contact panel', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Contact' }).click()
    await expect(page).toHaveURL(/#contact$/)
    await expect(page.locator('#content .email')).toHaveAttribute(
      'href',
      'mailto:me@thomasansems.nl'
    )
  })

  test('the Dutch language selector can return to the English scene', async ({ page }) => {
    await page.goto('/nl')
    await page.locator('header select').selectOption('en')
    await expect(page.locator('#stage')).toBeVisible()
  })

  test('logo/title links back to homepage', async ({ page }) => {
    await page.goto('/projects')

    // Click on home link (logo or title)
    const homeLink = page.getByRole('link', { name: /thomas/i }).first()
    await homeLink.click()

    await expect(page).toHaveURL('/')
    await expect(page.locator('#stage')).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  test('page has text content', async ({ page }) => {
    await page.goto('/')

    // Page should have meaningful text content
    const body = page.locator('body')
    const text = await body.textContent()
    expect(text.length).toBeGreaterThan(100)
  })

  test('images have alt text', async ({ page }) => {
    await page.goto('/')

    // Get all images
    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < count; i++) {
      const img = images.nth(i)
      const alt = await img.getAttribute('alt')
      // All images should have alt attribute (can be empty for decorative)
      expect(alt !== null).toBeTruthy()
    }
  })

  test('links have accessible names', async ({ page }) => {
    await page.goto('/')

    // Get all links
    const links = page.locator('a')
    const count = await links.count()

    for (let i = 0; i < Math.min(count, 20); i++) {
      // Check first 20 links
      const link = links.nth(i)
      const text = await link.textContent()
      const ariaLabel = await link.getAttribute('aria-label')

      // Link should have text content or aria-label
      expect(text?.trim() || ariaLabel).toBeTruthy()
    }
  })
})

test.describe('Responsive Design', () => {
  test('mobile navigation toggle works', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    // Look for mobile menu button
    const menuButton = page.locator('button').filter({ hasText: /menu/i }).first()
    const hamburgerButton = page.locator('button[aria-label*="menu"]').first()

    const mobileMenuBtn = (await menuButton.isVisible()) ? menuButton : hamburgerButton

    if (await mobileMenuBtn.isVisible()) {
      await mobileMenuBtn.click()

      // Navigation should become visible
      const mobileNav = page.locator('nav, [role="navigation"]')
      await expect(mobileNav.first()).toBeVisible()
    }
  })

  test('content is readable on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/')

    // Main content should be visible
    const main = page.locator('main').first()
    await expect(main).toBeVisible()

    // Check that content doesn't overflow
    const body = page.locator('body')
    const bodyWidth = await body.evaluate((el) => el.scrollWidth)
    expect(bodyWidth).toBeLessThanOrEqual(375)
  })
})
