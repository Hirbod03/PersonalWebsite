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
    await page.getByRole('link', { name: 'hirbod.site' }).click()
    await expect(page.getByRole('button', { name: 'Run the test suite' })).toBeVisible()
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
