// One contract can be accepted per run. Only a successful extraction pays it.
const forecasts = [
  { name: '小雨', tip: '留意青色补给箱', fog: 0.036, tint: 0x23425a },
  { name: '菌雾', tip: '能见度降低，野采更稀有', fog: 0.066, tint: 0x23514a, forage: 1.8 },
  {
    name: '赤潮',
    tip: '丧尸加速，精英额外掉零件',
    fog: 0.038,
    tint: 0x602d43,
    speed: 1.23,
    eliteBonus: 1,
  },
  { name: '雷雨', tip: '补给箱额外提供 1 零件', fog: 0.048, tint: 0x333964, cacheBonus: 1 },
]
export const forecast = (day) => forecasts[day <= 3 ? 0 : (day - 3) % 4]
export function contracts(day) {
  const stage = Math.min(4, Math.floor((day - 1) / 5))
  const goals = [
    {
      name: '当季鲜采',
      action: '收集食材',
      key: 'harvest',
      depth: 18,
      need: 4 + stage,
      coins: 25,
      parts: 1,
      seals: 1,
    },
    {
      name: '街区清剿',
      action: '击杀丧尸',
      key: 'kills',
      need: 4 + stage * 2,
      coins: 45 + stage * 5,
      parts: 2,
      seals: 1,
    },
  ]
  const hard =
    day % 3 === 0
      ? { name: '王冠悬赏', action: '击败金瓜王', key: 'bossKill', need: 1 }
      : day % 3 === 1
        ? { name: '失落货单', action: '开启补给箱', key: 'opened', need: day < 7 ? 2 : 3 }
        : { name: '精英追猎', action: '击败精英', key: 'elites', need: day < 7 ? 1 : 2 }
  return [...goals, { ...hard, coins: 85 + stage * 10, parts: 3, seals: 2 }]
}
export function progress(run) {
  const q = run.order
  const n = Math.min(Number(run[q.key]) || 0, q.need)
  const shallow = q.depth && !(run.record >= q.depth)
  return {
    n,
    complete: n >= q.need && !shallow,
    text: `${q.action} ${n}/${q.need}${shallow ? ` · 深入 ${q.depth}m` : ''}`,
  }
}
export function rewards(run, dead) {
  const complete = !!run.order && progress(run).complete && !dead
  const q = complete ? run.order : null
  return {
    complete,
    coins: q?.coins || 0,
    parts: dead ? 0 : (run.parts || 0) + (q?.parts || 0),
    seals: dead ? 0 : (q?.seals || 0) + (run.bossKill ? 1 : 0),
  }
}
