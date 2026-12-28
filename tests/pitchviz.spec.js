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
