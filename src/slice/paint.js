export const { PI, sin, cos, abs, min, max } = Math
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
export const rad = (g, x, y, r, ...colors) =>
  stops(g.createRadialGradient(x, y, 0, x, y, r), colors)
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
