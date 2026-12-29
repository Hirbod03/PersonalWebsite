import { expect, test } from '@playwright/test'

const { step } = test

const heading = (page, name) => page.getByRole('heading', { name, exact: true })

test('an unknown address says so and links home', async ({ page }) => {
  await step('Open an address that doesn\'t exist', async () => {
    await page.goto('/no-such-page')
    await expect(heading(page, 'Page not found')).toBeVisible()
    await expect(page).toHaveTitle(/Page not found/)
    await expect(page.getByText('/no-such-page')).toBeVisible()
  })
  await step('Go to the home page', async () => {
    await page.getByRole('link', { name: 'Go to the home page' }).click()
    await expect(heading(page, 'Projects')).toBeVisible()
  })
})

test('a section that fails to load leaves the rest of the page alone', async ({ page }) => {
  await step('Open the home page without the file for Projects', async () => {
    await page.route('**/assets/Projects-*.js', route => route.abort())
    await page.goto('/')
  })
  await step('Projects says that it didn\'t load', async () => {
    await expect(page.getByRole('alert')).toContainText('Projects didn\'t load')
  })
  await step('Everything around it is still there', async () => {
    await expect(page.getByRole('button', { name: 'Run the test suite' })).toBeVisible()
    await expect(heading(page, 'Experience')).toBeVisible()
    await expect(page.getByRole('button', { name: "How it's built" })).toBeVisible()
  })
  await step('Reload with the file back, and Projects appears', async () => {
    await page.unroute('**/assets/Projects-*.js')
    await page.getByRole('button', { name: 'Reload the page' }).click()
    await expect(heading(page, 'Projects')).toBeVisible()
  })
})

test('the site works when the browser blocks storage', async ({ page }) => {
  await step('Open the home page with storage blocked', async () => {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Blocked', 'SecurityError') },
    }))
    await page.goto('/')
    await expect(heading(page, 'Projects')).toBeVisible()
  })
  await step('The theme still switches', async () => {
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('body')).toHaveAttribute('data-theme', 'dark')
  })
})
