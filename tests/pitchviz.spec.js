import { expect, test } from '@playwright/test'

test('PitchViz opens from its project card and links back', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'PitchViz (live demo)' }).click()
  await expect(page).toHaveURL(/\/pitchviz/)
  await expect(page.getByRole('heading', { name: 'PitchViz', exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: /^Overlay of \d+ pitches to scale/ })).toBeVisible()

  await page.getByRole('link', { name: 'hirbod.site' }).click()
  await expect(page.getByRole('button', { name: 'Run the test suite' })).toBeVisible()
})
