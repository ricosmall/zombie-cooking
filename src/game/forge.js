import { tools } from './catalog.js'

// Index by current level. Less expensive early decisions, scarce seals at the top.
export const MAX_LEVEL = 10
const prices = [0, 55, 90, 135, 195, 260, 345, 450, 595, 780]
const metal = [0, 0, 0, 1, 2, 3, 4, 5, 7, 9]
const seals = [0, 0, 0, 0, 0, 0, 1, 1, 2, 3]
const coefficients = [0.86, 0.86, 1, 0.96, 1.05, 1.13, 1.33, 1.09, 1.24, 1]
const purchaseParts = [0, 0, 0, 0, 0, 1, 4, 2, 3, 1]
export const perks = [
  ['拾取半径 +0.7 米', '野采稀有度加成', '手动搜集半径 6 米'],
  ['驱散半径 +0.5 米', '近身灼烧', '灼烧伤害翻倍'],
  ['震击 · 强力击退', '横扫一周', '重击附带短暂眩晕'],
  ['暴击率升至 52%', '暴击回复 3 体力', '暴击伤害升至 230%'],
  ['突刺延长 1.5 米', '贯穿角度加宽', '穿刺附加减速'],
  ['爆破半径 +1 米', '爆炸附加减速', '爆破半径再增 1.5 米'],
  ['爆破半径 +0.8 米', '装填时间缩短 15%', '对首领额外伤害 35%'],
  ['射程延长 2 米', '冰雾持续时间翻倍', '冻僵普通丧尸'],
  ['多跳 1 个目标', '跳跃距离 +3 米', '多跳 2 个目标'],
  ['格挡延长至 0.9 秒', '盾击回复 5 体力', '格挡延长至 1.3 秒'],
]
export const ranks = [4, 7, 10]
export function quote(level, id) {
  if (!tools[id] || !Number.isInteger(level) || level < 0 || level >= MAX_LEVEL) return null
  return {
    coins: level ? Math.ceil(prices[level] * coefficients[id]) : tools[id][2],
    parts: level ? metal[level] : purchaseParts[id],
    seals: level ? seals[level] : 0,
  }
}
export const affordable = (state, q) => !!q && ['coins', 'parts', 'seals'].every((k) => state[k] >= q[k])
export function stats(id, level) {
  const [, , , power, cooldown, reach, arc] = tools[id]
  const lv = Math.max(1, level),
    a = lv >= 4,
    b = lv >= 7,
    c = lv >= 10
  if (id === 0) return { cap: 15 + lv, radius: 2.17 + (a ? 0.7 : 0) }
  if (id === 1) return { radius: 3.2 + 0.077 * (lv - 1) + (a ? 0.5 : 0), burn: b ? (c ? 36 : 18) : 0 }
  const damage = Math.round(power * (1 + Math.min(3, lv - 1) * 0.36 + Math.max(0, lv - 4) * 0.16))
  const cd = cooldown * (1 - 0.012 * (lv - 1)) * (id === 6 && b ? 0.85 : 1)
  return {
    damage,
    cd,
    reach: reach + (a ? (id === 4 ? 1.5 : id === 7 ? 2 : 0) : 0),
    arc: id === 2 && b ? Math.PI : id === 4 && b ? 0.61 : arc,
    blast: id === 5 ? 4.9 + (a ? 1 : 0) + (c ? 1.5 : 0) : 6.83 + (a ? 0.8 : 0),
    jumps: 3 + (a ? 1 : 0) + (c ? 2 : 0),
    guard: c ? 1.3 : a ? 0.9 : 0.65,
  }
}
export function summary(id, level) {
  const s = stats(id, level)
  if (id === 0) return `${s.cap} 格 · ${s.radius.toFixed(1)} 米拾取`
  if (id === 1) return `${s.radius.toFixed(1)} 米基础驱散${s.burn ? ' · 灼烧 ' + s.burn : ''}`
  return `${s.damage} 伤害 · ${s.cd.toFixed(2)} 秒间隔`
}
