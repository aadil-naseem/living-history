// A development tool for making the hero page's footage: the running app
// records its own canvas and posts the result here, and this saves it under
// src/assets/hero/. Run: node scripts/capture_server.mjs, then stop it when done.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const outDir = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'src', 'assets', 'hero')
const PORT = 5184
const cors = {
  'Access-Control-Allow-Origin': 'http://localhost:5183',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

createServer((request, response) => {
  if (request.method === 'OPTIONS') return response.writeHead(204, cors).end()
  const name = basename(new URL(request.url, 'http://localhost').searchParams.get('name') ?? '')
  if (request.method !== 'POST' || !/^[a-z0-9-]+\.(jpg|webm)$/.test(name)) return response.writeHead(400, cors).end()
  const chunks = []
  request.on('data', (chunk) => chunks.push(chunk))
  request.on('end', () => {
    mkdirSync(outDir, { recursive: true })
    const bytes = Buffer.concat(chunks)
    writeFileSync(join(outDir, name), bytes)
    console.log(`saved ${name}  ${(bytes.length / 1024).toFixed(0)} KB`)
    response.writeHead(200, cors).end('ok')
  })
}).listen(PORT, '127.0.0.1', () => console.log(`capture server on http://localhost:${PORT}`))
