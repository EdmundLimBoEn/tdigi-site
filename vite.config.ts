import { defineConfig } from 'vite'
import { page } from './src/page'

export default defineConfig({
  worker: { format: 'es' },
  plugins: [
    {
      name: 'prerender',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace('<!-- page -->', () => page),
      },
    },
  ],
  build: { rollupOptions: { input: ['index.html', '404.html'] } },
})
