import * as T from 'three'
const { PI, random: r } = Math
export const V = (...a) => new T.Vector3(...a)
export function group(parent, x = 0, y = 0, z = 0) {
  const m = new T.Group()
  m.position.set(x, y, z)
  if (parent) parent.add(m)
  return m
}
const geometries = {},
  materials = {}
function mesh(g, geo, c, x, y, z, w, h, d, lit = true) {
  const mat = c.isMaterial
    ? c
    : (materials[`${c}${lit}`] ??= new (lit ? T.MeshLambertMaterial : T.MeshBasicMaterial)({ color: c }))
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  g.add(m)
  return m
}
export const box = (g, c, x, y, z, w, h, d, lit) =>
  mesh(g, (geometries.b ??= new T.BoxGeometry()), c, x, y, z, w, h, d, lit)
export const orb = (g, c, x, y, z, w, h = w, d = w, lit) =>
  mesh(g, (geometries.o ??= new T.IcosahedronGeometry(1, 1)), c, x, y, z, w, h, d, lit)
export const tube = (g, c, x, y, z, w, h, k = 1, n = 10, lit) =>
  mesh(
    g,
    (geometries[k + '_' + n] ??= new T.CylinderGeometry(k, 1, 1, n, 1, false)),
    c,
    x,
    y,
    z,
    w,
    h,
    w,
    lit,
  )
function rod(g, c, a, b, w, k = 1, lit) {
  const m = tube(g, c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, w, a.distanceTo(b), k, 7, lit)
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  return m
}
function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  return t
}
const halo = texture(128, 128, (c) => {
  const l = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  l.addColorStop(0, 'white')
  l.addColorStop(0.24, '#ffffff62')
  l.addColorStop(1, '#ffffff00')
  c.fillStyle = l
  c.fillRect(0, 0, 128, 128)
})
const shade = new T.MeshBasicMaterial({
  map: halo,
  color: 0x070616,
  transparent: true,
  depthWrite: false,
  opacity: 0.95,
})
const quad = new T.PlaneGeometry()
export function shadow(g, x, z, w, d = w) {
  return mesh(g, quad, shade, x, 0.012, z, w, d, 1).rotateX(-PI / 2)
}
export function glow(g, c, x, y, z, w, alpha = 0.45) {
  const id = 'glow' + c + alpha
  const m = new T.Sprite(
    (materials[id] ??= new T.SpriteMaterial({
      map: halo,
      color: c,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      opacity: alpha,
    })),
  )
  m.position.set(x, y, z)
  m.scale.setScalar(w)
  g.add(m)
  return m
}
function sign(g, text, x, y, z, w, h, ink = '#ffdf94', paper = '#8f1824', ry = 0, vertical = false) {
  const key = text + ink + paper + vertical
  if (!materials[key]) {
    const map = texture(vertical ? 192 : 768, vertical ? 768 : 192, (c, W, H) => {
      c.fillStyle = paper
      c.fillRect(0, 0, W, H)
      c.lineWidth = 5
      c.strokeStyle = ink
      c.strokeRect(10, 10, W - 20, H - 20)
      c.shadowColor = ink
      c.shadowBlur = 13
      c.fillStyle = ink
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = `900 ${Math.min(134, 645 / text.length)}px "Microsoft YaHei",sans-serif`
      const chars = [...text]
      chars.forEach((a, i) => {
        let f = (i + 0.5) / chars.length
        c.fillText(a, vertical ? 96 : 44 + 680 * f, vertical ? 45 + 680 * f : 98)
      })
      for (let i = 0; i < 1800; i++) {
        c.fillStyle = 'rgba(20,0,0,.12)'
        c.fillRect(r() * W, r() * H, r() * 9, 1)
      }
    })
    materials[key] = new T.MeshBasicMaterial({ map })
  }
  return mesh(g, quad, materials[key], x, y, z, w, h, 1).rotateY(ry)
}
// Bake static parts into two colored meshes, retaining separate movable joints.
const colored = [
  new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  new T.MeshBasicMaterial({ vertexColors: true }),
]
export function bake(g) {
  for (let j = 0; j < 2; j++) {
    let p = [],
      n = [],
      c = [],
      idx = [],
      v = V(),
      norm = new T.Matrix3()
    for (const m of [...g.children]) {
      if (
        !m.isMesh ||
        m.material.map ||
        m.material.vertexColors ||
        !!m.material.isMeshBasicMaterial !== !!j
      )
        continue
      m.updateMatrix()
      norm.getNormalMatrix(m.matrix)
      let geo = m.geometry,
        base = p.length / 3,
        col = m.material.color
      for (let a = 0; a < geo.attributes.position.count; a++) {
        v.fromBufferAttribute(geo.attributes.position, a).applyMatrix4(m.matrix)
        p.push(v.x, v.y, v.z)
        v.fromBufferAttribute(geo.attributes.normal, a).applyNormalMatrix(norm)
        n.push(v.x, v.y, v.z)
        let ao = j ? 1 : 0.88 + 0.12 * v.y
        c.push(col.r * ao, col.g * ao, col.b * ao)
      }
      if (geo.index) for (const i of geo.index.array) idx.push(base + i)
      else for (let i = 0; i < geo.attributes.position.count; i++) idx.push(base + i)
      g.remove(m)
    }
    if (!p.length) continue
    const geo = new T.BufferGeometry()
    for (const [name, arr] of [
      ['position', p],
      ['normal', n],
      ['color', c],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(arr, 3))
    geo.setIndex(idx)
    g.add(new T.Mesh(geo, colored[j]))
  }
  return g
}
export function point(g, c, x, y, z, i, d) {
  const l = new T.PointLight(c, i, d, 1.65)
  l.position.set(x, y, z)
  g.add(l)
  return l
}
function sun(g, c, x, y, z, i) {
  const l = new T.DirectionalLight(c, i)
  l.position.set(x, y, z)
  g.add(l)
}
export { rod, texture, mesh, quad, sign, sun }
