import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { cook } from '../src/game/recipes.js'
import { ingredients } from '../src/game/catalog.js'
import { buy, equip, prepare, sell, settle, taste } from '../src/game/economy.js'
import { createSaveStore, fresh } from '../src/game/save.js'
import { Foley } from '../src/audio/bank.js'

const food = (id, trait = 0) => ({ id, trait, tier: 1 })

test('21 种配方、105 种风味与下锅顺序无关', () => {
  const keys = new Set()
  ingredients.forEach((_, i) =>
    ingredients.forEach((_, j) => {
      for (let t = 0; t < 5; t++) {
        const a = food(i, t),
          b = food(j)
        const dish = cook(a, b)
        assert.deepEqual(dish, cook(b, a))
        assert(!dish.title.includes('undefined'))
        assert.equal(dish.price === 0, t >= 3)
        keys.add(dish.key)
      }
    }),
  )
  assert.equal(keys.size, 105)
})

test('首次试吃解锁配方，按顾客偏好加价，第二碗售出后清空', () => {
  const s = fresh()
  s.bag = [food(0), food(1), food(2, 5)]
  assert.equal(prepare(s, [0, 0]), false)
  assert.equal(prepare(s, [0, 2]), false)
  assert(prepare(s, [0, 1]))
  assert.deepEqual(s.bag, [food(2, 5)])
  assert.equal(sell(s), 0)
  assert(taste(s).first)
  assert.equal(s.pot.left, 1)
  const amount = Math.floor(s.pot.price * 1.5)
  assert.equal(sell(s), amount)
  assert.equal(s.coins, amount)
  assert.equal(s.pot, null)
  assert.equal(s.sales, 1)
})

test('有毒料理带来减益，死亡只保留一半收获并重置增减益', () => {
  const s = fresh()
  s.pot = cook(food(1, 4), food(0))
  taste(s)
  assert.equal(s.buffs[0], -1)
  assert.equal(sell(s), 0)
  const run = { bag: [food(1), food(0), food(2)], kills: 5, bossKill: true }
  assert.equal(settle(s, run, true).lost, 2)
  assert.equal(s.bag.length, 1)
  assert.equal(s.day, 2)
  assert.equal(s.boss, 1)
  assert.deepEqual(s.buffs, [0, 0, 0, 0])
})

test('购买、换手与武器升级不超过四级', () => {
  const s = fresh()
  assert.equal(buy(s, 6, 0), false)
  assert.equal(equip(s, 6, 1), false)
  s.coins = 2000
  assert(buy(s, 6, 1))
  assert.equal(s.coins, 1820)
  assert(equip(s, 6, 0))
  assert.deepEqual(s.hands, [6, 0])
  for (let j = 0; j < 3; j++) assert(buy(s, 6, 0))
  assert.equal(s.levels[6], 4)
  assert.equal(buy(s, 6, 0), false)
})

test('兼容旧存档和设置，重置进度不清空偏好', () => {
  const records = new Map()
  const local = () => ({
    getItem: (k) => records.get(k) ?? null,
    setItem: (k, v) => records.set(k, v),
    removeItem: (k) => records.delete(k),
  })
  const legacy = { ...fresh(), day: 6, plays: 5, coins: 211, pot: cook(food(2), food(1)) }
  records.set('moonlitKitchenSave3', JSON.stringify(legacy))
  records.set('moonlitKitchenPrefs3', JSON.stringify({ volume: 0.33 }))
  const store = createSaveStore(local)
  assert.deepEqual(store.state, legacy)
  assert.equal(store.settings.volume, 0.33)
  store.state.coins++
  store.save()
  assert.equal(createSaveStore(local).state.coins, 212)
  store.reset()
  assert.equal(createSaveStore(local).saved, false)
  assert.equal(createSaveStore(local).settings.volume, 0.33)
})

test('禁用本地存储时仍可运行', () => {
  const store = createSaveStore(() => {
    throw Error('Storage denied')
  })
  assert.equal(store.available, false)
  store.save()
  store.saveSettings()
  store.reset()
  assert.deepEqual(store.state, fresh())
})

test('九种选定音效有信号，采样幅值不削波', () => {
  assert.equal(Foley.items.length, 9)
  Foley.items.forEach(([id], index) => {
    const samples = Foley.render(index, id === 6 ? 2 : 1)
    const peak = samples.reduce((p, n) => Math.max(p, Math.abs(n)), 0)
    assert(peak > 0.1 && peak < 1)
  })
})

test('构建产物内联所有脚本和样式，不引用外部资源', async () => {
  const html = await readFile(new URL('../dist/僵尸厨房_V2.html', import.meta.url), 'utf8')
  assert.match(html, /<style>[\s\S]+<\/style>/)
  assert.match(html, /three\.js authors/)
  assert.match(html, /moonlitKitchenSave3/)
  assert.doesNotMatch(
    html,
    /<!--(?:GAME|STYLES)-->|<script[^>]+src\s*=|<link\b|<img\b[^>]*src="(?!data:)|@import\s+url/i,
  )
})
