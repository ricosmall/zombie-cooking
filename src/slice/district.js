import {
  sin,
  cos,
  tau,
  PI,
  abs,
  random,
  rect,
  grad,
  rad,
  line,
  oval,
  type,
  path,
  layer,
  local,
  lantern,
  glow,
  grain,
} from './paint.js'

// Paint the set once at overscan resolution. The mirror samples this exact set
// row by row, so handwritten signs and the roof silhouette also appear in puddles.
const W = 1920,
  H = 1080
function skyline(g, r) {
  rect(
    g,
    grad(g, 0, -80, 0, 620, '#070e25', '#172e50', '#29607e', '#4db4bb', '#132839'),
    -160,
    -90,
    W,
    H,
  )
  glow(g, 773, 126, 368, 270, '#68bfff', 0.56)
  oval(g, grad(g, 754, 56, 775, 203, '#fffad6', '#c3edee'), 770, 131, 64)
  for (let i = 0; i < 80; i++) {
    const x = 410 + r() * 740,
      y = r() * 240
    oval(g, '#37759529', x, y, 24 + r() * 125, r() * 9)
    oval(g, '#b2e9ff2e', x, y + 7, 27 + r() * 96, 0.7)
  }
  for (let i = 0; i < 260; i++) oval(g, '#ddfeffd0', r() * 1600, r() * 255, r() * 0.95)
  for (let k = 0; k < 3; k++) {
    for (let x = -200; x < 1860;) {
      const w = 35 + r() * 96,
        y = 192 + 81 * k + 100 * r() - abs(x - 800) * 0.29
      const base = ['#1d4565', '#132e48', '#0c263b'][k]
      rect(g, grad(g, 0, y, 0, 525, base, '#29617b'), x, y, w, 550 - y)
      rect(g, base, x + 4, y - 12, w * 0.6, 21)
      rect(g, '#6bb5b855', x, y, 2, 527 - y)
      if (r() < 0.6) {
        line(g, base, 2, x + w * 0.41, y, x + w * 0.41, y - 65)
        oval(g, '#ff9077', x + w * 0.41, y - 65, 1.5)
      }
      for (let j = 0; j < w - 17; j += 13)
        for (let b = y + 8; b < 470; b += 19) {
          rect(
            g,
            r() > 0.74 ? (r() > 0.53 ? '#ffc16d99' : '#8feaff88') : '#0a19392e',
            x + 6 + j,
            b,
            7,
            10,
          )
        }
      x += w + 8
    }
    glow(g, 810, 409, 530, 297, '#3ac5df', 0.18)
  }
  // A succession of receding storefronts opens a passage between the two landmarks.
  for (const side of [-1, 1])
    for (let k = 8; k >= 0; k--) {
      const scale = 1 / (1 + k * 0.48),
        x = 800 + side * 304 * scale,
        y = 450 + scale * 113
      local(g, x, y, scale, 0, () => {
        g.scale(side, 1)
        rect(g, '#112739', 0, -346, 186, 350)
        rect(g, '#06192b', -10, -352, 197, 18)
        for (let i = 0; i < 5; i++) rect(g, i % 2 ? '#184052' : '#08172a', 8 + i * 30, -300, 19, 196)
        rect(g, side < 0 ? '#347985' : '#ac4139', -13, -180, 110, 25)
        for (let i = 0; i < 6; i++) rect(g, '#101522', -14 + i * 21, -141, 10, 141)
        for (let i = 0; i < 6; i++) {
          const px = 22 * i
          rect(g, '#ffc46b', px, -78, 16, 52)
          rect(g, '#301a21', px, -59, 16, 4)
          rect(g, '#1d1b23', px + 7, -78, 2, 52)
          glow(g, px + 8, -44, 46, 63, '#ff9835', 0.32)
        }
        lantern(g, -9, -126, 0.39, side < 0)
      })
    }
  glow(g, 801, 478, 365, 206, '#60cff9', 0.41)
}

function cable(g, x, y, end, dy, sag, n, bulbs) {
  const at = (u) => y + (dy - y) * u + sag * 4 * u * (1 - u)
  path(g, '#090f1b', `M${x} ${y} Q${(x + end) / 2} ${(y + dy) / 2 + sag * 2} ${end} ${dy}`, 2.7)
  for (let i = 1; i < n; i++) {
    const u = i / n,
      px = x + u * (end - x),
      py = at(u)
    if (bulbs) {
      rect(g, '#121525', px - 2, py, 4, 9)
      oval(g, '#ffefb5', px, py + 11, 4.5, 5)
      glow(g, px, py + 11, 50, 48, '#ff932b', 0.67)
      glow(g, px, py + 11, 13, 15, '#ffe39c', 0.89)
    } else {
      const flag = i % 3 ? '#99283b' : '#178288'
      path(g, flag, `M${px} ${py} l21 3 -3 30 -10 -7 -8 6Z`)
      line(g, '#ecc490', 1, px + 3, py + 5, px + 17, py + 7)
    }
  }
}

function eave(g, x, y, s) {
  local(g, x, y, s, 0, () => {
    path(
      g,
      '#091427',
      'M-360 -80 Q-270 -11 -214 -68 Q0 -40 214 -68 Q270 -11 360 -80 L310 23 Q0 63 -310 23Z',
    )
    for (let j = -41; j <= 41; j++) {
      const px = j * 8,
        y0 = 24 - 0.00021 * px ** 2 - 0.009 * Math.max(0, abs(px) - 272) ** 2
      const x0 = px * 0.64
      line(g, '#134458', 9, x0, -58, px, y0)
      line(g, '#21737c', 3, x0 + 1, -58, px + 1, y0)
      line(g, '#081123', 2, x0 - 3, -58, px - 3, y0)
      oval(g, '#092135', px, y0, 4.6, 5)
      oval(g, '#5dcac8', px, y0 - 1, 2, 1.3)
    }
    path(g, '#54eadc', 'M-358 -79 Q-290 -6 -209 -68 Q0 -40 209 -68 Q290 -6 358 -79', 4)
    path(g, '#0a1729', 'M-354 -49 Q-323 57 0 44 Q320 55 354 -49 L320 37 Q0 93 -320 37Z')
    path(g, '#41d5bb', 'M-348 -34 Q-321 64 0 48 Q321 64 348 -34', 3)
    for (const k of [-1, 1]) {
      line(g, '#061524', 11, k * 347, -48, k * 369, -90, k * 362, -111)
      line(g, '#3cf7d9', 2, k * 345, -50, k * 365, -90, k * 358, -110)
    }
  })
}

function banner(g, x, y, words, teal) {
  const bright = teal ? '#93fff1' : '#ffdd8b'
  rect(g, '#091626', x - 35, y - 12, 70, 257, 4)
  rect(g, teal ? '#147973' : '#a72628', x - 31, y - 8, 62, 246, 4)
  rect(g, teal ? '#082331' : '#4b1121', x - 27, y - 5, 54, 239)
  for (let j = 0; j < words.length; j++) type(g, words[j], x, y + 30 + 52 * j, 42, bright)
  glow(g, x, y + 100, 98, 240, teal ? '#0dc0cd' : '#ff3f16', 0.32)
}
function greenMarket(g, r) {
  rect(g, grad(g, 0, 32, 0, 622, '#0b1426', '#163b4a', '#06101c'), -144, -10, 666, 630)
  for (let i = 0; i < 24; i++) {
    const x = -107 + 26 * i
    rect(g, i % 4 ? '#061528' : '#123542', x, 14, 19, 300)
    if (i % 6 < 2) rect(g, '#5fa5a24d', x, 58, 18, 118)
  }
  eave(g, 223, 97, 0.87)
  eave(g, 215, 195, 1.07)
  for (const x of [-65, 37, 454, 502]) {
    rect(g, grad(g, x, 0, x + 25, 0, '#092036', '#286d62', '#061427'), x, 222, 26, 385)
    for (const y of [265, 294, 536, 572]) rect(g, '#bca165', x - 3, y, 32, 7)
  }
  rect(g, '#051821', 60, 176, 376, 101, 9)
  rect(g, '#41ddc4', 66, 182, 364, 88, 7)
  rect(g, '#103a45', 70, 186, 356, 80, 6)
  rect(g, '#0a232d', 77, 192, 342, 68, 3)
  glow(g, 249, 228, 330, 116, '#008c83', 0.59)
  ;[...'青灯菜市'].forEach((ch, i) => {
    type(g, ch, 134 + 76 * i, 228, 59, '#aaffdd')
    type(g, ch, 134 + 76 * i, 228, 59, '#defee5', 500)
  })
  for (const x of [86, 408]) for (const y of [201, 250]) oval(g, '#ffe69d', x, y, 4)
  for (let i = 0; i < 18; i++) {
    const x = -133 + 35 * i
    const y = 337 - 12 * cos(i * 0.34)
    path(g, i % 2 ? '#0b6568' : '#26957f', `M${x + 24} 286h36L${x + 35} ${y}q-14 21 -35 0Z`)
    line(g, '#8ffed1', 2, x, y, x + 34, y)
    rect(g, grad(g, 0, 359, 0, 517, '#38b484', '#cbb557', '#154747'), x, 359, 27, 148)
    for (let j = 0; j < 7; j++) rect(g, '#08434789', x, 362 + 21 * j, 27, 2)
  }
  glow(g, 181, 406, 288, 97, '#33ffbc', 0.39)
  for (let i = 0; i < 8; i++) lantern(g, 5 + 61 * i, 323 + sin(i * 0.85) * 17, 0.61, true)
  for (let i = 0; i < 15; i++) {
    const x = 41 + i * 29
    for (let j = 0; j < 5; j++) {
      const y = 433 + sin(i * 2) * 7
      oval(
        g,
        j % 2 ? '#194f34' : '#62b142',
        x + j * 6,
        y - 8 * sin(j * 0.8),
        5,
        16 + ((i + j) % 9),
        j * 0.54 - 0.85,
      )
      line(g, '#adcf67', 1.2, x + 15, 449, x + 6 * j, y - 13)
    }
  }
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 6; i++) {
      const x = -135 + i * 104 + row * 4,
        y = 472 + row * 53
      rect(g, '#213338', x, y - 25, 98, 65)
      for (let j = 0; j < 39; j++) {
        const xx = x + 6 + r() * 88,
          yy = y - 23 + r() * 35
        const color = ['#62b651', '#ee8334', '#ce4430', '#c3c83f', '#22a667'][(i + row * 2) % 5]
        oval(g, rad(g, xx - 2, yy - 4, 11, color, '#13272d'), xx, yy, 8, 11, r())
        oval(g, '#ffffff76', xx - 3, yy - 4, 2, 1)
      }
      rect(g, grad(g, 0, y + 7, 0, y + 44, '#94633d', '#302433'), x, y + 7, 98, 36)
      for (let j = 0; j < 3; j++) rect(g, '#201a26', x, y + 12 + j * 11, 98, 3)
      rect(g, '#f4d193', x + 47, y + 8, 25, 13)
    }
  lantern(g, 507, 318, 1.02, true, '鲜')
  banner(g, 20, 311, '山野时蔬', true)
  glow(g, 464, 446, 203, 312, '#10dfcd', 0.31)
}
function redGate(g, r) {
  rect(g, grad(g, 0, 0, 0, 627, '#180f22', '#3f1525', '#140d20'), 1110, -100, 683, 725)
  for (let k = 0; k < 6; k++) {
    const x = 1118 + 100 * k
    rect(g, '#100f1e', x, 130, 89, 393)
    for (let j = 0; j < 6; j++) rect(g, '#ff371e4a', x + 10 + j * 12, 232, 3, 252)
    for (let j = 0; j < 4; j++) line(g, '#44111c', 7, x, 170 + j * 89, x + 100, 250 + j * 89)
  }
  glow(g, 1358, 460, 342, 361, '#ff3117', 0.72)
  for (let x = 1080; x < 1720; x += 49) {
    line(g, '#0c1020', 16, x, 498, x, 652)
    path(g, '#160f1d', `M${x} ${457 + 28 * sin(x)}l17 53 -17 23 -18 -21Z`)
    line(g, '#eb432a', 2, x - 17, 512, x, 528, x, 579)
  }
  for (const y of [534, 594]) rect(g, '#160b19', 1080, y, 624, 20)
  for (const x of [1107, 1516]) {
    rect(g, grad(g, x - 29, 0, x + 27, 0, '#ec3f1f', '#701320', '#150d21'), x - 32, 100, 62, 510)
    for (let k = 0; k < 14; k++) {
      rect(g, '#29111c', x - 35, 106 + k * 36, 68, 8)
      oval(g, '#ba6040', x - 22, 109 + k * 36, 3)
    }
    for (let k = 0; k < 3; k++) lantern(g, x, 276 + k * 91, 0.91)
  }
  for (const x of [1157, 1398]) {
    path(g, '#751322', `M${x} 212h85v237l-22 -27 -23 48 -19 -50 -22 9Z`)
    for (let j = 0; j < 2; j++) rect(g, '#ec6640', x + 7 + j * 69, 212, 3, 185)
    type(g, x === 1157 ? '禁' : '入', x + 42, 323, 59, '#ffb06b')
  }
  path(g, '#100d19', 'M1028 114L1206 136 1312 78 1419 136 1621 92 1565 231 1082 237Z')
  for (let k = 0; k < 6; k++) {
    const x = 1074 + k * 94,
      y = 143 - 39 * sin(k * 0.65)
    line(g, '#622532', 5, x, y, x + 90, y + 60, x + 90, y)
    oval(g, '#ff331a', x, y, 6)
  }
  for (const x of [1082, 1545]) {
    local(g, x, 135, 1, 0, () => {
      g.scale(x === 1082 ? 1 : -1, 1)
      path(
        g,
        grad(g, -72, -115, 0, 10, '#ffe298', '#ba4a28', '#461323'),
        'M38 65 Q-94 42 -73 -133 Q-51 -16 78 5Z',
      )
      path(g, '#fff08a', 'M26 58 Q-80 27 -73 -133', 4)
    })
  }
  rect(g, '#210f1d', 1099, 148, 428, 102, 5)
  rect(g, '#ff5126', 1105, 153, 416, 90, 5)
  rect(g, '#4c121b', 1110, 158, 406, 80, 5)
  for (let k = 0; k < 4; k++) type(g, '赤灯猎场'[k], 1187 + k * 84, 199, 65, '#ffe49e')
  for (let k = 0; k < 19; k++) for (const y of [154, 243]) oval(g, '#ffe19d', 1114 + 22 * k, y, 3)
  glow(g, 1313, 194, 332, 167, '#ff3212', 0.47)
  // Crossed cleavers on the ridge.
  for (const s of [-1, 1])
    local(g, 1313, 93, 1, s * 0.78, () => {
      rect(g, '#371924', -8, -51, 17, 118, 4)
      rect(g, '#fb834f', -7, -51, 3, 117)
      rect(g, '#e7bf8b', -16, -76, 36, 65, 4)
      rect(g, '#fff8bb', -16, -75, 5, 61)
      oval(g, '#660d19', 9, -64, 4)
    })
  for (let k = 0; k < 48; k++) {
    const x = 1128 + Math.floor(r() * 13) * 31
    oval(g, '#ff9427', x, 553 - r() * 141, r() * 2)
  }
  banner(g, 1595, 241, '当心出没', false)
  glow(g, 1192, 414, 229, 233, '#ff5424', 0.37)
}

function asphalt(g, r) {
  const source = layer(W, 720, (c) => c.drawImage(g.canvas, 0, 0))
  g.save()
  g.beginPath()
  g.moveTo(-160, 626)
  g.lineTo(800, 468)
  g.lineTo(1760, 626)
  g.lineTo(1760, 990)
  g.lineTo(-160, 990)
  g.clip()
  rect(g, grad(g, 0, 475, 0, 940, '#417790', '#142236', '#050c18'), -160, 466, W, 560)
  for (let y = 525; y < 990; y++) {
    const d = y - 525
    const wave = (r() - 0.5) * (4 + d * 0.12) + sin(y * 0.4) * 4
    const scale = 1 + d * 0.0007
    g.globalAlpha = (0.19 + r() * 0.54) * (1 - d * 0.00085)
    g.drawImage(
      source,
      0,
      Math.max(0, 680 - d * 1.35 + wave * 0.25),
      W,
      2,
      -160 * scale + 800 * (1 - scale) + wave,
      y,
      W * scale,
      1.1,
    )
  }
  g.globalAlpha = 1
  for (let i = 0; i < 25000; i++) {
    const x = r() * W - 160,
      y = 525 + 465 * r()
    rect(g, i % 4 ? '#0208194e' : '#bccfee26', x, y, 1 + r() * ((y - 525) * 0.073 + 2), r() * 2)
  }
  for (const [x, tint] of [
    [282, '#24ffe0'],
    [540, '#32e9ea'],
    [1102, '#ff5732'],
    [1355, '#ff4324'],
  ]) {
    glow(g, x, 709, 137, 320, tint, 0.18)
    for (let k = 0; k < 850; k++) {
      const y = 562 + r() * 409,
        dx = r() - 0.5
      g.globalAlpha = (0.02 + r() * 0.49) * (1 - 2 * abs(dx))
      rect(g, tint, x + dx * (147 + (y - 568) * 0.48) + sin(y * 0.036) * 10, y, r() * 35, 1 + r() * 2)
    }
    g.globalAlpha = 1
  }
  for (let i = 0; i < 650; i++) {
    const x = r() * 1600,
      y = 534 + r() * 441
    rect(g, '#b4ecff62', x, y, 1 + r() * 8, 1)
  }
  for (let x = -7; x <= 7; x++) line(g, '#02091690', 2, 800 + x * 64, 554, 800 + x * 281, 966)
  for (let y = 562; y < 984; y += (y - 493) * 0.27) line(g, '#040a1688', 3, -160, y, 1760, y)
  g.restore()
}

export function district() {
  const r = random(998)
  return layer(W, H, (g) => {
    g.translate(160, 90)
    skyline(g, r)
    cable(g, 243, 45, 1478, -48, 198, 22, true)
    cable(g, 100, 171, 1487, 10, 187, 39, false)
    cable(g, 336, 230, 1373, 162, 119, 22, true)
    cable(g, 220, 84, 1399, 115, 94, 0, false)
    greenMarket(g, r)
    redGate(g, r)
    asphalt(g, r)
    // Near ridges of the street hide the seam of the painted reflection.
    for (const side of [-1, 1])
      local(g, 800, 0, 1, 0, () => {
        g.scale(side, 1)
        path(g, '#080f1ee8', 'M261 536 L964 586 V748 L340 579Z')
        line(g, side < 0 ? '#26c7bc' : '#f74d2c', 3, 304, 566, 665, 643, 960, 713)
        for (let j = 0; j < 5; j++) lantern(g, 685 + 95 * j, 56 + j * 64, 1.35 - j * 0.08, side < 0)
      })
    glow(g, 817, 477, 274, 184, '#63dbeb', 0.24)
    for (let i = 0; i < 42; i++) {
      const x = r() * 1810 - 96,
        y = 581 + r() * 408
      const size = (y - 498) * 0.043
      oval(g, '#0206129a', x + 3, y + 3, size * 1.4, size * 0.53)
      oval(g, i % 2 ? '#ac4826' : '#24635d', x, y, size, size * 0.31, r() - 0.5)
      line(g, '#ffce8a6b', 1.2, x - size * 0.65, y, x + size * 0.67, y + 2)
    }
    grain(g, W, H, r, 10)
  })
}
