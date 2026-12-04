/**
 * Captures a screenshot of every project's live demo for the hover preview cards.
 * Writes apps/web/public/previews/<slug>.webp (960 px wide) and src/game/road/previews.json.
 *
 *   node apps/web/scripts/previews/capture.mjs [slug ...]
 *
 * Needs playwright-core resolvable from apps/web or PLAYWRIGHT_CORE_PATH, and Google Chrome.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const webRoot = path.resolve(here, '../..')
const require = createRequire(path.join(webRoot, 'package.json'))
const pwPath = process.env.PLAYWRIGHT_CORE_PATH ?? 'playwright-core'
const { chromium } = require(pwPath)
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

// slug → demo URL, read from the registry source so the list never drifts.
const registrySrc = readFileSync(path.join(webRoot, '../../packages/registry/src/projects/index.ts'), 'utf8')
const entries = [...registrySrc.matchAll(/slug: '([a-z0-9-]+)'[\s\S]*?demo: ('([^']+)'|null)/g)]
  .map((m) => ({ slug: m[1], demo: m[3] ?? null }))
  .filter((e) => e.demo && e.slug !== 'build-with-clerk')
const only = process.argv.slice(2)
const targets = only.length ? entries.filter((e) => only.includes(e.slug)) : entries

const outDir = path.join(webRoot, 'public/previews')
const browser = await chromium.launch({ executablePath: chrome, headless: true })
const done = existsSync(path.join(webRoot, 'src/game/road/previews.json'))
  ? JSON.parse(readFileSync(path.join(webRoot, 'src/game/road/previews.json'), 'utf8'))
  : []
const ok = new Set(done)
for (const { slug, demo } of targets) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    colorScheme: 'dark',
  })
  const page = await ctx.newPage()
  try {
    await page.goto(demo, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
    await page.waitForTimeout(2500)
    // Dismiss cookie banners and the like when they use a plain button.
    for (const label of ['Accept', 'Aceptar', 'Got it', 'OK']) {
      const b = page.getByRole('button', { name: label, exact: false }).first()
      if (await b.isVisible().catch(() => false)) await b.click().catch(() => {})
    }
    await page.waitForTimeout(500)
    const buf = await page.screenshot({ type: 'png' })
    const sharp = createRequire(require.resolve('next/package.json'))('sharp')
    await sharp(buf)
      .resize(960, 600, { fit: 'cover', position: 'top' })
      .webp({ quality: 78 })
      .toFile(path.join(outDir, `${slug}.webp`))
    ok.add(slug)
    console.log('ok', slug, demo)
  } catch (e) {
    console.log('fail', slug, demo, String(e).slice(0, 120))
  }
  await ctx.close()
}
await browser.close()
writeFileSync(
  path.join(webRoot, 'src/game/road/previews.json'),
  `${JSON.stringify([...ok].sort(), null, 2)}\n`,
)
