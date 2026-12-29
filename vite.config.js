import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { DESCRIPTION, TITLE } from './src/pages/PitchViz/meta.js'

const SITE = 'https://hirbod.site'

// The tags in index.html that are about the page rather than the site, as PitchViz needs them
const PITCHVIZ_TAGS = {
  'description': DESCRIPTION,
  'og:url': `${SITE}/pitchviz`,
  'og:title': TITLE,
  'og:description': DESCRIPTION,
  'og:image': `${SITE}/assets/social-pitchviz.png`,
  'og:image:alt': 'PitchViz: a football pitch with an American football field, an ice rink and two courts drawn over it to scale',
  'twitter:title': TITLE,
  'twitter:description': DESCRIPTION,
  'twitter:image': `${SITE}/assets/social-pitchviz.png`,
}

// Link previews and most search engines read a page's HTML without running it. PitchViz comes from the
// same app as the home page, so without this, every shared comparison would preview as the home page.
const pitchVizPage = () => ({
  name: 'pitchviz-page',
  apply: 'build',
  enforce: 'post', // once Vite has written index.html
  generateBundle(_, bundle) {
    let html = bundle['index.html'].source
    const swap = (pattern, value) => {
      if (!pattern.test(html)) this.error(`pitchviz.html: nothing in index.html matches ${pattern}`)
      html = html.replace(pattern, value)
    }
    swap(/(?<=<title>)[^<]*/, TITLE)
    swap(/(?<=<link rel="canonical" href=")[^"]*/, `${SITE}/pitchviz`)
    swap(/\s*<link rel="preload" as="image"[^>]*>/, '') // the portrait isn't on this page
    for (const [name, value] of Object.entries(PITCHVIZ_TAGS)) {
      swap(new RegExp(`(?<=<meta (?:name|property)="${name}" content=")[^"]*`), value)
    }
    this.emitFile({ type: 'asset', fileName: 'pitchviz.html', source: html })
  },
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), pitchVizPage()],
})
