import * as T from 'three'
import { group, glow } from '../graphics/primitives.js'
import {
  ball,
  box,
  path,
  stroke,
  cone,
  ring,
  leaf,
  mushroom,
  boots,
  stud,
  add,
  cream,
  ink,
  gold,
  brass,
} from './shapes.js'
const { sin, cos, sqrt, PI } = Math,
  tau = PI * 2
function apron(g, boss, night, species) {
  const tunic = species === 3 ? 0x684521 : species === 4 ? 0x412044 : 0x223438,
    bib = species === 3 ? 0x5c652a : species === 4 ? 0x303968 : 0x50302a
  boots(g, boss ? 0.283 : 0.236, tunic, night ? 0x44303a : 0x914333, boss ? gold : 0xf3b876)
  const torso = group(g, 0, 0.517, 0)
  ball(torso, tunic, 0, 0.62, 0, 0.521, 0.593, 0.387, 'cloth')
  box(torso, bib, 0, 0.535, 0.222, 0.761, 0.766, 0.361, 0.146, 'cloth')
  const strap = night ? 0x955237 : boss ? 0xf5af42 : 0xc67537
  for (let i of [-1, 1]) {
    const p = group(torso, i * 0.269, 0.912, 0.297)
    p.rotation.z = -i * 0.334
    box(p, strap, 0, 0, 0, 0.118, 0.421, 0.108, 0.051)
    box(p, gold, 0, -0.082, 0.057, 0.127, 0.135, 0.046, 0.026, 'metal')
    box(p, bib, 0, -0.082, 0.083, 0.072, 0.071, 0.013)
    stud(p, 0, -0.19, 0.058, 0.022)
    path(
      torso,
      strap,
      [
        [i * 0.34, 1.005, 0.199],
        [i * 0.28, 1.056, -0.146],
        [-i * 0.194, 0.398, -0.314],
      ],
      0.047,
    )
    for (let j = 0; j < 8; j++)
      box(torso, 0xb78762, i * 0.317, 0.308 + j * 0.055, 0.394, 0.012, 0.025, 0.012, 0.004)
  }
  const belt = ring(torso, 0x442128, 0, 0.326, 0, 0.475, 0.069)
  belt.rotation.x = PI / 2
  belt.scale.y = 0.835
  if (boss) {
    const armor = group(torso, 0, 0.661, 0.43)
    for (let j = 0; j < 3; j++)
      box(
        armor,
        night ? 0x773146 : 0xe3a532,
        0,
        -0.188 + j * 0.133,
        0,
        0.59 - j * 0.074,
        0.161,
        0.117,
        0.061,
        'metal',
      )
    stud(armor, 0, 0.018, 0.082, 0.111)
    ball(armor, night ? 0x60ffd9 : 0xf33128, 0, 0.018, 0.14, 0.069, 0.087, 0.044, 'wet')
    for (let i of [-1, 1]) {
      ball(torso, 0xa7333a, i * 0.426, 0.89, 0, 0.269, 0.21, 0.34)
      for (let k = 0; k < 3; k++) stud(torso, i * (0.38 + 0.101 * k), 0.875, 0.318, 0.035)
    }
  } else {
    box(torso, night ? 0x714136 : 0x388499, 0, 0.55, 0.417, 0.369, 0.246, 0.054, 0.047, 'cloth')
    box(torso, strap, 0, 0.649, 0.449, 0.38, 0.057, 0.035)
    for (let j = -2; j <= 2; j++) box(torso, cream, 0.056 * j, 0.461, 0.446, 0.028, 0.01, 0.011, 0.004)
    for (let j = 0; j < 3; j++)
      ball(
        torso,
        j === 2 ? 0xffd153 : 0xf2c67e,
        -0.072 + j * 0.066,
        0.73,
        0.433,
        0.028,
        0.12,
        0.025,
      ).rotation.z = (1 - j) * 0.17
    box(torso, 0xc78a41, 0, 0.319, 0.462, 0.182, 0.127, 0.052, 0.02, 'metal')
    box(torso, 0x3e2730, 0, 0.319, 0.493, 0.099, 0.056, 0.01, 0.004)
  }
  if (night) {
    for (let j = -2; j <= 2; j++)
      cone(torso, 0x50302a, j * 0.119, 0.176, 0.34, 0.003, 0.122 + (j % 2) * 0.057, 0.086)
    mushroom(torso, -0.467, 0.933, 0.17, 0.89, 0.61)
    path(
      torso,
      0x558838,
      [
        [0.27, 0.819, 0.407],
        [0.118, 0.634, 0.505],
        [0.172, 0.365, 0.459],
        [0.415, 0.288, 0.31],
      ],
      0.021,
    )
    if (boss) {
      // A layered mantle, seen from the sides and from behind the crown.
      for (let i = -4; i <= 4; i++) {
        const flap = group(torso, 0, 1.003, -0.082)
        flap.rotation.y = i * 0.356
        ball(
          flap,
          i % 2 ? 0x5c2335 : 0x812333,
          0,
          -0.543,
          -0.539,
          0.304,
          0.855,
          0.117,
          'cloth',
        ).rotation.x = 0.277
        path(
          flap,
          brass,
          [
            [0, 0.055, -0.469],
            [0, -0.582, -0.671],
            [0, -1.198, -0.787],
          ],
          0.013,
          'metal',
        )
      }
      for (let i of [-1, 1]) {
        ball(torso, 0x273441, i * 0.563, 0.872, 0.037, 0.286, 0.144, 0.349, 'metal').rotation.z =
          -0.235 * i
        for (let j = 0; j < 3; j++)
          cone(
            torso,
            brass,
            i * (0.626 + j * 0.08),
            1.008 - 0.046 * j,
            0.026,
            0.081,
            0.464 - 0.049 * j,
            0.001,
            'metal',
          ).rotation.z = -i * (0.409 + j * 0.353)
        stud(torso, i * 0.529, 0.854, 0.359, 0.083, 0x60ffd9)
      }
    }
  }
}
function tendril(g, i, boss, night) {
  const arm = group(g, i * 0.397, 1.376, 0)
  arm.rotation.z = i * (boss ? 0.32 : 0.18)
  arm.rotation.x = i * 0.14
  const c = night ? 0x35653d : 0x549933
  ball(arm, boss ? 0x512139 : 0x22594d, i * 0.091, -0.126, 0.039, 0.213, 0.238, 0.217, 'cloth')
  ball(arm, 0x213842, i * 0.153, -0.223, 0.104, 0.196, 0.115, 0.213)
  const p = [
    [i * 0.098, -0.133, 0.018],
    [i * 0.274, -0.315, 0.17],
    [i * 0.389, -0.268, 0.439],
  ]
  path(arm, c, p, 0.123)
  for (let k of [-1, 1])
    path(
      arm,
      night ? 0x749144 : 0x97bc46,
      p.map(([x, y, z], j) => [x + i * 0.08, y + k * 0.055 + sin(j * 3) * 0.05, z + 0.04]),
      0.028,
    )
  leaf(arm, i * 0.242, -0.288, 0.157, i * 1.7, 0.362, 0.135, 0.126, c)
  const palm = group(arm, i * 0.37, -0.263, 0.484)
  ball(palm, c, 0, 0, 0, 0.197, 0.161, 0.176)
  for (let j of [-1, 0, 1]) {
    const finger = group(palm, j * 0.125, -0.015, 0.104)
    finger.rotation.z = -0.26 * j
    ball(finger, night ? 0x789138 : 0x88b743, 0, 0, 0.058, 0.069, 0.082, 0.107)
    cone(finger, night ? 0xd8c97f : 0xffdfa1, 0, -0.046, 0.171, 0.059, 0.169, 0.003).rotation.x = 2.39
  }
  if (night) mushroom(arm, i * 0.232, -0.136, 0.271, 0.62, -i * 0.16)
  return arm
}
function fruit(g, boss, night, species) {
  const carrot = species === 3,
    eggplant = species === 4
  const head = group(g, 0, boss ? 2.15 : 2.103, 0.03),
    w = boss ? 0.962 : carrot ? 0.744 : eggplant ? 0.812 : 0.874,
    h = boss ? 0.688 : carrot ? 0.808 : eggplant ? 0.85 : 0.722,
    d = boss ? 0.754 : 0.741
  if (night) head.rotation.z = boss ? -0.054 : 0.117
  const skin = carrot ? 0xe45d13 : eggplant ? 0x8032ad : boss ? 0xc3510e : 0xa62124
  const profile = (y) => (carrot ? 1 + 0.376 * y : eggplant ? 1 - 0.25 * y : 1)
  const geo = new T.SphereGeometry(1, boss ? 64 : 44, 30),
    p = geo.attributes.position
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j),
      ang = Math.atan2(x, z)
    const grooves =
      1 + (boss ? 0.076 : 0.021) * Math.cos((boss ? 10 : 7) * ang) * Math.pow(1 - y * y, 0.32)
    p.setXYZ(j, w * x * grooves * profile(y), h * (y - 0.099 * Math.max(0, y) ** 17), d * z * grooves)
  }
  geo.computeVertexNormals()
  add(head, geo, skin, 0, 0, 0, night ? 'satin' : 'wet')
  // Hand placed markings follow the lobes of each fruit.
  const surface = (x, y) =>
    d *
    sqrt(Math.max(0.01, 1 - (x / (w * profile(y / h))) ** 2 - (y / h) ** 2)) *
    (1 + (boss ? 0.076 : 0.021) * cos((boss ? 10 : 7) * Math.asin(x / w)))
  for (let i of [-1, 1]) {
    const eye = group(head, i * 0.326, 0.081, surface(i * 0.326, 0.081) - 0.017)
    eye.rotation.y = i * 0.34
    eye.rotation.z = i * (night ? 0.24 : 0.096)
    const dark = night ? 0x170f20 : 0x64242c
    ball(eye, dark, 0, 0, 0, 0.224, 0.225, 0.094)
    if (night) {
      const fire = boss ? 0xff7c19 : carrot ? 0xffde40 : eggplant ? 0xff6df3 : 0x71ffd3
      ball(eye, fire, 0, -0.013, 0.08, 0.138, 0.109, 0.052, 'lit')
      ball(eye, 0xfff195, 0, -0.017, 0.105, 0.08, 0.084, 0.041, 'lit')
      ball(eye, ink, 0, -0.016, 0.148, 0.022, 0.084, 0.013)
      glow(eye, fire, 0, 0, 0.156, 0.668, 0.52)
      for (let k = 0; k < 2; k++)
        path(
          eye,
          0x442231,
          [
            [i * 0.122, -0.13, 0.001],
            [i * (0.192 + k * 0.037), -0.195, -0.034],
            [i * (0.185 + k * 0.081), -0.24, -0.086],
          ],
          0.013,
        )
    } else {
      ball(eye, 0xfff5d9, 0, -0.017, 0.049, 0.196, 0.18, 0.071)
      ball(eye, 0xb65814, -i * 0.014, -0.037, 0.103, 0.112, 0.132, 0.043, 'wet')
      ball(eye, ink, -i * 0.016, -0.027, 0.136, 0.089, 0.103, 0.028)
      ball(eye, 0xfffcdb, -0.047, 0.017, 0.163, 0.034, 0.042, 0.013, 'lit')
      ball(eye, 0xfffcdb, 0.021, -0.064, 0.165, 0.015, 0.014, 0.009, 'lit')
    }
    stroke(
      eye,
      night ? 0x3c2025 : 0x492029,
      [
        [-i * 0.176, 0.115, 0.089],
        [i * 0.012, 0.186, 0.079],
        [i * 0.182, 0.203, 0.009],
      ],
      night ? 0.083 : 0.055,
    )
    for (let k = 0; k < 6; k++) {
      let x = i * (0.505 + (k % 3) * 0.069),
        y = -0.131 - Math.floor(k / 3) * 0.067 + sin(k * 4.5) * 0.026
      ball(
        head,
        eggplant ? 0xdfa8ff : carrot ? 0xffce6b : 0x6b2828,
        x,
        y,
        surface(x, y),
        0.027,
        0.021,
        0.024,
      )
    }
    if (boss) ring(head, gold, i * 0.898, -0.093, 0.292, 0.113, 0.026, 'metal').rotation.y = i * 0.583
  }
  const mouth = group(head, 0, -0.246, d - 0.042)
  mouth.rotation.x = 0.305
  ball(mouth, 0x5f1623, 0, 0, 0, 0.369, night ? 0.17 : 0.145, 0.083)
  ball(mouth, ink, 0, 0.005, 0.012, 0.339, night ? 0.158 : 0.131, 0.081)
  if (!night) ball(mouth, 0xf5726e, 0.028, -0.072, 0.084, 0.141, 0.044, 0.015)
  for (let i = -3; i <= 3; i++) {
    const length = night ? 0.144 + cos(i * 3) * 0.05 : Math.abs(i) === 2 ? 0.144 : 0.07
    if (!night && Math.abs(i) === 3) continue
    cone(
      mouth,
      cream,
      i * 0.084,
      0.1 - i * i * 0.006 - length * 0.24,
      0.103 - i * i * 0.005,
      0.005,
      length,
      0.041,
    ).rotation.z = i * 0.052
    if (night && i % 2)
      cone(mouth, cream, i * 0.078, -0.085 + i * i * 0.004, 0.104 - i * i * 0.004, 0.037, 0.113)
  }
  if (carrot) {
    for (let j = -3; j <= 3; j++) {
      const a = j * 0.247
      stroke(
        head,
        0x42741e,
        [
          [0, 0.52, 0],
          [a * 0.33, 0.845, 0],
          [a * 0.63, 1.217 - 0.039 * j * j, 0.114],
        ],
        0.045,
      )
      ball(
        head,
        j % 2 ? 0x91b839 : 0x67ad3a,
        a * 0.63,
        1.164 - 0.037 * j * j,
        0.103,
        0.097,
        0.289,
        0.092,
      ).rotation.z = -a * 0.683
    }
    for (let j = 0; j < 3; j++) {
      const y = 0.326 + j * 0.105
      path(
        head,
        0xac420d,
        [
          [-0.509, y, surface(-0.509, y)],
          [-0.366, y + 0.029, surface(-0.366, y + 0.029)],
          [-0.204, y + 0.01, surface(-0.204, y + 0.01)],
        ],
        0.021,
      )
    }
  }
  if (eggplant) {
    stroke(
      head,
      0x398338,
      [
        [0, 0.682, 0],
        [0.073, 0.967, 0],
        [0.289, 1.136, 0],
        [0.387, 1.163, 0],
      ],
      0.094,
    )
    for (let i of [-1, 1])
      cone(head, 0xe3c0fb, i * 0.622, 0.421, 0, 0.149, 0.652, 0.006).rotation.z = -i * 0.67
    for (let j = 0; j < 5; j++)
      ball(
        head,
        0xd495ff,
        0.436 + cos((j * tau) / 5) * 0.103,
        0.546 + sin((j * tau) / 5) * 0.103,
        0.375,
        0.078,
        0.076,
        0.066,
      )
    ball(head, gold, 0.436, 0.546, 0.429, 0.071)
  }
  for (let j = 0; j < 9; j++) {
    let a = (j * tau) / 9
    leaf(
      head,
      0,
      h * 0.866,
      0,
      a,
      (boss ? 0.627 : carrot ? 0.471 : eggplant ? 0.59 : 0.722) + 0.077 * sin(3 * a),
      0.168 + 0.043 * cos(a),
      eggplant ? -0.294 : j % 3 === 0 ? -0.112 : j % 3 === 1 ? 0.065 : 0.207,
      [0x538b2a, 0x286637, 0x7bab32][j % 3],
    )
  }
  if (!carrot && !eggplant)
    stroke(
      head,
      0x41682c,
      [
        [0, h * 0.85, 0],
        [0.064, h + 0.123, 0.018],
        [-0.11, h + 0.284, -0.014],
      ],
      0.08,
    )
  if (boss) {
    let crown = group(head, 0, 0.747, -0.038)
    crown.rotation.z = night ? -0.233 : 0.083
    cone(crown, night ? 0x3a2837 : 0xa32731, 0, 0, 0, 0.376, 0.222, 0.437)
    for (let i of [-1, 1])
      ring(crown, gold, 0, i * 0.103, 0, i === 1 ? 0.431 : 0.381, 0.031, 'metal').rotation.x = PI / 2
    for (let j = 0; j < 9; j++) {
      let p = group(crown, 0.422 * sin((j * tau) / 9), 0.141, 0.422 * cos((j * tau) / 9))
      p.rotation.y = (j * tau) / 9
      cone(p, night ? brass : gold, 0, 0.068, 0, 0.124, 0.266, 0.012, 'metal')
      ball(p, night ? 0x63ffaf : 0xffdd5c, 0, 0.204, 0, 0.032, 0.036, 0.032, 'lit')
      ball(p, j % 2 ? 0xdd2729 : 0x18bdb6, 0, -0.14, 0.024, 0.05, 0.063, 0.041, 'wet')
    }
  }
  if (night) {
    for (let i = 0; i < 3; i++)
      mushroom(
        head,
        -0.493 - 0.115 * i,
        0.491 - 0.091 * i,
        0.13 + 0.027 * i,
        1.41 - i * 0.282,
        0.363 + i * 0.317,
      )
    let scars = [
      [0.112, 0.541],
      [0.23, 0.421],
      [0.171, 0.342],
      [0.266, 0.233],
    ]
    path(
      head,
      0x451725,
      scars.map(([x, y]) => [x, y, surface(x, y) + 0.009]),
      0.024,
    )
    path(
      head,
      0xffba45,
      scars.map(([x, y]) => [x, y, surface(x, y) + 0.032]),
      0.006,
      'lit',
    )
    for (let i = 0; i < 11; i++) {
      let angle = 2.4 * i
      ball(
        head,
        0x94bd36,
        (eggplant ? 0.53 : 0.69) * sin(angle),
        0.414 + 0.071 * cos(i * 2),
        0.337 * cos(angle),
        0.039,
        0.038,
        0.042,
        'wet',
      )
    }
  } else {
    const b = group(head, 0.554, 0.308, 0.498)
    b.rotation.y = 0.713
    b.rotation.z = 0.45
    box(b, 0xffcb86, 0, 0, 0, 0.272, 0.091, 0.04, 0.018)
    box(b, 0xe79052, 0, 0, 0.023, 0.1, 0.074, 0.016, 0.007)
    for (let i of [-1, 1]) stud(b, i * 0.099, 0, 0.022, 0.01, 0x8f4e35)
  }
  return head
}
export function zombie(species) {
  const boss = species === 5,
    night = true
  const g = group(),
    arms = []
  apron(g, boss, night, species)
  for (let i of [-1, 1]) arms.push(tendril(g, i, boss, night))
  const head = fruit(g, boss, night, species)
  return { g, head, arms }
}
