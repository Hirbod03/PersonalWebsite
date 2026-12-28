import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { enabledSections } from '../src/sections.config.js'

test('loads without script errors', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  for (const { id } of enabledSections) {
    await expect(page.locator(`section#${id}`)).toBeVisible()
  }
  expect(errors).toEqual([])
})

// Follows sections.config.js, so turning a section on or off doesn't need a change here
for (const { id, label } of enabledSections) {
  test(`nav link goes to ${label}`, async ({ page }) => {
    await page.goto('/')
    for (const section of enabledSections) {
      await expect(page.locator(`section#${section.id}`)).toBeVisible()
    }
    // Start away from the target, so that the link has to scroll
    if (id === 'hero') await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))

    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: label, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
    await expect(page.locator(`section#${id}`).getByRole('heading').first()).toBeInViewport()
  })
}

test('theme switches and is remembered', async ({ page }) => {
  await page.goto('/')
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-theme', 'light')
  const lightBackground = await body.evaluate(el => getComputedStyle(el).backgroundColor)

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(body).toHaveAttribute('data-theme', 'dark')
  await expect(body).not.toHaveCSS('background-color', lightBackground)

  await page.reload()
  await expect(body).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
})

test('resume downloads as a PDF', async ({ page }) => {
  await page.goto('/')
  const downloading = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download resume' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(/\.pdf$/)
  const file = await readFile(await download.path())
  expect(file.subarray(0, 5).toString()).toBe('%PDF-')
})

test('back to top button appears after the hero and returns to the top', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
  const button = page.getByRole('button', { name: 'Back to top' })
  await expect(button).toBeHidden()

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await button.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(button).toBeHidden()
})
