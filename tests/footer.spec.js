import { expect, test } from '@playwright/test'
import { enabledSections } from '../src/sections.config.js'

const { step } = test

const toggle = page => page.getByRole('button', { name: "How it's built" })
const row = (page, title) => page.getByRole('contentinfo').getByRole('listitem')
  .filter({ has: page.getByRole('heading', { name: title }) })

// The test suite row reads main's latest result from the dashboard, so answer for it here
const mockLatestRun = (page, response) => page.route('**/latest.json', route => route.fulfill(response))

test.beforeEach(({ page }) => mockLatestRun(page, { json: { status: 'passed', passed: 60, total: 60 } }))

test('footer links to the pages, profiles and resume', async ({ page }) => {
  const footer = page.getByRole('contentinfo')
  const link = name => footer.getByRole('link', { name, exact: true })
  await step('Open the home page', () => page.goto('/'))
  await step('The page links match the navbar, plus PitchViz', async () => {
    await expect(footer.getByRole('navigation').getByRole('link'))
      .toHaveText([...enabledSections.map(({ label }) => label), 'PitchViz'])
    await expect(link('PitchViz')).toHaveAttribute('href', '/pitchviz')
  })
  await step('The profiles and resume are the same as in the hero', async () => {
    for (const [name, heroName] of [['LinkedIn', 'LinkedIn profile'], ['GitHub', 'GitHub profile'], ['Resume (PDF)', 'Download resume']]) {
      const heroLink = page.locator('#hero').getByRole('link', { name: heroName })
      await expect(link(name)).toHaveAttribute('href', await heroLink.getAttribute('href'))
    }
  })
  await step('A page link scrolls back up to its section', async () => {
    await link('Experience').click()
    await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeInViewport()
  })
})

test('how it\'s built is closed until asked for, and every check passes', async ({ page }) => {
  await step('Open the home page, where the list is closed', async () => {
    await page.goto('/')
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'false')
    await expect(row(page, 'Layout')).toBeHidden()
  })
  await step('Open the list, and it scrolls into view', async () => {
    await toggle(page).click()
    await expect(row(page, 'Layout')).toBeInViewport()
  })
  await step('Every check passes', async () => {
    await expect(row(page, 'Layout')).toContainText('0 cut off at 1280px')
    await expect(row(page, 'Themes')).toContainText(/\d\.\d:1 contrast in light/)
    await expect(row(page, 'Weight')).toContainText(/[1-9]\d* kB of JavaScript/)
    await expect(row(page, 'Test suite')).toContainText('60 of 60 passed')
    await expect(page.getByRole('img', { name: 'Passed:' })).toHaveCount(4)
  })
  await step('Close it again', async () => {
    await toggle(page).click()
    await expect(row(page, 'Layout')).toBeHidden()
  })
})

test('the checks run again when the theme or window changes', async ({ page }) => {
  await step('Open the list', async () => {
    await page.goto('/')
    await toggle(page).click()
    await expect(row(page, 'Themes')).toContainText('in light')
  })
  await step('Switch to dark mode', async () => {
    const light = await row(page, 'Themes').getByText(/contrast/).textContent()
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(row(page, 'Themes')).toContainText('in dark')
    // The ratio itself has to change too, or it was measured before the theme was applied
    expect(parseFloat((await row(page, 'Themes').getByText(/contrast/).textContent()).slice(1)))
      .not.toBe(parseFloat(light.slice(1)))
  })
  await step('Narrow the window', async () => {
    await page.setViewportSize({ width: 390, height: 900 })
    await expect(row(page, 'Layout')).toContainText('0 cut off at 390px')
  })
})

test('the checks fail when the page is broken', async ({ page }) => {
  await step('Open the list with main failing', async () => {
    await mockLatestRun(page, { json: { status: 'failed', passed: 58, total: 60 } })
    await page.goto('/')
    await toggle(page).click()
    await expect(row(page, 'Test suite')).toContainText('58 of 60 passed')
    await expect(row(page, 'Test suite').getByRole('img', { name: 'Failed:' })).toBeVisible()
  })
  await step('Make a heading too wide and the body text too pale, then resize', async () => {
    await page.addStyleTag({ content: 'body { --muted: #c0c0c0 } #projects h1 { min-width: 3000px }' })
    await page.setViewportSize({ width: 1000, height: 900 })
  })
  await step('Both checks notice', async () => {
    await expect(row(page, 'Layout').getByRole('img', { name: 'Failed:' })).toBeVisible()
    await expect(row(page, 'Themes').getByRole('img', { name: 'Failed:' })).toBeVisible()
  })
})

test('the test suite row still links to the dashboard without a result', async ({ page }) => {
  await step('Open the list with the dashboard down', async () => {
    await mockLatestRun(page, { status: 404, body: 'Not found' })
    await page.goto('/')
    await toggle(page).click()
    await expect(row(page, 'Layout').getByRole('img', { name: 'Passed:' })).toBeVisible()
  })
  await step('The row has no result, but has the link', async () => {
    await expect(row(page, 'Test suite').getByRole('img')).toHaveCount(0)
    await expect(row(page, 'Test suite').getByRole('link', { name: 'dashboard' }))
      .toHaveAttribute('href', 'https://hirbod03.github.io/PersonalWebsite/')
  })
})

test('a link to #built opens the list and keeps it in view as the page loads', async ({ page }) => {
  await step('Open hirbod.site/#built on a phone, with Projects slow to load', async () => {
    await page.route('**/assets/Projects-*.js', async route => {
      await new Promise(resolve => setTimeout(resolve, 800))
      await route.continue()
    })
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/#built')
  })
  await step('The list is open before Projects arrives', async () => {
    await expect(toggle(page)).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toHaveCount(0)
  })
  await step('Projects arrives, and the list is still in view', async () => {
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeAttached()
    await expect(toggle(page)).toBeInViewport()
    await expect(row(page, 'Layout')).toBeInViewport()
  })
  await step('Scrolling away is left alone', async () => {
    await page.keyboard.press('Home')
    await expect(toggle(page)).not.toBeInViewport()
    await page.setViewportSize({ width: 420, height: 800 })
    await expect(row(page, 'Layout')).toContainText('at 420px')
    await expect(toggle(page)).not.toBeInViewport()
  })
})
