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
