import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PARTS } from '../src/sections/Projects/cafe.js'

const { step } = test

const dialog = page => page.getByRole('dialog', { name: 'Take the café apart' })

const openCafe = page => step('Open the café from the featured project', async () => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Take a screen apart' }).click()
  await expect(dialog(page)).toBeVisible()
})

test('every part of the café explains itself', async ({ page }) => {
  await openCafe(page)
  for (const { label, component, reason } of PARTS) {
    await step(`Inspect ${label}`, async () => {
      await dialog(page).getByRole('button', { name: `Inspect ${label}`, exact: true }).click()
      await expect(dialog(page).getByRole('heading', { name: component, exact: true })).toBeVisible()
      await expect(dialog(page).getByText(reason)).toBeVisible()
    })
  }
  await step('All of them are found', () =>
    expect(dialog(page).getByText(`You've identified all ${PARTS.length} parts`)).toBeVisible())
})

test('closing the café keeps what was found', async ({ page }) => {
  const progress = dialog(page).getByText(`1 of ${PARTS.length} found`)
  await step('Open the café from the keyboard', async () => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Take a screen apart' }).press('Enter')
    await expect(dialog(page)).toBeVisible()
  })
  await step('Find one part', async () => {
    await dialog(page).getByRole('button', { name: 'Inspect the title' }).click()
    await expect(progress).toBeVisible()
  })
  await step('Press Escape, and focus goes back to the button', async () => {
    await page.keyboard.press('Escape')
    await expect(dialog(page)).toBeHidden()
    await expect(page.getByRole('button', { name: 'Take a screen apart' })).toBeFocused()
  })
  await step('Open it again from the screenshot, and the part is still found', async () => {
    await page.getByText('Tap to take it apart').click()
    await expect(progress).toBeVisible()
  })
  await step('Click outside to close it', async () => {
    await page.mouse.click(5, 5)
    await expect(dialog(page)).toBeHidden()
  })
})

for (const theme of ['light', 'dark']) {
  test(`the café fits a small phone and has no accessibility problems in ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 })
    await page.emulateMedia({ colorScheme: theme })
    await openCafe(page)
    await step('Inspect the last part, which has to scroll into view', async () => {
      await dialog(page).getByRole('button', { name: 'Inspect the order button' }).click()
      await expect(dialog(page).getByRole('heading', { name: 'Button', exact: true })).toBeInViewport()
    })
    await step('Nothing is wider than the screen', async () => {
      const { scroll, client } = await dialog(page).evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }))
      expect(scroll).toBeLessThanOrEqual(client)
    })
    await step('axe finds nothing to report', async () => {
      const { violations } = await new AxeBuilder({ page })
        .include('dialog')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze()
      expect(violations.flatMap(({ id, nodes }) => nodes.map(node => `${id}: ${node.target}`))).toEqual([])
    })
  })
}
