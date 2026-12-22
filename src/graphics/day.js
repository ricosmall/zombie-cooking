import * as T from 'three'
import { group, box, bake, sun, glow, sign, point } from './primitives.js'
import { lantern, bottle, awning } from './stall.js'
import { kitchenware, backdrop } from './kitchenware.js'
import { visitor } from '../characters/rig.js'
import { signs } from '../game/market.js'
export function dayScene() {
  const scene = new T.Scene()
  scene.background = new T.Color(0xffd492)
  scene.add(new T.HemisphereLight(0xffead3, 0xe59570, 1.52))
  sun(scene, 0xffecd0, 2, 4, 3, 1.64)
  const g = group(scene),
    canopy = group(scene, 0, 0.42, 0)
  awning(canopy)
  bake(canopy)
  backdrop(scene)
  const plaques = signs.map((name, index) =>
    sign(
      g,
      index ? name : '月光食堂',
      0,
      2.443,
      -2.268,
      2.24,
      0.496,
      index === 3 ? '#64340d' : '#fff3b7',
      ['#952123', '#185344', '#353051', '#ffbd49'][index],
    ),
  )
  for (let s of [-1, 1]) {
    box(g, 0xff9c52, 2.22 * s, 1.57, -2.22, 1.86, 1.67, 0.07, false)
    for (let i = 0; i < 5; i++)
      box(g, 0xda4f1d, s * (1.42 + 0.36 * i), 1.35, -2.165, 0.041, 2.51, 0.034)
    lantern(g, s * 0.923, 2.06, -1.029)
    point(g, 0xff9a51, s * 0.94, 2, -0.525, 1.97, 3.5)
    for (let j = 0; j < 3; j++)
      bottle(g, s * (0.491 + 0.173 * j), 1.05, -0.535, j % 2 ? 0x973e23 : 0x18563f)
  }
  bake(g)
  const animate = kitchenware(scene)
  const guests = [0, 1, 2, 3].map((i) => {
    const m = visitor(i)
    scene.add(m)
    m.position.set(0, 0.062, -1.377)
    return m
  })
  const steam = Array.from({ length: 9 }, () => glow(scene, 0xffe3c8, 0, 0, 0, 0.22, 0.18))
  return { scene, guests, steam, animate, plaques }
}
