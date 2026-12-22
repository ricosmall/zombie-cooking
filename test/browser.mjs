// Load the generated file itself in a fresh offline profile; no dev server.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const url = new URL('../dist/僵尸厨房.html', import.meta.url).href
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 800, height: 540 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('request', (req) => {
    if (req.url() !== url) errors.push(req.url())
  })
  // Drive the simulation at a fixed cadence, independent of GPU speed.
  await page.addInitScript(() => {
    let callbacks = [],
      now = 0
    let seed = 555,
      skip = false
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
    const drawText = CanvasRenderingContext2D.prototype.fillText
    window.warnings = []
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (text.includes('反击')) warnings.push(text)
      return drawText.call(this, text, ...args)
    }
    for (const name of ['drawElements', 'drawArrays', 'clear']) {
      const draw = WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name] = function (...args) {
        if (!skip) return draw.apply(this, args)
      }
    }
    window.requestAnimationFrame = (callback) => callbacks.push(callback)
    window.advance = (frames) => {
      if (!now) now = performance.now()
      while (frames--) {
        skip = frames > 0
        now += 100
        const batch = callbacks.splice(0)
        if (!batch.length) throw new Error('Game loop stopped')
        for (const callback of batch) callback(now)
      }
    }
  })
  const step = (n) => page.evaluate((frames) => window.advance(frames), n)
  const click = (action) =>
    page.evaluate((key) => {
      const root = document.querySelector('#modal button')
        ? document.querySelector('#modal')
        : document
      const btn = root.querySelector(`[data-do="${key}"]`)
      if (!btn || btn.disabled) throw new Error(`Cannot click ${key}: ${document.body.innerText}`)
      btn.click()
    }, action)
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('moonlitKitchenV3')))
  await page.goto(url)
  await step(1)
  assert.equal(await page.title(), '僵尸厨房 · 月光食堂')
  assert.doesNotMatch(await page.locator('.brand').innerText(), /V[23]/)
  await click('start')
  assert.match(await page.locator('.routes').innerText(), /青灯菜市/)
  await click('equip')
  await click('hand:1')
  await click('inspect:1')
  await click('equip:1')
  await click('go')
  await page.keyboard.down('w')
  await step(8)
  await page.keyboard.up('w')
  await page.keyboard.press('e')
  await page.keyboard.press('p')
  await click('resume')
  await page.keyboard.press('r')
  await step(20)
  await click('kitchen')
  assert.equal((await saved()).day, 2)
  await click('pick:0')
  await click('pick:1')
  await click('cook')
  assert(await page.isDisabled('[data-do=sell]'))
  await click('taste')
  await click('close')
  await click('sell')
  await step(1)
  const checkpoint = await saved()
  assert.equal(checkpoint.sales, 1)
  assert(checkpoint.coins > 0)
  await page.reload()
  await step(1)
  await click('start')
  await click('book')
  assert.match(await page.locator('body').innerText(), /配方 1 \/ 21/)
  assert.deepEqual(await saved(), checkpoint)
  await click('plan')
  await click('track:1')
  assert.equal((await saved()).route, 1)
  await click('track:0')
  await click('go')
  // The first bowl can boost walking speed. Aim for the stall centre
  // independently of how many random draws the night scenery used.
  const stride = 0.56 * (1 + checkpoint.buffs[2] * 0.08)
  const diagonal = Math.round((5 * Math.SQRT2) / stride)
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await step(8)
  await page.keyboard.down('a')
  await step(diagonal)
  await page.keyboard.up('a')
  await step(Math.round(25.78 / stride - diagonal / Math.SQRT2) - 8)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await step(40)
  await page.keyboard.press('p')
  assert.match(await page.locator('#modal').innerText(), /青灯菜市 · 已取单/)
  await click('resume')
  await page.keyboard.press('r')
  await step(21)
  assert((await saved()).tickets[0])
  await click('kitchen')
  await click('auto:0')
  await step(6)
  await click('cook')
  assert.equal((await saved()).pot.left, 3)
  await click('taste')
  await click('close')
  await click('deliver:0')
  await click('pack:2')
  assert.equal((await saved()).stars, 1)
  assert.equal((await saved()).meal, 2)
  await page.reload()
  await step(1)
  await click('start')
  await click('plan')
  await click('go')
  await step(1)
  await page.keyboard.press('q')
  await step(1)
  await page.keyboard.press('p')
  assert.match(await page.locator('#modal').innerText(), /烈火油 · 已用/)
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await click('start')
  await click('go')
  await page.keyboard.down('w')
  await step(9)
  await page.keyboard.up('w')
  await page.evaluate(() => {
    for (let n = 0; n < 20 && !warnings.length; n++) advance(1)
  })
  assert(await page.evaluate(() => warnings.some((text) => text.includes('空格'))))
  await page.keyboard.press('Space')
  await step(2)
  assert(await page.evaluate(() => warnings.some((text) => text.includes('完美闪避'))))
  await page.close()

  // Real touch events and real frames, with no simulation overrides.
  const phone = await browser.newPage({
    hasTouch: true,
    offline: true,
    viewport: { width: 390, height: 844 },
  })
  phone.on('pageerror', (err) => errors.push(err.message))
  await phone.goto(url)
  await phone.locator('[data-do=start]').tap()
  await phone.locator('[data-do="track:1"]').tap()
  assert.match(await phone.locator('.brief').innerText(), /赤灯猎场/)
  await phone.setViewportSize({ width: 844, height: 390 })
  await phone.locator('[data-do="track:0"]').tap()
  const go = phone.locator('[data-do=go]')
  const bounds = await go.boundingBox()
  assert(bounds.y + bounds.height <= 390)
  await go.tap()
  await phone.locator('[data-held="1"]').tap()
  await phone.locator('[data-key=Space]').tap()
  await phone.locator('#pause').tap()
  assert.match(await phone.locator('#modal').innerText(), /喘口气/)
  assert.deepEqual(errors, [])
  console.log(
    '通过：离线启动、换装、速撤、守圈、金火三碗、试吃、交预订、便当读档和次夜使用、完美闪避、触屏横竖屏。',
  )
} finally {
  await browser.close()
}
