import { dishes, ingredients } from './catalog.js'

// Every ticket is derived from the hunting night, never the following morning.
export function bookings(day) {
  const royal = day % 3 === 0
  const [i, j] = [
    [0, 1],
    [1, 1],
    [0, 0],
  ][(day - 1) % 3]
  const special = royal ? 5 : 2 + ((day - 1 + Math.floor(day / 3)) % 3)
  return [
    { name: '青灯菜市', i, j, x: -5, z: -20 - ((day - 1) % 3) * 4, seconds: 4, stars: 1, tip: 38 },
    {
      name: royal ? '金瓜御宴' : '赤灯猎场',
      i: day % 2,
      j: special,
      x: 5,
      z: -39 - Math.min(26, (day - 1) * 3),
      seconds: 7,
      stars: royal ? 3 : 2,
      tip: royal ? 136 : 76,
    },
  ].map((b, index) => ({
    ...b,
    index,
    title: dishes[b.i][b.j - b.i],
    recipe: `${ingredients[b.i]} ＋ ${ingredients[b.j]}`,
  }))
}

export function hold(stall, dt, inside) {
  if (!inside || stall.done) return false
  stall.elapsed += dt
  stall.done = stall.elapsed >= stall.seconds
  return stall.done
}

// Reserve two distinct edible portions. Prefer valuable stock for a high-paying order.
export function pairs(bag, ticket) {
  const chosen = []
  for (const id of [ticket.i, ticket.j]) {
    let best = -1
    bag.forEach((item, n) => {
      if (item.id !== id || item.trait >= 3 || chosen.includes(n)) return
      if (best === -1 || item.tier > bag[best].tier) best = n
    })
    if (best === -1) return []
    chosen.push(best)
  }
  return chosen
}

export const matches = (b, dish) => dish?.price > 0 && dish.i === b.i && dish.j === b.j
export const heat = (elapsed) => 1 - Math.abs(((elapsed / 1.2) % 2) - 1)
export const perfect = (value) => value >= 0.4 && value <= 0.64
export const signs = ['街边小摊', '人气食堂', '老街名店', '南山金匾']
export const thresholds = [0, 3, 6, 10]
export const rank = (stars) => thresholds.filter((goal) => stars >= goal).length - 1
export const awards = [
  '预订累积口碑',
  '守摊成功回复 20 体力',
  '守摊可补充用掉的便当',
  '散客售价再加 20%',
]
export const meals = [
  null,
  { name: '冰糖汤', text: '回复 40 体力，冰缓周围' },
  { name: '烈火油', text: '震飞周围，造成 160 伤害' },
]
