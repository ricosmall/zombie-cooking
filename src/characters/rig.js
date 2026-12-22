import * as T from 'three'
import { texture } from '../graphics/primitives.js'
import { random } from '../slice/paint.js'

const V = T.Vector3
// A small tile in bind space keeps pits, worn edges and brush strokes
// attached to the handle when swinging and when turning it in the workshop.
const grain = texture(384, 384, (g, w, h) => {
  const r = random(91)
  g.fillStyle = '#ded9d4'
  g.fillRect(0, 0, w, h)
  for (let i = 0; i < 45000; i++) {
    const x = r() * w,
      y = r() * h
    const stain = i < 500
    g.fillStyle = i % 2 ? '#552c1b3b' : '#ffffff73'
    g.fillRect(x, y, r() * (stain ? 13 : 3), stain ? r() * 4 : 1.4)
    if (stain) {
      g.fillStyle = '#37180d75'
      g.fillRect(x, y, 1 + r() * 2, 1.5)
    }
  }
})
grain.wrapS = grain.wrapT = T.RepeatWrapping
grain.anisotropy = 4
const mats = [
  new T.MeshPhongMaterial({ vertexColors: true, map: grain, shininess: 27, specular: 0x251f18 }),
  new T.MeshBasicMaterial({ vertexColors: true }),
  new T.MeshPhongMaterial({ vertexColors: true, map: grain, shininess: 58, specular: 0x918785 }),
  new T.MeshPhongMaterial({
    vertexColors: true,
    map: grain,
    shininess: 18,
    specular: 0x111716,
    side: T.DoubleSide,
  }),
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
    const target = m.isMeshBasicMaterial
      ? 1
      : m.side === T.DoubleSide
        ? 3
        : m.shininess >= 40
          ? 2
          : 0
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
    const uv = []
    for (let j = 0; j < p.length; j += 3) {
      uv.push((p[j] + p[j + 2] * 0.55) * 2.7, (p[j + 1] - p[j + 2] * 0.42) * 2.7)
    }
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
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
