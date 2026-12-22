import * as T from 'three'
import {
  V,
  group,
  mesh,
  texture,
  quad,
  bake,
  sign,
  box,
  tube,
  rod,
  glow,
  orb,
  point,
  sun,
} from './primitives.js'
import { stall } from './stall.js'
const { sin, PI, random: r } = Math
function marketStand(g, side, z, i) {
  const x = side * 11.97
  const palette = [0xc63b22, 0x1c8379, 0xd7792d, 0x524471]
  const accent = palette[i % palette.length]
  for (let j = -5; j <= 5; j++) {
    const c = j % 2 ? accent : 0xffce8c
    box(g, c, x, 3.01, z + j * 0.398, 2.75, 0.107, 0.398).rotation.z = side * 0.21
    box(g, c, side * 10.64, 2.57, z + j * 0.398, 0.086, 0.368, 0.398)
    orb(g, c, side * 10.64, 2.398, z + j * 0.398, 0.05, 0.119, 0.198)
  }
  for (let dir of [-1, 1]) {
    tube(g, 0x293542, side * 10.85, 1.51, z + dir * 2.05, 0.055, 2.79)
    box(g, 0xffd282, x, 2.62, z + dir * 1.14, 0.057, 0.063, 1.2, false)
  }
  box(g, 0x4c2a21, x, 0.567, z, 1.75, 0.742, 4.15)
  box(g, 0x291f1e, x, 0.961, z, 1.817, 0.106, 4.217)
  for (let j = -2; j <= 2; j++) {
    let dz = z + 0.814 * j
    box(g, 0x96592a, x, 1.127, dz, 1.676, 0.206, 0.788)
    box(g, 0x38261a, x, 1.212, dz, 1.631, 0.044, 0.716)
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const hue = [0xde412b, 0xc8ad25, 0x6f9b2c, 0xe8912b, 0xa54999][j + 2]
        orb(g, hue, x + 0.289 * a, 1.271 + 0.039 * Math.cos(a * b), dz + 0.208 * b, 0.135, 0.141, 0.121)
      }
    box(g, 0xf6ce8a, side * 11.071, 1.108, dz, 0.02, 0.135, 0.27)
    for (let a = -2; a <= 2; a++)
      box(g, 0x65331c, side * 11.074, 0.585, dz + 0.144 * a, 0.051, 0.608, 0.133)
  }
  sign(
    g,
    ['旬果', '青菜', '菌菇', '鲜蔬'][i % 4],
    side * 11.07,
    1.832,
    z - 2.045,
    0.619,
    0.793,
    '#ffdf94',
    '#8a2419',
  )
}
function road(scene) {
  const map = texture(768, 768, (c, w, h) => {
    c.fillStyle = '#495561'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 52000; i++) {
      c.fillStyle = r() < 0.6 ? '#13152048' : '#8997a344'
      c.fillRect(r() * w, r() * h, 1 + r() * 5, 1 + r() * 2)
    }
    for (let i = 0; i < 350; i++) {
      c.fillStyle = '#06082730'
      c.fillRect(r() * w, r() * h, r() * 36, r() * 2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(3, 12)
  const mat = new T.MeshPhongMaterial({
    color: 0xc0d3df,
    map,
    shininess: 16,
    specular: 0x63545a,
    bumpMap: map,
    bumpScale: 0.055,
  })
  mesh(scene, quad, mat, 0, 0, -49, 34, 121, 1).rotateX(-PI / 2)
  const shimmer = texture(256, 512, (c, w, h) => {
    for (let i = 0; i < 1510; i++) {
      let y = r(),
        d = r() - 0.5
      c.fillStyle = `rgba(255,238,200,${0.56 * (1 - abs2(d)) * sin(y * PI)})`
      c.fillRect(w * (0.5 + d * 0.63), y * h, r() * w * 0.11, 0.5 + 2 * r())
    }
    function abs2(d) {
      return Math.abs(d) * 2
    }
  })
  for (let side of [-1, 1]) {
    const mat = new T.MeshBasicMaterial({
      map: shimmer,
      color: side === 1 ? 0xff6431 : 0x44bcff,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    for (let i = 0; i < 8; i++)
      mesh(scene, quad, mat, side * (i === 0 ? 3.9 : 6.8), 0.015, 2 - i * 15, 4.8, 11, 1)
        .rotateX(-PI / 2)
        .rotateZ(-side * 0.33)
  }
  const g = group(scene)
  for (let i = 0; i < 33; i++) {
    let z = 6 - i * 3.4
    for (let s of [-1, 1]) box(g, 0xcf933d, s * 0.117, 0.007, z, 0.071, 0.008, 2.07)
    if (i % 3 === 0) for (let x of [-3, 3]) box(g, 0xabb5ae, x, 0.006, z, 0.14, 0.007, 2.6)
  }
  for (let z of [-14, -46, -82])
    for (let i = -7; i < 8; i++) box(g, 0x9fa9a6, i * 0.74, 0.008, z, 0.48, 0.006, 2.7)
  bake(g)
}
export function nightScene() {
  const scene = new T.Scene()
  scene.background = new T.Color(0x152c42)
  scene.fog = new T.FogExp2(0x23425a, 0.036)
  scene.add(new T.HemisphereLight(0x9fc9f6, 0x927683, 1.36))
  sun(scene, 0x7cbdff, -1, 2, -1, 1.75)
  sun(scene, 0xffd5ac, 0.25, 1, 1, 0.93)
  road(scene)
  stall(scene)
  const g = group(scene)
  const ads = ['深夜市场', '老街烧烤', '生鲜蔬果', '夜来香', '热汤', '泡菜', '南山商店', '大排档']
  for (let s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      let z = 6 - i * 7.62,
        h = 6 + r() * 12,
        x = s * 16.5
      box(g, [0x2f3e4c, 0x493743, 0x374956][i % 3], x, h / 2, z, 6, h, 7.55)
      box(g, 0x152937, x - s * 3.02, 1.7, z, 0.04, 3.3, 6.7)
      if (i % 2 === 0 && (i >= 2 || s === -1)) marketStand(g, s, z, i / 2 + (s === 1 ? 1 : 0))
      for (let b = 0; b < 5; b++)
        box(g, 0x314556, x - s * 3.093, 0.591 + b * 0.267, z, 0.051, 0.031, 6.6)
      box(g, 0x463744, x - s * 3.47, 3.4, z, 1.16, 0.2, 7.62)
      box(g, 0x191d2c, x, h + 0.12, z, 6.5, 0.24, 7.75)
      for (let j = 0; j < 3; j++) {
        for (let y = 5.4; y < h - 1; y += 2.54) {
          let on = r() < 0.29
          box(
            g,
            on ? (r() < 0.42 ? 0xffbf67 : 0x79c7e5) : 0x132139,
            x - s * 3.035,
            y,
            z + (j - 1) * 2.37,
            0.09,
            1.29,
            1.68,
            !on,
          )
          box(g, 0x252939, x - s * 3.1, y, z + (j - 1) * 2.37, 0.06, 1.3, 0.064)
        }
        box(g, 0x293c4a, x - s * 3.13, 1.51, z + (j - 1) * 2.37, 0.12, 3, 0.12)
      }
      let pink = i % 2 === 0
      const col = pink ? 0xff4060 : 0x26e9ff
      box(g, 0x392840, s * 12.62, 5.34, z, 1.23, 4.25, 0.32)
      sign(
        g,
        ads[(i + (s + 1)) % 8],
        s * 12.62,
        5.34,
        z + 0.17,
        1.12,
        4.12,
        pink ? '#ffeacc' : '#cffeff',
        pink ? '#d52555' : '#136987',
        0,
        true,
      )
      glow(scene, col, s * 12.62, 5.3, z + 0.42, 5, 0.46)
      if (i % 2 === 0)
        sign(g, ads[(i + 3) % 8], 13.19 * s, 2.66, z, 5.6, 1.18, '#f8d8a3', '#7a3220', -s * 1.57)
      if (i % 2 === 1) {
        tube(g, 0x253346, s * 11, 3.69, z, 0.13, 7.38)
        box(g, 0x141928, s * 10.42, 6.12, z, 1.46, 0.15, 0.15)
        box(g, 0xffe0a1, s * 9.87, 5.99, z, 0.64, 0.12, 0.33, false)
        glow(scene, 0xffc165, s * 9.87, 5.86, z, 3)
        if (s === 1)
          for (let k = 0; k < 2; k++)
            for (let j = 0; j < 10; j++) {
              let at = (a) => V(-11 + 2.2 * a, 7.23 - k * 0.36 - 1.85 * sin((a * PI) / 10), z + k * 0.46)
              rod(g, 0x0d1826, at(j), at(j + 1), 0.027)
              if (!k) {
                const p = at(j)
                orb(g, j % 2 ? 0xffdc8c : 0xff6546, p.x, p.y - 0.067, z, 0.094, 0.119, 0.094, false)
                if (i <= 3) glow(scene, 0xff8933, p.x, p.y - 0.067, z + 0.13, 1.49, 0.65)
              }
            }
      }
    }
    box(g, 0x3e5161, s * 12.16, 0.098, -48, 2.98, 0.192, 118)
    for (let i = 0; i < 200; i++) {
      let x = s * (10.72 + r() * 1.45),
        z = 8 - r() * 114,
        h = 0.25 + r() * 0.74
      if (z > -8 && s === 1) continue
      for (let a = -1; a <= 1; a++)
        tube(
          g,
          a === 0 ? 0x236660 : 0x2e5243,
          x + a * 0.1,
          h / 2 + 0.15,
          z,
          0.104,
          h,
          0.02,
          5,
        ).rotation.z = a * 0.46
    }
  }
  for (let z of [8.7, -106]) {
    box(g, 0x344858, 0, 1.62, z, 29, 3.24, 0.24)
    for (let x = -12; x <= 12; x += 3) box(g, 0xbc873d, x, 1.58, z, 0.55, 3.2, 0.3).rotation.z = 0.46
    sign(
      g,
      z > 0 ? '月光食堂' : '封锁区域',
      0,
      3,
      z + (z > 0 ? -0.16 : 0.16),
      4,
      0.99,
      '#fff0ad',
      '#a53426',
      z > 0 ? PI : 0,
    )
  }
  for (let i = 0; i < 4; i++) {
    let z = -22 - i * 24
    box(g, 0x284150, 0, 6.45, z, 24, 0.19, 0.18)
    sign(
      g,
      ['旧城市场', '温室大道', '孢子街区', '隔离农场'][i],
      0,
      5.84,
      z,
      4.8,
      1.2,
      '#ffd878',
      '#273541',
    )
  }
  bake(g)
  const rim = point(scene, 0xff6c34, 3, 3, 3, 15, 7),
    key = point(scene, 0x42d8eb, -3, 3, -2, 15, 10)
  const light = point(scene, 0xffe4ad, 0, 1, 0, 0, 10)
  const rainGeo = new T.BufferGeometry(),
    p = []
  for (let i = 0; i < 750; i++) {
    let x = r() * 32 - 16,
      z = r() * 32 - 16,
      y = r() * 13
    p.push(x, y, z, x + 0.026, y + 0.19, z)
  }
  rainGeo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({ color: 0x9eeaff, transparent: true, opacity: 0.2, depthWrite: false }),
  )
  scene.add(rain)
  return { scene, rim, key, light, rain }
}
