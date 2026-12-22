import { box, tube, orb, glow, point, V, rod, bake, sign, group, texture } from './primitives.js'
import { turned, band, solid } from './props.js'
import { ball, cone, path } from '../characters/shapes.js'
import { plates } from '../slice/plates.js'
import * as T from 'three'
const { cos, sin, PI } = Math
let lamp
function lantern(g, x, y, z) {
  if (!lamp) {
    const base = group()
    const paper = texture(512, 256, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      ;['#93150d', '#ff4f16', '#ff8826', '#ff4e19', '#9a1509'].forEach((c, i) =>
        grad.addColorStop(i / 4, c),
      )
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
      for (let j = 0; j < h; j += 11) {
        ctx.fillStyle = '#7b110e95'
        ctx.fillRect(0, j, w, 2)
        ctx.fillStyle = '#ffd96550'
        ctx.fillRect(0, j + 3, w, 2)
      }
      for (let j = 0; j < w; j += 128) {
        ctx.fillStyle = '#ffe3a7'
        ctx.beginPath()
        ctx.arc(j + 64, 126, 47, 0, PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ab2410'
        ctx.font = 'bold 66px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('福', j + 64, 149)
      }
    })
    for (const s of [-1, 1]) {
      cone(base, 0x43211a, 0, s * 0.255, 0, 0.126, 0.05, 0.123, 'metal')
      band(base, 0xefba52, 0, s * 0.235, 0, 0.121, 0.011)
    }
    cone(base, 0x371d15, 0, 0.566, 0, 0.009, 0.607, 0.008)
    ball(base, 0xfbbc33, 0, -0.306, 0, 0.033)
    for (let i = -3; i <= 3; i++)
      path(
        base,
        i % 2 ? 0xec4d1a : 0xff9126,
        [
          [0, -0.318, 0],
          [0.008 * i, -0.426, 0.006 * sin(i)],
          [0.012 * i, -0.481, 0.012 * cos(i)],
        ],
        0.006,
      )
    lamp = solid(base)
    const body = turned(lamp, 0xff5722, [
      [0.101, -0.24],
      [0.149, -0.214],
      [0.19, -0.134],
      [0.203, 0],
      [0.195, 0.128],
      [0.15, 0.209],
      [0.102, 0.24],
    ])
    body.material = new T.MeshBasicMaterial({ map: paper })
    body.rotation.y = PI / 4
    glow(lamp, 0xff6127, 0, 0, 0.168, 1.09, 0.46)
  }
  const obj = lamp.clone()
  obj.position.set(x, y, z)
  g.add(obj)
}
const bottles = new Map()
function bottle(g, x, y, z, c = 0x207556) {
  if (!bottles.has(c)) {
    const b = group()
    turned(
      b,
      c,
      [
        [0, 0],
        [0.054, 0.002],
        [0.071, 0.024],
        [0.071, 0.225],
        [0.064, 0.266],
        [0.047, 0.284],
        [0.03, 0.313],
        [0.029, 0.404],
        [0, 0.407],
      ],
      0,
      0,
      0,
      'metal',
      20,
    )
    cone(b, 0xdba55e, 0, 0.397, 0, 0.036, 0.051, 0.035, 'metal')
    band(b, 0xffdeab, 0, 0.368, 0, 0.031, 0.004)
    cone(b, 0xffedc6, 0, 0.15, 0, 0.072, 0.137, 0.072)
    for (let i of [-1, 1]) band(b, c, 0, 0.15 + i * 0.057, 0, 0.072, 0.004)
    const obj = solid(b)
    sign(
      obj,
      c === 0x973e23 ? '辣酱' : '芝麻',
      0,
      0.151,
      0.073,
      0.062,
      0.096,
      '#532019',
      '#ffdf99',
      0,
      true,
    )
    bottles.set(c, obj)
  }
  const obj = bottles.get(c).clone()
  obj.position.set(x, y, z)
  g.add(obj)
}
function stool(g, x, z) {
  tube(g, 0xbd2720, x, 0.54, z, 0.27, 0.09, 1, 16)
  for (let i = -1; i < 2; i += 2)
    for (let j of [-1, 1])
      rod(
        g,
        0x96241e,
        V(x + i * 0.19, 0.02, z + j * 0.19),
        V(x + i * 0.14, 0.5, z + j * 0.14),
        0.042,
      )
  tube(g, 0x912019, x, 0.37, z, 0.23, 0.065)
}
function awning(g) {
  for (let i = 0; i < 17; i++) {
    let x = (i - 8) * 0.45,
      c = i % 4 === 0 ? 0xffc279 : i % 2 === 0 ? 0xc83724 : 0xe74d28
    box(g, c, x, 3.17, -0.46, 0.45, 0.085, 4.3).rotation.x = 0.21
    box(g, c, x, 2.61, 1.61, 0.445, 0.39, 0.08)
    box(g, 0xffd890, x, 2.467, 1.656, 0.431, 0.016, 0.013)
    rod(g, 0x8c2717, V(x - 0.213, 2.435, 1.66), V(x - 0.213, 2.815, 1.66), 0.009)
    orb(g, c, x, 2.435, 1.61, 0.226, 0.125, 0.046)
  }
  for (let i of [-1, 1]) {
    for (let z of [-2.4, 1.6]) tube(g, 0x4d3a38, 3.64 * i, 1.42, z, 0.053, 2.84)
    box(g, 0xbc301e, i * 3.66, 1.4, -1.24, 0.07, 2.8, 2.36)
    box(g, 0xffb46f, i * 3.65, 2.35, 0.69, 0.065, 0.91, 1.74)
  }
  const interior = texture(1024, 512, (g) =>
    g.drawImage(plates.counter, 0, 0, 1280, 410, 0, 0, 1024, 512),
  )
  box(g, new T.MeshBasicMaterial({ map: interior }), 0, 1.7, -2.44, 7.4, 3.4, 0.05)
  for (let i = -4; i <= 4; i++) {
    let y = 2.49 + 0.12 * cos(i * 1.5)
    tube(g, 0x281924, i * 0.81, y + 0.13, 1.27, 0.022, 0.32)
    orb(g, 0xffefb9, i * 0.81, y, 1.27, 0.069, 0.092, 0.069, false)
    glow(g, 0xff9632, i * 0.81, y, 1.35, 0.98, 0.56)
  }
  for (let x of [-3.29, -2.67, 2.67, 3.29]) lantern(g, x, 2.08, 1.7)
}
function stall(scene) {
  const g = group(scene, 7.84, 0, -2.3)
  g.rotation.y = -1.12
  awning(g)
  box(g, 0x341a24, 0, 3.17, 1.69, 4.7, 1.14, 0.1)
  sign(g, '月光食堂', 0, 3.17, 1.753, 4.56, 1.03, '#ffdf9b', '#601f19')
  for (let s of [-1, 1]) {
    box(g, 0xe6a452, 0, 3.17 + s * 0.571, 1.734, 4.82, 0.065, 0.12)
    for (let j = -6; j <= 6; j++)
      orb(g, 0xffdd7a, j * 0.363, 3.17 + s * 0.567, 1.816, 0.034, 0.034, 0.034, false)
    sign(
      g,
      s < 0 ? '现煮热汤' : '深夜营业',
      s * 3.264,
      1.284,
      1.726,
      0.484,
      1.59,
      '#802812',
      '#ffd279',
      0,
      true,
    )
  }
  sign(g, '今夜抢鲜', 0, 2, -2.39, 3.5, 0.83, '#8c1616', '#ffca76')
  for (let i = -2; i <= 2; i++) {
    box(g, 0x81331b, i * 1.36, 0.49, 0.68, 1.35, 0.98, 0.95)
    box(g, 0xf59346, i * 1.36, 0.99, 0.68, 1.37, 0.09, 1.05)
    for (let j = -4; j <= 4; j++)
      box(g, j % 2 ? 0x59301c : 0x8b441f, i * 1.36 + j * 0.15, 0.477, 1.17, 0.141, 0.924, 0.045)
    for (let h of [0.111, 0.85]) box(g, 0xbd6d2b, i * 1.36, h, 1.203, 1.359, 0.05, 0.054)
    stool(g, i * 1.34, 1.94)
    for (let j = 0; j < 4; j++)
      bottle(g, i * 1.36 + j * 0.17, 1.04, 0.43, j === 1 ? 0x844629 : 0x106249)
    tube(g, 0x3a3634, i * 1.36 - 0.27, 1.12, 0.76, 0.26, 0.19, 1.12, 12)
    tube(g, 0xff8a23, i * 1.36 - 0.27, 1.22, 0.76, 0.258, 0.02, 1, 12, false)
  }
  for (let i of [-1, 1]) {
    point(g, 0xff9f53, 1.92 * i, 2, 1.6, 8, 6)
    sign(g, '辣炒年糕', 2.72 * i, 1.59, -1.83, 0.62, 2.12, '#3c1d1a', '#ffc274', 0, true)
  }
  point(g, 0xff5229, 0, 3.94, 2.4, 15, 7)
  bake(g)
}
export { lantern, bottle, awning, stall }
