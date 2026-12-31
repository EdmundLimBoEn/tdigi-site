import { chromium, devices, webkit } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const url = process.env.URL ?? 'http://127.0.0.1:4173/'
const output = process.env.OUTPUT ?? 'review'
await mkdir(output, { recursive: true })
const useWebKit = !!process.env.WEBKIT
const browser = useWebKit
  ? await webkit.launch({ executablePath: process.env.WEBKIT_BIN })
  : await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
const errors = []
const watch = (p) => {
  p.setDefaultTimeout(20000)
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('INVALID_')) errors.push(m.text())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
}
async function jump(p, selector, block = 'center') {
  await p.evaluate(
    ([selector, block]) => document.querySelector(selector).scrollIntoView({ block, behavior: 'instant' }),
    [selector, block],
  )
}
async function lockup(p) {
  await p.evaluate(() =>
    scrollTo({
      top: document.querySelector('header').offsetHeight - document.querySelector('.pin').offsetHeight,
      behavior: 'instant',
    }),
  )
  await p.waitForFunction(() => Number(document.querySelector('#metal').dataset.progress) === 1)
  await p.waitForTimeout(600)
}
async function check(width, height) {
  const mobile = width === 390
  const p = await browser.newPage({
    ...(mobile ? devices['iPhone 13'] : {}),
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
  })
  watch(p)
  const prefix = output + '/' + (useWebKit ? 'webkit-' : '') + width + 'x' + height
  const save = (label) => p.screenshot({ path: prefix + '-' + label + '.png', scale: 'css' })
  await p.goto(url)
  await p.waitForSelector('.ready #metal[data-progress]')
  assert.equal(await p.locator('#by').count(), 0)
  const ready = await p.evaluate(() => Math.round(performance.now()))
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(350)
  assert.deepEqual(await p.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollWidth]), [
    width,
    height,
    width,
  ])
  const start = await save('hero')
  await p.evaluate(() =>
    scrollTo({
      top: Math.round(
        (document.querySelector('header').offsetHeight - document.querySelector('.pin').offsetHeight) * 0.25,
      ),
      behavior: 'instant',
    }),
  )
  await p.waitForFunction(
    () => Math.abs(Number(document.querySelector('#metal').dataset.progress) - 0.25) < 0.002,
  )
  assert(!start.equals(await p.screenshot({ scale: 'css' })))
  await lockup(p)
  const off = await save('lockup')
  await p.goto(url + '?by=1')
  await p.waitForSelector('.ready #metal[data-progress]')
  await lockup(p)
  assert(!off.equals(await save('chrome')))
  await jump(p, '.receiver')
  await p.waitForSelector('#decodes button')
  const current = () => p.inputValue('#seek')
  const position = await current()
  await p.waitForTimeout(450)
  await p.waitForFunction((value) => document.querySelector('#seek').value !== value, position)
  await p.click('#play')
  async function scrub(seconds) {
    await p.locator('#seek').evaluate((el, t) => {
      el.value = t
      el.dispatchEvent(new Event('input'))
    }, seconds)
  }
  await scrub(34)
  assert.match(await p.innerText('#decodes'), /12:00:15/)
  await scrub(22)
  assert.match(await p.innerText('#decodes'), /12:00:00/)
  const rect = await p.locator('#water').boundingBox()
  const signal = { x: rect.x + (rect.width * 565) / 3000, y: rect.y + rect.height * 0.61 }
  if (mobile) await p.touchscreen.tap(signal.x, signal.y)
  else await p.mouse.move(signal.x, signal.y)
  await p.waitForSelector('.tooltip:visible')
  assert.match(await p.textContent('.tooltip'), /CQ P44W FK52/)
  await p.locator('[data-hz="255"]').click()
  await p.mouse.move(1, 1)
  assert.match(await p.textContent('.tooltip'), /CQ DX K1ABC FN42/)
  assert.equal(await p.getAttribute('[data-hz="255"]', 'aria-pressed'), 'true')
  await save('replay')
  await p.click('#speed')
  assert.equal(await p.innerText('#speed'), '2×')
  await jump(p, '.viewer')
  await p.locator('.desktop img').evaluate((img) => img.decode())
  await save('tour')
  for (const [i, label] of [
    'Call history',
    'Callsign inspector',
    'Band row',
    'Record',
    'Pane toggles',
  ].entries()) {
    await p.click('.point[data-step="' + i + '"]')
    assert.equal(await p.textContent('.caption strong'), label)
    assert(await p.locator('.desktop.zoom').isVisible())
    await p.locator('.desktop img').evaluate((img) => img.decode())
    if (i === 3 || i === 4) {
      await jump(p, '.viewer')
      await p.waitForTimeout(580)
      await save(i === 3 ? 'record' : 'panes')
    }
    await p.click('#reset')
    await p.waitForTimeout(580)
  }
  await p.locator('.modes button').nth(3).click()
  assert.match(await p.textContent('#mode-note'), /2.2 WAV/)
  await jump(p, '#radios')
  for (const [term, word] of [
    ['7760', 'CI-V'],
    ['G90', 'Untested'],
    ['kiwi', '8073'],
    ['flex', 'loopback'],
  ]) {
    await p.fill('#search', term)
    assert.equal(await p.locator('#results button').count(), 1)
    assert.match(await p.innerText('#connection'), new RegExp(word))
  }
  await p.fill('#search', 'icom')
  await p.locator('#results button').first().click()
  await save('radios')
  await jump(p, '#download')
  const primary = p.locator('.build .primary')
  if (mobile) assert.equal(await primary.count(), 0)
  else assert.match(await primary.getAttribute('href'), /AppImage$/)
  assert.match(await p.innerText('#release'), /release/i)
  const links = await p.locator('[data-file]').evaluateAll((nodes) => nodes.map((n) => n.href))
  assert.equal(new Set(links).size, 6)
  if (!useWebKit && width === 1440) {
    for (const href of links) {
      assert(href.startsWith('https://github.com/EdmundLimBoEn/tdigi/releases/download/'))
      const response = await p.request.head(href, { maxRedirects: 0 })
      console.log(response.status(), href)
      assert([200, 302].includes(response.status()))
    }
  }
  await save('download')
  assert(
    await p.evaluate(
      () =>
        document.querySelector('footer').getBoundingClientRect().top >=
        document.querySelector('#source').getBoundingClientRect().bottom,
    ),
  )
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto(url + '?by=1')
  await p.waitForSelector('.still')
  await p.locator('#poster').evaluate((img) => img.decode())
  assert.match(await p.getAttribute('#poster', 'src'), /-1.webp/)
  await save('reduced')
  await jump(p, '.receiver')
  await p.waitForSelector('#decodes button')
  const frozen = await current()
  await p.waitForTimeout(320)
  assert.equal(await current(), frozen)
  await p.close()
  assert.deepEqual(errors, [])
  console.log('Passed', width, height, 'ready', ready + 'ms')
}
try {
  for (const [w, h] of useWebKit
    ? [[390, 844]]
    : [
        [1440, 900],
        [1280, 800],
        [390, 844],
      ])
    await check(w, h)
  const p = await browser.newPage()
  watch(p)
  await p.addInitScript(() => {
    HTMLCanvasElement.prototype.transferControlToOffscreen = undefined
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (k, ...opts) {
      return k === 'webgl2' ? null : original.call(this, k, ...opts)
    }
  })
  await p.goto(url)
  await p.waitForSelector('.still')
  await p.locator('#poster').evaluate((img) => img.decode())
  assert.match(await p.getAttribute('#poster', 'src'), /-0.webp/)
  await p.close()
  assert.deepEqual(errors, [])
  if (!useWebKit) {
    for (const variant of ['unavailable', 'partial', 'complete']) {
      const check = await browser.newPage({ reducedMotion: 'reduce' })
      const endpoint = 'https://api.github.com/repos/EdmundLimBoEn/tdigi/releases?per_page=10'
      await check.route(endpoint, async (route) => {
        if (variant === 'unavailable') return route.fulfill({ status: 503 })
        const assets = await check.locator('[data-file]').evaluateAll((links) =>
          links.map((a) => ({
            browser_download_url: a.href.replace('field.2', 'field.3'),
          })),
        )
        if (variant === 'partial') assets.pop()
        await route.fulfill({
          json: [
            {
              tag_name: 'v0.1.0-field.3',
              draft: false,
              prerelease: true,
              published_at: '2027-01-01',
              assets,
            },
          ],
        })
      })
      const response = check.waitForResponse(endpoint)
      await check.goto(url + '#download')
      await response
      if (variant === 'complete') await check.waitForSelector('#release[href$="field.3"]')
      const segment = variant === 'complete' ? 'field.3' : 'field.2'
      assert.equal(await check.locator('[data-file][href*="' + segment + '"]').count(), 6)
      await check.close()
    }

    const lost = await browser.newPage()
    watch(lost)
    await lost.addInitScript(() => {
      HTMLCanvasElement.prototype.transferControlToOffscreen = undefined
    })
    await lost.goto(url)
    await lost.waitForSelector('.ready #metal[data-progress]')
    await lost.locator('#metal').evaluate((canvas) => {
      canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()
    })
    await lost.waitForSelector('.still')
    await lost.locator('#poster').evaluate((img) => img.decode())
    assert.match(await lost.getAttribute('#poster', 'src'), /-0.webp/)

    await lost.close()
    assert.deepEqual(errors, [])
  }
  for (const [os, ua, extension] of [
    ['Windows', 'Windows NT 10.0', 'setup.exe'],
    ['macOS', 'Macintosh', 'aarch64.dmg'],
  ]) {
    const desktop = await browser.newPage({ userAgent: ua, reducedMotion: 'reduce' })
    watch(desktop)
    await desktop.goto(url)
    assert.equal(await desktop.getAttribute('[data-os]:first-child', 'data-os'), os)
    assert((await desktop.getAttribute('.build .primary', 'href')).endsWith(extension))
    await desktop.close()
  }
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
