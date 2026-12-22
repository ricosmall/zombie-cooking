import { heart } from './hunt.js'
import {
  rect,
  oval,
  grad,
  glow,
  line,
  type,
  rad,
  layer,
  lantern,
  random,
  grain,
  local,
  sin,
  cos,
  PI,
  tau,
  path,
  clamp,
  mix,
  smooth,
} from './paint.js'
import { dish, egg, pepper, scallion } from './noodles.js'

function shop() {
  const r = random(811)
  const back = layer(1920, 1080, (g) => {
    g.translate(160, 90)
    rect(g, grad(g, 0, -90, 0, 720, '#220e1a', '#512022', '#17121b'), -160, -90, 1920, 1080)
    for (let i = -3; i < 34; i++) {
      const x = 58 * i
      rect(g, grad(g, x, 0, x + 55, 0, '#390f21', '#75281a', '#310d1b'), x, 0, 56, 550)
      for (let j = 0; j < 28; j++) rect(g, '#120e1a42', x + r() * 54, r() * 515, 1, r() * 130)
    }
    rect(g, grad(g, 0, 30, 0, 500, '#07182a', '#13537a', '#418c87'), 185, 20, 1230, 499)
    for (let j = 0; j < 13; j++) {
      const x = 185 + j * 95,
        y = 69 + 116 * r()
      rect(g, '#091a2a91', x, y, 87, 520 - y)
      for (let k = 0; k < 6; k++) rect(g, '#fc934988', x + 5 + 34 * (k % 2), y + 30 + 35 * k, 25, 15)
    }
    for (let i = 0; i < 163; i++) {
      const x = 180 + r() * 1220,
        y = 115 + r() * 347
      const col = r() > 0.43 ? '#ffb753' : r() > 0.5 ? '#f54830' : '#74f9ea'
      glow(g, x, y, 63, 64, col, 0.32)
      oval(g, col + 'a1', x, y, 3 + r() * 13)
    }
    for (let j = 0; j < 540; j++) {
      const x = 193 + r() * 1209,
        y = 68 + r() * 398
      line(g, '#b9eeff77', r() * 3, x, y, x - 6, y + r() * 55)
    }
    for (let i = 0; i <= 10; i++) {
      rect(g, '#210e1c', 177 + i * 123, 10, 17, 504)
      rect(g, '#a65531', 177 + i * 123, 10, 3, 504)
    }
    for (const y of [166, 405, 492]) rect(g, '#230e16', 177, y, 1253, 22)
    for (let i = -2; i < 14; i++) {
      const x = i * 130
      rect(
        g,
        grad(g, x, 0, x + 128, 0, '#690f1b', '#bc271c', '#6e1523'),
        x,
        -50,
        127,
        171 + 7 * sin(i),
        5,
      )
      line(g, '#e0a958', 2, x, 100 + 7 * sin(i), x + 125, 100 + 7 * sin(i))
      oval(g, '#ffce73', x + 63, 50, 36)
      type(g, '月光食堂'[(i + 4) % 4], x + 63, 52, 50, '#8a2a1b')
    }
    for (const s of [-1, 1]) {
      const x = 800 + s * 419
      rect(g, '#481620', x - 60, 130, 121, 335, 5)
      rect(g, '#ffd58b', x - 55, 136, 110, 323)
      rect(g, '#9c3f24', x - 49, 144, 98, 305)
      rect(g, '#ffdfaa', x - 46, 147, 92, 299)
      ;[...(s < 0 ? '手打鲜面' : '今日热汤')].forEach((ch, i) =>
        type(g, ch, x, 190 + i * 68, 61, '#7b2317'),
      )
      lantern(g, 800 + s * 568, 200, 2.33, false, '福')
      glow(g, 800 + s * 546, 224, 352, 335, '#ff6115', 0.59)
      for (let k = 0; k < 6; k++) {
        const bx = 800 + s * (381 + k * 83),
          y = 346 + r() * 72
        rect(g, '#160f24', bx - 14, y - 40, 25, 151, 8)
        rect(g, '#b34719', bx - 17, y - 41, 34, 16, 3)
        rect(
          g,
          grad(g, bx - 32, 0, bx + 32, 0, '#100c1a', '#31655c', '#071523'),
          bx - 33,
          y,
          66,
          158,
          20,
        )
        rect(g, '#edb668', bx - 32, y + 42, 64, 51)
        type(g, k % 2 ? '酱' : '醋', bx, y + 68, 32, '#46141a')
        rect(g, '#ffda7980', bx - 21, y + 5, 6, 35, 2)
      }
    }
  })
  return layer(1920, 1080, (g) => {
    g.filter = 'blur(5px)'
    g.drawImage(back, 0, 0)
    g.filter = 'none'
    g.translate(160, 90)
    for (let i = 0; i < 61; i++) {
      const x = r() * 1640,
        y = r() * 480
      oval(g, '#ffe68038', x, y, r() * 18)
    }
    grain(g, 1920, 1080, r, 13)
  })
}

function counter() {
  const r = random(425)
  return layer(1920, 736, (g) => {
    g.translate(160, 176)
    rect(g, grad(g, 0, 0, 0, 560, '#431420', '#8a3c21', '#3a1620'), -160, 0, 1920, 560)
    for (let j = 0; j < 7900; j++) {
      rect(
        g,
        r() < 0.5 ? '#130a1638' : '#ffa04b30',
        r() * 1920 - 160,
        r() * 560,
        13 + r() * 237,
        r() * 2,
      )
    }
    for (let y = 41; y < 540; y = y * 1.37 + 69) {
      line(g, '#1d1119', 5, -160, y, 1760, y)
      line(g, '#dd8848', 1, -160, y + 3, 1760, y + 3)
    }
    glow(g, 800, 211, 707, 354, '#ff8629', 0.82)
    for (const s of [-1, 1]) {
      const x = 800 + s * 510
      oval(g, '#170d1aa9', x, 125, 113, 27)
      oval(g, '#072233', x, -22, 63, 18)
      for (let i = -4; i < 5; i++) {
        line(g, i % 2 ? '#401725' : '#ad5230', 11, x + i * 17, -152 + r() * 65, x + i * 6, 28)
        line(g, '#ffb863', 2, x + i * 17 + 3, -88, x + i * 6 + 3, 28)
      }
      const celadon = grad(g, x - 61, 0, x + 61, 0, '#0d1928', '#146966', '#092932')
      rect(g, celadon, x - 63, -22, 126, 145, 9)
      oval(g, celadon, x, 116, 62, 13)
      for (let i = -2; i <= 2; i++) {
        line(g, '#ffda8f', 3, x + i * 21, 4, x + i * 21, 101)
        oval(g, '#ffdf9e', x + i * 21, 53, 6, 11)
      }
      for (const yy of [-22, -12, 109, 116]) path(g, '#eab96d', `M${x - 62} ${yy} q62 15 124 0`, 3)
      local(g, 800 + s * 553, 248, 1.19, 0, () => {
        oval(g, '#1c0c18ae', 0, 20, 150, 70)
        oval(g, '#a94825', 0, 11, 128, 59)
        oval(g, '#ffd796', 0, 0, 129, 59)
        oval(g, '#43231e', 0, 0, 122, 52)
        oval(g, '#e8a658', 0, 0, 116, 48)
        for (let i = 0; i < 95; i++) {
          const a = r() * tau,
            d = Math.sqrt(r())
          const px = 95 * d * cos(a),
            py = 31 * d * sin(a)
          if (s === 1) scallion(g, px, py, 0.8 + r() * 0.7, a)
          else if (i < 13) pepper(g, px, py, 0.41 + r() * 0.25, a)
        }
      })
    }
    for (let i = 0; i < 41; i++) {
      const x = r() * 1600,
        y = r() * 420
      oval(g, '#ffeab6', x, y, 4, 1.6, r())
    }
    grain(g, 1920, 736, r, 12)
  })
}

function steam(g, t, x, y, s) {
  local(g, x, y, s, 0, () => {
    g.save()
    g.globalCompositeOperation = 'screen'
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        h = 176 + 101 * sin(a * 0.2) ** 2
      const shift = sin(t * 2 + a) * 34
      const u = (i < 6 ? -1 : 1) * (121 + 31 * (i % 6))
      const wave = `M${u} 0 C${u - 60} -61 ${u + 75 + shift} ${-h * 0.52} ${u + 14 + shift} ${-h * 0.8} q-46 -42 ${shift} -97`
      path(g, grad(g, 0, 0, 0, -h - 40, '#ffead900', '#fff7d65c', '#fff7de00'), wave, 9 + 6 * cos(a))
      for (let j = 0; j < 4; j++) {
        const p = (j * 0.25 + t * 0.34 + i * 0.71) % 1
        glow(g, u + 25 * sin(p * 7 + t + a), -p * 280, 68, 95, '#fff2d0', sin(p * PI) * 0.091)
      }
    }
    g.restore()
  })
}

function spoon(g, p, y, arm) {
  const up = smooth((p - 1.04) / 1.24)
  const x = 800 + 59 * (1 - up) + sin(up * PI) * 25
  const py = mix(y, 366, up) + smooth((p - 2.76) / 0.7) * 149
  const eating = smooth((p - 2.39) / 0.3)
  const opacity = smooth((p - 0.72) / 0.29) * (1 - smooth((p - 2.88) / 0.59))
  const size = 0.57 - 0.07 * up,
    angle = 0.18 * up
  if (arm) {
    const wristX = x + size * (360 * cos(angle) + 74 * sin(angle))
    const wristY = py + size * (360 * sin(angle) - 74 * cos(angle))
    const sleeve = `M895 413 Q984 529 ${wristX + 32} 464 Q${wristX + 56} 433 ${wristX} ${wristY}`
    g.save()
    g.globalAlpha = opacity
    path(g, '#0a4651', sleeve, 84)
    path(g, grad(g, 901, 435, wristX + 41, 453, '#227a85', '#35b6b2', '#1a696f'), sleeve, 78)
    oval(
      g,
      grad(g, wristX, wristY, wristX + 32, wristY + 38, '#fff1c5', '#eba853'),
      wristX + 20,
      wristY + 20,
      39,
      27,
      -0.59,
    )
    g.restore()
    return
  }
  local(g, x, py, size, angle, () => {
    g.globalAlpha = opacity
    oval(g, rad(g, 342, -121, 108, '#ffdfae', '#ffae76', '#9a4135'), 364, -73, 86, 92, -0.48)
    path(g, '#75351f', 'M-66 -5 Q-8 11 77 -13 L374 -92 Q435 -97 399 -56 L103 8 Q-10 78 -66 -5')
    path(
      g,
      grad(g, 0, -58, 0, 46, '#f9ba74', '#fff6d5', '#bb7353'),
      'M-66 -8 Q-8 5 77 -20 L374 -99 Q435 -104 399 -63 L103 1 Q-10 71 -66 -8',
    )
    path(g, '#fff5c2', 'M-54 -5 Q5 22 86 -15 L395 -91', 6)
    for (let i = 0; i < 3; i++) {
      oval(
        g,
        grad(g, 313, -134, 337, -68, '#ffcf92', '#ee874c'),
        308 + 38 * i,
        -94 - 4 * i,
        24,
        48,
        -0.31,
      )
    }
    oval(g, grad(g, 297, -78, 340, -21, '#ffd393', '#ef824b'), 320, -48, 64, 27, 0.25)
    if (eating < 1) {
      g.globalAlpha = opacity * (1 - eating)
      oval(g, '#eb5223', -1, -11, 55, 14)
      for (let j = 0; j < 6; j++) {
        const len = (44 + j * 13) * sin(up * PI)
        path(g, '#ffdb71', `M${j * 6 - 20} -9 q-14 -36 -22 0 q-11 19 0 ${len}`, 5)
      }
      scallion(g, 9, -21, 1, -0.17)
      oval(g, '#fe6534', -1, -26, 14, 9)
    }
  })
}

export function kitchen() {
  const bg = shop(),
    wood = counter(),
    bowl = dish()
  return function paint(g, state, t, actor) {
    const { stage, age, spicy } = state
    const waiting = stage === 'prep'
    const falling = stage === 'drop'
    const plated = stage === 'serve' || stage === 'bite' || stage === 'done'
    const serve = stage === 'done' ? 6 : stage === 'bite' ? age : 0
    const up = smooth(serve / 1.25)
    const progress = waiting ? 0 : falling ? clamp(age / 1.04) : 1
    const focus = waiting ? 0 : falling ? smooth(age / 0.98) * (1 - smooth((age - 1.15) / 1.2)) : 0
    const bite = smooth((serve - 1.8) / 0.37) * (1 - smooth((serve - 2.51) / 0.25))
    const joy = serve > 2.55
    const zoom = 0.975 + focus * 0.27 + up * 0.14
    g.save()
    g.translate(800 + 98 * sin(progress * PI), 455 - focus * 95 + 67 * sin(progress * PI))
    g.scale(zoom, zoom)
    g.translate(-800, -450)
    g.drawImage(bg, -160 + 3 * sin(t * 0.5), -90)
    const guest = actor(t, false, { bite, joy })
    const size = 718 + 86 * up
    const top = 15 - 25 * up
    g.drawImage(guest, 800 - size / 2, top, size, size)
    g.drawImage(wood, -160, 302)
    const y = 559 - 29 * up + 35 * sin(up * PI)
    const s = 1.0 - 0.4 * up
    const splash = falling ? clamp((age - 0.99) / 0.64) : 1
    if (serve > 0.72 && serve < 3.57) spoon(g, serve, y, true)
    local(g, 800, y, s, 0, () => {
      oval(g, '#170b17a9', 0, 208, 353, 81)
      glow(g, 0, 174, 442, 157, '#ff6d18', 0.58 * (1 - up))
      if (!plated) {
        for (const side of [-1, 1]) {
          local(g, side * 386, 18, 1, side * 0.08, () => {
            oval(g, '#31212a', 0, 10, 78, 51)
            oval(g, grad(g, 0, -46, 0, 51, '#f9ca72', '#9e441d', '#401927'), 0, 0, 76, 47)
            oval(g, '#110f21', 0, -1, 53, 24)
            oval(g, '#8d4228', 0, 3, 47, 18)
            rect(g, '#361b1f', side * 51 - 16, -29, 32, 61, 9)
          })
        }
      }
      g.drawImage(bowl[progress < 0.98 ? 0 : 1], -490, -262)
      if (plated) {
        const a = stage === 'serve' ? smooth(age / 0.55) : 1
        local(g, -121, -42 - 269 * (1 - a) ** 2, 1, 0.22 * (1 - a), () => {
          if (spicy) {
            for (let i = 0; i < 5; i++) pepper(g, 28 * sin(4 * i), i * 15 - 30, 0.85, cos(i) * 0.41)
          } else egg(g, 0, 0, 1.17, -0.34)
        })
      }
      for (let i = 0; i < 36; i++) {
        const a = 2.4 * i,
          d = 280 - 15 * (i % 7)
        const p = (t * 1.13 + i * 0.16) % 1
        oval(
          g,
          '#fff4aaa0',
          d * sin(a),
          d * 0.389 * cos(a) - p * 5,
          (3 + (i % 4)) * sin(PI * p),
          2 * sin(PI * p),
        )
      }
      if (splash < 1)
        for (let i = 0; i < 45; i++) {
          const a = 2.4 * i,
            d = 42 + 230 * splash
          oval(
            g,
            i % 2 ? '#ff9619' : '#ffed93',
            d * cos(a),
            d * sin(a) * 0.36 - (101 + 23 * (i % 6)) * sin(PI * splash),
            7 * (1 - splash),
            12 * (1 - splash),
            a,
          )
        }
    })
    if (progress < 1) {
      const u = progress
      const x = mix(480, 800, u)
      const hy = mix(365 + sin(3 * t) * 13, 557, u) - 184 * sin(u * PI)
      glow(g, x, hy, 186, 168, '#ffb22d', 0.62)
      heart(g, x, hy, 1.24 - u * 0.29, -0.32 + u * 6.8)
    }
    steam(g, t, 800, y - 32, s)
    if (serve > 0.72 && serve < 3.57) spoon(g, serve, y, false)
    if (joy)
      for (const side of [-1, 1]) {
        glow(g, 800 + side * 96, 330, 71, 27, '#fa5537', 0.52)
        const x = 800 + side * 174,
          y = 237 + 13 * cos(4 * t)
        glow(g, x, y, 45, 45, '#fff288', 0.47)
        path(g, '#ffed95', `M${x} ${y - 24}l5 18 16 6 -16 6 -5 18 -5 -18 -16 -6 16 -6Z`)
      }
    g.restore()
  }
}
