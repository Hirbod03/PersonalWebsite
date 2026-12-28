import { expect, test } from '@playwright/test'

const { step } = test

const STACKED = [320, 390, 838, 899]
const TWO_COLUMN = [900, 1280]

const openAt = (page, width) => step(`Open the home page at ${width}px`, async () => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/')
})

const intro = page => page.getByRole('heading', { name: /^Hirbod\s*Hosseini$/ }).locator('..')
const runner = page => page.getByRole('button', { name: 'Run the test suite' }).locator('../..')

for (const width of STACKED) {
  test(`hero intro is centred at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    await step('The photo, name, tagline, description and buttons are centred', async () => {
      await expect(intro(page)).toHaveCSS('text-align', 'center')
      // Polls because the text shifts slightly when the web fonts arrive
      await expect.poll(() => intro(page).evaluate(el => {
        const middle = document.documentElement.clientWidth / 2
        return [...el.children].map(child => {
          const { left, width } = child.getBoundingClientRect()
          return Math.abs(left + width / 2 - middle) <= 1 ? 'centred' : `${child.tagName} is off centre`
        })
      })).toEqual(Array(5).fill('centred'))
    })
    await step('The test window is below the intro', async () => {
      const introBox = await intro(page).boundingBox()
      const runnerBox = await runner(page).boundingBox()
      expect(runnerBox.y).toBeGreaterThanOrEqual(introBox.y + introBox.height)
    })
  })
}

for (const width of TWO_COLUMN) {
  test(`hero has two columns at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    await step('The test window is beside the intro', async () => {
      const introBox = await intro(page).boundingBox()
      const runnerBox = await runner(page).boundingBox()
      expect(runnerBox.x).toBeGreaterThanOrEqual(introBox.x + introBox.width)
    })
    await step('The intro is left aligned', () => expect(intro(page)).toHaveCSS('text-align', 'start'))
  })
}

for (const width of [...STACKED, ...TWO_COLUMN]) {
  test(`nothing is cut off at the sides at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    await step('The lower sections load', () =>
      expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible())
    await step('All text, links, buttons and images are inside the page', () =>
      // The page hides sideways overflow, so its scroll width alone would miss clipped content
      expect.poll(() => page.locator('main').evaluate(main => {
        const edge = document.documentElement.clientWidth
        return [...main.querySelectorAll('h1, h2, h3, p, li, a, button, img')]
          .filter(el => !el.closest('[aria-hidden="true"], [role="tooltip"]'))
          .filter(el => {
            const { left, right } = el.getBoundingClientRect()
            return left < -1 || right > edge + 1
          })
          .map(el => `${el.tagName}: ${el.textContent.trim().slice(0, 40)}`)
      })).toEqual([]))
  })
}
