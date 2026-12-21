import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Keeps draft blog posts out of production bundles entirely, so their text
// can't be read from the site's JavaScript. In dev they load as normal.
function dropDraftPosts() {
  let isBuild = false
  return {
    name: 'drop-draft-posts',
    enforce: 'post',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    transform(code, id) {
      if (!isBuild || !/\/content\/blog\/[^/]+\.md\?raw$/.test(id)) return null
      // code is `export default "<file contents>"`
      const raw = JSON.parse(code.replace(/^export default /, '').replace(/;?\s*$/, ''))
      const frontmatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      const isDraft = frontmatter && /^draft:\s*true\s*$/m.test(frontmatter[1])
      return isDraft ? { code: 'export default ""', map: null } : null
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), dropDraftPosts()],
})
