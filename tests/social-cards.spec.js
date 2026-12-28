import { expect, test } from '@playwright/test'

const SOCIALS = [
  { label: 'LinkedIn', username: 'hirbod03', url: 'https://www.linkedin.com/in/hirbod03/' },
  { label: 'GitHub', username: 'Hirbod03', url: 'https://github.com/Hirbod03' },
]

for (const { label, username, url } of SOCIALS) {
  const parts = page => ({
    link: page.getByRole('link', { name: `${label} profile` }),
    card: page.getByRole('tooltip').filter({ hasText: label }),
  })

  for (const width of [320, 838, 1280]) {
    test(`${label} card opens on hover and fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const { link, card } = parts(page)
      await expect(link).toHaveAttribute('href', url)
      await expect(card).toBeHidden()

      await link.hover()
      await expect(card).toBeVisible()
      await expect(card.getByText(username, { exact: true })).toBeVisible()
      await expect(card).toBeInViewport({ ratio: 1 })
    })
  }

  test(`${label} card opens on keyboard focus and closes with Escape`, async ({ page }) => {
    await page.goto('/')
    const { link, card } = parts(page)
    await link.focus()
    await expect(card).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(card).toBeHidden()
  })
}
