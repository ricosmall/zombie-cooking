import {
  sin,
  cos,
  tau,
  PI,
  sqrt,
  rect,
  oval,
  line,
  grad,
  rad,
  path,
  random,
  layer,
  local,
  glow,
  type,
} from './paint.js'

export function pepper(g, x, y, s, a) {
  local(g, x, y, s, a, () => {
    const shape = 'M-68 12 Q-48 25 -6 -9 Q35 -45 56 -18 Q70 9 41 6 Q24 -1 -4 13 Q-48 36 -68 12'
    path(g, '#762017', shape, 3)
    path(g, grad(g, 0, -24, 4, 31, '#ffb332', '#f22b0e', '#8b1214'), shape)
    path(g, '#ffcf62', 'M-31 18 Q14 -14 34 -18', 3)
    path(g, '#507324', 'M40 -22q24 0 19 25l-7 -9 -16 3 10 -11Z')
    path(g, '#899d35', 'M52 -11q17 -13 33 -9', 5)
  })
}
export function scallion(g, x, y, s, a) {
  local(g, x, y, s, a, () => {
    oval(g, '#1e5422', 0, 3, 12, 7)
    oval(g, '#83be2e', 0, 0, 12, 7)
    oval(g, '#d5f651', 0, -2, 11, 5.7)
    oval(g, '#436311', 0, -2, 7, 3)
    oval(g, '#d6801c', 0, -1, 5, 1.77)
  })
}
export function egg(g, x, y, s, a) {
  local(g, x, y, s, a, () => {
    oval(g, '#710e159c', -3, 14, 93, 63)
    oval(g, grad(g, 0, -55, 0, 89, '#fde4a3', '#db8629', '#b7470c'), 0, 4, 94, 71)
    oval(g, rad(g, 12, -47, 113, '#fffff0', '#fff8d8', '#ffd27d'), 0, -8, 92, 66)
    oval(g, '#ffa827', 7, -9, 55, 43)
    oval(g, rad(g, 6, -42, 64, '#ffe536', '#ff9e04', '#f85c05', '#faac05'), 7, -11, 51, 40)
    oval(g, '#fff7b0', -16, -34, 16, 5, -0.4)
    oval(g, '#fffbc8', -35, -24, 4, 2)
    path(g, '#ffffe7', 'M-85 -23 Q-38 -91 44 -60', 5)
    for (let j = 0; j < 19; j++)
      oval(g, '#ad381688', sin(14 * j) * 66, cos(j * 8) * 56, 1 + (j % 2), 0.9, j)
  })
}
function tomato(g, x, y, s, a) {
  local(g, x, y, s, a, () => {
    const shape = 'M-100 -4 Q-74 -91 42 -69 Q102 -58 108 3 Q103 45 53 57 Q-86 97 -100 -4'
    path(g, '#7e0e14', 'M-100 -4 Q-109 83 33 76 Q112 70 108 3Z')
    path(g, rad(g, 10, -42, 119, '#ff8450', '#ed2413', '#ae1116'), shape)
    path(g, '#ffb55b', shape, 4)
    for (const k of [-1, 1]) {
      local(g, k * 42, -4, 1, 0.28 * k, () => {
        oval(g, '#ff7339', 0, 0, 39, 48)
        oval(g, grad(g, -12, -45, 21, 30, '#d32c14', '#ffa421', '#cf1614'), 1, 3, 31, 36)
        for (let j = 0; j < 9; j++) oval(g, '#fff28d', cos(j * 2) * 19, 23 * sin(j * 2), 6, 2.7, j * 2)
      })
    }
    path(
      g,
      '#ffa053',
      'M-53 52 Q-13 35 -11 -13 L-42 -45 Q8 -31 48 -55 L18 -12 Q18 33 52 41 Q9 27 -53 52',
    )
    path(g, '#ffe08a', 'M-90 -24 Q-63 -64 -10 -65', 6)
    oval(g, '#fff6c7', -64, -49, 16, 4, -0.56)
    oval(g, '#fff4d1', 40, 52, 14, 2, -0.24)
  })
}
function basil(g, x, y, s, a) {
  local(g, x, y, s, a, () => {
    const shape = 'M0 0 Q-55 -43 7 -95 Q57 -46 0 0'
    path(g, '#21451e', shape, 4)
    path(g, grad(g, -27, -54, 25, -37, '#4d811c', '#94cf23', '#336a20'), shape)
    for (let i = 0; i < 5; i++) {
      const offset = -14 - i * 12
      path(g, '#cfeb568c', `M3 ${offset}l-21 -15 M3 ${offset}l22 -18`, 1.6)
    }
    path(g, '#def36c', 'M0 6 Q0 -23 7 -90', 3)
  })
}
function bowl(g, r, red) {
  const outside = 'M-366 0 Q-337 225 -122 246 Q-118 268 0 270 Q118 268 122 246 Q337 225 366 0'
  path(g, '#52261d', outside, 9)
  path(
    g,
    grad(
      g,
      -366,
      0,
      366,
      0,
      '#e58839',
      '#083c4a',
      '#285b60',
      '#142a35',
      '#10172b',
      '#153d49',
      '#e37120',
    ),
    outside,
  )
  path(g, '#081622', 'M-360 38 Q-267 292 0 247 Q287 268 360 38 Q197 204 -360 38')
  for (let j = -9; j <= 9; j++) {
    const a = j * 0.155,
      dy = cos(a)
    local(g, sin(a) * 295, 80 + 112 * dy, 1, a * -0.51, () => {
      g.scale(0.25 + 0.66 * dy, 1)
      path(g, '#439396', `M-24 8Q0 -25 24 8M-17 10Q0 -11 17 10M-11 12Q0 0 11 12`, 3)
      oval(g, '#ffc27c', 0, -17, 3)
    })
  }
  for (let j = 0; j < 4; j++) {
    g.strokeStyle = j % 2 ? '#efad4b' : '#142931'
    g.lineWidth = 3
    g.beginPath()
    g.ellipse(0, 17 + j * 6, 360 - j * 3, 144, 0, 0, PI)
    g.stroke()
  }
  oval(g, '#b35b25', 0, 2, 370, 158)
  oval(
    g,
    grad(g, -349, 33, 373, -9, '#fac679', '#fff3bb', '#f8bc64', '#fff4d4', '#fffcd2'),
    0,
    -4,
    370,
    157,
  )
  oval(g, '#127683', 0, -6, 358, 150)
  oval(g, '#ffebc3', 0, -6, 353, 146)
  oval(g, grad(g, 0, -143, 0, 97, '#8c470f', '#e49e5b', '#f9d378'), 0, -5, 345, 140)
  oval(
    g,
    rad(
      g,
      20,
      -46,
      341,
      ...(red
        ? ['#fa8c1a', '#df4411', '#b72811', '#67160c']
        : ['#ffe081', '#df832b', '#9b4a16', '#673112']),
    ),
    0,
    9,
    336,
    126,
  )
  for (let i = 0; i < 830; i++) {
    const a = r() * tau,
      d = sqrt(r())
    const x = 327 * d * cos(a),
      y = 9 + 121 * d * sin(a)
    const w = r() ** 4 * 20 + 1
    oval(g, i % 4 ? '#fcbb28ac' : '#9c241270', x, y, w, w * 0.53)
    oval(g, '#fff4aa91', x + 0.15 * w, y - w * 0.37, w * 0.46, w * 0.12)
  }
  // Painted highlights follow each noodle rather than a screen-space sheen.
  for (let i = 0; i < 49; i++) {
    const a = i * 2.4,
      x = 228 * cos(a),
      y = 76 * sin(a)
    local(g, x, y, 0.63 + 0.28 * r(), -0.51 * cos(a) * sin(a) * 1.2, () => {
      const depth = 52 * r()
      const shape = `M-58 6 C-34 ${-depth} 4 ${depth} 55 -14`
      path(g, '#aa4211', shape, 22)
      path(g, '#ee9f21', shape, 18)
      path(g, '#ffdb72', shape, 12)
      path(g, '#fffaad', shape, 3)
    })
  }
  for (let i = 0; i < 4; i++) basil(g, 5 - 61 * i, -40, 1.15, -0.58 + 0.19 * i)
  if (red) {
    tomato(g, 109, -61, 0.93, 0.19)
    tomato(g, 207, 10, 0.77, 0.49)
    tomato(g, -196, 11, 0.72, -0.43)
    tomato(g, -70, 33, 0.67, 0.32)
  }
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4,
      d = r() ** 2 * 143
    scallion(g, 21 + d * cos(a), 24 + d * 0.35 * sin(a), 0.48 + r() * 0.66, r() * 1.9)
  }
  for (let i = 0; i < 148; i++) {
    const a = i * 2.4,
      d = sqrt(r())
    oval(g, i % 5 ? '#fff3b3' : '#331926', d * 298 * cos(a), d * 112 * sin(a), 3.8, 1.51, a)
  }
  for (let j = 0; j < 3; j++) basil(g, 34, 16, 0.69 + j * 0.09, -0.63 + 0.76 * j)
  for (let i = 0; i < 10; i++) {
    const a = r() * PI,
      x = cos(a) * 365,
      y = sin(a) * 149
    oval(g, '#fffddb', x, y, 17 * r(), 2, -cos(a) * 0.57)
  }
  glow(g, 22, -41, 375, 194, '#ff7b15', 0.12)
  type(g, '月', 0, 221, 24, '#ffd885')
}
export function dish() {
  return [false, true].map((red) =>
    layer(980, 550, (g) => {
      g.translate(490, 262)
      bowl(g, random(69), red)
    }),
  )
}
