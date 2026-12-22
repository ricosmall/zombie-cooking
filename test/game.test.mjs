import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { cook } from '../src/game/recipes.js'
import { ingredients, tools } from '../src/game/catalog.js'
import { buy, equip, prepare, sell, settle, taste, pack, deliver } from '../src/game/economy.js'
import { bookings, pairs, heat, perfect, hold, rank } from '../src/game/market.js'
import { createSaveStore, fresh } from '../src/game/save.js'
import { Foley } from '../src/audio/bank.js'
import { quote, MAX_LEVEL, stats } from '../src/game/forge.js'
import { contracts, progress, rewards } from '../src/game/orders.js'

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

test('购买、换手；高阶强化缺零件、工印均不能扣款', () => {
  const s = fresh()
  assert.equal(buy(s, 6, 0), false)
  assert.equal(equip(s, 6, 1), false)
  s.coins = 2000
  assert.equal(buy(s, 6, 1), false)
  assert.equal(s.coins, 2000)
  s.parts = 99
  assert(buy(s, 6, 1))
  assert.equal(s.coins, 1470)
  assert.equal(s.parts, 95)
  assert(equip(s, 6, 0))
  assert.deepEqual(s.hands, [6, 0])
  s.coins = 9999
  for (let j = 0; j < 5; j++) assert(buy(s, 6, 0))
  assert.equal(s.levels[6], 6)
  const frozen = structuredClone(s)
  assert.equal(buy(s, 6, 0), false)
  assert.deepEqual(s, frozen)
  s.seals = 7
  for (let j = 0; j < 4; j++) assert(buy(s, 6, 0))
  assert.equal(s.levels[6], 10)
  assert.equal(s.seals, 0)
  assert.equal(buy(s, 6, 0), false)
})

test('十夜每晚完成高阶委托并击杀所有首领，仍无法全装备满级', () => {
  let total = 0,
    earned = 0
  for (let [i, lv] of fresh().levels.entries()) for (; lv < MAX_LEVEL; lv++) total += quote(lv, i).seals
  for (let day = 1; day <= 10; day++) {
    const order = contracts(day)[2]
    const run = { order, [order.key]: order.need, bossKill: day % 3 === 0, parts: 12 }
    assert(progress(run).complete)
    earned += rewards(run, false).seals
    assert.deepEqual(rewards(run, true), { complete: false, coins: 0, seals: 0, parts: 0 })
  }
  assert.equal(earned, 23)
  assert.equal(total, 70)
})

test('采集委托有完整成长路径；专长在 4/7/10 级生效', () => {
  const s = fresh()
  for (let day = 1; day <= 7; day++) {
    const order = contracts(day)[0]
    settle(
      s,
      { order, harvest: order.need, record: 21, bag: [], kills: 0, parts: 6, bossKill: false },
      false,
    )
  }
  assert.equal(s.completed, 7)
  assert.equal(s.seals, 7)
  assert.equal(s.parts, 49)
  s.coins = 5000
  for (let n = 1; n < 10; n++) assert(buy(s, 0, 0))
  assert.equal(stats(0, 10).cap, 25)
  assert(stats(0, 4).radius > stats(0, 3).radius)
  assert.equal(stats(1, 7).burn, 18)
  assert.equal(stats(8, 10).jumps, 6)
  assert.equal(stats(9, 10).guard, 1.3)
})

test('门口速撤保留食材不领工印，采集路线只需走进市场', () => {
  const order = contracts(1)[0]
  const run = { order, harvest: 8, record: 10 }
  assert(!rewards(run, false).complete)
  run.record = 18
  assert(rewards(run, false).complete)
})

test('守圈中断暂停计时，双线预订单只在平安回摊后兑现一次', () => {
  const s = fresh()
  const [leaf, hunt] = bookings(1)
  const stall = { ...leaf, elapsed: 0, done: false }
  assert(!hold(stall, 1, true))
  assert(!hold(stall, 9, false))
  assert.equal(stall.elapsed, 1)
  assert(hold(stall, 6, true))
  assert(!hold(stall, 6, true))
  const run = { stalls: [stall, hunt], bag: [food(0), food(1)], kills: 0, bossKill: false }
  settle(s, run, false)
  assert.deepEqual(s.tickets, [true, false])
  assert.deepEqual(pairs(s.bag, leaf), [0, 1])
  assert(prepare(s, [1, 0]))
  assert.equal(deliver(s, 0), 0)
  taste(s)
  assert.equal(deliver(s, 1), 0)
  const amount = s.pot.price + leaf.tip
  assert.equal(deliver(s, 0), amount)
  assert.equal(s.stars, 1)
  s.pot = cook(food(1), food(0))
  assert.equal(deliver(s, 0), 0)
  settle(s, run, true)
  assert.deepEqual(s.tickets, [false, false])
  assert.equal(s.stars, 1)
})

test('火候、打包占碗、技能过夜失效与牌匾等级', () => {
  const s = fresh()
  s.bag = [food(1, 4), food(1), food(0)]
  assert.deepEqual(pairs(s.bag, bookings(1)[0]), [2, 1])
  assert(!perfect(heat(0)))
  assert(perfect(heat(0.6)))
  prepare(s, [1, 2], heat(0.6))
  assert.equal(s.pot.left, 3)
  assert(!pack(s, 1))
  taste(s)
  assert(pack(s, 1))
  assert(!pack(s, 2))
  assert.equal(s.pot.left, 1)
  assert(sell(s))
  assert.equal(s.meal, 1)
  settle(s, { bag: [], kills: 0, bossKill: false }, false)
  assert.equal(s.meal, 0)
  assert.deepEqual([0, 3, 6, 10].map(rank), [0, 1, 2, 3])
  assert.equal(bookings(3)[1].j, 5)
  assert.deepEqual(pairs([food(1)], { i: 1, j: 1 }), [])
})

test('慢炖加试吃效果，收汁加售价，不能靠火候救坏菜', () => {
  const s = fresh()
  const base = cook(food(0), food(1))
  const fire = (level, trait = 0) => {
    s.pot = null
    s.bag = [food(0, trait), food(1)]
    prepare(s, [0, 1], level)
    return s.pot
  }
  assert.equal(fire(0).power, base.power + 1)
  assert.equal(fire(0.9).price, Math.floor(base.price * 1.6))
  assert.equal(fire(0.9).left, 2)
  assert.equal(fire(0.9, 3).price, 0)
  assert.equal(fire(0, 4).power, -1)
})

test('旧工坊存档补上预订字段，不动原来的锅和背包', () => {
  const original = { ...fresh(), day: 5, plays: 4, bag: [food(0)], pot: cook(food(1), food(3)) }
  const { tickets, route, stars, meal, ...old } = original
  const store = createSaveStore(() => ({
    getItem: (key) => (key === 'moonlitKitchenV3' ? JSON.stringify(old) : null),
  }))
  assert.deepEqual(store.state, original)
})

test('好评每三碗奖励一份零件，普通销售不推进', () => {
  const s = fresh()
  for (let i = 0; i < 3; i++) {
    const id = (s.day + s.guest * 3) % 5
    s.pot = cook(food(id), food(5))
    taste(s)
    sell(s)
  }
  assert.equal(s.favorites, 3)
  assert.equal(s.parts, 1)
  s.pot = cook(food(5), food(5))
  taste(s)
  sell(s)
  assert.equal(s.favorites, 3)
  assert.equal(s.parts, 1)
})

test('旧存档中的装备和食材序号保持不变', () => {
  assert.deepEqual(
    tools.slice(0, 7).map(([name]) => name),
    ['藤编篮', '松脂火把', '土豆锤', '削皮刀', '薯条长矛', '土豆球手榴弹袋', '土豆炮'],
  )
  assert.deepEqual(ingredients.slice(0, 6), [
    '松茸',
    '青菜',
    '番茄心',
    '胡萝卜腿',
    '茄子脑',
    '金瓜王核',
  ])
})

test('七件装备的旧档只迁移一次，重置后不重新导入或清空偏好', () => {
  const records = new Map()
  const local = () => ({
    getItem: (k) => records.get(k) ?? null,
    setItem: (k, v) => records.set(k, v),
    removeItem: (k) => records.delete(k),
  })
  const dish = cook(food(2), food(1))
  const legacy = {
    levels: [1, 1, 4, 4, 4, 4, 4],
    day: 11,
    plays: 10,
    coins: 211,
    hands: [6, 0],
    bag: [food(5), food(3, 2)],
    pot: { ...dish, left: 1 },
    known: { [dish.key]: dish },
    buffs: [0, 1, -1, 0],
    guest: 9,
    sales: 9,
    slain: 24,
    boss: 2,
  }
  records.set('moonlitKitchenSave3', JSON.stringify(legacy))
  records.set('moonlitKitchenPrefs3', JSON.stringify({ volume: 0.33 }))
  const store = createSaveStore(local)
  assert.deepEqual(store.state, { ...fresh(), ...legacy, levels: [...legacy.levels, 0, 0, 0] })
  assert.deepEqual(JSON.parse(records.get('moonlitKitchenV3')), store.state)
  assert.equal(store.settings.volume, 0.33)
  store.state.coins++
  store.save()
  assert.equal(createSaveStore(local).state.coins, 212)
  store.reset()
  assert.deepEqual(JSON.parse(records.get('moonlitKitchenSave3')), legacy)
  assert.equal(createSaveStore(local).saved, false)
  assert.equal(createSaveStore(local).settings.volume, 0.33)
})

test('两份存档同时存在时直接续用工坊存档，不改写原数据', () => {
  const current = {
    ...fresh(),
    levels: [4, 7, 4, 4, 4, 4, 4, 10, 7, 4],
    hands: [7, 9],
    parts: 17,
    seals: 3,
    contract: 2,
    favorites: 8,
    completed: 11,
    record: 72,
    day: 14,
    plays: 13,
  }
  const records = new Map([
    ['moonlitKitchenV3', JSON.stringify(current)],
    ['moonlitKitchenSave3', JSON.stringify({ ...fresh(), levels: [1, 1, 4, 4, 0, 0, 0] })],
  ])
  const writes = []
  const store = createSaveStore(() => ({
    getItem: (key) => records.get(key) ?? null,
    setItem: (key) => writes.push(key),
    removeItem: (key) => writes.push(key),
  }))
  assert.equal(store.saved, true)
  assert.deepEqual(store.state, current)
  assert.deepEqual(writes, [])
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

test('十二种道具音效有信号，采样幅值不削波', () => {
  assert.equal(Foley.items.length, 12)
  Foley.items.forEach(([id], index) => {
    const samples = Foley.render(index, id === 6 ? 2 : 1)
    const peak = samples.reduce((p, n) => Math.max(p, Math.abs(n)), 0)
    assert(peak > 0.1 && peak < 1)
  })
})

test('构建产物内联所有脚本和样式，不引用外部资源', async () => {
  const html = await readFile(new URL('../dist/僵尸厨房.html', import.meta.url), 'utf8')
  assert(html.includes('<title>僵尸厨房 · 月光食堂</title>'))
  assert.match(html, /<style>[\s\S]+<\/style>/)
  assert.match(html, /three\.js authors/)
  assert.match(html, /moonlitKitchenSave3/)
  assert.doesNotMatch(
    html,
    /<!--(?:GAME|STYLES)-->|<script[^>]+src\s*=|<link\b|<img\b[^>]*src="(?!data:)|@import\s+url/i,
  )
})
