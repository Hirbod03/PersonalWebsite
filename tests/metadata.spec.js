import { expect, test } from '@playwright/test'

const { step } = test
const SITE = 'https://hirbod.site'

// Reads the HTML as sent, because link previews don't run the page
const readTags = async (request, path) => {
  const html = await (await request.get(path)).text()
  const find = pattern => html.match(pattern)?.[1]
  return {
    title: find(/<title>([^<]*)/),
    canonical: find(/<link rel="canonical" href="([^"]*)/),
    url: find(/<meta property="og:url" content="([^"]*)/),
    ogTitle: find(/<meta property="og:title" content="([^"]*)/),
    image: find(/<meta property="og:image" content="([^"]*)/),
  }
}

for (const { path, title } of [
  { path: '/', title: 'Hirbod | Quality Engineer' },
  { path: '/pitchviz', title: 'PitchViz | Compare pitch sizes to scale' },
]) {
  test(`${path} has its own link preview`, async ({ request }) => {
    const tags = await step(`Read the tags in ${path}`, () => readTags(request, path))
    await step('They describe this page', () =>
      expect(tags).toMatchObject({ title, ogTitle: title, canonical: SITE + path, url: SITE + path }))
    await step('The preview image exists and is 1200 by 630', async () => {
      const image = await (await request.get(tags.image.replace(SITE, ''))).body()
      // A PNG's size is at bytes 16 to 24
      expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630])
    })
    await step('The page is in the sitemap', async () => {
      expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${SITE}${path}</loc>`)
    })
  })
}
