import { tools } from '../game/catalog.js'
import { V, orb, glow } from '../graphics/primitives.js'
import { dir, range } from './space.js'
import { waveFX, spray } from './effects.js'
const { min, abs, cos, sin, random: r } = Math
export function projectile(run, p, v, id, dmg) {
  let m = orb(
    run.root,
    id < 0 ? 0x98ff21 : 0xffbc42,
    p.x,
    p.y,
    p.z,
    id < 0 ? 0.25 : 0.177,
    0.17,
    0.19,
    false,
  )
  glow(m, id < 0 ? 0x99ff33 : 0xff901e, 0, 0, 0, 5.1, 0.74)
  run.shots.push({ m, v, id, dmg, fuse: id === 5 ? 1.16 : 2.52 })
}
function boom(run, p, id, dmg) {
  const size = id === 6 ? 6.83 : 4.9
  run.light.position.copy(p)
  run.light.position.y += 1
  run.flash = 0.37
  run.shake = 0.096
  waveFX(run, p, size, 0xffab2d)
  spray(run, p, 0xfc761b, 39, 13.5)
  run.play(id, 'explode')
  let m = glow(run.root, 0xffad26, p.x, p.y + 0.61, p.z, size * 1.83, 1.43)
  run.fx.push({ m, lifetime: 0.34, flare: size })
  for (let a of [...run.enemies]) {
    const diff = a.p.clone().sub(p)
    diff.y = 0
    if (diff.length() < size && p.y < 5)
      run.damage(a, dmg, diff.normalize().multiplyScalar(id === 6 ? 19 : 14), true)
  }
}
export function fire(run, h) {
  let id = run.state.hands[h]
  if (id < 2) {
    if (run.justPressed[h]) {
      run.play(id, 'all', 0.66)
      run.note(id === 0 ? '藤编篮 · 扩容与拾取自动生效' : '松脂火把 · 自动驱散普通丧尸')
    }
    return
  }
  const [, , , base, cd, reach, arc] = tools[id],
    power = Math.round(base * (1 + (run.state.levels[id] - 1) * 0.36) * (1 + run.state.buffs[1] * 0.12))
  run.cd[h] = cd
  run.swing[h] = 1
  const f = dir(run.yaw)
  if (id >= 5) {
    const v = dir(run.yaw).multiplyScalar(cos(run.pitch))
    v.y = sin(run.pitch)
    v.multiplyScalar(id === 5 ? 13 : 36)
    if (id === 5) v.y += 3.6
    projectile(
      run,
      run.pos
        .clone()
        .add(V(0, 1.46, 0))
        .addScaledVector(f, 0.56),
      v,
      id,
      power,
    )
    run.shake = 0.045
    run.play(id, 'launch')
    return
  }
  let hit = false
  for (let a of [...run.enemies]) {
    const delta = a.p.clone().sub(run.pos),
      distance = delta.length()
    if (distance > reach + 0.35 * a.size || delta.normalize().dot(f) < cos(arc)) continue
    hit = true
    const crit =
      id === 3
        ? r() < 0.38
        : abs(run.pitch - Math.atan2(a.size * 1.57 - 1.55, distance)) < 0.105 && delta.dot(f) > 0.966
    run.damage(
      a,
      Math.round(power * (crit ? 1.68 : 1)),
      f.clone().multiplyScalar(id === 2 ? 10.5 : id === 4 ? 5 : 1.27),
      false,
      crit,
    )
  }
  run.play(id, hit ? 'all' : 'swing', hit ? 1 : 0.77)
}
export function updateProjectiles(run, dt) {
  for (let i = run.shots.length - 1; i >= 0; i--) {
    const s = run.shots[i],
      p = s.m.position
    s.fuse -= dt
    const steps = Math.ceil(dt * 75)
    for (let j = 0; j < steps; j++) {
      p.addScaledVector(s.v, dt / steps)
      if (s.id === 5) {
        s.v.y -= (14 * dt) / steps
        if (p.y < 0.16) {
          if (s.v.y < -0.85) run.play(5, 'bounce', min(1, abs(s.v.y) / 6))
          p.y = 0.16
          s.v.y = abs(s.v.y) * 0.42
          s.v.x *= 0.51
          s.v.z *= 0.51
        }
      }
      const impact =
        s.id < 0
          ? range(p, run.pos) < 0.81 && p.y < 2.1
          : run.enemies.some((a) => range(a.p, p) < a.size * 0.68 && p.y < a.size * 2.21)
      const wall = p.x > 10.7 || p.x < -10.7 || p.z < -105 || p.z > 7.8
      if (impact || wall || p.y < 0 || s.fuse <= 0) {
        if (s.id < 0) {
          if (impact) run.hurtPlayer(s.dmg, p)
          spray(run, p, 0xadff50, 7, 4)
        } else boom(run, p, s.id, s.dmg)
        run.shots.splice(i, 1)
        s.m.removeFromParent()
        break
      }
    }
  }
}
