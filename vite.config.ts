import { problems } from './src/data/problems'
import { runner } from './scripts/runner'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
export default defineConfig({
  define: { __PRACTICE_COUNT__: String(problems.length) },
  plugins: [
    react(),
    runner(),
    {
      name: 'preview-bundled-routes',
      configurePreviewServer(server) {
        const dir = resolve(server.config.root, server.config.build.outDir)
        server.middlewares.use((req, res, next) => {
          const pathname = req.url?.split('?')[0] || '/'
          if (/^\/[\w/-]*$/.test(pathname) && existsSync(dir + pathname + '/index.html')) {
            req.url = pathname.replace(/\/$/, '') + '/index.html'
          } else if (
            !/^\/[\w./-]+$/.test(pathname) ||
            pathname.includes('..') ||
            !existsSync(dir + pathname)
          ) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(readFileSync(dir + '/404.html'))
            return
          }
          next()
        })
      },
    },
  ],
  test: { include: ['tests/**/*.test.*'] },
  build: { chunkSizeWarningLimit: 800 },
})
