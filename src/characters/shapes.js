import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { group } from '../graphics/primitives.js'
const { sin, cos, PI } = Math,
  V = (x, y, z) => new T.Vector3(x, y, z)
const cream = 0xffeac1,
  ink = 0x241a27,
  gold = 0xefa647,
  brass = 0xb87632
const materials = new Map(),
  primitives = new Map()
function mat(color, finish = 'satin') {
  if (typeof color === 'object') return color
  const key = color + '_' + finish
  if (!materials.has(key)) {
    const glint = {
      satin: [22, 0x27201b],
      wet: [75, 0x736054],
      cloth: [9, 0x100e0e],
      metal: [46, 0xabab9d],
      skin: [28, 0x241a18],
    }[finish]
    const m =
      finish === 'lit'
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshPhongMaterial({ color, shininess: glint[0], specular: glint[1] })
    materials.set(key, m)
  }
  return materials.get(key)
}
function prim(key, make) {
  if (!primitives.has(key)) primitives.set(key, make())
  return primitives.get(key)
}
function add(g, geo, c, x, y, z, finish) {
  const m = new T.Mesh(geo, mat(c, finish))
  m.position.set(x, y, z)
  m.castShadow = finish !== 'lit'
  m.receiveShadow = true
  g.add(m)
  return m
}

function ball(g, c, x, y, z, w, h = w, d = w, finish) {
  const n =
    finish === 'wet' || c === ink || c === 0xfff9e5
      ? 24
      : w + h + d > 1
        ? 36
        : w + h + d > 0.28
          ? 16
          : 10
  const m = add(
    g,
    prim('sphere' + n, () => new T.SphereGeometry(1, n, n / 2)),
    c,
    x,
    y,
    z,
    finish,
  )
  m.scale.set(w, h, d)
  return m
}
function box(g, c, x, y, z, w, h, d, rad = 0.02, finish) {
  const k = [w, h, d, rad].join(',')
  return add(
    g,
    prim(k, () => new RoundedBoxGeometry(w, h, d, 1, rad)),
    c,
    x,
    y,
    z,
    finish,
  )
}
function cone(g, c, x, y, z, r, h, r2 = 0.001, finish) {
  return add(
    g,
    prim('c' + [r, h, r2], () => new T.CylinderGeometry(r2, r, h, r > 0.15 ? 24 : 10)),
    c,
    x,
    y,
    z,
    finish,
  )
}
function ring(g, c, x, y, z, r, width = 0.018, finish) {
  return add(
    g,
    prim('t' + [r, width], () => new T.TorusGeometry(r, width, 6, 23)),
    c,
    x,
    y,
    z,
    finish,
  )
}
function path(g, c, pts, width, finish) {
  const curve = new T.CatmullRomCurve3(pts.map((a) => V(...a)))
  return add(
    g,
    new T.TubeGeometry(curve, Math.max(5, pts.length * 2), width, 6, false),
    c,
    0,
    0,
    0,
    finish,
  )
}
function stroke(g, c, pts, w, finish) {
  for (let p of [pts[0], pts.at(-1)]) ball(g, c, ...p, w, w, w, finish)
  return path(g, c, pts, w, finish)
}
function leaf(g, x, y, z, yaw, len, width, lift, c) {
  const obj = group(g, x, y, z)
  obj.rotation.y = yaw
  let coords = [],
    uv = [],
    indices = [],
    vein = []
  for (let j = 0; j <= 12; j++) {
    let u = j / 12,
      s = Math.pow(Math.max(0.00001, sin(u * PI)), 0.71)
    let dx = 0.084 * sin(3.1 * u),
      dy = lift * u + len * 0.23 * sin(u * PI),
      dz = u * len
    vein.push([dx, dy + 0.005, dz])
    for (let i = -2; i <= 2; i++) {
      const v = i / 2
      coords.push(dx + v * width * s, dy - 0.24 * width * Math.abs(v) * s + v * 0.048 * sin(5 * u), dz)
      uv.push((v + 1) / 2, u)
      if (j && i > -2) {
        const k = j * 5 + i + 2
        indices.push(k - 6, k - 1, k, k - 6, k, k - 5)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mat(c).side = T.DoubleSide
  add(obj, geo, c, 0, 0, 0)
  path(obj, 0xa0bd4d, vein.slice(0, 11), 0.012)
  return obj
}
function mushroom(g, x, y, z, s, angle = 0) {
  const cap = group(g, x, y, z)
  cap.scale.setScalar(s)
  cap.rotation.z = angle
  cone(cap, cream, 0, 0.096, 0, 0.054, 0.219, 0.039)
  ball(cap, 0xa5f4cf, 0, 0.21, 0, 0.138, 0.037, 0.138, 'lit')
  ball(cap, 0x107965, 0, 0.263, 0, 0.157, 0.095, 0.157, 'wet')
  for (let j = 0; j < 6; j++)
    ball(
      cap,
      0xb9ffbf,
      0.118 * cos(j * 1.047),
      0.321,
      0.118 * sin(j * 1.047),
      0.018,
      0.014,
      0.018,
      'lit',
    )
  ball(cap, cream, 0, 0.351, 0, 0.031, 0.012, 0.031)
}
function boots(g, x, cloth, leather, trim, short = false) {
  for (let i of [-1, 1]) {
    let leg = group(g, i * x, 0, i === 1 ? 0.05 : -0.06)
    leg.rotation.y = i * 0.17
    ball(leg, cloth, 0, 0.59, 0, 0.192, 0.39, 0.19, 'cloth')
    ball(leg, leather, 0, 0.32, 0.018, 0.207, 0.245, 0.214)
    box(leg, leather, 0, 0.218, 0.103, 0.445, 0.331, 0.669, 0.156)
    box(leg, 0x251c23, 0, 0.08, 0.103, 0.466, 0.134, 0.68, 0.062)
    box(leg, trim, 0, 0.143, 0.114, 0.461, 0.054, 0.676, 0.026)
    for (let j = 0; j < 3; j++) box(leg, 0x211926, 0, 0.041, -0.1 + j * 0.202, 0.427, 0.08, 0.107, 0.017)
    for (let j = 0; j < 2; j++)
      stroke(
        leg,
        trim,
        [
          [-0.13, 0.36, 0.17 + j * 0.075],
          [0, 0.389, 0.193 + j * 0.075],
          [0.13, 0.36, 0.17 + j * 0.075],
        ],
        0.013,
      )
    ring(leg, trim, 0, 0.464, 0, 0.184, 0.022).rotation.x = PI / 2
    if (!short) box(leg, brass, i * 0.185, 0.386, 0, 0.044, 0.09, 0.122, 0.018, 'metal')
  }
}
function stud(g, x, y, z, r = 0.036, c = gold) {
  ball(g, c, x, y, z, r, r, r * 0.61, 'metal')
}
function badge(g, x, y, z, s, color) {
  const b = group(g, x, y, z)
  b.scale.setScalar(s)
  ball(b, color, 0, 0, 0, 0.14, 0.142, 0.053)
  box(b, cream, 0, 0, 0.057, 0.17, 0.053, 0.028)
  box(b, cream, 0, 0, 0.057, 0.053, 0.17, 0.028)
}
export {
  ball,
  box,
  path,
  stroke,
  cone,
  ring,
  leaf,
  mushroom,
  boots,
  stud,
  badge,
  add,
  cream,
  ink,
  gold,
  brass,
}
