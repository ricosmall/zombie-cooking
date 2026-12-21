import * as T from 'three'
import { V, group, box, tube, rod, bake, sun, glow, sign, point } from './primitives.js'
import { lantern, bottle, awning } from './stall.js'
import { colors } from './props.js'
import { visitor } from '../characters/rig.js'
const { sin, cos, PI, random: r } = Math
export function dayScene() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xffd492)
  scene.add(new T.HemisphereLight(0xffead3, 0xe59570, 1.52))
  sun(scene, 0xffecd0, 2, 4, 3, 1.64)
  const g = group(scene),
    canopy = group(scene, 0, 0.42, 0)
  awning(canopy)
  bake(canopy)
  sign(g, '달빛포차', 0, 2.363, -2.34, 2.36, 0.58, '#fff3b7', '#952123')
  for (let s of [-1, 1]) {
    box(g, 0xff9c52, 2.22 * s, 1.57, -2.22, 1.86, 1.67, 0.07, false)
    for (let i = 0; i < 5; i++) box(g, 0xda4f1d, s * (1.42 + 0.36 * i), 1.35, -2.165, 0.041, 2.51, 0.034)
    lantern(g, s * 0.991, 2.131, -1.07)
    point(g, 0xff8737, s * 0.97, 2, -0.634, 2.18, 3.5)
    sign(
      g,
      s > 0 ? '现炒' : '热汤',
      s * 0.897,
      1.694,
      -2.069,
      0.416,
      1.27,
      '#92241c',
      '#fff0ac',
      0,
      true,
    )
  }
  box(g, 0x704023, 0, 0.951, 0.342, 7.5, 0.114, 2.46)
  for (let i = -6; i <= 6; i++) {
    box(g, i % 2 ? 0xb16733 : 0xa85c2e, i * 0.57, 1.023, 0.342, 0.564, 0.044, 2.46)
    for (let j = 0; j < 4; j++)
      box(g, 0x965328, i * 0.57 + r() * 0.42 - 0.21, 1.046, 0.42 + r() - 0.5, 0.007, 0.003, r() + 0.2)
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 5; i++)
      bottle(g, s * (0.712 + i * 0.214), 1.044, -0.433, i % 2 ? 0x973e23 : 0x18563f)
  const stove = group(scene, 0, 0.25, 0.215)
  stove.scale.set(0.87, 0.76, 0.87)
  tube(stove, 0x382938, 0, 1.092, 0.441, 0.369, 0.098, 1, 24)
  tube(stove, 0xff841e, 0, 1.168, 0.441, 0.266, 0.071, 1, 24, false)
  tube(stove, 0x29212b, 0, 1.314, 0.441, 0.254, 0.27, 1.426, 20)
  tube(stove, 0x443142, 0, 1.459, 0.441, 0.389, 0.068, 1, 24)
  const soup = group(stove, 0, 1.495, 0.441)
  const stock = tube(soup, 0xe34418, 0, 0, 0, 0.341, 0.016, 1, 24)
  stock.material = stock.material.clone()
  const bits = []
  for (let i = 0; i < 19; i++) {
    let a = i * 2.4,
      d = 0.291 * Math.sqrt(i / 19)
    const piece = box(
      soup,
      [0xffda87, 0x73b32e, 0xff9633][i % 3],
      sin(a) * d,
      0.024,
      cos(a) * d,
      0.065,
      0.048,
      0.073,
    )
    piece.rotation.y = a
    piece.material = piece.material.clone()
    bits.push(piece)
  }
  for (let s of [-1, 1]) {
    box(stove, 0x261821, 0.362 * s, 1.402, 0.441, 0.181, 0.062, 0.102)
    tube(g, 0xfaf0d2, 0.678 * s, 1.142, 0.613, 0.102, 0.202, 1.62, 16)
    tube(g, 0xd83d16, 0.678 * s, 1.246, 0.613, 0.154, 0.014, 1, 16)
  }
  for (let i = 0; i < 11; i++)
    rod(
      g,
      0x72381b,
      V(0.66, 1.223, 0.637),
      V(0.69 + r() * 0.146, 1.63 + r() * 0.083, 0.613 + r() * 0.075),
      0.01,
    )
  bake(g)
  bake(stove)
  const guests = [0, 1, 2, 3].map((i) => {
    const m = visitor(i)
    scene.add(m)
    m.position.set(0, 0.062, -1.377)
    return m
  })
  const steam = Array.from({ length: 9 }, () => glow(scene, 0xffe3c8, 0, 0, 0, 0.22, 0.18))
  const bowl = group(scene)
  tube(bowl, 0xf5d5ae, 0, 0, 0, 0.107, 0.148, 1.81, 18)
  tube(bowl, 0x255e87, 0, 0.055, 0, 0.188, 0.018, 1, 18)
  tube(bowl, 0xff8524, 0, 0.081, 0, 0.181, 0.01, 1, 18)
  for (let i of [-1, 1])
    rod(bowl, 0x774326, V(i * 0.014, 0.08, 0.04), V(0.19 + i * 0.024, 0.35, 0.09), 0.01)
  bake(bowl)
  function animate(t, dish, elapsed, served) {
    const boiling = !!dish
    soup.rotation.y = t * (boiling ? 0.73 : 0.15)
    stock.material.color.set(boiling ? 0xe44916 : 0x933217)
    bits.forEach((m, i) => {
      m.visible = boiling || i % 3 === 0
      m.position.y =
        0.019 + sin(i + t * 8) * 0.011 + Math.max(0, 0.65 - elapsed) * 0.132 * sin(elapsed * 13 + i)
      if (boiling) m.material.color.set(i % 3 ? colors[i % 2 ? dish.i : dish.j] : 0xffe49d)
    })
    bowl.visible = served < 1
    if (bowl.visible) {
      const u = Math.min(1, served * 1.55)
      bowl.position.set(
        0.24 * (1 - u),
        1.52 + sin(u * PI) * 0.245 - 0.111 * u + 0.112 * Math.max(0, (served - 0.65) * 3),
        0.6 - u * 1.461,
      )
      bowl.rotation.x = served > 0.69 ? (served - 0.69) * -1.1 : 0
    }
  }
  return { scene, guests, steam, animate }
}
