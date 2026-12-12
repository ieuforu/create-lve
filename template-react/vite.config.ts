import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react({ compiler: true }),
  ],

  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        /*
          如果和后端路径不一致，则用下面的
          等价于 /api/users  →  http://localhost:3000/users
        */
        // rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },

  // Browser support is independent of TypeScript's target.
  build: { target: ['chrome123', 'edge123', 'firefox124', 'safari17.5', 'ios17.5'] },
})
