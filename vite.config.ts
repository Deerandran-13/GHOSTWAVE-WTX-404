import fs from 'node:fs'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const VALID_ROUTES = new Set(['/', '/archive', '/archive/', '/index.html'])

function realHttp404Plugin(): Plugin {
  return {
    name: 'real-http-404',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' || !req.url) return next()
        const pathname = req.url.split('?')[0]
        const accept = req.headers.accept || ''

        if (
          !accept.includes('text/html') ||
          VALID_ROUTES.has(pathname) ||
          pathname.startsWith('/@') ||
          pathname.startsWith('/src/') ||
          pathname.startsWith('/node_modules/')
        ) {
          return next()
        }

        const publicCandidate = path.join(server.config.publicDir, pathname)
        if (fs.existsSync(publicCandidate) && fs.statSync(publicCandidate).isFile()) {
          return next()
        }

        try {
          const template = fs.readFileSync(path.resolve(import.meta.dirname, '404.html'), 'utf-8')
          const html = await server.transformIndexHtml(req.url, template)
          res.statusCode = 404
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (err) {
          next(err)
        }
      })
    },
    configurePreviewServer(server) {
      const distDir = path.resolve(import.meta.dirname, 'dist')
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' || !req.url) return next()
        const pathname = req.url.split('?')[0]

        if (VALID_ROUTES.has(pathname)) {
          if (pathname === '/archive' || pathname === '/archive/') {
            const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8')
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(indexHtml)
            return
          }
          return next()
        }

        const candidate = path.join(distDir, pathname)
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return next()
        }

        const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf-8')
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(notFoundHtml)
      })
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [react(), realHttp404Plugin()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        notfound: path.resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
