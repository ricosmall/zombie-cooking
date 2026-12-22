// Compare identical inputs against any offline build, including the previous release.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
const folder = process.env.ART_SHOTS
const url = process.env.ART_BUILD
  ? pathToFileURL(process.env.ART_BUILD).href
  : new URL('../dist/僵尸厨房.html', import.meta.url).href
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1600, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (r.url() !== url) errors.push(r.url())
  })
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await p.addInitScript(() => {
    const frames = []
    let now,
      seed = 811,
      skip = false
    for (const key of ['drawElements', 'drawArrays', 'clear']) {
      const original = WebGL2RenderingContext.prototype[key]
      WebGL2RenderingContext.prototype[key] = function (...args) {
        if (!skip) return original.apply(this, args)
      }
    }
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    window.requestAnimationFrame = (fn) => frames.push(fn)
    window.advance = (n) => {
      now ??= performance.now()
      while (n--) {
        skip = n > 0
        now += 100
        const batch = frames.splice(0)
        if (!batch.length) throw Error('Animation loop stalled')
        batch.forEach((fn) => fn(now))
      }
    }
  })
  const step = (n) => p.evaluate((n) => advance(n), n)
  const click = (id) =>
    p.evaluate((id) => {
      const root = document.querySelector('#modal button')
        ? document.querySelector('#modal')
        : document
      const button = root.querySelector(`[data-do="${id}"]`)
      if (!button || button.disabled) throw Error('Unavailable ' + id + document.body.innerText)
      button.click()
    }, id)
  const shot = async (name) => {
    if (!folder) return
    await mkdir(folder, { recursive: true })
    await p.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
          .map((a) => a.finished),
      ),
    )
    await p.screenshot({ path: `${folder}/${name}.jpg`, quality: 96 })
  }
  const closeup = async (active) => {
    if (!process.env.ART_BUILD) assert.equal(await p.locator('.center .skip').isVisible(), active)
  }
  const save = () => p.evaluate(() => JSON.parse(localStorage.moonlitKitchenV3))
  async function resize(width, height) {
    await p.setViewportSize({ width, height })
    await p.waitForFunction(() => document.querySelector('#effects').width === innerWidth, null, {
      polling: 30,
    })
    await step(1)
    if (!process.env.ART_BUILD)
      assert.equal(
        await p.evaluate(() => {
          const canvas = document.querySelector('#effects')
          return canvas.getContext('2d').getImageData(canvas.width / 2, canvas.height * 0.28, 1, 1)
            .data[3]
        }),
        255,
      )
  }
  await p.goto(url)
  await step(1)
  await shot('title')
  await click('start')
  await step(1)
  await shot('plan')
  await click('go')
  await step(1)
  await shot('start')
  await p.keyboard.down('w')
  await step(7)
  await p.keyboard.up('w')
  await step(2)
  await shot('hunt')
  await p.keyboard.press('k')
  await step(1)
  await p.keyboard.down('ArrowRight')
  await step(4)
  await p.keyboard.up('ArrowRight')
  await shot('turn')
  await p.keyboard.down('s')
  await p.keyboard.press('Space')
  await step(6)
  await p.keyboard.up('s')
  await p.keyboard.press('r')
  await step(21)
  assert.equal((await save()).plays, 1)
  await click('kitchen')
  await step(2)
  await shot('stock')
  await click('pick:0')
  await click('pick:1')
  await step(6)
  await shot('ingredients')
  await click('cook')
  await step(5)
  await closeup(true)
  await shot('cook')
  await step(14)
  await closeup(false)
  await click('taste')
  await click('close')
  await step(4)
  await shot('kitchen')
  if (folder || !process.env.ART_BUILD) {
    await resize(390, 844)
    await shot('portrait')
    await resize(1600, 900)
  }
  await click('sell')
  const sold = await save()
  assert.equal(sold.sales, 1)
  await step(13)
  await closeup(true)
  await shot('bite')
  await step(6)
  await shot('happy')
  await step(10)
  await closeup(false)
  await shot('next')
  assert.deepEqual(await save(), sold)
  if (!process.env.ART_BUILD) {
    assert.equal(sold.pot.left, 1)
    await click('sell')
    await step(3)
    await closeup(true)
    const empty = await save()
    assert.equal(empty.pot, null)
    assert.equal(empty.sales, 2)
    await click('skip')
    await step(1)
    await closeup(false)
    assert.deepEqual(await save(), empty)
    await click('book')
    await step(1)
    assert.equal(await p.locator('.book .bowl').count(), 1)
    await shot('book')
  }
  assert.deepEqual(errors, [])
  console.log('Offline first-person hunt, turn, extraction, cooking and sale passed.')
} finally {
  await browser.close()
}
