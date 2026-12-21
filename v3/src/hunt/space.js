import { V } from '../graphics/primitives.js'
const { max, min, sin, cos, hypot } = Math
const clamp = (n, a, b) => max(a, min(n, b)),
  dir = (a) => V(sin(a), 0, -cos(a))
const stickToStreet = (p) => {
  p.z = clamp(p.z, -105, 7.65)
  p.x = clamp(p.x, -10.54, p.z > -7.35 && p.z < 2.65 ? 4.02 : 10.54)
}
const range = (a, b) => hypot(a.x - b.x, a.z - b.z)
export { clamp, dir, range, stickToStreet }
