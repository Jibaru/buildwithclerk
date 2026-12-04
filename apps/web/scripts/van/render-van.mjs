#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
/**
 * Renders the Clerk Van (scripts/van/clerk_van.glb) into flat, inked 2D side-view sprites for
 * the side-scrolling game:
 *
 *   public/sprites/van-body.png   body seen from its right side, wheels hidden, facing screen-right
 *   public/sprites/van-wheel.png  one wheel at the same scale, square, centred on the axle
 *   public/sprites/van.json       scale (px per model unit), axle positions and ground line
 *
 * It serves public/ and node_modules/three over a local http server, opens render-van.html in
 * headless Chrome through playwright-core and saves what the page renders (Three.js toon
 * materials + a screen-space ink pass, transparent background).
 *
 *   node apps/web/scripts/van/render-van.mjs [--out <dir>] [--chrome <path>] [--opt key=value ...]
 *
 * Example tweak: --opt inkWidth=8 --opt keyIntensity=2.4 --opt paperTint=#fff8ee
 * Pass --preview <file.png> to save a composite (body + wheels on paper) and --info <file.json> to
 * dump node names, material list and bounding boxes for debugging.
 */
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(here, '..', '..')
const publicDir = path.join(webRoot, 'public')
const threeDir = path.join(webRoot, 'node_modules', 'three')

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : fallback
}
const outDir = path.resolve(flag('--out', path.join(publicDir, 'sprites')))
const options = {}
for (let i = 0; i < args.length; i++) {
  if (args[i] !== '--opt') continue
  const [k, v] = args[++i].split('=')
  options[k] = v.startsWith('[') || /^(-?\d|true$|false$)/.test(v) ? JSON.parse(v) : v
}

const chromeCandidates = [
  flag('--chrome'),
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)
const chromePath = chromeCandidates.find((p) => existsSync(p))
if (!chromePath) throw new Error('Chrome not found; pass --chrome <path> or set CHROME_PATH')

function requirePlaywright() {
  const req = createRequire(import.meta.url)
  const candidates = [
    'playwright-core',
    'playwright',
    ...(process.env.PLAYWRIGHT_CORE_PATH ? [process.env.PLAYWRIGHT_CORE_PATH] : []),
  ]
  for (const c of candidates) {
    try {
      return req(c)
    } catch {}
  }
  throw new Error('playwright-core not resolvable; install it or set PLAYWRIGHT_CORE_PATH to its folder')
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
}

function serveFile(res, file) {
  if (!existsSync(file)) {
    res.writeHead(404)
    res.end('not found')
    return
  }
  res.writeHead(200, { 'content-type': mime[path.extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
}

const server = createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (url === '/' || url === '/render-van.html') return serveFile(res, path.join(here, 'render-van.html'))
  if (url === '/model/clerk_van.glb') return serveFile(res, path.join(here, 'clerk_van.glb'))
  if (url.startsWith('/public/')) return serveFile(res, path.join(publicDir, url.slice('/public/'.length)))
  if (url.startsWith('/three/')) return serveFile(res, path.join(threeDir, url.slice('/three/'.length)))
  res.writeHead(404)
  res.end('not found')
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const port = server.address().port

const { chromium } = requirePlaywright()
const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  page.on('console', (m) => {
    const t = m.text()
    if (t.startsWith('[van]')) console.log(t.length > 4000 ? t.slice(0, 4000) + '…' : t)
    else if (m.type() === 'error' || m.type() === 'warning') console.error('[page]', t)
  })
  page.on('pageerror', (e) => console.error('[page error]', e.message))
  await page.goto(`http://127.0.0.1:${port}/render-van.html`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60_000 })
  console.log('rendering with', chromePath, 'options', options)
  const t0 = Date.now()
  const result = await page.evaluate((o) => window.renderVan(o), options)
  console.log(`rendered in ${((Date.now() - t0) / 1000).toFixed(1)}s`)

  mkdirSync(outDir, { recursive: true })
  const save = (name, dataUrl) => {
    const buf = Buffer.from(dataUrl.split(',')[1], 'base64')
    writeFileSync(path.join(outDir, name), buf)
    console.log(`wrote ${path.join(outDir, name)} (${(buf.length / 1024).toFixed(0)} kB)`)
  }
  save('van-body.png', result.bodyPng)
  save('van-wheel.png', result.wheelPng)
  writeFileSync(path.join(outDir, 'van.json'), JSON.stringify(result.meta, null, 2) + '\n')
  console.log('van.json', JSON.stringify(result.meta))
  const previewPath = flag('--preview')
  if (previewPath) {
    writeFileSync(previewPath, Buffer.from(result.previewPng.split(',')[1], 'base64'))
    console.log('wrote composite preview to', previewPath)
  }
  const debugDir = flag('--debug-dir')
  if (debugDir && result.layers) {
    mkdirSync(debugDir, { recursive: true })
    for (const [name, png] of Object.entries(result.layers))
      writeFileSync(path.join(debugDir, `layer-${name}.png`), Buffer.from(png.split(',')[1], 'base64'))
    console.log('wrote debug layers to', debugDir)
  }
  const infoPath = flag('--info')
  if (infoPath) {
    writeFileSync(infoPath, JSON.stringify(result.info, null, 2) + '\n')
    console.log('wrote model info to', infoPath)
  }
} finally {
  await browser.close()
  server.close()
}
