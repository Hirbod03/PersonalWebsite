import { expect, test } from '@playwright/test'

const { step } = test

const LETTER = { message: 'Hello & welcome', name: 'Ada', email: 'ada@example.com' }

const release = page => page.getByRole('button', { name: 'Release the pigeon' })

// Netlify handles the form once deployed, so answer for it here
const mockNetlify = async (page, status) => {
  const posts = []
  await page.route('**/__forms.html', route => {
    if (route.request().method() !== 'POST') return route.continue()
    posts.push(route.request())
    return route.fulfill({ status, contentType: 'text/html', body: '' })
  })
  return posts
}

const writeLetter = async page => {
  await page.goto('/#contact')
  await page.getByLabel('Dear Hirbod,').fill(LETTER.message)
  await page.getByLabel('Signed, your name').fill(LETTER.name)
  await page.getByLabel('Return address, your email').fill(LETTER.email)
}

test('a letter is sent with every field Netlify expects', async ({ page, request }) => {
  const posts = await mockNetlify(page, 200)
  await step('Write a letter and send it', async () => {
    await writeLetter(page)
    await release(page).click()
    await expect(page.getByRole('heading', { name: 'It landed, Ada.' })).toBeVisible()
  })
  await step('It was posted once, in the format Netlify reads', async () => {
    expect(posts).toHaveLength(1)
    expect(posts[0].headers()['content-type']).toContain('application/x-www-form-urlencoded')
    expect(Object.fromEntries(new URLSearchParams(posts[0].postData()))).toEqual({ 'form-name': 'contact', ...LETTER })
  })
  await step('The form that Netlify registers has the same fields', async () => {
    const html = await (await request.get('/__forms.html')).text()
    const form = await page.evaluate(source => {
      const found = new DOMParser().parseFromString(source, 'text/html').querySelector('form[data-netlify="true"]')
      return { name: found?.getAttribute('name'), fields: [...found?.elements ?? []].map(field => field.name) }
    }, html)
    expect(form.name).toBe('contact')
    expect(form.fields.sort()).toEqual(['email', 'form-name', 'message', 'name'])
  })
})

test('a letter that can\'t be delivered says so and is kept', async ({ page }) => {
  await mockNetlify(page, 404) // what Netlify answers when the form isn't registered
  await step('Write a letter and send it', async () => {
    await writeLetter(page)
    await release(page).click()
  })
  await step('The page says that it failed, and offers another way', async () => {
    const problem = page.getByRole('group', { name: 'Delivery problem' })
    await expect(problem).toBeVisible()
    await expect(problem.getByRole('link', { name: 'Message me on LinkedIn' })).toBeVisible()
    await expect(page.getByLabel('Dear Hirbod,')).toHaveValue(LETTER.message)
  })
  await step('Try again once it works, and it lands', async () => {
    await page.unroute('**/__forms.html')
    await mockNetlify(page, 200)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('heading', { name: 'It landed, Ada.' })).toBeVisible()
  })
})
