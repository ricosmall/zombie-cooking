import * as T from 'three'
import { V, orb } from '../graphics/primitives.js'
import { clamp } from './space.js'
const { max, cos, sin, PI, random: r } = Math
const ringGeo = new T.RingGeometry(0.935, 1, 48)
const rings = {}
export function ring(g, p, size, c) {
  const m = new T.Mesh(
    ringGeo,
    (rings[c] ??= new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: T.DoubleSide,
    })),
  )
  m.position.copy(p)
  m.position.y = 0.033
  m.rotation.x = -PI / 2
  m.scale.setScalar(size)
  g.add(m)
  return m
}
export function piece(run, m, v, lifetime, bounce = 0.36) {
  let spin = V(r() * 16 - 8, r() * 16 - 8, r() * 16 - 8)
  run.fx.push({ m, v, spin, lifetime, bounce })
}
export function spray(run, p, color, n, k) {
  for (let i = 0; i < n; i++) {
    let m = orb(
      run.root,
      i % 4 ? color : 0xffe297,
      p.x,
      p.y,
      p.z,
      0.026 + r() * 0.052,
      0.023 + r() * 0.1,
      0.038,
      i % 4 !== 0,
    )
    piece(run, m, V(r() - 0.5, r() * 0.95, r() - 0.5).multiplyScalar(k), 0.35 + r() * 0.39)
  }
}
export function waveFX(run, p, size, color) {
  let m = ring(run.root, p, 0.12, color)
  run.fx.push({ m, lifetime: 0.44, ring: size })
}
export function ragdoll(run, a, force) {
  // Move the pivot to the torso. The shoulder/hip anchors follow that rigid
  // frame, while each leaf limb swings about its own joint under gravity.
  const m = a.m
  m.position.y += 0.92 * a.size
  const joints = m.children.map((bone, i) => {
    bone.position.y -= 0.92
    return { bone, rest: bone.rotation.x, w: (r() - 0.5) * 11, limb: i >= 2, arm: i === 2 || i === 4 }
  })
  const velocity = force.clone().multiplyScalar(0.53)
  velocity.y = 7 + r() * 4
  run.fx.push({
    m,
    joints,
    velocity,
    spin: V(5 + r() * 4, (r() - 0.5) * 6, (r() - 0.5) * 7),
    lifetime: 2.64,
  })
}
function tumble(d, dt) {
  const { m, joints, spin, velocity } = d
  const steps = Math.max(1, Math.ceil(dt / 0.017)),
    step = dt / steps
  for (let j = 0; j < steps; j++) {
    velocity.y -= 17 * step
    m.position.addScaledVector(velocity, step)
    m.rotation.x += spin.x * step
    m.rotation.y += spin.y * step
    m.rotation.z += spin.z * step
    const up = V(0, 1, 0).applyQuaternion(m.quaternion.clone().invert())
    let floor = 0.31
    for (const { bone } of joints) {
      floor = max(floor, 0.23 - bone.position.dot(up))
    }
    floor *= m.scale.x
    const bounce = m.position.y < floor && velocity.y < 0
    for (const joint of joints) {
      const { bone, arm, rest, limb } = joint,
        angle = bone.rotation.x
      const torque = limb ? 14 * (up.z * cos(angle) + up.y * sin(angle)) * (arm ? -1 : 1) : 0
      joint.w += (torque - (angle - rest) * (limb ? 5 : 21) - joint.w * 2.15) * step
      if (bounce) joint.w = joint.w * -0.49 + spin.x * 0.45
      const limit = limb ? 1.48 : 0.34
      bone.rotation.x = clamp(angle + joint.w * step, rest - limit, rest + limit)
    }
    if (bounce) {
      m.position.y = floor
      velocity.y *= -0.36
      velocity.x *= 0.65
      velocity.z *= 0.65
      spin.multiplyScalar(0.58)
    }
  }
  if (d.lifetime < 0.33) m.scale.multiplyScalar(Math.exp(-dt * 8))
}
export function updateEffects(run, dt) {
  for (let i = run.fx.length - 1; i >= 0; i--) {
    const a = run.fx[i],
      m = a.m
    if ((a.lifetime -= dt) <= 0) {
      m.removeFromParent()
      run.fx.splice(i, 1)
      continue
    }
    if (a.beam) continue
    if (a.joints) tumble(a, dt)
    else if (a.ring) m.scale.setScalar((1 - a.lifetime / 0.44) * a.ring)
    else if (a.flare) m.scale.setScalar(a.flare * a.lifetime * 5.8)
    else {
      a.v.y -= 17 * dt
      m.position.addScaledVector(a.v, dt)
      if (m.position.y < 0.131 && a.v.y < 0) {
        m.position.y = 0.131
        a.v.y *= -a.bounce
        a.v.x *= 0.68
        a.v.z *= 0.68
        a.spin.multiplyScalar(0.58)
      }
      m.rotation.x += a.spin.x * dt
      m.rotation.y += a.spin.y * dt
      m.rotation.z += a.spin.z * dt
      if (a.lifetime < 0.29) m.scale.multiplyScalar(Math.exp(-dt * 9))
    }
  }
}
