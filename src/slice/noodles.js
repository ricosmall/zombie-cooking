import { plates } from './plates.js'
import {
  line,
  oval,
  glow,
  path,
  layer,
  local,
  grad,
  rad,
  sin,
  cos,
  PI,
  tau,
  smooth,
  random,
} from './paint.js'

function vapour() {
  const rand = random(82)
  return layer(240, 320, (g) => {
    // Paint several feathery wisps into a soft alpha mask. Subsequent animation
    // shears and scales the wisps rather than drawing fixed white spirals.
    g.filter = 'blur(4px)'
    for (let j = 0; j < 64; j++) {
      const x = 100 + 60 * rand(),
        dx = (rand() - 0.5) * 35
      path(
        g,
        grad(g, 0, 310, 0, 0, '#ffe8ad00', '#fff8dd15', '#fffbe510', '#fffadd00'),
        `M${x} 314 C${x - 42 + dx} 259 ${x + 85 + dx} 217 ${x + 41} 152 S${x - 81} 89 ${x + dx} 8`,
        1 + rand() * 7,
      )
    }
  })
}

function garnish(g, spicy, age) {
  const p = smooth(age / 0.56)
  const lift = (1 - p) ** 2
  local(g, -139 - lift * 90, -39 - 238 * lift, 1 + 0.12 * lift, 0.18 - 0.4 * lift, () => {
    g.globalAlpha = p
    g.scale(1, 0.6)
    oval(g, rad(g, 0, 38, 157, '#4a1009f0', '#6a150ca8', '#9d310700'), 0, 38, 157)
    g.scale(1, 1 / 0.6)
    g.globalAlpha = 1
    if (spicy) g.drawImage(plates.chili, -121, -91, 249, 170)
    else {
      g.drawImage(plates.egg, -96, -94, 194, 161)
      glow(g, -21, -49, 34, 17, '#ffdd72', 0.34)
    }
  })
}

function simmer(g, t, hot) {
  for (let j = 0; j < 41; j++) {
    const u = (t * (0.66 + 0.25 * cos(j)) + 0.389 * j) % 1
    const theta = j * 2.399,
      radius = hot ? 185 + 72 * sin(3 * j) : 210 + 59 * sin(3 * j)
    const x = radius * cos(theta) + 5 * u,
      y = radius * 0.42 * sin(theta) - 22 - 9 * u
    const w = (hot ? 6 : 3.3) * sin(u * PI)
    if (hot) {
      oval(g, '#bf4c223e', x, y, w, w * 0.76)
      oval(g, '#fff3afac', x - w * 0.16, y - w * 0.4, w * 0.46, w * 0.16)
    } else {
      g.globalAlpha = 0.12 + 0.41 * sin(u * PI)
      line(g, '#fffbd5', 0.85, x - w, y, x + w, y - w * 0.28)
    }
  }
  g.globalAlpha = 1
}

export function dish() {
  const fog = vapour()
  return (g, t, { plated, spicy, age, transition, splash, serveDish, broth = '#ff4716' }) => {
    local(g, 0, 185, 1, 0, () => {
      g.scale(1, 0.27)
      oval(g, rad(g, 0, 0, 377, '#140606f9', '#0c0305de', '#18080600'), 0, 0, 377)
      oval(g, rad(g, 0, 0, 210, '#060305ff', '#0e0807dd', '#10060800'), 0, 0, 210)
    })
    // Let the tomato bloom out through the clear broth. Cut to the finished
    // dish at the crest of the steam instead of double-exposing both rims.
    if (transition < 0.5) {
      g.drawImage(serveDish ? plates.stockpot : plates.pot, -408, -176, 816, 413)
      if (transition > 0) {
        local(g, 0, -26, 1, 0, () => {
          g.scale(1, 0.41)
          const radius = 572 * Math.sqrt(transition)
          g.globalCompositeOperation = 'multiply'
          oval(
            g,
            rad(g, 0, 0, radius, broth, serveDish ? broth : '#ff5a2a', '#ff8f2400'),
            0,
            0,
            283,
          )
        })
      }
    } else if (serveDish) {
      serveDish(g)
    } else {
      g.drawImage(plates.bowl, -366, -181, 732, 413)
    }
    simmer(g, t, transition < 0.5)
    if (transition > 0 && transition < 1) {
      const heat = sin(PI * transition) ** 4
      glow(g, 0, -7, 524, 274, '#ffce82', heat * 0.71)
      for (let j = -2; j <= 2; j++) {
        g.globalAlpha = heat
        g.drawImage(fog, j * 139 - 260, -335 - transition * 138, 520, 593)
      }
      g.globalAlpha = 1
    }
    if (plated) garnish(g, spicy, age)
    if (splash < 1) {
      for (let i = 0; i < 52; i++) {
        const a = tau * i * 0.3819,
          d = 36 + 227 * splash
        const x = d * cos(a),
          y = d * sin(a) * 0.36 - (107 + 27 * (i % 6)) * sin(splash * PI)
        const w = 7 * (1 - splash)
        oval(g, serveDish ? broth : '#eb4c12', x, y, w, w * 1.4, a)
        oval(g, '#fff59d', x - w * 0.32, y - w * 0.36, w * 0.4, w * 0.54, a)
      }
    }
    g.save()
    g.globalCompositeOperation = 'screen'
    for (let i = 0; i < 12; i++) {
      const u = (t * 0.38 + i * 0.38) % 1,
        x = (i % 2 ? 1 : -1) * (110 + (i % 6) * 28)
      g.globalAlpha = (0.69 + 0.19 * (1 - transition)) * sin(PI * u)
      local(
        g,
        x + 28 * sin(4 * u + t * 0.56 + i),
        -34 - u * 82,
        0.52 + u * 0.61,
        sin(u * 3 + i) * 0.14,
        () => {
          if (i % 3 === 0) g.scale(-1, 1)
          g.drawImage(fog, -120, -271)
        },
      )
    }
    g.restore()
  }
}
