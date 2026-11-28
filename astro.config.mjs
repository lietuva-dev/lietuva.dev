// @ts-check
import { defineConfig } from 'astro/config'

// Static output. `file` format writes /mcp/jar.html (not /mcp/jar/index.html), which is what
// GitHub Pages and the Worker's drop-trailing-slash handling both expect.
export default defineConfig({
  site: 'https://lietuva.dev',
  outDir: 'dist',
  build: { format: 'file', assets: '_assets' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  vite: { css: { modules: { localsConvention: 'camelCaseOnly' } } },
})
