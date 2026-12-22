import { district } from './district.js'
import {
  PI,
  tau,
  cos,
  sin,
  random,
  smooth,
  clamp,
  abs,
  rect,
  grad,
  rad,
  line,
  oval,
  path,
  local,
  layer,
  glow,
} from './paint.js'

export function heart(g, x, y, size, a = 0) {
  local(g, x, y, size, a, () => {
    glow(g, 0, 0, 176, 147, '#ff3f16', 0.35)
    const shape = 'M0 -43 C-67 -105 -135 -8 -6 79 Q0 84 6 79 C141 -19 54 -106 0 -43'
    path(g, '#5d131d', shape, 7)
    path(g, rad(g, -25, -38, 99, '#ffae54', '#ff351e', '#c10c18', '#650e24'), shape)
    path(g, '#ffb04e', 'M-63 -9 Q-59 34 0 78 Q47 46 60 8', 4)
    path(g, '#ff7044', 'M-45 -33 Q-10 -25 0 59 Q14 -26 44 -39 Q1 -15 -45 -33')
    for (const k of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const angle = i * 0.89
        oval(
          g,
          '#ffda79',
          k * (29 + 11 * sin(angle)),
          -1 + 24 * cos(angle),
          3,
          6,
          k * 0.64 * cos(angle),
        )
      }
    for (let j = -2; j <= 2; j++)
      local(g, 0, -44, 1, j * 1.35, () => {
        path(g, grad(g, 0, -41, 0, 1, '#bcdc45', '#176335'), 'M0 0 Q-19 -21 3 -42 Q23 -8 0 0')
        line(g, '#c0e959', 2, 0, -1, 2, -33)
      })
    oval(g, '#fff1ac', -42, -38, 15, 6, -0.68)
    oval(g, '#fff', -55, -24, 4)
    oval(g, '#ffcb70', 40, -36, 10, 4, 0.5)
  })
}

function vapour() {
  const r = random(30)
  return layer(700, 200, (c) => {
    for (let i = 0; i < 97; i++)
      glow(c, 115 + 470 * r(), 66 + 68 * r(), 122 * r(), 72 * r(), '#afdfed', 0.045)
  })
}

export function chase() {
  const set = district(),
    fog = vapour(),
    r = random(884)
  const rain = Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 120 }, () => ({ x: r() * 2050, y: r() * 960, z: (i + r()) / 6 })),
  )
  const dust = Array.from({ length: 83 }, () => ({ x: r() * 1600, y: r() * 800, z: r() }))
  const sparks = Array.from({ length: 60 }, () => ({
    angle: r() * tau,
    s: 35 + r() * 290,
    w: 1 + r() * 7,
  }))
  return function draw(g, state, t, actor) {
    const { pan, age, stage, hp, blow, injury, evade, phase, invincible } = state
    const caught = stage === 'catch'
    const hit = clamp(1 - blow / 0.42)
    const windup = smooth((phase - 1.34) / 0.39) * (1 - smooth((phase - 2.1) / 0.53))
    const lunge = windup * smooth((phase - 1.85) / 0.25)
    const fall = caught ? smooth(age / 0.42) : 0
    const away = state.started ? (state.lane - pan) * (1 - windup) : 0
    const depth = clamp(abs(away))
    const size =
      (576 + 12 * sin(2 * t) - hit * 110 + 210 * lunge + 58 * abs(pan) - depth * 237) * (1 - fall)
    const ax =
      800 + sin(t * 1.95) * 58 + pan * 101 + sin(5 * t) * hit * 77 - evade * 88 + 290 * Math.tanh(away)
    const base = 718 + 45 * lunge + abs(sin(6 * t)) * 7 - 92 * hit - depth * 114
    state.enemy = { x: ax, y: base - size * 0.44, s: size }
    const zoom = 1 + abs(pan) * 0.32 + 0.065 * lunge + 0.018 * sin(t * 0.75)
    g.save()
    g.translate(800 + sin(t * 103) * hit * 11, 448 + hit * 6 * cos(t * 81))
    g.scale(zoom, zoom)
    const travel = g.canvas.width < g.canvas.height ? 401 : 183
    g.translate(-800 - pan * travel - evade * 33, -447 + sin(2 * t) * 5)
    g.drawImage(set, -160, -90)
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.32 + 0.07 * sin(2 * t + i)
      g.drawImage(fog, 245 * i + 104 * sin(t * 0.31 + i) - 167, 427 + (i % 3) * 47, 706, 123)
    }
    g.globalAlpha = 1
    glow(g, 799, 535, 324, 225, '#8cf9ff', 0.16)
    // Wind-driven water rings moving independently of the painted mirror.
    for (let j = 0; j < dust.length; j++) {
      const d = dust[j],
        u = (t * (0.65 + d.z) + d.z * 11) % 1
      const y = 560 + d.y * 0.56
      g.strokeStyle = j % 3 ? '#a4eeff' : '#ffe39d'
      g.globalAlpha = (1 - u) * 0.46
      g.lineWidth = 1.5
      g.beginPath()
      g.ellipse(d.x, y, 6 + u * 52, 1 + u * 9, 0, 0, tau)
      g.stroke()
      rect(g, '#edfdff', d.x - 3, y, 5, 1)
    }
    g.restore()
    if (size > 1) {
      const sprite = actor(t, true, {
        strike: lunge * 1.07 - 0.65 * windup * (1 - lunge),
        hit,
        turn: -0.37 * pan - 0.64 * away,
      })
      const sy = base - size * 0.92
      g.save()
      g.translate(ax, base)
      g.scale(1, -0.62)
      g.globalAlpha = 0.31
      for (let i = 0; i < 66; i++) {
        const sh = sprite.width / 66
        g.drawImage(
          sprite,
          0,
          i * sh,
          sprite.width,
          sh + 1,
          -size * 0.5 + cos(i * 12 + t * 4) * 5,
          -size * 0.92 + (size * i) / 66,
          size,
          size / 66 + 1,
        )
      }
      g.restore()
      oval(g, '#011221af', ax, base, size * 0.26, size * 0.042)
      const warning = windup > 0.02
      for (let j = 0; j < 3; j++) {
        const p = (t * 1.65 + j / 3) % 1
        g.globalAlpha = 0.84 * (1 - p)
        g.beginPath()
        g.ellipse(ax, base, size * (0.21 + p * 0.24), size * (0.032 + p * 0.05), 0, 0, tau)
        g.lineWidth = warning ? 5 : 2
        g.strokeStyle = warning ? '#ff7735' : '#bcfefe'
        g.stroke()
      }
      g.globalAlpha = 1
      if (warning) {
        glow(g, ax, base - 145, 470, 368, '#ff391b', windup * 0.68)
        for (const side of [-1, 1]) {
          path(g, '#ff5833', `M${ax + side * 62} ${base}l${side * 250} 291h${side * 87}Z`)
        }
      }
      g.drawImage(sprite, ax - size / 2, sy, size, size)
      for (const side of [-1, 1])
        glow(
          g,
          ax + side * size * 0.071,
          sy + size * 0.385,
          47,
          34,
          warning ? '#ff4811' : '#36edff',
          0.45,
        )
      if (hp < 4 && blow < 0.36) {
        const p = blow / 0.36
        g.save()
        g.globalAlpha = 1 - p
        g.translate(ax, base - 235)
        g.rotate(hp % 2 ? 0.7 : -0.7)
        g.scale(0.42 + p, 0.56 + p)
        path(g, '#fffdd3', 'M-432 95 Q-99 -127 424 -107 Q-91 -54 -432 95Z')
        path(g, '#ff9925', 'M-382 130 Q-72 -122 399 -119', 6)
        g.restore()
      }
    }
    if (blow < 0.62) {
      const p = blow / 0.62
      for (const s of sparks) {
        const u = sin(s.angle),
          v = cos(s.angle)
        const x = ax + u * s.s * 1.6 * p,
          y = base - 231 + v * s.s * p + 261 * p * p
        line(
          g,
          s.s < 160 ? '#fffaae' : '#ff7429',
          0.2 + s.w * (1 - p),
          x,
          y,
          x + u * s.w * 2,
          y + v * s.w * 2,
        )
      }
    }
    if (caught) {
      const s = smooth(age / 0.66)
      const y = 476 + 18 * sin(t * 3) - 111 * sin(s * PI)
      glow(g, 800, y, 406, 406, '#ff9a26', s * 0.57)
      heart(g, 800, y, 0.01 + 1.56 * s, 0.16 * sin(t * 1.5))
    }
    for (const [index, layer] of rain.entries()) {
      g.beginPath()
      for (const { x, y, z } of layer) {
        const py = ((y + t * (380 + 1095 * z)) % 960) - 30
        const px = (x + 2050 - py * 0.215 - pan * 64) % 2050
        const len = 6 + z * z * 52
        g.moveTo(px, py)
        g.lineTo(px - len * 0.217, py + len)
      }
      g.strokeStyle = index === 5 ? '#d5fbff61' : '#daf4ff40'
      g.lineWidth = index * 0.29 + 0.32
      g.stroke()
    }
    if (invincible > 0 || injury > 0) {
      const tint = injury > 0 ? '#ec2707' : '#39ffd7'
      g.globalAlpha = clamp(injury || invincible)
      rect(g, rad(g, 800, 450, 844, tint + '00', tint + '00', tint + 'bb'), 0, 0, 1600, 900)
      g.globalAlpha = 1
    }
  }
}
