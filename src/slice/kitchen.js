import { plates } from './plates.js'
import { heart } from './hunt.js'
import { dish } from './noodles.js'
import {
  oval,
  rect,
  grad,
  rad,
  glow,
  path,
  local,
  layer,
  sin,
  cos,
  PI,
  clamp,
  mix,
  smooth,
} from './paint.js'

// Shoulder and elbow pass behind the bowl, fingers wrap over the spoon handle.
export function spoon(g, p, y, arm, morsel) {
  const up = smooth((p - 1.04) / 1.24)
  const x = 800 + 66 * (1 - up) + sin(up * PI) * 22
  // At full zoom the diner's lower lip is at y=346. Keep the back edge
  // of the spoon there until the sip, then immediately uncover the smile.
  const py = mix(y - 19, 367, up) + smooth((p - 2.53) / 0.77) * 168
  const eating = smooth((p - 2.35) / 0.3)
  const opacity = smooth((p - 0.72) / 0.29) * (1 - smooth((p - 2.88) / 0.59))
  const size = 0.56 - 0.07 * up,
    angle = -0.09 + 0.13 * up
  if (arm) {
    const wx = x + size * (372 * cos(angle) - 58 * sin(angle))
    const wy = py + size * (372 * sin(angle) + 58 * cos(angle))
    const sleeve = `M870 448 Q944 501 ${wx + 12} 471 Q${wx + 34} 447 ${wx} ${wy}`
    g.save()
    g.globalAlpha = opacity
    path(g, grad(g, 888, 446, wx + 48, 434, '#26606b', '#0a3747', '#367687', '#072a3c'), sleeve, 71)
    g.restore()
    return
  }
  local(g, x, py, size, angle, () => {
    g.globalAlpha = opacity
    g.drawImage(plates.spoon, -95, -132, 540, 265)
    if (eating < 1) {
      g.globalAlpha = opacity * (1 - eating)
      if (morsel) {
        g.beginPath()
        g.ellipse(7, -6, 73, 23, -0.09, 0, 2 * PI)
        g.clip()
        morsel(g)
        return
      }
      oval(g, rad(g, 13, -21, 104, '#fa9324', '#bf3814', '#571011'), 7, -6, 73, 21, -0.09)
      for (let j = 0; j < 8; j++) {
        const len = (66 + j * 16) * sin(up * PI)
        const noodle = `M${j * 8 + 2} -7 q-24 -38 -34 -3 q-7 15 ${10 * sin(p * 9 + j)} ${len}`
        path(g, '#b95d17', noodle, 10)
        path(g, '#ffdc73', noodle, 6)
        path(g, '#fff3b7', noodle, 2)
      }
      oval(g, '#fc5320', -9, -21, 15, 12)
      oval(g, '#ffdd83', -11, -26, 7, 2)
      oval(g, '#8daf36', 25, -31, 13, 7)
    }
  })
}

export function shop(labels = ['手打鲜面', '番茄浓汤']) {
  const back = layer(1280, 720, (g) => {
    g.drawImage(plates.counter, 0, 0)
    // Replace the tiny background script with legible daily specials.
    for (const [x, y, h, label] of [
      [234, 88, 188, labels[0]],
      [1046, 107, 187, labels[1]],
    ]) {
      rect(g, grad(g, x, y, x + 50, y, '#52311eff', '#b47941', '#573219'), x, y, 46, h)
      g.fillStyle = '#451d0d'
      g.font = 'bold 29px "KaiTi",serif'
      g.textAlign = 'center'
      ;[...label].forEach((ch, i) => g.fillText(ch, x + 23, y + 42 + i * 40))
    }
  })
  return (g, t, sprite, size, top, width = 1664, height = 936) => {
    const x = -32 + 2.5 * sin(t * 0.43),
      y = -18
    g.drawImage(back, x + 832 - width / 2, y + 487 - height * 0.52, width, height)
    for (const side of [-1, 1]) {
      glow(g, 800 + side * 649, 135, 203, 181, '#ffac42', 0.16 + 0.025 * cos(4 * t + side))
    }
    g.save()
    g.beginPath()
    g.rect(0, 0, 1600, 469)
    g.clip()
    glow(g, 797, 261, 359, 254, '#6194ca', 0.16)
    g.drawImage(sprite, 800 - size / 2, top, size, size)
    g.restore()
    // Low-contrast broken reflection of the guest beneath the counter edge.
    g.save()
    g.translate(800, 470)
    g.scale(1, -0.45)
    for (let i = 0; i < 68; i++) {
      g.globalAlpha = (0.12 * i) / 68
      const h = sprite.width / 100
      g.drawImage(
        sprite,
        0,
        i * h,
        sprite.width,
        h,
        -size * 0.5 + sin(i * 14) * 8,
        top - 470 + (i * size) / 100,
        size,
        size / 100 + 1,
      )
    }
    g.restore()
  }
}

export function kitchen() {
  const room = shop(),
    noodles = dish()
  return function paint(g, state, t, actor) {
    const { stage, age, spicy } = state
    const waiting = stage === 'prep',
      falling = stage === 'drop'
    const plated = stage === 'serve' || stage === 'bite' || stage === 'done'
    const serve = stage === 'done' ? 6 : stage === 'bite' ? age : 0
    const up = smooth(serve / 1.25)
    const progress = waiting ? 0 : falling ? clamp(age / 1.04) : 1
    const focus = falling ? smooth(age / 0.98) * (1 - smooth((age - 1.15) / 1.2)) : 0
    const bite = smooth((serve - 1.8) / 0.37) * (1 - smooth((serve - 2.51) / 0.25))
    const joy = serve > 2.55
    const zoom = 1.015 + focus * 0.31 + up * 0.17
    const flight = sin(progress * PI)
    g.save()
    g.translate(800 + flight * 95, 450 - focus * 108 + flight * 65)
    g.scale(zoom, zoom)
    g.translate(-800, -450)
    const guest = actor(t, false, {
      bite,
      joy,
      spicy,
      look: waiting ? -1 : flight * -1,
      surprise: focus,
    })
    room(g, t, guest, 630 + 72 * up, -8 + 19 * up)
    const y = 574 - 31 * up + 31 * sin(up * PI),
      s = 1.02 - 0.42 * up
    const transition = waiting ? 0 : falling ? smooth((age - 1.09) / 0.72) : 1
    const splash = falling ? clamp((age - 0.99) / 0.64) : 1
    if (serve > 0.72 && serve < 3.57) spoon(g, serve, y, true)
    local(g, 800, y, s, 0, () => {
      noodles(g, t, { plated, spicy, age: stage === 'serve' ? age : 1, transition, splash })
    })
    if (progress < 1) {
      const x = mix(474, 800, progress)
      const hy = mix(360 + sin(3 * t) * 12, 559, progress) - 177 * flight
      oval(g, '#20090942', x, 580, 89 - 44 * flight, 19)
      glow(g, x, hy, 186, 168, '#ffb22d', 0.27)
      heart(g, x, hy, 1.2 - progress * 0.32, -0.32 + progress * 6.8)
    }
    if (serve > 0.72 && serve < 3.57) spoon(g, serve, y, false)
    g.restore()
  }
}
