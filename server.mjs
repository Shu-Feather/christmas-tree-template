import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createWishes } from './wishes-api.mjs'

// The shared tree includes the photo album. Never serve the project directory.
const page = readFileSync(new URL('./dist/index.html', import.meta.url))
const wishes = createWishes()
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '127.0.0.1'
createServer((req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/api/wishes') return wishes(req, res)
  if (path !== '/' && path !== '/index.html') return res.writeHead(404).end()
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': page.length,
    'Cache-Control': 'no-cache',
  })
  res.end(page)
}).listen(port, host, () => console.log(`Friends' tree at http://${host}:${port}/`))
