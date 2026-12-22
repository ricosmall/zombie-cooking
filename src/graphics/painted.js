import * as T from 'three'
import { group, mesh, quad } from './primitives.js'
import { mapOf } from './art.js'

// Cut-outs live at the actual actor position. Alpha testing writes opaque
// depth for overlapping enemies, while gaps between limbs remain transparent.
const materials = new Map()
function paper(name, flash = false) {
  const key = `${name}:${flash}`
  if (!materials.has(key)) {
    const map = mapOf(name)
    materials.set(
      key,
      new T.MeshLambertMaterial({
        map,
        emissiveMap: map,
        emissive: flash ? 0xffdbb1 : 0xffffff,
        emissiveIntensity: flash ? 2.6 : 0.66,
        color: 0x999999,
        alphaTest: 0.46,
        alphaToCoverage: true,
        side: T.DoubleSide,
      }),
    )
  }
  return materials.get(key)
}
const faces = [
  null,
  null,
  ['grin', 'roar'],
  ['carrotHead', 'carrotRoar'],
  ['aubergine', 'aubergineRoar'],
  ['crown', 'crownRoar'],
]

// Order matches the combat rig used by dismemberment and ragdoll physics.
export function monster(id) {
  const root = group()
  root.userData.id = id
  const joint = (name, x, y, z, w, h, dy) => {
    const bone = group(root, x, y, z)
    mesh(bone, quad, paper(name), 0, dy, 0, w, h, 1)
  }
  joint('apron', 0, 0.88, 0.01, 0.98, 0.97, -0.125)
  joint(faces[id][0], 0, 1.55, 0.13, [0, 0, 1.28, 0.96, 0.88, 1.47][id], id === 2 ? 1.23 : 1.36, 0)
  for (const s of [-1, 1]) {
    joint('claw', s * 0.385, 1.045, 0.084, s * 0.37, 0.55, -0.236)
    joint('boot', s * 0.204, 0.55, 0, s * 0.39, 0.55, -0.275)
  }
  return root
}
export function pose(root, t, attack = 0, hit = 0) {
  const id = root.userData.id
  const [body, head] = root.children
  const wind = attack < 0,
    step = Math.sin(t),
    pulse = 1 + 0.021 * Math.sin(2 * t)
  head.children[0].material = paper(faces[id][Number(wind || attack > 0)], hit > 0.24)
  head.rotation.z = 0.062 * step + hit * 0.22
  head.position.set(
    0.046 * step,
    1.55 + 0.033 * Math.sin(t * 2) - 0.08 * hit + 0.08 * attack,
    0.13 + 0.21 * attack,
  )
  head.scale.set(pulse, 1 - 0.044 * hit + (wind ? 0.04 : 0), 1)
  body.rotation.z = 0.055 * step
  body.position.y = 0.884 + 0.024 * Math.sin(t * 2)
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1,
      lift = Math.max(0, side * step)
    const hand = root.children[2 + i * 2],
      foot = root.children[3 + i * 2]
    hand.rotation.z = side * (0.35 + 0.23 * step + (wind ? 0.66 : 0) + attack * 0.23)
    hand.position.z = 0.084 + 0.38 * Math.max(0, attack) + 0.02 * side * step
    hand.position.y = 1.045 + 0.06 * side * step + 0.17 * attack
    hand.scale.setScalar(1 + Math.max(0, attack) * 0.55)
    foot.children[0].material = paper(lift > 0.55 ? 'step' : 'boot')
    foot.position.y = 0.55 + 0.11 * lift
    foot.position.z = -0.09 + lift * 0.05
    foot.rotation.z = side * 0.05 * lift
  }
}
export function pickup(id) {
  const root = group()
  const ratio = mapOf(id).image.width / mapOf(id).image.height
  mesh(root, quad, paper(id), 0, 0.38, 0, 0.76 * ratio, 0.76, 1)
  return root
}
