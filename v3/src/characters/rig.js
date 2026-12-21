import { zombie } from './zombie.js'
import { customer } from './customer.js'
import { customers } from '../game/catalog.js'
import * as T from 'three'

// Bake intricately sculpted pieces in bind space without flattening the normals or
// the original six moving joints. Instances share all vertex data and materials.
const V = T.Vector3
const mats = [
  new T.MeshPhongMaterial({ vertexColors: true, shininess: 27, specular: 0x251f18 }),
  new T.MeshBasicMaterial({ vertexColors: true }),
  new T.MeshPhongMaterial({ vertexColors: true, shininess: 58, specular: 0x918785 }),
  new T.MeshPhongMaterial({ vertexColors: true, shininess: 18, specular: 0x111716, side: T.DoubleSide }),
]
export function bakePart(source, scale, pivot) {
  const out = new T.Group(),
    normalMatrix = new T.Matrix3(),
    v = new V()
  out.position.copy(pivot)
  const parts = mats.map(() => ({ p: [], n: [], c: [], idx: [] }))
  source.traverse((o) => {
    if (o.isSprite) {
      const sprite = o.clone()
      sprite.position.setFromMatrixPosition(o.matrixWorld).multiplyScalar(scale).sub(pivot)
      sprite.scale.setFromMatrixScale(o.matrixWorld).multiplyScalar(scale)
      out.add(sprite)
      return
    }
    if (!o.isMesh) return
    let m = o.material,
      col = m.color,
      geo = o.geometry
    const target = m.isMeshBasicMaterial ? 1 : m.side === T.DoubleSide ? 3 : m.shininess >= 40 ? 2 : 0
    const { p, n, c, idx } = parts[target],
      base = p.length / 3
    normalMatrix.getNormalMatrix(o.matrixWorld)
    const count = geo.attributes.position.count
    for (let j = 0; j < count; j++) {
      v.fromBufferAttribute(geo.attributes.position, j)
        .applyMatrix4(o.matrixWorld)
        .multiplyScalar(scale)
        .sub(pivot)
      p.push(v.x, v.y, v.z)
      v.fromBufferAttribute(geo.attributes.normal, j).applyNormalMatrix(normalMatrix)
      n.push(v.x, v.y, v.z)
      const ao = target === 1 ? 1 : 0.963 + v.y * 0.037
      c.push(col.r * ao, col.g * ao, col.b * ao)
    }
    if (geo.index) for (let j of geo.index.array) idx.push(j + base)
    else for (let j = 0; j < count; j++) idx.push(j + base)
  })
  parts.forEach(({ p, n, c, idx }, i) => {
    if (!p.length) return
    const geo = new T.BufferGeometry()
    for (const [name, data] of [
      ['position', p],
      ['normal', n],
      ['color', c],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(data, 3))
    geo.setIndex(idx)
    geo.computeBoundingSphere()
    out.add(new T.Mesh(geo, mats[i]))
  })
  return out
}
const rigs = new Map()
export function monster(id) {
  if (!rigs.has(id)) {
    const { g, head, arms } = zombie(id)
    g.updateMatrixWorld(true)
    const [l, r, torso] = g.children
    const scale = 0.709,
      rig = new T.Group()
    rig.name = ['', '', '番茄丧尸', '胡萝卜丧尸', '茄子丧尸', '金瓜王'][id]
    rig.add(bakePart(torso, scale, new V(0, 0.92, 0)), bakePart(head, scale, new V(0, 1.53, 0.14)))
    for (let k = 0; k < 2; k++) {
      const leg = k ? r : l
      rig.add(
        bakePart(arms[k], scale, arms[k].position.clone().multiplyScalar(scale)),
        bakePart(leg, scale, new V(leg.position.x * scale, 0.58, 0)),
      )
    }
    rigs.set(id, rig)
  }
  return rigs.get(id).clone()
}
export function pose(g, t, attack = 0, hit = 0) {
  const [b, h, a, l, A, L] = g.children
  h.position.y = 1.53 + 0.025 * Math.sin(2 * t)
  h.position.z = 0.14 + 0.223 * attack
  h.rotation.x = attack * 0.54 - hit * 0.48
  h.rotation.z = 0.074 * Math.sin(t)
  b.rotation.y = 0.144 * Math.sin(t)
  a.rotation.x = Math.sin(t) * 0.26 - attack * 1.17 - 0.21
  A.rotation.x = -Math.sin(t) * 0.29 - attack * 1.1 - 0.16
  l.rotation.x = 0.432 * Math.sin(t)
  L.rotation.x = -l.rotation.x
}
export function visitor(id) {
  const { g, head } = customer(id)
  g.updateMatrixWorld(true)
  const scale = 0.718
  const face = bakePart(head, scale, new V(0, 1.56, 0))
  head.removeFromParent()
  const guest = bakePart(g, scale, new V())
  guest.add(face)
  face.name = 'face'
  guest.name = customers[id]
  return guest
}
