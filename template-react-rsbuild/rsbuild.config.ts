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
    pluginTypedCSSModules(),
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
    meta: {
      'color-scheme': 'light dark',
    },
    tags: [
      {
        tag: 'script',
        head: true,
        append: true,
        children:
          'try{var s=localStorage.getItem("color-scheme");if(s==="light"||s==="dark"){document.querySelector(\'meta[name="color-scheme"]\')?.setAttribute("content",s)}}catch{}',
      },
    ],
  },
  server: {
    historyApiFallback: true,
  },
})
