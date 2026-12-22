// Load the generated file itself in a fresh offline profile; no dev server.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const url = new URL('../dist/僵尸厨房.html', import.meta.url).href
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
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
    window.requestAnimationFrame = (callback) => callbacks.push(callback)
    window.advance = (frames) => {
      if (!now) now = performance.now()
      while (frames--) {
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
      const root = document.querySelector('#modal button') ? document.querySelector('#modal') : document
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
  assert.deepEqual(errors, [])
  console.log('通过：离线启动、整备、采集、暂停、撤回、烹饪、试吃、售卖与读档。')
} finally {
  await browser.close()
}
