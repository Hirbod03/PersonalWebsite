import { expect, test } from '@playwright/test'

const { step } = test

// The runner uses Math.random to decide whether its last test flakes, so pin it to pick the outcome
const openWithRandom = async (page, value) => {
  await page.addInitScript(random => { Math.random = () => random }, value)
  await page.goto('/')
}

test('suite passes, can run again and remembers the presses', async ({ page }) => {
  await step('Open the home page with no presses yet', async () => {
    await openWithRandom(page, 0.9)
    await expect(page.getByText('Waiting for a button press…')).toBeVisible()
    await expect(page.getByText('presses: 0')).toBeVisible()
  })
  await step('Press the button, and all 6 tests pass', async () => {
    await page.getByRole('button', { name: 'Run the test suite' }).click()
    await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
    await expect(page.getByText('6 passed')).toBeVisible()
    await expect(page.getByText('1 flaky')).toBeHidden()
    await expect(page.getByText('presses: 1')).toBeVisible()
  })
  await step('Press it again', async () => {
    await page.getByRole('button', { name: 'Run the test suite again' }).click()
    await expect(page.getByText('presses: 2')).toBeVisible()
    await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
  })
  await step('Reload, and the press count is remembered', async () => {
    await page.reload()
    await expect(page.getByText('presses: 2')).toBeVisible()
  })
})

test('a flaky run retries and still passes', async ({ page }) => {
  await step('Open the home page, set up for a flaky run', () => openWithRandom(page, 0.1))
  await step('Press the button, and the suite passes', async () => {
    await page.getByRole('button', { name: 'Run the test suite' }).click()
    await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
  })
  await step('The last test is marked as flaky and retried', async () => {
    await expect(page.getByText('1 flaky')).toBeVisible()
    await expect(page.getByText('retried', { exact: true })).toBeVisible()
  })
})

test('the button keeps keyboard focus through a run', async ({ page }) => {
  await step('Open the home page', () => openWithRandom(page, 0.9))
  await step('Run the suite with Enter', async () => {
    await page.getByRole('button', { name: 'Run the test suite' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByText('** TEST SUCCEEDED **')).toBeVisible()
  })
  await step('Press Enter again, and it runs again', async () => {
    await expect(page.getByRole('button', { name: 'Run the test suite again' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByText('presses: 2')).toBeVisible()
  })
})
