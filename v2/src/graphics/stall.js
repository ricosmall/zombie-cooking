import { box, tube, orb, glow, point, V, rod, bake, sign, group } from './primitives.js'
const { cos } = Math
function lantern(g, x, y, z) {
  tube(g, 0xff4327, x, y, z, 0.185, 0.45, 0.98, 12, false)
  for (let i = -3; i <= 3; i++) tube(g, 0xad2f19, x, y + i * 0.061, z, 0.19, 0.009, 1, 12, false)
  for (let i of [-1, 1]) tube(g, 0x27161c, x, y + i * 0.243, z, 0.126, 0.05)
  tube(g, 0xffb344, x, y - 0.353, z, 0.018, 0.18, 0.9, 5, false)
  glow(g, 0xff4312, x, y, z + 0.14, 1.65, 0.58)
}
function bottle(g, x, y, z, c = 0x207556) {
  tube(g, c, x, y + 0.13, z, 0.065, 0.26)
  tube(g, c, x, y + 0.28, z, 0.065, 0.05, 0.45)
  tube(g, c, x, y + 0.35, z, 0.029, 0.12)
  tube(g, 0xeed8a5, x, y + 0.4, z, 0.033, 0.035)
  tube(g, 0xf0daaa, x, y + 0.13, z, 0.066, 0.12)
}
function stool(g, x, z) {
  tube(g, 0xbd2720, x, 0.54, z, 0.27, 0.09, 1, 16)
  for (let i = -1; i < 2; i += 2)
    for (let j of [-1, 1])
      rod(g, 0x96241e, V(x + i * 0.19, 0.02, z + j * 0.19), V(x + i * 0.14, 0.5, z + j * 0.14), 0.042)
  tube(g, 0x912019, x, 0.37, z, 0.23, 0.065)
}
function awning(g) {
  for (let i = 0; i < 17; i++) {
    let x = (i - 8) * 0.45,
      c = i % 4 === 0 ? 0xffc279 : i % 2 === 0 ? 0xc83724 : 0xe74d28
    box(g, c, x, 3.17, -0.46, 0.45, 0.085, 4.3).rotation.x = 0.21
    box(g, c, x, 2.61, 1.61, 0.445, 0.39, 0.08)
    orb(g, c, x, 2.435, 1.61, 0.226, 0.125, 0.046)
  }
  for (let i of [-1, 1]) {
    for (let z of [-2.4, 1.6]) tube(g, 0x4d3a38, 3.64 * i, 1.42, z, 0.053, 2.84)
    box(g, 0xbc301e, i * 3.66, 1.4, -1.24, 0.07, 2.8, 2.36)
    box(g, 0xffb46f, i * 3.65, 2.35, 0.69, 0.065, 0.91, 1.74)
  }
  box(g, 0xb8311e, 0, 1.7, -2.44, 7.4, 3.4, 0.05)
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
  sign(g, '月光食堂', 0, 3.17, 1.753, 4.56, 1.03, '#fff6c1', '#b31c13')
  sign(g, '달빛포차', 0, 2, -2.39, 3.5, 0.83, '#8c1616', '#ffca76')
  for (let i = -2; i <= 2; i++) {
    box(g, 0x81331b, i * 1.36, 0.49, 0.68, 1.35, 0.98, 0.95)
    box(g, 0xf59346, i * 1.36, 0.99, 0.68, 1.37, 0.09, 1.05)
    stool(g, i * 1.34, 1.94)
    for (let j = 0; j < 4; j++) bottle(g, i * 1.36 + j * 0.17, 1.04, 0.43, j === 1 ? 0x844629 : 0x106249)
    tube(g, 0x3a3634, i * 1.36 - 0.27, 1.12, 0.76, 0.26, 0.19, 1.12, 12)
    tube(g, 0xff8a23, i * 1.36 - 0.27, 1.22, 0.76, 0.258, 0.02, 1, 12, false)
  }
  for (let i of [-1, 1]) {
    point(g, 0xff8226, 1.92 * i, 2, 1.6, 17, 6)
    sign(g, '辣炒年糕', 2.72 * i, 1.59, -1.83, 0.62, 2.12, '#3c1d1a', '#ffc274', 0, true)
  }
  point(g, 0xff5229, 0, 3.94, 2.4, 15, 7)
  bake(g)
}
export { lantern, bottle, awning, stall }
