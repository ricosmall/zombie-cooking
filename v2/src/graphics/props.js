import { V, group, box, tube, orb, glow, rod, bake } from './primitives.js'
const { sin, cos, PI } = Math
export const colors = [0xf5cb83, 0x7edf39, 0xff3927, 0xff872b, 0xb777f2, 0xffbf1e]
function leaf(g, x, y, z, a, w = 0.13, l = 0.34, c = 0x62b52a) {
  let o = orb(g, c, x, y, z, w, l, w * 0.55)
  o.rotation.z = a
  return o
}
const templates = {}
export function food(id) {
  if (!templates['food' + id]) {
    const g = group()
    if (id === 0) {
      tube(g, 0xffe4bb, 0, 0.23, 0, 0.128, 0.46, 0.63)
      orb(g, 0xff7935, 0, 0.49, 0, 0.36, 0.24, 0.36)
      for (let a = 0; a < 6; a++)
        orb(g, 0xffefbb, 0.275 * cos(a * 1.047), 0.604, 0.275 * sin(a * 1.047), 0.058)
      orb(g, 0xffefbb, 0, 0.727, 0, 0.08, 0.015, 0.08)
    } else if (id === 1) {
      for (let i = -2; i <= 2; i++)
        leaf(g, i * 0.1, 0.34, 0, -i * 0.38, 0.149, 0.38, i % 2 ? 0x5bcb41 : 0x9ed951).rotation.x =
          (i % 2) * 0.48
      orb(g, 0xe0f9ac, 0, 0.127, 0, 0.17, 0.15, 0.15)
    } else {
      if (id === 3) tube(g, colors[id], 0, 0.3, 0, 0.044, 0.61, 5)
      else orb(g, colors[id], 0, 0.3, 0, 0.345, 0.32, 0.345)
      for (let i of [-1, 0, 1]) leaf(g, i * 0.12, 0.65, 0, -i * 0.93, 0.067, 0.19, 0x53b82c)
    }
    templates['food' + id] = bake(g)
  }
  return templates['food' + id].clone()
}
export function gear(id) {
  if (!templates['gear' + id]) {
    const g = group(),
      wood = 0x884425,
      gold = 0xffb938,
      iron = 0x344052
    function spud(x, y, z, w) {
      orb(g, 0xd78a31, x, y, z, w, w * 0.81, w * 0.87)
      for (let i = -2; i <= 2; i++)
        orb(
          g,
          0x86451a,
          x + w * i * 0.315,
          y + w * 0.5 * sin(i * 2),
          z + w * (0.85 - 0.077 * i * i),
          w * 0.066,
        )
    }
    if (id === 0) {
      tube(g, 0xad622b, 0, 0.06, 0, 0.156, 0.268, 1.36, 14)
      for (let i = 0; i < 8; i++)
        tube(g, i % 2 ? 0xe29d48 : 0x6e3e21, 0, -0.06 + i * 0.036, 0, 0.16 + i * 0.008, 0.019, 1, 14)
      for (let i = -5; i <= 5; i++)
        rod(
          g,
          0xffb949,
          V(sin(i * 0.31) * 0.18, 0.19 + cos(i * 0.31) * 0.232, 0),
          V(sin((i + 1) * 0.31) * 0.18, 0.19 + cos((i + 1) * 0.31) * 0.232, 0),
          0.015,
        )
      spud(0.075, 0.19, 0, 0.086)
      leaf(g, -0.072, 0.243, 0.01, 0.47, 0.054, 0.13)
    } else if (id === 1) {
      tube(g, wood, 0, 0.112, 0, 0.032, 0.68, 1.48)
      tube(g, iron, 0, 0.377, 0, 0.071, 0.172, 1.21)
      for (let i = 0; i < 3; i++) tube(g, gold, 0, 0.32 + i * 0.06, 0, 0.081, 0.026)
      orb(g, 0xff5214, 0, 0.539, 0, 0.086, 0.147, 0.086, false)
      tube(g, 0xffe875, 0, 0.587, 0.034, 0.054, 0.263, 0.02, 8, false)
      glow(g, 0xff7017, 0, 0.535, 0.025, 0.632, 0.62)
    } else if (id === 2) {
      tube(g, wood, 0, 0.156, 0, 0.038, 0.824)
      for (let i = 0; i < 6; i++) tube(g, i % 2 ? iron : gold, 0, 0.055 + i * 0.039, 0, 0.042, 0.027)
      spud(0, 0.52, 0, 0.192)
      for (let i of [-1, 1]) {
        tube(g, iron, i * 0.164, 0.52, 0, 0.159, 0.081, 1, 10).rotation.z = PI / 2
        tube(g, gold, i * 0.123, 0.52, 0, 0.165, 0.019, 1, 10).rotation.z = PI / 2
        for (let j of [-1, 1]) box(g, 0xe9e2c2, i * 0.164, 0.52 + j * 0.062, 0.142, 0.04, 0.04, 0.023)
      }
    } else if (id === 3) {
      tube(g, wood, 0, 0.014, 0, 0.036, 0.254)
      box(g, iron, 0, 0.127, 0, 0.153, 0.033, 0.078)
      box(g, 0xc9e7ef, 0, 0.281, 0, 0.127, 0.307, 0.037)
      box(g, 0xffffff, -0.057, 0.279, 0.019, 0.018, 0.307, 0.013)
      box(g, iron, 0, 0.306, 0.02, 0.028, 0.187, 0.008)
      spud(0, 0.092, 0.033, 0.044)
    } else if (id === 4) {
      tube(g, wood, 0, 0.21, 0, 0.028, 1.17)
      for (let i = 0; i < 5; i++) tube(g, i % 2 ? gold : iron, 0, 0.2 + i * 0.052, 0, 0.034, 0.039)
      box(g, 0xd02b26, 0, 0.794, 0, 0.155, 0.23, 0.109)
      for (let i = -1; i <= 1; i++) {
        box(g, gold, i * 0.049, 0.984, 0, 0.044, 0.252 - i * 0.048, 0.047)
        tube(g, 0xffe783, i * 0.049, 1.139 - i * 0.024, 0, 0.033, 0.064, 0, 4)
      }
    } else if (id === 5) {
      box(g, 0x526137, 0, 0, 0, 0.357, 0.218, 0.18)
      for (let i = -1; i <= 1; i++) {
        spud(i * 0.119, 0.158, 0, 0.078)
        tube(g, iron, i * 0.119, 0.226, 0, 0.033, 0.049)
        tube(g, gold, i * 0.119, 0.262, 0, 0.009, 0.057)
      }
      box(g, 0x352429, 0, 0.021, 0.093, 0.358, 0.051, 0.024)
    } else {
      box(g, iron, 0, 0.06, 0, 0.222, 0.227, 0.571)
      for (let i = 0; i < 7; i++)
        tube(g, i % 2 ? gold : iron, 0, 0.093, -0.15 - 0.09 * i, 0.147, 0.1, 1, 12).rotation.x = PI / 2
      tube(g, 0x1c2230, 0, 0.093, -0.801, 0.195, 0.203, 1, 12).rotation.x = PI / 2
      tube(g, gold, 0, 0.093, -0.824, 0.201, 0.028, 1, 12).rotation.x = PI / 2
      spud(0, 0.209, -0.216, 0.117)
      box(g, 0xff8337, 0, 0.134, 0.295, 0.113, 0.016, 0.021, false)
    }
    box(g, 0x552921, 0, -0.054, 0.037, 0.127, 0.143, 0.118)
    for (let i = 0; i < 4; i++) box(g, 0x955033, 0, 0.011 - 0.031 * i, 0.087, 0.126, 0.028, 0.06)
    rod(g, 0x2f454b, V(0, -0.082, 0.022), V(0.041, -0.391, 0.31), 0.084, 1.38)
    templates['gear' + id] = bake(g)
  }
  return templates['gear' + id].clone()
}
