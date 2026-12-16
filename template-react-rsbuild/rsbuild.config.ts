import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss'

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  plugins: [
    pluginReact({
      reactCompiler: true,
    }),
    pluginTailwindcss(),
  ],
  html: {
    title: '__APP_NAME__',
    favicon: './public/favicon.png',
    template: './index.html',
  },
  server: {
    // Forward API calls to your local backend; change the target to match it.
    // SPA history fallback is built in (Rsbuild `server.htmlFallback` defaults to 'index').
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
