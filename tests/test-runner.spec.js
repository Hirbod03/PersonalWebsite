import { expect, test } from '@playwright/test'

// The runner uses Math.random to decide whether its last test flakes, so pin it to pick the outcome
const openWithRandom = async (page, value) => {
  await page.addInitScript(random => { Math.random = () => random }, value)
  await page.goto('/')
}

test('suite passes, can run again and remembers the presses', async ({ page }) => {
  await openWithRandom(page, 0.9)
  await expect(page.getByText('Waiting for a button press…')).toBeVisible()
  await expect(page.getByText('presses: 0')).toBeVisible()

  await page.getByRole('button', { name: 'Run the test suite' }).click()
  await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
  await expect(page.getByText('6 passed')).toBeVisible()
  await expect(page.getByText('1 flaky')).toBeHidden()
  await expect(page.getByText('presses: 1')).toBeVisible()

  await page.getByRole('button', { name: 'Run the test suite again' }).click()
  await expect(page.getByText('presses: 2')).toBeVisible()
  await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()

  await page.reload()
  await expect(page.getByText('presses: 2')).toBeVisible()
})

test('a flaky run retries and still passes', async ({ page }) => {
  await openWithRandom(page, 0.1)
  await page.getByRole('button', { name: 'Run the test suite' }).click()
  await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
  await expect(page.getByText('1 flaky')).toBeVisible()
  await expect(page.getByText('retried', { exact: true })).toBeVisible()
})
