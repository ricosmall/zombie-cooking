import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'

const url = new URL('../dist/雨夜与出餐精修试玩.html', import.meta.url).href
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' }),
  args: ['--disable-webgl'],
})
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1600, height: 900 } })
  const errors = []
  p.on('pageerror', (err) => {
    console.error(err)
    errors.push(err.message)
  })
  p.on('request', (req) => {
    if (req.url() !== url) errors.push(req.url())
  })
  await p.addInitScript(() => {
    const queue = []
    let now = 0
    window.requestAnimationFrame = (fn) => queue.push(fn)
    window.framesFor = (n) => {
      now ||= performance.now()
      while (n--) {
        now += 100
        const batch = queue.splice(0)
        if (!batch.length) throw Error('No game frame')
        batch.forEach((f) => f(now))
      }
    }
  })
  await p.goto(url)
  await p.waitForSelector('body[data-stage=hunt]', { state: 'attached', timeout: 10000 })
  const step = (n) => p.evaluate((n) => framesFor(n), n)
  const key = (k) => p.keyboard.press(k)
  const state = async () => p.locator('body').getAttribute('data-stage')
  async function shot(name) {
    if (!process.env.SLICE_SHOTS) return
    await mkdir(process.env.SLICE_SHOTS, { recursive: true })
    await key('h')
    await p.screenshot({ path: `${process.env.SLICE_SHOTS}/${name}.jpg`, quality: 96 })
    await key('h')
  }
  await step(4)
  assert.equal(await state(), 'hunt')
  await shot('rain-detail')
  await key('a')
  await step(10)
  await shot('green')
  await key('d')
  await step(11)
  await shot('red')
  await key('r')
  await key('Space')
  await step(6)
  assert.match(await p.locator('#info').innerText(), /青灯菜市/)
  await key('a')
  await step(6)
  await key('Space')
  await step(6)
  assert.match(await p.locator('#info').innerText(), /赤灯猎场/)
  await key('d')
  await step(10)
  await shot('charge')
  assert.match(await p.locator('#info').innerText(), /扑击/)
  await key('Space')
  await step(8)
  assert.equal(await state(), 'catch')
  await shot('heart')
  await key('Enter')
  await step(7)
  assert.equal(await state(), 'prep')
  await shot('prep')
  await key('Space')
  await step(13)
  await shot('splash')
  await step(13)
  assert.equal(await state(), 'garnish')
  await key('a')
  await step(14)
  assert.equal(await state(), 'serve')
  await shot('serving-detail')
  await key('Enter')
  await step(23)
  await shot('bite')
  await step(4)
  await shot('taste')
  await step(25)
  assert.equal(await state(), 'done')
  await shot('end')
  await key('r')
  assert.equal(await state(), 'prep')
  await key('1')
  assert.equal(await state(), 'hunt')
  await key('Space')
  await step(81)
  assert.equal(await state(), 'lost')
  await key('Enter')
  assert.equal(await state(), 'hunt')
  await key('2')
  assert.equal(await state(), 'prep')
  await key('Enter')
  await step(26)
  await key('d')
  await step(9)
  assert.match(await p.locator('#info').innerText(), /炝辣/)
  await shot('spice')
  await key('Space')
  await step(44)
  assert.equal(await state(), 'done')
  assert.match(await p.locator('#info').innerText(), /辣得/)
  assert.equal(await p.evaluate(() => localStorage.length), 0)
  await p.close()
  // Real frame pacing, tap targets and orientation changes, without the fixed test clock.
  const phone = await browser.newPage({
    offline: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(url)
  await phone.locator('body[data-stage=hunt]').waitFor()
  await phone.locator('#hide').tap()
  await phone.locator('body.clean').waitFor()
  await phone.touchscreen.tap(180, 36)
  await phone.locator('#hide').waitFor()
  await phone.locator('#left').tap()
  await phone.locator('#kitchen').tap()
  await phone.locator('#act').tap()
  await phone.locator('body[data-stage=garnish]').waitFor()
  await phone.locator('#right').tap()
  await phone.locator('body[data-stage=serve]').waitFor()
  await phone.setViewportSize({ width: 844, height: 390 })
  await phone.locator('#act').tap()
  await phone.locator('body[data-stage=done]').waitFor()
  await phone.locator('#again').tap()
  assert.equal(await phone.locator('body').getAttribute('data-stage'), 'prep')
  assert.deepEqual(errors, [])
  console.log('断网双场景、追猎、夺心、下锅、配菜、上菜、第一口、重玩、独立存档检查通过')
} finally {
  await browser.close()
}
