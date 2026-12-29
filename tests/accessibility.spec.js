import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const { step } = test

const PAGES = [
  { name: 'home page', path: '/', open: async page => {
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
    await page.getByRole('button', { name: "How it's built" }).click()
  } },
  { name: 'PitchViz', path: '/pitchviz' },
  { name: 'not found page', path: '/nope' },
]

for (const { name, path, open } of PAGES) {
  for (const theme of ['light', 'dark']) {
    // On a phone, where PitchViz's table has to scroll sideways
    test(`${name} has no accessibility problems in ${theme}`, async ({ page }) => {
      await step(`Open the ${name} in ${theme}`, async () => {
        await page.setViewportSize({ width: 390, height: 800 })
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await open?.(page)
      })
      await step('axe finds nothing to report', async () => {
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze()
        expect(violations.flatMap(({ id, nodes }) => nodes.map(node => `${id}: ${node.target}`))).toEqual([])
      })
    })
  }
}
