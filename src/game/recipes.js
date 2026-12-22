import { dishes, names } from './catalog.js'
export function ingredient(id, risk = 0, boss = false) {
  const roll = Math.random() + Math.min(0.56, risk * 0.087)
  const tier = boss
    ? Math.random() < 0.5
      ? 2
      : 3
    : roll > 1.31
      ? 3
      : roll > 0.96
        ? 2
        : roll > 0.66
          ? 1
          : 0
  const t = Math.random(),
    trait = boss
      ? t > 0.5
        ? 1
        : 0
      : t < 0.51
        ? 0
        : t < 0.68
          ? 1
          : t < 0.81
            ? 2
            : t < 0.89
              ? 3
              : t < 0.96
                ? 4
                : 5
  return { id, tier, trait }
}
export function cook(a, b) {
  let [i, j] = [a.id, b.id].sort((x, y) => x - y),
    traits = [a.trait, b.trait],
    level = a.tier + b.tier
  let kind = traits.includes(4)
    ? 4
    : traits.includes(3)
      ? 3
      : traits.includes(2)
        ? 2
        : traits.includes(1)
          ? 1
          : 0
  let title = ['', '蜜汁', '爆辣', '馊掉的', '毒性'][kind] + dishes[i][j - i],
    key = `${i}${j}:${kind}`
  let stat = (i * 3 + j * 2) % 4,
    power = 1 + Math.floor(level / 2) + (kind === 1 ? 1 : 0)
  if (kind === 2) {
    stat = 1
    power += 1
  }
  if (kind >= 3) {
    stat = kind === 4 ? 0 : 2
    power = -1
  }
  const price = kind >= 3 ? 0 : 12 + (i + j) * 2 + level * 7 + (kind === 1 ? 5 : 0)
  return { key, i, j, title, kind, stat, power, price, left: 2 }
}
export const effect = (stat, value) =>
  `${names[stat]} ${value > 0 ? '+' : ''}${value * [15, 12, 8, 6][stat]}${stat ? '%' : ''}`
export const benefit = (d) => effect(d.stat, d.power) + (d.kind === 2 ? '，体力 -15' : '')
