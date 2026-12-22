import { guest } from '../game/economy.js'
import { bookings } from '../game/market.js'
import { dishIndex } from './art.js'
import { plates } from '../slice/plates.js'
import { shop, spoon } from '../slice/kitchen.js'
import { dish } from '../slice/noodles.js'
import { clamp, smooth, sin, cos, PI, layer, local, glow, oval } from '../slice/paint.js'

function illustration(g, d, x, y, w, h) {
  const index = dishIndex(d)
  g.drawImage(plates.dishes, (index % 7) * 404, Math.floor(index / 7) * 306, 404, 306, x, y, w, h)
}
function plate(g, d) {
  g.save()
  if (d.kind === 3) g.filter = 'saturate(.43) brightness(.7)'
  if (d.kind === 4) g.filter = 'hue-rotate(244deg) brightness(.82)'
  illustration(g, d, -363, -183, 726, 429)
  g.restore()
  if (d.kind === 2) g.drawImage(plates.chili, -161, -125, 178, 103)
  if (d.kind === 1) glow(g, -49, -55, 164, 89, '#ffb135', 0.21)
}

function diner() {
  const canvas = layer(800, 800),
    g = canvas.getContext('2d')
  return (id, clock, p, heat, spicy) => {
    g.clearRect(0, 0, 800, 800)
    const happy = p > 2.55
    const face = happy ? 2 : p > 1.82 || heat > 0.6 ? 1 : clock % 5.2 > 5.05 ? 2 : 0
    const nod = happy ? (spicy ? 10 : 6) * sin(p * 8) : 0
    local(
      g,
      400,
      310 + nod + sin(clock * 3) * 3,
      1,
      0.023 * cos(clock * 2) + (happy ? 0.069 : 0),
      () => {
        if (id === 0) {
          g.drawImage([plates.eager, plates.sip, plates.happy][face], -144, -208, 288, 426)
          // Continue the tunic down to the counter when the shallow pot is visible.
          g.drawImage(
            plates.eager,
            0,
            plates.eager.height - 12,
            plates.eager.width,
            12,
            -144,
            216,
            288,
            94,
          )
        } else {
          // Keep the mouth anchored at the spoon tip even with a taller hairstyle.
          const dx = id === 3 ? -20 : 0
          g.drawImage(plates.guests, face * 360, (id - 1) * 532, 360, 532, dx - 144, -178, 288, 426)
          g.drawImage(plates.guests, face * 360, id * 532 - 14, 360, 14, dx - 144, 246, 288, 72)
        }
        if (happy)
          for (const side of [-1, 1]) glow(g, side * 66, 40, 43, 25, '#f95224', spicy ? 0.48 : 0.19)
      },
    )
    return canvas
  }
}

function addFood(g, ids, elapsed, t) {
  ids.forEach((item, i) => {
    const progress = clamp((elapsed - 0.14 * i) / 0.53)
    if (progress >= 1) return
    const side = i ? 1 : -1
    const x = side * 247 * (1 - progress)
    const y = (-183 + 11 * sin(t * 3 + i)) * (1 - progress) - sin(progress * PI) * 124
    const image = plates[item]
    const h = 139 * (1 - 0.37 * progress)
    const w = (h * image.width) / image.height
    oval(g, '#27101a68', x, -15, w * 0.41, 18)
    local(g, x, y, 1, side * (0.18 + progress * 5.82), () => {
      glow(g, 0, 0, h, h, '#ffb64c', 0.24)
      g.drawImage(image, -w * 0.5, -h * 0.5, w, h)
    })
  })
}

export function dayScene() {
  const room = shop(['山野时鲜', '今日热汤']),
    cookware = dish(),
    actor = diner()
  return (g, state, time) => {
    const { clock, tab, servedAt, cookedAt, servedDish, servedGuest, preview } = time
    const kitchen = tab === 'kitchen'
    const planning = tab === 'plan'
    const serving = kitchen && servedDish && clock - servedAt < 2.42
    const order = planning ? bookings(state.day)[state.route] : null
    const d = order || (serving ? servedDish : state.pot)
    const elapsed = serving || !kitchen ? 10 : clock - cookedAt
    const p = serving ? (clock - servedAt) * 1.7 : 0
    const up = smooth(p / 1.25)
    const transition = d ? smooth((elapsed - 0.69) / 0.54) : 0
    const splash = clamp((elapsed - 0.54) / 0.61)
    const heat = d ? sin(transition * PI) : 0
    const customer = serving ? servedGuest : guest(state)
    const sprite = actor(customer, clock, p, heat, d?.kind === 2)
    const w = innerWidth,
      h = innerHeight
    const frame = document.querySelector('.center')?.getBoundingClientRect()
    const top = frame?.top ?? 0,
      bottom = frame?.bottom ?? h
    const portrait = w <= 650 && h > w
    const space = portrait && (serving || clock - cookedAt < 1.35) ? h - top : bottom - top
    const margin = portrait ? 0 : Math.min(57, space * 0.085)
    const inset = portrait && !serving && elapsed >= 1.35 ? Math.min(51, space * 0.18) : 0
    const size = Math.min(
      (frame?.width ?? w) / (planning ? 710 : 790),
      (space - inset - 2 * margin) / 800,
    )
    const focus = up * 0.21 + heat * 0.12
    const scale = size * (1 + focus)
    const y0 = top + (space + inset) / 2 - 421 * scale + up * 54 * scale
    const width = w / scale + 88
    // In portrait the stock and action panels fill the lower half. Don't
    // stretch the hanging lamps down to the bottom of that second row.
    const height = Math.max(
      936,
      2.12 * (469 + y0 / scale),
      2.16 * ((top + space - y0) / scale - 469),
    )
    g.save()
    g.fillStyle = '#190f10'
    g.fillRect(0, 0, w, h)
    g.translate(w / 2 - 800 * scale, y0)
    g.scale(scale, scale)
    room(g, clock, sprite, 630 + 72 * up, -8 + 19 * up, Math.max(1664, width), height)
    if (kitchen || planning) {
      const y = 574 - 31 * up + 31 * sin(up * PI)
      const s = (d ? 1 : 0.88) - 0.42 * up
      const eating = p > 0.72 && p < 3.57
      if (eating) spoon(g, p, y, true)
      local(g, 800, y, s, 0, () => {
        cookware(g, clock, {
          transition,
          splash,
          serveDish: (ctx) => plate(ctx, d),
          broth: ['#ffca7d', '#9bca47', '#ff4716', '#ffa422', '#9f59b0', '#ffba13'][d?.j],
        })
        if (kitchen && !serving) {
          if (d && elapsed < 0.7) addFood(g, [d.i, d.j], elapsed, clock)
          else if (!d) addFood(g, preview, 0, clock)
        }
      })
      if (eating) spoon(g, p, y, false, (ctx) => illustration(ctx, d, -168, -91, 329, 236))
    }
    g.restore()
  }
}
