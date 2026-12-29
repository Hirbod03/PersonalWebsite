import { expect, test } from '@playwright/test'

const { step } = test

test('PitchViz opens from its project card and links back', async ({ page }) => {
  await step('Open PitchViz from its project card', async () => {
    await page.goto('/')
    await page.getByRole('link', { name: 'PitchViz (live demo)' }).click()
    await expect(page).toHaveURL(/\/pitchviz/)
  })
  await step('The pitches are drawn', async () => {
    await expect(page.getByRole('heading', { name: 'PitchViz', exact: true })).toBeVisible()
    await expect(page.getByRole('img', { name: /^Overlay of \d+ pitches to scale/ })).toBeVisible()
  })
  await step('Go back to the home page', async () => {
    await expect(page).toHaveTitle(/PitchViz/)
    await page.getByRole('link', { name: 'hirbod.site' }).click()
    await expect(page.getByRole('button', { name: 'Run the test suite' })).toBeVisible()
    await expect(page).toHaveTitle('Hirbod | Quality Engineer')
  })
})

test('a pitch can be pinned from the keyboard', async ({ page }) => {
  const pitch = page.getByRole('button', { name: /^Anfield 101 × 68 m/ })
  await step('Open PitchViz', () => page.goto('/pitchviz'))
  await step('Focus Anfield on the board and press Enter', async () => {
    await pitch.focus()
    await page.keyboard.press('Enter')
    await expect(pitch).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Pinned.')).toBeVisible()
  })
  await step('Press Enter again to release it', async () => {
    await page.keyboard.press('Enter')
    await expect(pitch).toHaveAttribute('aria-pressed', 'false')
  })
})

test('a shared link drops the pitches it can\'t draw', async ({ page }) => {
  await step('Open a link with one real pitch, repeated, and four impossible ones', () =>
    page.goto('/pitchviz?p=anfield,anfield,constructor,c:Flat:0x0,c:Typo:1.2.3x5,c:Huge:99999x1'))
  await step('Only the real one is on the board, once', async () => {
    await expect(page.getByRole('img', { name: 'Overlay of 1 pitches to scale: Anfield' })).toBeVisible()
    await expect(page.getByText('1/8')).toBeVisible()
  })
})

test('PitchViz only downloads when it is opened', async ({ page }) => {
  const downloads = []
  page.on('request', request => {
    if (/\/PitchViz-.*\.(js|css)$/.test(request.url())) downloads.push(request.url())
  })
  await step('Open the home page, which leaves PitchViz out', async () => {
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(downloads).toEqual([])
  })
  await step('Go straight to PitchViz, and it loads', async () => {
    await page.goto('/pitchviz')
    await expect(page.getByRole('heading', { name: 'PitchViz', exact: true })).toBeVisible()
    expect(downloads).not.toEqual([])
  })
})
