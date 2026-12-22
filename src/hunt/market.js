import { bookings, hold, meals, rank } from '../game/market.js'
import { ingredients } from '../game/catalog.js'
import { V, group, box, glow, orb, sign, mesh, quad, texture } from '../graphics/primitives.js'
import { MeshBasicMaterial } from 'three'
import { plates } from '../slice/plates.js'
import { range } from './space.js'
import { ring, waveFX } from './effects.js'

const radius = 3.65
const stalls = []
function shopfront(root, b) {
  const side = b.index ? 1 : -1
  // These storefronts move with the reservation coordinates, on the far
  // side of the curb. Only the temporary objective ring disappears on capture.
  stalls[b.index] ??= new MeshBasicMaterial({
    map: texture(512, 608, (g) => {
      g.drawImage(plates.alley, b.index ? 870 : 35, 104, b.index ? 404 : 425, 454, 0, 0, 512, 608)
    }),
  })
  mesh(root, quad, stalls[b.index], side * 5.95, 1.96, 0, 4.55, 3.91, 1).rotateY(
    (-side * Math.PI) / 2,
  )
}

export function lightStalls(run) {
  run.meal = run.state.meal
  run.lunch = document.querySelector('#lunch')
  run.lunch.hidden = !run.meal
  run.lunch.textContent = meals[run.meal]?.name || ''
  run.pantry = ingredients.map(
    (_, id) => run.state.bag.filter((a) => a.id === id && a.trait < 3).length,
  )
  run.stalls = bookings(run.state.day).map((b) => {
    const color = b.index ? 0xff7337 : 0x4bffce
    const root = group(run.root, b.x, 0, b.z)
    shopfront(root, b)
    const beacon = group(root)
    ring(beacon, V(), radius, color)
    for (const s of [-1, 1]) {
      box(beacon, 0x372826, s * 2.3, 1.8, -2.4, 0.14, 3.6, 0.14)
      box(beacon, color, s * 2.3, 1.72, -2.32, 0.042, 3.3, 0.02, false)
      const lamp = group(beacon, s * 1.92, 2.82, -2.4)
      orb(lamp, color, 0, 0, 0, 0.29, 0.41, 0.29, false)
      glow(lamp, color, 0, 0, 0.1, 2.7)
      for (const d of [-1, 1]) box(lamp, 0x7b411b, 0, d * 0.34, 0, 0.32, 0.095, 0.32)
    }
    box(beacon, 0x583628, 0, 3.62, -2.4, 5.69, 0.17, 0.32)
    box(beacon, color, 0, 3.72, -2.4, 5.8, 0.063, 0.33, false)
    sign(beacon, b.name, 0, 3.29, -2.21, 3.11, 0.81, '#fff3cf', b.index ? '#b02c12' : '#076557')
    const pulse = ring(beacon, V(), radius, color)
    return { ...b, root, beacon, pulse, color, elapsed: 0, done: false }
  })
}

export function updateStalls(run, dt) {
  for (const s of run.stalls) {
    if (s.done) continue
    const distance = range(run.pos, s.root.position)
    s.pulse.scale.setScalar(radius * (1 - (run.time % 1.7) / 5))
    s.inside = distance <= radius
    if (!s.alerted && distance < 10) {
      s.alerted = true
      if (s.index && s.j !== 5) run.spawn(s.j, V(s.x, 0, s.z - 2), true)
      run.spawn(s.index ? 3 : 2, V(s.x - 2, 0, s.z - 5))
      run.note(`${s.name} · 进入光圈守 ${s.seconds} 秒`, '#fff1aa')
    }
    if (s.index && !s.wave && s.elapsed >= s.seconds / 2) {
      s.wave = true
      run.spawn(4, V(s.x - 4, 0, s.z - 6))
      run.spawn(3, V(s.x + 3, 0, s.z + 6))
      run.sound(150, 0.42, 0.12, 'sawtooth', 80)
      run.note('夹击！留意背后冲撞', '#ff9074')
    }
    if (!hold(s, dt, s.inside)) continue
    s.inside = false
    s.beacon.visible = false
    const level = rank(run.state.stars)
    if (level >= 1) run.hp = Math.min(run.maxHp, run.hp + 20)
    if (level >= 2 && run.state.meal) {
      run.meal = run.state.meal
      run.lunch.hidden = false
    }
    // One guaranteed vegetable. The second portion must come from the hunt or pantry.
    run.drop(s.i, run.pos, true)
    run.guard = Math.max(run.guard, 3.5)
    waveFX(run, s.root.position, 6, s.color)
    run.sound(583, 0.45, 0.23, 'sine', 1300)
    run.note(`${s.name} · 已取单！护盾中可撤回`, '#ffe9a5')
  }
}

export function useMeal(run) {
  if (!run.meal) return run.note('白天可将一碗好菜打包作便当')
  const ice = run.meal === 1
  run.note(`${meals[run.meal].name} · ${meals[run.meal].text}`, ice ? '#94ecff' : '#ffb65f')
  run.meal = 0
  run.lunch.hidden = true
  run.guard = Math.max(run.guard, 0.75)
  run.play(ice ? 10 : 6, ice ? 'all' : 'explode')
  waveFX(run, run.pos, 9, ice ? 0x70eeff : 0xff712b)
  if (ice) run.hp = Math.min(run.maxHp, run.hp + 40)
  for (const a of [...run.enemies]) {
    if (range(a.p, run.pos) > 9) continue
    if (ice) a.slow = 4
    else run.damage(a, 160, a.p.clone().sub(run.pos).normalize().multiplyScalar(17), true)
  }
}

export function goal(run) {
  const first = run.stalls[run.state.route]
  const active =
    run.stalls.find((s) => s.inside) || (first.done ? run.stalls.find((s) => !s.done) : first)
  // Count shared ingredients once. A second order can consume the same vegetable.
  const stock = [...run.pantry]
  for (const a of run.bag) if (a.trait < 3) stock[a.id]++
  for (const s of run.stalls) {
    if (!s.done) continue
    stock[s.i]--
    stock[s.j]--
  }
  const need = stock.findIndex((n) => n < 0)
  if (need >= 0 && !active?.inside) {
    const target = run.drops
      .filter((d) => d.id === need && !(d.roll?.trait >= 3))
      .sort((a, b) => range(a.g.position, run.pos) - range(b.g.position, run.pos))[0]
    const enemy = run.enemies.find((a) => a.id === need)
    return {
      p: target?.g.position || enemy?.p,
      name: `${target || need < 2 ? '拾取' : '猎取'}${ingredients[need]}`,
      missing: true,
      color: '#ffd772',
    }
  }
  return (
    active && {
      p: active.root.position,
      name: active.name,
      color: active.index ? '#ffac78' : '#82ffdb',
      stall: active,
    }
  )
}
