// Late game regression: migrate an established V2 player, earn materials, use each new tool.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
const url = new URL('../dist/僵尸厨房.html', import.meta.url).href
const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1024, height: 660 } })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e)
  })
  p.on('request', (r) => {
    if (r.url() !== url) errors.push(r.url())
  })
  await p.addInitScript(() => {
    // Suppress GPU work between inspected frames to run long scenarios on software GL.
    let queue = [],
      now = 0,
      skip = true,
      seed = 98
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0
      return (seed >>> 0) / 4294967296
    }
    for (let name of ['drawElements', 'drawArrays', 'clear']) {
      const draw = WebGL2RenderingContext.prototype[name]
      WebGL2RenderingContext.prototype[name] = function (...args) {
        if (!skip) return draw.apply(this, args)
      }
    }
    window.sounds = []
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      sounds.push(this.buffer.length)
      return start.apply(this, args)
    }
    window.messages = []
    const text = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (s, ...args) {
      if (/格挡|冰缓|精英|委托达成|补给箱|零件|反击|已取单/.test(s)) messages.push(s)
      return text.call(this, s, ...args)
    }
    window.requestAnimationFrame = (cb) => queue.push(cb)
    window.advance = (n, draw) => {
      if (!now) now = performance.now()
      for (let j = 0; j < n; j++) {
        skip = !draw || j !== n - 1
        now += 50
        const work = queue.splice(0)
        if (!work.length) throw Error('stopped')
        for (const cb of work) cb(now)
      }
    }
  })
  const step = (n, draw = false) => p.evaluate(([n, draw]) => advance(n, draw), [n, draw])
  const click = (k) =>
    p.evaluate((k) => {
      const el = (
        document.querySelector('#modal button') ? document.querySelector('#modal') : document
      ).querySelector(`[data-do="${k}"]`)
      if (!el || el.disabled) throw Error(`${k}: ${document.body.innerText}`)
      el.click()
    }, k)
  const save = () => p.evaluate(() => JSON.parse(localStorage.moonlitKitchenV3))
  const old = {
    day: 11,
    plays: 10,
    levels: [1, 1, 4, 4, 4, 4, 4],
    coins: 5000,
    hands: [0, 6],
    bag: [],
    known: {},
    pot: null,
    buffs: [0, 0, 0, 0],
    slain: 34,
    sales: 37,
    boss: 2,
    guest: 37,
  }
  await p.goto(url)
  await p.evaluate((s) => (localStorage.moonlitKitchenSave3 = JSON.stringify(s)), old)
  await p.reload()
  await click('start')
  await click('equip')
  await click('inspect:6')
  assert(await p.isDisabled('[data-do="buy:6"]'), 'coins alone cannot buy Lv.5')
  const player = await save()
  assert.deepEqual(player.levels, [...old.levels, 0, 0, 0])
  await click('order:0')
  await click('go')
  await step(1, true)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.keyboard.down('k')
  await step(102, true)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await p.keyboard.press('e')
  await step(9)
  const messages = await p.evaluate(() => [...new Set(messages)])
  console.log(
    'Field objectives',
    messages.filter((x) => /精英击破|委托达成|补给箱 ·/.test(x)),
  )
  assert(messages.some((x) => x.includes('补给箱 ·')))
  assert(messages.some((x) => x.includes('委托达成')))
  // Defend the retreat with close-range cannon shots.
  await p.keyboard.down('ArrowDown')
  await step(11)
  await p.keyboard.up('ArrowDown')
  await p.keyboard.press('r')
  await step(45)
  await p.keyboard.up('k')
  assert((await p.locator('#modal').innerText()).includes('委托完成'))
  const earned = await save()
  assert.equal(earned.day, 12)
  assert.equal(earned.seals, 1)
  assert(earned.parts >= 2)
  await click('kitchen')
  await click('equip')
  await click('buy:6')
  assert.equal((await save()).levels[6], 5)
  console.log('Legacy load, field supplies, safe extraction and forge upgrade passed')
  const load = async (hands) => {
    await p.evaluate(
      ({ player, hands }) =>
        (localStorage.moonlitKitchenV3 = JSON.stringify({
          ...player,
          levels: Array(10).fill(10),
          day: 12,
          hands,
          contract: 2,
        })),
      { player, hands },
    )
    await p.reload()
    await click('start')
    await click('equip')
    await click('go')
    await p.keyboard.down('j')
    await p.keyboard.down('k')
  }
  await load([7, 9])
  await step(32, true)
  const effects = await p.evaluate(() => messages)
  assert(effects.some((s) => s.includes('冰缓')))
  assert(effects.some((s) => s.includes('格挡')))
  assert((await p.evaluate(() => new Set(sounds).size)) >= 2)
  await p.keyboard.up('j')
  await p.keyboard.up('k')
  await load([8, 6])
  await step(145, true)
  await p.keyboard.up('j')
  await p.keyboard.up('k')
  await p.keyboard.press('p')
  const paused = await p.locator('#modal').innerText()
  console.log(paused)
  assert.match(paused, /击败金瓜王 1\/1/)
  assert((await p.evaluate(() => new Set(sounds).size)) >= 2)
  await click('resume')
  await step(600)
  assert.match(await p.locator('#modal').innerText(), /倒在了雨夜/)
  assert.equal((await save()).seals, 0)
  // Two stops, one extraction. Use a late-game hammer and a previously stored
  // ingredient to check that pantry stock also counts toward a reservation.
  await p.evaluate((s) => {
    localStorage.moonlitKitchenV3 = JSON.stringify({
      ...s,
      hands: [0, 2],
      levels: Array(10).fill(10),
      day: 4,
      plays: 3,
      stars: 7,
      bag: [{ id: 3, trait: 0, tier: 2 }],
    })
  }, player)
  await p.reload()
  await click('start')
  await click('plan')
  await click('go')
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await step(15)
  await p.keyboard.down('a')
  await step(26)
  await p.keyboard.up('a')
  await step(45)
  await p.keyboard.up('w')
  await p.keyboard.down('k')
  await step(90, true)
  await p.keyboard.down('w')
  await p.keyboard.down('d')
  await step(53)
  await p.keyboard.up('d')
  await step(68)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await step(150, true)
  await p.keyboard.up('k')
  await p.keyboard.press('r')
  await step(45)
  console.log(await p.locator('#modal').innerText())
  assert.deepEqual((await save()).tickets, [true, true])
  await click('kitchen')
  for (const i of [1, 0]) {
    await click('auto:' + i)
    await click('cook')
    await click('taste')
    await click('close')
    await click('deliver:' + i)
  }
  assert.match(await p.locator('#modal').innerText(), /南山金匾/)
  assert.equal((await save()).stars, 10)
  assert.deepEqual((await save()).tickets, [false, false])
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.moonlitKitchenSave3)), old)
  assert.deepEqual(errors, [])
  console.log('New weapons, boss, death and isolated saves passed.')
} finally {
  await browser.close()
}
