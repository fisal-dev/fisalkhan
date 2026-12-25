import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// tells the script at the top of index.html what the 3D code files are called in this build,
// and puts that script before the style sheet so it does not have to wait for it
const early = (): Plugin => ({
  name: 'early-3d',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => {
      if (!bundle) return html
      const files = Object.values(bundle).filter((f) => f.type === 'chunk' && /^(three-core-vendor|stage|stops|TableApp)$/.test(f.name)).map((f) => '/' + f.fileName)
      const at = html.match(/ *<script>\s*\/\/ 3D only[\s\S]*?<\/script>\r?\n/)
      if (files.length < 3 || !at) throw new Error('early-3d: the 3D files or the script were not found')
      const script = at[0].replace('[/* 3D code */]', () => JSON.stringify(files))
      return html.replace(at[0], '').replace(/ *<script type="module"/, (m) => script + m)
    },
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), early()],
  server: {
    port: 8080
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core-vendor',
              test: /node_modules[\\/]three([\\/]|$)/,
              priority: 50,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom)/,
              priority: 20,
            },
            {
              name: 'vendor',
              test: /node_modules/,
              priority: 10,
            }
          ]
        }
      }
    }
  }
})

