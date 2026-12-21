import { tools, customers } from './catalog.js'
import { cook } from './recipes.js'

export const guest = (state) => state.guest % customers.length
export const favorite = (state) => (state.guest * 3 + state.day) % 5
export const isFav = (state, dish) => [dish.i, dish.j].includes(favorite(state))
export const price = (state, dish) => Math.floor(dish.price * (isFav(state, dish) ? 1.5 : 1))
export const cost = (level, id) =>
  level === 0 ? tools[id][2] : Math.ceil((tools[id][2] / 3 + 26) * level)

export function equip(state, id, slot) {
  if (!state.levels[id]) return false
  if (state.hands[slot] === id) return true
  if (state.hands.includes(id)) state.hands.reverse()
  else state.hands[slot] = id
  return true
}

export function buy(state, id, slot) {
  const level = state.levels[id]
  if (!tools[id]?.[3] || level >= 4) return false
  const amount = cost(level, id)
  if (state.coins < amount) return false
  state.coins -= amount
  state.levels[id]++
  if (!level) equip(state, id, slot)
  return true
}

export function prepare(state, indices) {
  if (state.pot || indices.length !== 2 || indices[0] === indices[1]) return false
  const chosen = indices.map((index) => state.bag[index])
  if (chosen.some((a) => !a || a.trait === 5)) return false
  state.pot = cook(...chosen)
  state.bag = state.bag.filter((_, j) => !indices.includes(j))
  return true
}

function consume(state) {
  if (!--state.pot.left) state.pot = null
}

export function taste(state) {
  const dish = state.pot
  if (!dish) return null
  const first = !state.known[dish.key]
  state.known[dish.key] = { ...dish }
  const buff = state.buffs
  buff[dish.stat] += dish.power
  if (dish.kind === 2) buff[0]--
  state.buffs = buff.map((v) => Math.min(6, Math.max(-4, v)))
  consume(state)
  return { first, dish }
}

export function sell(state) {
  const dish = state.pot
  if (!dish || !state.known[dish.key] || !dish.price) return 0
  const amount = price(state, dish)
  state.coins += amount
  state.sales++
  state.guest++
  consume(state)
  return amount
}

export function settle(state, run, dead) {
  const got = run.bag.slice(0, dead ? Math.floor(run.bag.length / 2) : run.bag.length)
  state.bag.push(...got)
  state.slain += run.kills
  state.boss += Number(run.bossKill)
  state.plays++
  state.day++
  state.buffs = [0, 0, 0, 0]
  return { got, lost: run.bag.length - got.length }
}
