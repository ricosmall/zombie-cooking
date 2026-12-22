import * as T from 'three'
import { group, texture, mesh, quad, glow, shadow, sign } from './primitives.js'
import { solid, turned, band, colors, food } from './props.js'
import { box, ball, ring, path, cone, stud, gold, cream } from '../characters/shapes.js'
const { PI, sin, cos, random } = Math,
  turn = 2 * PI
const brass = 0xd88e40,
  pottery = 0xffedc7,
  indigo = 0x1a5569,
  iron = 0x21212b

function wood() {
  const map = texture(1536, 768, (c, w, h) => {
    for (let row = 0; row < 8; row++) {
      const y = (row * h) / 8,
        height = h / 8
      const grad = c.createLinearGradient(0, y, 0, y + height)
      grad.addColorStop(0, '#653016')
      grad.addColorStop(0.04, '#e59755')
      grad.addColorStop(0.15, row % 2 ? '#bb6936' : '#b7612d')
      grad.addColorStop(0.9, row % 2 ? '#a54a23' : '#b85c27')
      grad.addColorStop(1, '#723718')
      c.fillStyle = grad
      c.fillRect(0, y, w, height)
      c.lineWidth = 1.5
      for (let i = 0; i < 120; i++) {
        let x = random() * w - 330,
          yy = y + random() * height
        c.strokeStyle = i % 3 === 0 ? '#ffdc8a33' : '#48150e36'
        c.beginPath()
        c.moveTo(x, yy)
        c.bezierCurveTo(
          x + 148,
          yy + random() * 15 - 7,
          x + 275,
          yy + random() * 18 - 9,
          x + 510 * random() + 65,
          yy,
        )
        c.stroke()
      }
      for (let i = 0; i < 2; i++) {
        let xx = w * random(),
          yy = y + height * 0.54
        for (let j = 1; j < 6; j++) {
          c.strokeStyle = '#632e1f46'
          c.beginPath()
          c.ellipse(xx, yy, j * 8, j * 2, 0, 0, turn)
          c.stroke()
        }
      }
    }
    for (let j = 0; j < 28000; j++) {
      c.fillStyle = j % 2 ? '#16070626' : '#ffe8c226'
      c.fillRect(random() * w, random() * h, random() * 4, 1)
    }
  })
  map.wrapS = T.RepeatWrapping
  map.repeat.set(2, 1)
  map.anisotropy = 4
  return new T.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.029,
    specular: 0x633823,
    shininess: 39,
  })
}
function shade(g, x, z, w, d) {
  const m = shadow(g, x, z, w, d)
  m.position.y = 1.058
}
function dish(g, x, z, w) {
  const bowl = group(g, x, 1.057, z)
  bowl.scale.setScalar(w)
  turned(bowl, pottery, [
    [0.001, 0],
    [0.37, 0.01],
    [0.56, 0.13],
    [0.87, 0.31],
    [1, 0.52],
    [0.994, 0.563],
    [0.91, 0.546],
    [0.7, 0.345],
    [0.01, 0.157],
  ])
  band(bowl, indigo, 0, 0.48, 0, 0.97, 0.035)
  band(bowl, brass, 0, 0.553, 0, 0.993, 0.022)
  for (let j = 0; j < 20; j++)
    ball(
      bowl,
      indigo,
      0.843 * cos((j * turn) / 20),
      0.317,
      0.843 * sin((j * turn) / 20),
      0.036,
      0.064,
      0.036,
    )
  return bowl
}
function topping(g, id) {
  for (let j = 0; j < 3; j++) {
    const a = (j * turn) / 3 + 0.61
    const m = group(g, 0.166 * sin(a), 0, 0.166 * cos(a))
    m.rotation.y = a
    if (id === 0) {
      ball(m, 0x8a4022, 0, 0.009, 0, 0.074, 0.038, 0.069)
      for (let i of [-1, 1]) box(m, cream, 0, 0.044, 0, 0.104, 0.008, 0.011, 0.003).rotation.y = i * 0.79
    } else if (id === 1) {
      for (let k = -1; k <= 1; k++)
        ball(m, k ? 0x459027 : 0x9ad740, k * 0.039, 0.019, 0, 0.035, 0.029, 0.076).rotation.y = k * 0.6
    } else {
      ball(m, colors[id], 0, 0.014, 0, 0.083, 0.032, 0.066, 'wet')
      ball(m, id === 2 ? 0xfa9c46 : id === 4 ? cream : 0xffba53, 0, 0.031, 0, 0.069, 0.019, 0.055)
      if (id === 2 || id === 4)
        for (let k = 0; k < 5; k++)
          ball(m, 0xffdb71, 0.044 * cos(k * 1.257), 0.051, 0.032 * sin(k * 1.257), 0.006)
    }
  }
}
export function kitchenware(scene) {
  const table = group()
  mesh(scene, quad, wood(), 0, 1.049, 0.342, 7.5, 2.46, 1).rotateX(-PI / 2)
  box(table, 0x593123, 0, 0.943, 0.342, 7.5, 0.189, 2.46, 0.065)
  // Steel and copper tabletop burner with vent slots, rivets, and control knob.
  shade(scene, 0, 0.539, 1.51, 1.36)
  const stove = group(table, 0, 1.053, 0.515)
  box(stove, 0x203c3f, 0, 0.057, 0, 0.752, 0.104, 0.639, 0.048, 'metal')
  box(stove, 0x40605c, 0, 0.092, 0, 0.767, 0.031, 0.662, 0.014, 'metal')
  for (let i = -4; i <= 4; i++)
    box(stove, iron, 0.028 + i * 0.033, 0.05, 0.322, 0.014, 0.043, 0.012, 0.005)
  for (let s of [-1, 1]) {
    stud(stove, s * 0.338, 0.062, 0.312, 0.014)
    const ear = group(stove, s * 0.334, 0.309, 0)
    box(ear, 0x52291a, s * 0.047, 0, 0, 0.144, 0.061, 0.108, 0.03)
    box(ear, brass, 0, 0, 0, 0.043, 0.072, 0.113, 0.019, 'metal')
    for (let j of [-1, 1]) stud(ear, 0.005, 0.003, j * 0.056, 0.012)
  }
  cone(stove, iron, 0.257, 0.049, 0.333, 0.05, 0.052, 0.049, 'metal').rotation.x = PI / 2
  box(stove, 0xffbd4c, 0.257, 0.06, 0.361, 0.01, 0.057, 0.007, 0.002).rotation.z = -0.49
  band(stove, brass, 0, 0.121, 0, 0.241, 0.019)
  for (let j = 0; j < 33; j++) {
    let a = (j * turn) / 33
    cone(stove, 0xffad30, 0.216 * cos(a), 0.165, 0.216 * sin(a), 0.022, 0.083, 0.004, 'lit')
  }
  turned(
    stove,
    0x29222b,
    [
      [0, 0.189],
      [0.205, 0.188],
      [0.257, 0.216],
      [0.298, 0.266],
      [0.317, 0.324],
      [0.336, 0.344],
      [0.342, 0.37],
      [0.329, 0.389],
      [0.303, 0.389],
      [0.306, 0.362],
      [0.285, 0.305],
      [0, 0.229],
    ],
    0,
    0,
    0,
    'metal',
    64,
  )
  band(stove, brass, 0, 0.336, 0, 0.319, 0.012)
  band(stove, 0xc36b2c, 0, 0.248, 0, 0.293, 0.005)
  band(stove, 0x4d3f42, 0, 0.374, 0, 0.335, 0.012)
  for (let j = 0; j < 32; j++)
    ball(
      stove,
      brass,
      0.313 * cos((j * PI) / 16),
      0.302,
      0.313 * sin((j * PI) / 16),
      0.007,
      0.009,
      0.007,
    )
  // Handmade ceramic side dishes: kimchi, pickled radish, scallions, dipping sauce.
  for (let side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      let x = side * (0.514 + i * 0.075),
        z = 0.825 - i * 0.411
      const bowl = dish(table, x, z, 0.154)
      shade(scene, x, z, 0.505, 0.463)
      cone(bowl, i === 0 ? 0x7f210e : 0x822c13, 0, 0.381, 0, 0.725, 0.078, 0.788)
      for (let j = 0; j < 14; j++) {
        const a = j * 2.39,
          d = 0.635 * Math.sqrt(j / 14),
          px = d * cos(a),
          pz = d * sin(a)
        if (i === 1 && side > 0) ring(bowl, 0x75bd32, px, 0.459, pz, 0.104, 0.042).rotation.x = PI / 2
        else
          box(
            bowl,
            side < 0 ? (i === 0 ? 0xf05226 : 0xf9be28) : 0xffe5a0,
            px,
            0.557 - j * 0.007,
            pz,
            0.339,
            0.186,
            0.194,
            0.064,
          ).rotation.set(0.21, a, 0.3 * sin(j))
        ball(bowl, cream, px + 0.056, 0.671 - j * 0.008, pz, 0.043, 0.017, 0.022)
      }
    }
    let x = side * 0.655
    shade(scene, x, -0.182, 0.566, 0.401)
    turned(
      table,
      side === 1 ? indigo : 0xab4126,
      [
        [0, 0],
        [0.121, 0.015],
        [0.135, 0.28],
        [0.117, 0.298],
        [0.102, 0.257],
        [0.098, 0.068],
        [0, 0.062],
      ],
      x,
      1.052,
      -0.182,
    )
    for (let y of [1.078, 1.291, 1.333]) band(table, 0xf4d4a2, x, y, -0.182, 0.132, 0.008)
    for (let j = 0; j < 10; j++) {
      const end = x + side * (0.021 + sin(j) * 0.088),
        h = 1.622 + 0.083 * cos(j * 3.4),
        z = -0.192 + 0.06 * cos(j)
      path(
        table,
        j % 2 ? 0x542622 : 0x984933,
        [
          [x + sin(j) * 0.036, 1.18, z],
          [end, h, z],
        ],
        0.011,
      )
      path(
        table,
        gold,
        [
          [end, h - 0.033, z],
          [end, h - 0.012, z],
        ],
        0.012,
        'metal',
      )
    }
  }
  // Lacquered board, garnish and knotted kitchen towel in the foreground.
  box(table, 0x63311e, 0, 1.077, 1.239, 0.815, 0.052, 0.344, 0.025)
  box(table, 0xd88c48, 0, 1.106, 1.239, 0.799, 0.013, 0.33, 0.006)
  for (let j = 0; j < 16; j++)
    box(
      table,
      j % 2 ? 0xbf7135 : 0xe7a65f,
      0.21 * cos(j),
      1.115,
      1.117 + j * 0.016,
      0.313,
      0.004,
      0.003,
      0.001,
    )
  for (let j = 0; j < 5; j++)
    ring(
      table,
      j % 2 ? 0x729722 : 0x90ad24,
      0.07 + 0.025 * j,
      1.139,
      1.17 + 0.115 * sin(j),
      0.031,
      0.009,
    ).rotation.x = PI / 2
  for (let j = 0; j < 2; j++) {
    let m = food(j === 0 ? 2 : 0)
    m.position.set(-0.237 + j * 0.173, 1.113, 1.222)
    m.scale.setScalar(0.275)
    m.rotation.z = j * 0.412
    scene.add(m)
  }
  box(table, 0xb7c6c1, 0.195, 1.135, 1.304, 0.248, 0.023, 0.1, 0.01, 'metal').rotation.y = 0.21
  box(table, 0x4c2113, 0.386, 1.147, 1.264, 0.17, 0.041, 0.056, 0.014).rotation.y = 0.21
  const cloth = group(table, -0.604, 1.086, 1.199)
  cloth.rotation.y = 0.18
  box(cloth, 0xe1d1af, 0, 0, 0, 0.286, 0.047, 0.375, 0.023, 'cloth')
  for (let s of [-1, 1])
    for (let j = 0; j < 2; j++)
      box(cloth, 0x2a6b6a, s * (0.086 + j * 0.023), 0.024, 0, 0.011, 0.004, 0.366, 0.001)
  scene.add(solid(table))
  const soup = group(scene, 0, 1.42, 0.515)
  const broth = cone(soup, 0xce3f12, 0, 0, 0, 0.309, 0.01, 0.309, 'wet')
  broth.material = broth.material.clone()
  const garnish = group()
  for (let j = 0; j < 8; j++) {
    const a = (j * turn) / 8
    ball(garnish, 0xffdab0, 0.231 * sin(a), 0.009, 0.231 * cos(a), 0.031, 0.028, 0.066).rotation.y =
      a + 1.12
  }
  for (let j = 0; j < 28; j++) {
    const a = j * 2.39,
      d = 0.274 * Math.sqrt(j / 28)
    ring(garnish, j % 3 ? 0x63a514 : 0x9ad232, d * cos(a), 0.034, d * sin(a), 0.018, 0.006).rotation.x =
      PI / 2
    ball(garnish, 0xffefbb, d * cos(a) + 0.007, 0.043, d * sin(a), 0.006, 0.003, 0.003)
  }
  ball(garnish, cream, 0, 0.025, 0, 0.087, 0.024, 0.108)
  ball(garnish, 0xffad19, 0, 0.046, 0, 0.055, 0.028, 0.056, 'wet')
  soup.add(solid(garnish))
  const variants = colors.map((_, id) => {
    const g = group()
    topping(g, id)
    const m = solid(g)
    soup.add(m)
    return m
  })
  const bubbles = Array.from({ length: 15 }, (_, i) =>
    ball(soup, 0xffb73b, 0.27 * sin(i * 0.432), 0.011, 0.27 * cos(i * 0.432), 0.012),
  )
  const stoveGlow = glow(scene, 0xff7424, 0, 1.209, 0.765, 0.566, 0.58)
  const bowl = dish(scene, 0, 0, 0.179)
  cone(bowl, 0xcf461e, 0, 0.451, 0, 0.817, 0.019, 0.851)
  for (let i = 0; i < 11; i++)
    ball(
      bowl,
      i % 2 ? 0xffcf7d : 0x89c74e,
      0.562 * sin(i * 4.7),
      0.491,
      0.562 * cos(i * 4.7),
      0.134,
      0.084,
      0.116,
    )
  return function animate(t, dish, elapsed, served) {
    const a = dish?.i ?? 0,
      b = dish?.j ?? 1
    broth.material.color.set(dish ? (b === 5 ? 0xe58321 : b === 1 ? 0xb06732 : 0xd33a14) : 0xa83315)
    soup.rotation.y = sin(t * 0.83) * 0.11
    variants.forEach((m, i) => {
      m.visible = i === a || i === b
      m.rotation.y = i === a ? 0 : PI / 3
      m.position.y =
        0.012 +
        0.007 * sin(t * 3 + i) +
        Math.max(0, 0.54 - elapsed) * 0.193 * Math.abs(sin(elapsed * 12))
    })
    bubbles.forEach((m, i) =>
      m.scale.setScalar(0.002 + 0.013 * Math.max(0, sin(t * (dish ? 7 : 4) + i * 1.41))),
    )
    stoveGlow.scale.setScalar(0.457 + 0.038 * sin(t * 19))
    bowl.visible = served < 1
    if (bowl.visible) {
      const u = Math.min(1, served * 1.53)
      bowl.position.set(
        0.24 * (1 - u),
        1.526 + sin(u * PI) * 0.286 - 0.119 * u + 0.108 * Math.max(0, (served - 0.65) * 3),
        0.6 - u * 1.45,
      )
      bowl.rotation.x = served > 0.69 ? (served - 0.69) * -1.1 : 0
    }
  }
}
export function backdrop(scene) {
  const back = group()
  for (let x = -16; x <= 16; x++) {
    box(back, x % 2 ? 0x643026 : 0x743927, 0.134 * x, 1.81, -2.377, 0.127, 2.97, 0.052, 0.019)
  }
  for (let side of [-1, 1]) {
    const x = 0.84 * side
    box(back, 0x4e2419, x, 1.688, -2.235, 0.571, 1.43, 0.121, 0.035)
    sign(
      scene,
      side < 0 ? '辣炒年糕' : '鱼饼热汤',
      x,
      1.696,
      -2.16,
      0.461,
      1.296,
      '#8f2e12',
      '#ffe6ad',
      0,
      true,
    )
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3
      ball(
        back,
        0xca2e18,
        side * (1.185 + 0.061 * sin(a)),
        1.341 + j * 0.113,
        -1.973,
        0.044,
        0.148,
        0.064,
      ).rotation.z = sin(a) * 0.76
    }
  }
  for (let i = -6; i <= 6; i++) {
    let x = i * 0.27,
      y = 2.79 - 0.233 * cos(i * 0.4)
    if (i < 6)
      path(
        back,
        0x362019,
        [
          [x, y, -1.86],
          [x + 0.27, 2.79 - 0.233 * cos((i + 1) * 0.4), -1.86],
        ],
        0.011,
      )
    cone(back, iron, x, y - 0.029, -1.86, 0.032, 0.057, 0.032)
    ball(back, cream, x, y - 0.096, -1.86, 0.045, 0.064, 0.045, 'lit')
    glow(scene, 0xffc256, x, y - 0.096, -1.82, 0.483, 0.72)
  }
  scene.add(solid(back))
}
