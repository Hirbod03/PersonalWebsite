import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { enabledSections } from '../src/sections.config.js'

const { step } = test

const expectSectionsLoaded = async page => {
  for (const { id } of enabledSections) {
    await expect(page.locator(`section#${id}`)).toBeVisible()
  }
}

test('loads without script errors', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await step('Open the home page', () => page.goto('/'))
  await step('Every enabled section loads', () => expectSectionsLoaded(page))
  await step('No script errors were thrown', () => expect(errors).toEqual([]))
})

// Follows sections.config.js, so turning a section on or off doesn't need a change here
for (const { id, label } of enabledSections) {
  test(`nav link goes to ${label}`, async ({ page }) => {
    await step('Open the home page', async () => {
      await page.goto('/')
      await expectSectionsLoaded(page)
    })
    if (id === 'hero') {
      await step('Scroll to the bottom, so that the link has to scroll back', () =>
        page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)))
    }
    await step(`Click ${label} in the navbar`, () =>
      page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: label, exact: true }).click())
    await step(`${label} scrolls into view`, async () => {
      await expect(page).toHaveURL(new RegExp(`#${id}$`))
      await expect(page.locator(`section#${id}`).getByRole('heading').first()).toBeInViewport()
    })
  })
}

test('a link to a section keeps it in view as the page loads', async ({ page }) => {
  await step('Open hirbod.site/#projects on a phone, with Experience slow to load', async () => {
    await page.route('**/assets/Experience-*.js', async route => {
      await new Promise(resolve => setTimeout(resolve, 800))
      await route.continue()
    })
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/#projects')
  })
  await step('Experience arrives above it, and Projects is still in view', async () => {
    await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeAttached()
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeInViewport()
  })
})

test('the navbar marks the section on screen', async ({ page }) => {
  const current = page.getByRole('navigation', { name: 'Main navigation' }).locator('[aria-current]')
  await step('Open the home page, which starts on the first section', async () => {
    await page.goto('/')
    await expectSectionsLoaded(page)
    await expect(current).toHaveText(enabledSections[0].label)
  })
  await step('Scroll to the last one', async () => {
    const { id, label } = enabledSections.at(-1)
    await page.locator(`section#${id}`).evaluate(el => el.scrollIntoView())
    await expect(current).toHaveText(label)
  })
})

test('skip link moves past the navbar', async ({ page }) => {
  const link = page.getByRole('link', { name: 'Skip to content' })
  await step('Open the home page, where the link is off screen', async () => {
    await page.goto('/')
    await expect(link).not.toBeInViewport()
  })
  await step('Focus the link, and it appears', async () => {
    await link.focus()
    await expect(link).toBeInViewport()
  })
  await step('Follow it to the main content', async () => {
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
  })
})

test('theme follows the device until someone picks one', async ({ page }) => {
  const body = page.locator('body')
  await step('Open the home page for the first time on a device in dark mode', async () => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await expect(body).toHaveAttribute('data-theme', 'dark')
  })
  await step('The device switches to light mode, and so does the next visit', async () => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.reload()
    await expect(body).toHaveAttribute('data-theme', 'light')
  })
  await step('Pick light, and it stays light when the device goes dark', async () => {
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await page.getByRole('button', { name: 'Switch to light mode' }).click()
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload()
    await expect(body).toHaveAttribute('data-theme', 'light')
  })
})

test('theme switches and is remembered', async ({ page }) => {
  const body = page.locator('body')
  const lightBackground = await step('Open the home page in the light theme', async () => {
    await page.goto('/')
    await expect(body).toHaveAttribute('data-theme', 'light')
    return body.evaluate(el => getComputedStyle(el).backgroundColor)
  })
  await step('Switch to dark mode', async () => {
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(body).toHaveAttribute('data-theme', 'dark')
    await expect(body).not.toHaveCSS('background-color', lightBackground)
  })
  await step('Reload, and it is still dark', async () => {
    await page.reload()
    await expect(body).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })
})

test('resume downloads as a PDF', async ({ page }) => {
  await step('Open the home page', () => page.goto('/'))
  const download = await step('Click Resume', async () => {
    const downloading = page.waitForEvent('download')
    await page.getByRole('link', { name: 'Download resume' }).click()
    return downloading
  })
  await step('The file is a PDF', async () => {
    expect(download.suggestedFilename()).toBe('Hirbod-Hosseini-Resume.pdf')
    const file = await readFile(await download.path())
    expect(file.subarray(0, 5).toString()).toBe('%PDF-')
  })
})

test('back to top button appears after the hero and returns to the top', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Back to top' })
  await step('Open the home page, where the button is hidden', async () => {
    await page.goto('/')
    await expectSectionsLoaded(page)
    await expect(button).toBeHidden()
  })
  await step('Scroll to the bottom and click the button', async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await button.click()
  })
  await step('The page is back at the top and the button is hidden', async () => {
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
    await expect(button).toBeHidden()
    // Or the next Tab would carry on from the bottom of the page
    await expect(page.getByRole('main')).toBeFocused()
  })
})
