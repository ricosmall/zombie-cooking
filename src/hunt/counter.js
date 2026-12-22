import { box, group } from '../graphics/primitives.js'
import { range, stickToStreet } from './space.js'
import { ring, spray, waveFX } from './effects.js'

// A carrot commits to a lane. Eggplants mark the player's old position.
// The preview and the hit test share the same fixed target, even after a dodge.
export function windUp(run, a, toward, distance) {
  a.target = run.pos.clone()
  a.alert = group(run.root)
  if (a.id === 3) {
    a.wind = 0.84
    a.lane = toward.clone()
    a.travel = distance + 1.5
    const origin = a.p.clone().addScaledVector(a.lane, a.travel / 2)
    a.alert.position.copy(origin)
    a.alert.rotation.y = Math.atan2(toward.x, toward.z)
    for (const side of [-1, 1])
      box(a.alert, 0xff5029, side * 1.1, 0.05, 0, 0.09, 0.024, a.travel, false)
  } else {
    a.wind = 1.19
    ring(a.alert, a.target, 2.35, 0xff385d)
    a.pulse = ring(a.alert, a.target, 0.1, 0xff8336)
  }
  run.sound(237, 0.26, 0.052, 'triangle', 535)
}

export function inDanger(run, a) {
  if (!a.target) return range(run.pos, a.p) < (a.boss ? 4 : 1.79 * a.size + 0.45)
  if (a.id === 3) {
    const relative = run.pos
      .clone()
      .sub(a.target)
      .addScaledVector(a.lane, a.travel - 1.5)
    const at = Math.max(0, Math.min(a.travel, relative.dot(a.lane)))
    return relative.addScaledVector(a.lane, -at).length() <= 1.1
  }
  return range(run.pos, a.target) <= 2.35
}

export function strike(run, a) {
  if (inDanger(run, a)) run.hurtPlayer(a.id === 3 ? 15 : 18, a.p)
  if (a.id === 3) {
    for (let i = 1; i <= 4; i++)
      spray(run, a.p.clone().addScaledVector(a.lane, (i * a.travel) / 4), 0xffb521, 4, 3)
    stickToStreet(a.p.addScaledVector(a.lane, a.travel))
  } else {
    waveFX(run, a.target, 2.35, 0xce69ff)
    spray(run, a.target, 0xd832ff, 18, 7)
  }
  a.stun = 0.53
  a.target = a.pulse = null
  a.skill = 5
}

export function counter(run) {
  if (!run.enemies.some((a) => a.wind > 0 && a.wind <= 0.35 && inDanger(run, a))) return
  run.rush = 2.1
  run.dash = 0.55
  run.cd.fill(0)
  run.invul = 0.67
  run.sound(311, 0.22, 0.19, 'sine', 1200)
  run.note('完美闪避 · 双手重置，反击伤害翻倍', '#fff5ac')
  waveFX(run, run.pos, 4.6, 0xffed8a)
  for (const a of run.enemies) {
    if (range(a.p, run.pos) <= 6) a.slow = Math.max(a.slow, 1.6)
  }
}
