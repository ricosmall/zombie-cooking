import { customers } from './catalog.js'
import { cook } from './recipes.js'
import { quote, affordable } from './forge.js'
import { rewards } from './orders.js'
import { bookings, matches, meals, perfect, rank } from './market.js'

export const guest = (state) => state.guest % customers.length
export const favorite = (state) => (state.guest * 3 + state.day) % 5
export const isFav = (state, dish) => [dish.i, dish.j].includes(favorite(state))
export const price = (state, dish) =>
  Math.floor(dish.price * (isFav(state, dish) ? 1.5 : 1) * (rank(state.stars) >= 3 ? 1.2 : 1))

export function equip(state, id, slot) {
  if (!state.levels[id]) return false
  if (state.hands[slot] === id) return true
  if (state.hands.includes(id)) state.hands.reverse()
  else state.hands[slot] = id
  return true
}

export function buy(state, id, slot) {
  const level = state.levels[id]
  const q = quote(level, id)
  if (!affordable(state, q)) return false
  state.coins -= q.coins
  state.parts -= q.parts
  state.seals -= q.seals
  state.levels[id]++
  if (!level) equip(state, id, slot)
  return true
}

export function prepare(state, indices, heat) {
  if (state.pot || indices.length !== 2 || indices[0] === indices[1]) return false
  const chosen = indices.map((index) => state.bag[index])
  if (chosen.some((a) => !a || a.trait === 5)) return false
  state.pot = cook(...chosen)
  const d = state.pot
  if (d.price && Number.isFinite(heat)) {
    if (perfect(heat)) {
      d.left++
      d.method = '金火 · 多一碗'
    } else if (heat < 0.4) {
      d.power++
      d.method = '慢炖 · 效果加强'
    } else {
      d.price = Math.floor(d.price * 1.6)
      d.method = '收汁 · 售价 +60%'
    }
  }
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
  if (isFav(state, dish)) {
    state.favorites++
    if (state.favorites % 3 === 0) state.parts++
  }
  state.coins += amount
  state.sales++
  state.guest++
  consume(state)
  return amount
}

export function pack(state, id) {
  const dish = state.pot
  if (!meals[id] || state.meal || !dish?.price || !state.known[dish.key]) return false
  state.meal = id
  consume(state)
  return true
}

export function deliver(state, index) {
  const dish = state.pot
  if (!state.tickets[index] || !dish || !state.known[dish.key]) return 0
  const ticket = bookings(state.day - 1)[index]
  if (!matches(ticket, dish)) return 0
  state.tickets[index] = false
  state.stars += ticket.stars
  state.coins += dish.price + ticket.tip
  state.sales++
  consume(state)
  return dish.price + ticket.tip
}

export function settle(state, run, dead) {
  const reward = rewards(run, dead)
  state.parts += reward.parts
  state.seals += reward.seals
  state.coins += reward.coins
  if (reward.complete) state.completed++
  state.record = Math.max(state.record, Math.floor(run.record || 0))
  const got = run.bag.slice(0, dead ? Math.floor(run.bag.length / 2) : run.bag.length)
  state.bag.push(...got)
  state.slain += run.kills
  state.boss += Number(run.bossKill)
  state.plays++
  state.day++
  state.buffs = [0, 0, 0, 0]
  state.tickets = [0, 1].map((index) => !dead && !!run.stalls?.[index]?.done)
  state.meal = 0
  return { got, lost: run.bag.length - got.length, reward }
}
