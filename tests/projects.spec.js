import { expect, test } from '@playwright/test'

const { step } = test

const row = page => page.getByRole('region', { name: 'Screenshots of SomeView' })
const scrolled = page => row(page).evaluate(el => el.scrollLeft)

for (const theme of ['light', 'dark']) {
  test(`every screenshot of the featured project loads in ${theme}`, async ({ page }) => {
    await step(`Open the home page in ${theme}`, async () => {
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('/')
      await expect(row(page)).toBeVisible()
    })
    for (const image of await row(page).getByRole('img').all()) {
      await step(`Scroll to: ${await image.getAttribute('alt')}`, async () => {
        await image.scrollIntoViewIfNeeded()
        await expect(image).toHaveAttribute('src', new RegExp(`-${theme}\\.webp$`))
        await expect.poll(() => image.evaluate(el => el.naturalWidth)).toBeGreaterThan(0)
      })
    }
  })
}

test('the screenshots scroll with the arrows and the keyboard, inside the page', async ({ page }) => {
  const arrows = row(page).locator('..').locator('button')
  await step('Open the home page, where only the arrow forward shows', async () => {
    await page.goto('/')
    await expect(arrows.first()).toBeHidden()
    await expect(arrows.last()).toBeVisible()
  })
  await step('Click it until the end, where it goes away', async () => {
    await expect(async () => {
      if (await arrows.last().isVisible()) await arrows.last().click({ timeout: 500 })
      await expect(arrows.last()).toBeHidden({ timeout: 200 })
    }).toPass()
    await expect(row(page).getByRole('img').last()).toBeInViewport({ ratio: 0.3 })
  })
  await step('Go back with the keyboard', async () => {
    const end = await scrolled(page)
    await row(page).focus()
    await page.keyboard.press('ArrowLeft')
    await expect.poll(() => scrolled(page)).toBeLessThan(end)
  })
  await step('The row itself stays inside the page', async () => {
    const { x, width } = await row(page).boundingBox()
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x + width).toBeLessThanOrEqual(page.viewportSize().width)
  })
})
