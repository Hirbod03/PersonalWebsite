import { expect, test } from '@playwright/test'

const STACKED = [320, 390, 838, 899]
const TWO_COLUMN = [900, 1280]

const openAt = async (page, width) => {
  await page.setViewportSize({ width, height: 900 })
  await page.goto('/')
}

const intro = page => page.getByRole('heading', { name: /^Hirbod\s*Hosseini$/ }).locator('..')
const runner = page => page.getByRole('button', { name: 'Run the test suite' }).locator('../..')

for (const width of STACKED) {
  test(`hero intro is centred at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    await expect(intro(page)).toHaveCSS('text-align', 'center')

    // Polls because the text shifts slightly when the web fonts arrive
    await expect.poll(() => intro(page).evaluate(el => {
      const middle = document.documentElement.clientWidth / 2
      return [...el.children].map(child => {
        const { left, width } = child.getBoundingClientRect()
        return Math.abs(left + width / 2 - middle) <= 1 ? 'centred' : `${child.tagName} is off centre`
      })
    })).toEqual(Array(5).fill('centred'))

    const introBox = await intro(page).boundingBox()
    const runnerBox = await runner(page).boundingBox()
    expect(runnerBox.y).toBeGreaterThanOrEqual(introBox.y + introBox.height)
  })
}

for (const width of TWO_COLUMN) {
  test(`hero has two columns at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    const introBox = await intro(page).boundingBox()
    const runnerBox = await runner(page).boundingBox()
    expect(runnerBox.x).toBeGreaterThanOrEqual(introBox.x + introBox.width)
    await expect(intro(page)).toHaveCSS('text-align', 'start')
  })
}

for (const width of [...STACKED, ...TWO_COLUMN]) {
  test(`nothing is cut off at the sides at ${width}px`, async ({ page }) => {
    await openAt(page, width)
    // The lower sections load lazily
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()

    // The page hides sideways overflow, so its scroll width alone would miss clipped content
    await expect.poll(() => page.locator('main').evaluate(main => {
      const edge = document.documentElement.clientWidth
      return [...main.querySelectorAll('h1, h2, h3, p, li, a, button, img')]
        .filter(el => !el.closest('[aria-hidden="true"], [role="tooltip"]'))
        .filter(el => {
          const { left, right } = el.getBoundingClientRect()
          return left < -1 || right > edge + 1
        })
        .map(el => `${el.tagName}: ${el.textContent.trim().slice(0, 40)}`)
    })).toEqual([])
  })
}
