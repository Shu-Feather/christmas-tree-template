import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { createWishes } from './wishes-api.mjs'

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [viteSingleFile(), {
    name: 'shared-wishes',
    configureServer(server) {
      server.middlewares.use('/api/wishes', createWishes())
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/wishes', createWishes())
    },
  }],
})
