export const { PI, sin, cos, sqrt, abs, pow, min, max } = Math
export const tau = PI * 2
export const clamp = (x) => min(1, max(0, x))
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export const mix = (a, b, p) => a + (b - a) * p
export function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
}
export function layer(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  g.lineJoin = g.lineCap = 'round'
  if (paint) paint(g)
  return c
}
function stops(grad, colors) {
  colors.forEach((col, i) => grad.addColorStop(i / (colors.length - 1), col))
  return grad
}
export const grad = (g, x, y, u, v, ...colors) => stops(g.createLinearGradient(x, y, u, v), colors)
export const rad = (g, x, y, r, ...colors) => stops(g.createRadialGradient(x, y, 0, x, y, r), colors)
export function rect(g, color, x, y, w, h, r = 0) {
  g.fillStyle = color
  if (!r) g.fillRect(x, y, w, h)
  else {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fill()
  }
}
export function oval(g, color, x, y, rx, ry = rx, a = 0) {
  g.fillStyle = color
  g.beginPath()
  g.ellipse(x, y, rx, ry, a, 0, tau)
  g.fill()
}
export function line(g, color, width, ...coords) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  for (let i = 0; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1])
  g.stroke()
}
export function path(g, color, svg, width = 0) {
  const p = new Path2D(svg)
  if (width) {
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke(p)
  } else {
    g.fillStyle = color
    g.fill(p)
  }
}
export function type(g, text, x, y, size, col, weight = 900, face = 'serif') {
  g.fillStyle = col
  g.font = `${weight} ${size}px "STKaiti","KaiTi","Noto Serif CJK SC","Microsoft Yahei",${face}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, x, y)
}
export function glow(g, x, y, rx, ry, color, alpha = 1) {
  g.save()
  g.globalAlpha *= alpha
  g.globalCompositeOperation = 'lighter'
  g.translate(x, y)
  g.scale(rx, ry)
  rect(g, rad(g, 0, 0, 1, color + 'ff', color + '66', color + '1c', color + '00'), -1, -1, 2, 2)
  g.restore()
}
export function local(g, x, y, s, angle, paint) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.rotate(angle)
  paint()
  g.restore()
}
export function lantern(g, x, y, s, teal = false, letter = '') {
  const tint = teal ? '#35fff0' : '#ff6627'
  local(g, x, y, s, 0, () => {
    const hot = teal ? '#bfffe5' : '#fff7ae'
    const shade = teal ? '#025362' : '#7f0914'
    line(g, '#181625', 2, 0, -99, 0, 84)
    rect(g, '#bd7030', -4, 43, 8, 27, 3)
    for (let i = -4; i <= 4; i++) line(g, tint, 1.1, i * 0.6, 62, i, 74 + cos(i) * 3)
    glow(g, 0, 0, 136, 125, tint, 0.35)
    oval(g, rad(g, -6, 2, 47, hot, tint, shade), 0, 0, 34, 45)
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.205
      oval(g, '#3e05173d', 0, 34 * sin(a), 33 * sqrt(1 - 0.57 * sin(a) ** 2), 1)
    }
    for (const k of [-1, 1]) {
      rect(g, '#30242a', -19, k * 41 - 5, 38, 10, 3)
      rect(g, '#eca854', -18, k * 42, 36, 2)
    }
    if (letter) type(g, letter, 0, 2, 35, shade)
    glow(g, 0, 0, 70, 88, tint, 0.23)
  })
}
export function grain(g, w, h, rand, amount) {
  const img = g.getImageData(0, 0, w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const noise = (rand() + rand() - 1) * amount
    for (let j = 0; j < 3; j++) img.data[i + j] += noise
  }
  g.putImageData(img, 0, 0)
}
