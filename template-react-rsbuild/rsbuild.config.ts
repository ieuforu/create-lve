import { defineConfig } from '@rsbuild/core'
import { pluginReact } from '@rsbuild/plugin-react'
import { pluginTailwindcss } from '@rsbuild/plugin-tailwindcss'
import { pluginTypedCSSModules } from '@rsbuild/plugin-typed-css-modules'

// Docs: https://rsbuild.rs/config/
export default defineConfig({
  plugins: [
    pluginReact({
      reactCompiler: true,
    }),
    pluginTailwindcss(),
    pluginTypedCSSModules({ clean: true }),
  ],
  output: {
    cssModules: {
      exportLocalsConvention: 'camelCaseOnly',
      // Production: hash-only class names. Dev keeps Rsbuild's readable default.
      localIdentName: process.env.NODE_ENV === 'production' ? '[hash:base64:6]' : undefined,
    },
  },
  html: {
    title: '__APP_NAME__',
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
