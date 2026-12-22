import { plates } from './plates.js'
import { sin, cos, random, rect, grad, line, local, layer, glow } from './paint.js'

// Light positions on the 1280 x 720 market painting.
const lamps = [
  [47, 185],
  [111, 134],
  [193, 76],
  [139, 344],
  [229, 363],
  [279, 353],
  [328, 366],
  [394, 358],
  [456, 366],
  [501, 347],
  [890, 277],
  [885, 368],
  [883, 458],
  [1181, 282],
  [1177, 374],
  [1176, 467],
  [1152, 89],
  [1222, 137],
]

function reflections(r) {
  // Disturb the reflected lanterns only, leaving the stone ridges above the water.
  return layer(1280, 176, (g) => {
    for (const [x] of lamps) {
      for (let i = 0; i < 80; i++) {
        const y = 12 + r() * 157
        g.globalAlpha = r() * 0.42
        rect(
          g,
          x < 640 ? '#71ffe8' : '#ff6a41',
          x + (r() - 0.5) * (26 + y * 0.49),
          y,
          2 + r() * 24,
          0.5 + r() * 2,
        )
      }
    }
  })
}
function shopSign(g, x, y, w, label) {
  local(g, x, y, 1, -0.04, () => {
    rect(g, '#836335', -2, -2, w + 4, 26, 1)
    rect(g, '#182723', 0, 0, w, 22)
    g.font = 'bold 13px "KaiTi",serif'
    g.textBaseline = 'middle'
    g.fillStyle = '#ffda94'
    g.fillText(label, w / 2 - 13, 11, w - 5)
  })
}
export function district() {
  const scene = layer(1280, 720, (g) => {
    g.drawImage(plates.alley, 0, 0)
    shopSign(g, 162, 356, 39, '青菜')
    shopSign(g, 316, 398, 33, '南瓜')
    shopSign(g, 363, 402, 31, '松茸')
    rect(g, grad(g, 0, 544, 0, 720, '#00101b00', '#02071370'), 0, 544, 1280, 176)
    glow(g, 647, 497, 178, 126, '#5cc6ff', 0.13)
    for (const side of [-1, 1])
      local(g, side === 1 ? 1280 : 0, 0, 1, 0, () => {
        g.scale(side, 1)
        rect(g, grad(g, -50, 0, 0, 0, '#02091500', '#020915'), -50, 0, 50, 720)
      })
  })
  const r = random(791),
    ripples = reflections(r)
  const drips = Array.from({ length: 41 }, () => ({
    x: r() < 0.5 ? 66 + r() * 442 : 862 + 331 * r(),
    phase: r(),
    speed: 0.52 + r() * 0.73,
  }))
  return (g, t) => {
    g.save()
    g.translate(800, 450)
    g.scale(1.31, 1.31)
    g.translate(-640, -360)
    g.drawImage(scene, 0, 0)
    for (const [x, y] of lamps) {
      glow(g, x, y, 59, 82, x < 640 ? '#10eee6' : '#ff4c12', 0.11 + 0.055 * sin(3 * t + x))
    }
    for (const { x, phase, speed } of drips) {
      const u = (t * speed + phase) % 1,
        y = (x < 620 ? 287 : 223) + u * u * 312
      line(g, '#b2f7ff67', 1, x, y, x - u * 2, y + 1 + 18 * u)
    }
    for (let i = 0; i < 28; i++) {
      g.globalAlpha = 0.14 + 0.21 * cos(i * 2.3 + t * 2) ** 2
      const offset = sin(i * 2.7 + t * 3.2) * (3 + i * 0.55)
      g.drawImage(ripples, 0, i * 6, 1280, 6, offset, 554 + i * 6, 1280, 6)
    }
    g.restore()
  }
}
