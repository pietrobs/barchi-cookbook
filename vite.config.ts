import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import commentsServer from './scripts/comments/server.ts'

export default defineConfig({
  plugins: [react(), commentsServer()],
  resolve: {
    alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5180 },
})
