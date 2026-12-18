import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'
async function html() {
  const options = {
    write: false as const,
    bundle: true,
    platform: 'browser' as const,
    format: 'iife' as const,
    minify: true,
    target: 'es2022',
    legalComments: 'none' as const,
  }
  const worker = (
    await build({
      ...options,
      entryPoints: ['src/runner/worker.ts'],
      external: ['fs', 'path', 'crypto', 'module', 'node:*'],
      define: { 'process.env.NODE_ENV': '"production"' },
    })
  ).outputFiles[0].text
  const script = (
    await build({
      ...options,
      entryPoints: ['src/runner/bridge.ts'],
      define: { BUNDLED_WORKER: JSON.stringify(worker) },
    })
  ).outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script')
  const hash = createHash('sha256').update(script).digest('base64')
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-${hash}' 'wasm-unsafe-eval'; worker-src blob:; connect-src 'none'"><title>Isolated JavaScript and TypeScript runner</title></head><body><script>${script}</script></body></html>`
}
export function runner(): Plugin {
  return {
    name: 'local-quickjs-runner',
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'runner.html', source: await html() })
    },
    configureServer(server) {
      server.middlewares.use('/runner.html', async (_req, res) => {
        res.setHeader('content-type', 'text/html')
        res.end(await html())
      })
    },
  }
}
