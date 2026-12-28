import { expect, test } from '@playwright/test'

const { step } = test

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
      const { link, card } = parts(page)
      await step(`Open the home page at ${width}px, with the card closed`, async () => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto('/')
        await expect(link).toHaveAttribute('href', url)
        await expect(card).toBeHidden()
      })
      await step(`Hover over the ${label} button`, () => link.hover())
      await step(`The card shows ${username}`, async () => {
        await expect(card).toBeVisible()
        await expect(card.getByText(username, { exact: true })).toBeVisible()
      })
      await step('The whole card is on screen', () => expect(card).toBeInViewport({ ratio: 1 }))
    })
  }

  test(`${label} card opens on keyboard focus and closes with Escape`, async ({ page }) => {
    const { link, card } = parts(page)
    await step('Open the home page', () => page.goto('/'))
    await step(`Focus the ${label} button, and the card opens`, async () => {
      await link.focus()
      await expect(card).toBeVisible()
    })
    await step('Press Escape, and the card closes', async () => {
      await page.keyboard.press('Escape')
      await expect(card).toBeHidden()
    })
  })
}
