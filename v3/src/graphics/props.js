import * as T from 'three'
import { V, group, glow } from './primitives.js'
import { bakePart } from '../characters/rig.js'
import {
  ball,
  box,
  path,
  stroke,
  cone,
  ring,
  leaf,
  stud,
  cream,
  gold,
  brass,
  ink,
} from '../characters/shapes.js'
const { sin, cos, PI } = Math,
  TURN = PI * 2
const walnut = 0x773d23,
  leather = 0x51302b,
  steel = 0x394652,
  silver = 0xb8c9ca
const models = new Map()
export const colors = [0xe8c383, 0x92da4c, 0xf64523, 0xff8821, 0x9c62ed, 0xffbf25]
// All props use the same smooth normals and material batches as the character rigs.
export function solid(g) {
  g.updateMatrixWorld(true)
  return bakePart(g, 1, V())
}
function cached(name, build) {
  if (!models.has(name)) {
    const g = group()
    build(g)
    const object = solid(g)
    object.name = name
    models.set(name, object)
  }
  return models.get(name).clone()
}
export const band = (g, c, x, y, z, r, w = 0.011, finish = 'metal') =>
  ring(g, c, x, y, z, r, w, finish).rotateX(PI / 2)
export function turned(g, color, profile, x = 0, y = 0, z = 0, finish = 'satin', segments = 40) {
  const geom = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    segments,
  )
  const mat = new T.MeshPhongMaterial({
    color,
    side: T.DoubleSide,
    shininess: finish === 'metal' ? 63 : 28,
    specular: finish === 'metal' ? 0x9f9b91 : 0x28201b,
  })
  const mesh = new T.Mesh(geom, mat)
  mesh.position.set(x, y, z)
  g.add(mesh)
  return mesh
}
function spud(g, x, y, z, r) {
  ball(g, 0xe4a040, x, y, z, r, r * 0.847, r * 0.894)
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4,
      v = ((j % 5) - 2) * 0.29,
      s = Math.sqrt(1 - v * v)
    ball(
      g,
      j % 3 ? 0x97501d : 0xffc956,
      x + cos(a) * s * r,
      y + v * r * 0.84,
      z + sin(a) * s * r * 0.894,
      r * 0.045,
      r * 0.066,
      r * 0.044,
    )
  }
}
function leaves(g, y, size, n = 6) {
  for (let i = 0; i < n; i++) {
    const l = leaf(
      g,
      0,
      y,
      0,
      (TURN * i) / n,
      0.275,
      0.105,
      i % 2 ? 0.118 : 0.275,
      i % 2 ? 0x4b9d32 : 0x8ace3c,
    )
    l.scale.setScalar(size)
  }
}
export function food(id) {
  return cached('produce' + id, (g) => {
    if (id === 0) {
      turned(g, 0xffe1a6, [
        [0, 0],
        [0.136, 0.02],
        [0.153, 0.112],
        [0.106, 0.307],
        [0.079, 0.414],
        [0.19, 0.437],
        [0, 0.459],
      ])
      turned(g, 0xad5024, [
        [0, 0.45],
        [0.315, 0.426],
        [0.355, 0.469],
        [0.31, 0.592],
        [0.233, 0.676],
        [0.134, 0.718],
        [0, 0.735],
      ])
      for (let i = 0; i < 16; i++) {
        const a = (i * PI) / 8
        stroke(
          g,
          0xf5bb6c,
          [
            [0.088 * cos(a), 0.395, 0.088 * sin(a)],
            [0.307 * cos(a), 0.432, 0.307 * sin(a)],
          ],
          0.009,
        )
      }
      for (let i = 0; i < 3; i++) {
        const cut = ball(g, cream, 0, 0.724, 0, 0.186, 0.018, 0.027)
        cut.rotation.y = (i * PI) / 3
      }
    } else if (id === 1) {
      ball(g, 0xf0f0a5, 0, 0.174, 0, 0.156, 0.167, 0.147)
      for (let j = 0; j < 9; j++) {
        const a = (j * TURN) / 9,
          s = j % 2 ? 0.215 : 0.374
        const plant = group(g)
        plant.rotation.y = a
        leaf(plant, 0, 0.066, 0, s - 0.1, s, 0.145, j % 2 ? 0.71 : 0.5, j % 2 ? 0x88cb2f : 0x44a34a)
        path(
          plant,
          0xe5efa6,
          [
            [0, 0.05, 0],
            [0.034, 0.16, 0.128],
            [0.086, 0.331, 0.166],
          ],
          0.037,
        )
      }
    } else if (id === 2) {
      for (let j = 0; j < 6; j++)
        ball(
          g,
          colors[id],
          0.131 * cos((j * PI) / 3),
          0.298,
          0.131 * sin((j * PI) / 3),
          0.232,
          0.281,
          0.232,
          'wet',
        )
      leaves(g, 0.547, 0.81)
      cone(g, 0x427b24, 0, 0.613, 0, 0.03, 0.19, 0.023)
    } else if (id === 3) {
      turned(g, colors[id], [
        [0, 0],
        [0.063, 0.128],
        [0.177, 0.434],
        [0.196, 0.54],
        [0.134, 0.61],
        [0, 0.62],
      ])
      for (let j = 0; j < 4; j++)
        band(g, 0xd96018, 0, 0.202 + j * 0.087, 0, 0.089 + j * 0.031, 0.009, 'satin')
      leaves(g, 0.589, 0.955)
    } else if (id === 4) {
      turned(g, 0x8748b4, [
        [0, 0],
        [0.181, 0.028],
        [0.266, 0.134],
        [0.275, 0.269],
        [0.211, 0.427],
        [0.16, 0.568],
        [0.075, 0.624],
        [0, 0.623],
      ])
      leaves(g, 0.596, 0.7)
      stroke(
        g,
        0x327435,
        [
          [0, 0.562, 0],
          [0.047, 0.74, 0],
          [0.121, 0.812, 0],
        ],
        0.047,
      )
      ball(g, 0xd395fc, 0.082, 0.354, 0.222, 0.027, 0.084, 0.021)
    } else {
      for (let i = 0; i < 9; i++)
        ball(
          g,
          i % 2 ? 0xffbc3d : 0xff942b,
          0.223 * sin((i * TURN) / 9),
          0.337,
          0.223 * cos((i * TURN) / 9),
          0.181,
          0.328,
          0.181,
          'wet',
        )
      band(g, 0xffdf52, 0, 0.354, 0, 0.409, 0.014, 'lit')
      for (let i = 0; i < 6; i++)
        cone(
          g,
          gold,
          0.179 * cos((i * PI) / 3),
          0.71,
          0.179 * sin((i * PI) / 3),
          0.083,
          0.255,
          0.003,
          'metal',
        )
      band(g, gold, 0, 0.636, 0, 0.204, 0.037)
      glow(g, 0xffbf31, 0, 0.664, 0, 0.95, 0.51)
    }
  })
}
function basket(g, trim) {
  turned(g, 0x794024, [
    [0, -0.072],
    [0.147, -0.073],
    [0.205, 0.18],
    [0.191, 0.184],
    [0.135, -0.054],
    [0, -0.054],
  ])
  for (let j = 0; j < 13; j++) {
    let pts = []
    for (let k = 0; k <= 64; k++) {
      const a = (k * PI) / 32,
        r = 0.154 + 0.00435 * j + 0.0049 * cos(16 * a + PI * j)
      pts.push([r * sin(a), -0.066 + 0.02 * j, r * cos(a)])
    }
    path(g, [0xb66b2e, 0xe4a14b, 0xc27a39][j % 3], pts, 0.0097)
  }
  for (let i = 0; i < 32; i++) {
    const a = (i * PI) / 16
    const pts = Array.from({ length: 13 }, (_, j) => {
      const r = 0.152 + 0.0044 * j - 0.0049 * cos(16 * a + PI * j)
      return [r * sin(a), -0.066 + 0.02 * j, r * cos(a)]
    })
    path(g, 0xde9d55, pts, 0.0071)
  }
  for (let h of [0.18, 0.198]) band(g, h === 0.18 ? leather : 0xe1a252, 0, h, 0, 0.205, 0.012, 'cloth')
  for (let s of [-1, 1]) {
    const arch = Array.from({ length: 51 }, (_, i) => [
      0.201 * cos((i * PI) / 50),
      0.175 + 0.283 * sin((i * PI) / 50) + s * 0.006 * sin(i * 0.86),
      s * 0.006 * cos(i * 0.86),
    ])
    path(g, s === 1 ? 0xebba73 : 0xc28336, arch, 0.011)
    stud(g, 0.201 * s, 0.168, 0.016, 0.022, trim)
  }
  box(g, 0x894321, 0, 0.087, 0.184, 0.097, 0.088, 0.019, 0.014)
  stud(g, 0, 0.09, 0.2, 0.024, trim)
  spud(g, 0.068, 0.198, -0.032, 0.089)
  spud(g, -0.02, 0.182, 0.08, 0.058)
  const veg = group(g, -0.078, 0.11, -0.044)
  veg.scale.setScalar(0.284)
  leaves(veg, 0.16, 1.61)
}
function grip(g, y, r, trim) {
  cone(g, walnut, 0, y, 0, r, 0.396, r * 0.97)
  for (let j = 0; j < 10; j++) {
    const wrap = cone(
      g,
      j % 3 ? 0x533027 : 0x8d5032,
      0,
      y - 0.154 + j * 0.033,
      0,
      r * 1.08,
      0.032,
      r * 1.1,
    )
    wrap.rotation.z = 0.148
  }
  for (let s of [-1, 1]) band(g, trim, 0, y + s * 0.182, 0, r * 1.04, 0.007)
}
function emblem(g, trim, x, y, z, size) {
  const e = group(g, x, y, z)
  e.scale.setScalar(size)
  ring(e, trim, 0, 0, 0, 0.048, 0.006, 'metal')
  ball(e, ink, 0, 0, -0.009, 0.049, 0.049, 0.012)
  for (let s of [-1, 1])
    box(e, trim, s * 0.015, 0.009, 0.006, 0.024, 0.008, 0.009, 0.003, 'metal').rotation.z = s * 0.4
  box(e, trim, 0, -0.014, 0.006, 0.029, 0.008, 0.009, 0.003)
}
function makeGear(g, id, trim) {
  if (id === 0) basket(g, trim)
  if (id === 1) {
    grip(g, -0.007, 0.032, trim)
    cone(g, walnut, 0, 0.267, 0, 0.033, 0.311, 0.047)
    turned(
      g,
      steel,
      [
        [0, 0.294],
        [0.046, 0.297],
        [0.079, 0.344],
        [0.082, 0.426],
        [0.112, 0.49],
        [0.084, 0.493],
        [0.061, 0.44],
        [0, 0.414],
      ],
      0,
      0,
      0,
      'metal',
    )
    for (let i = 0; i < 4; i++) band(g, trim, 0, 0.353 + i * 0.041, 0, 0.082 + i * i * 0.002, 0.008)
    for (let j = 0; j < 7; j++) {
      const a = (j * TURN) / 7
      const flame = group(g, 0.046 * sin(a), 0.473, 0.046 * cos(a))
      flame.rotation.z = 0.24 * sin(a)
      ball(flame, j % 2 ? 0xffbd32 : 0xff6112, 0, 0.069, 0, 0.043, 0.103, 0.046, 'lit')
      cone(
        flame,
        j % 2 ? 0xffe470 : 0xff9923,
        0,
        0.145,
        0,
        0.044,
        0.141 + 0.081 * sin(j * 3),
        0.001,
        'lit',
      ).rotation.z = 0.2
    }
    glow(g, 0xff8626, 0, 0.594, 0.071, 0.61, 0.74)
  } else if (id === 2) {
    grip(g, 0.012, 0.043, trim)
    cone(g, walnut, 0, 0.304, 0, 0.039, 0.345, 0.053)
    for (let j = 0; j < 4; j++) band(g, j % 2 ? trim : steel, 0, 0.334 + j * 0.017, 0, 0.054, 0.011)
    spud(g, 0, 0.507, 0, 0.213)
    for (let s of [-1, 1]) {
      const end = group(g, s * 0.164, 0.507, 0)
      end.rotation.z = (-s * PI) / 2
      turned(
        end,
        steel,
        [
          [0, -0.041],
          [0.152, -0.062],
          [0.171, -0.053],
          [0.175, 0.033],
          [0.155, 0.055],
          [0, 0.055],
        ],
        0,
        0,
        0,
        'metal',
      )
      for (let y of [-0.046, 0.029]) band(end, trim, 0, y, 0, 0.172, 0.009)
      for (let j = 0; j < 12; j++)
        ball(
          end,
          silver,
          0.174 * sin((j * PI) / 6),
          -0.01,
          0.174 * cos((j * PI) / 6),
          0.012,
          0.012,
          0.012,
          'metal',
        )
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++)
          box(end, 0x222b32, j * 0.068, 0.061, k * 0.068, 0.062, 0.024, 0.062, 0.008, 'metal')
    }
    emblem(g, trim, 0, 0.509, 0.199, 1.22)
  } else if (id === 3) {
    grip(g, -0.056, 0.034, trim)
    box(g, trim, 0, 0.148, 0, 0.16, 0.034, 0.075, 0.013, 'metal')
    box(g, 0xd8ecfa, 0, 0.296, 0, 0.131, 0.291, 0.031, 0.015, 'metal')
    box(g, 0x98acba, 0.02, 0.298, 0.015, 0.091, 0.251, 0.005, 0.002, 'metal')
    for (let j = 0; j < 5; j++)
      box(g, 0x606e78, 0.034, 0.232 + j * 0.032, 0.021, 0.017, 0.019, 0.006, 0.003).rotation.z = 0.75
    ring(g, ink, -0.015, 0.396, 0.021, 0.019, 0.005)
    emblem(g, trim, 0, 0.099, 0.039, 0.59)
  } else if (id === 4) {
    grip(g, 0.012, 0.034, trim)
    cone(g, walnut, 0, 0.498, 0, 0.027, 0.648, 0.029)
    for (let y of [0.267, 0.602, 0.624, 0.686, 0.711]) band(g, trim, 0, y, 0, 0.03, 0.009)
    for (let i = -1; i <= 1; i++) {
      box(g, gold, i * 0.056, 0.979, 0, 0.05, 0.371 - i * 0.043, 0.053, 0.01)
      box(g, 0xffdb64, i * 0.056, 0.977, 0.023, 0.017, 0.322 - i * 0.043, 0.013, 0.006)
      cone(g, 0xffed97, i * 0.056, 1.187 - i * 0.022, 0, 0.036, 0.093, 0.001, 'metal')
    }
    box(g, 0xbe3021, 0, 0.806, 0, 0.203, 0.223, 0.104, 0.027)
    box(g, trim, 0, 0.915, 0, 0.209, 0.023, 0.112, 0.01, 'metal')
    emblem(g, trim, 0, 0.814, 0.06, 1.25)
  } else if (id === 5) {
    box(g, 0x495829, 0, 0.054, 0, 0.421, 0.237, 0.223, 0.048, 'cloth')
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.133
      spud(g, x, 0.212, 0, 0.081)
      cone(g, steel, x, 0.287, 0, 0.036, 0.063, 0.031, 'metal')
      ring(g, trim, x + 0.034, 0.317, 0.024, 0.028, 0.004, 'metal')
      box(g, leather, x, 0.071, 0.105, 0.04, 0.182, 0.027, 0.01)
      stud(g, x, 0.045, 0.129, 0.016, trim)
    }
    for (let s of [-1, 1]) box(g, 0x8a572e, 0, 0.057 + s * 0.081, 0.109, 0.412, 0.026, 0.018, 0.007)
    for (let i = -8; i <= 8; i++) box(g, cream, i * 0.021, 0.139, 0.12, 0.01, 0.004, 0.003, 0.001)
  } else if (id === 6 || id === 7) {
    const cryo = id === 7,
      c = cryo ? 0x48e4ff : 0xff7231
    const cannon = group(g, 0, 0.117, -0.202)
    cannon.rotation.x = -PI / 2
    const end = cryo ? 0.43 : 0.656
    turned(
      cannon,
      steel,
      [
        [0, -0.266],
        [0.124, -0.266],
        [0.149, -0.207],
        [0.149, 0.064],
        [0.118, 0.105],
        [0.119, end],
        [0.102, end],
        [0.088, 0.285],
        [0, 0.246],
      ],
      0,
      0,
      0,
      'metal',
    )
    for (let j = 0; j < 6; j++)
      band(
        cannon,
        j % 2 ? trim : c,
        0,
        0.071 + ((end - 0.08) * j) / 6,
        0,
        0.123,
        0.015,
        j % 2 ? 'metal' : 'lit',
      )
    for (let j = 0; j < 8; j++) {
      const a = (TURN * j) / 8,
        b = group(cannon, 0.136 * sin(a), end / 2, 0.136 * cos(a))
      b.rotation.y = a
      box(b, cryo ? 0xb8e3f1 : 0x583531, 0, 0, 0, 0.033, end - 0.131, 0.027, 0.008)
      stud(b, 0, 0.121, 0.016, 0.011, trim)
    }
    for (let y of [end - 0.044, end]) band(cannon, trim, 0, y, 0, 0.143, 0.021)
    for (let j = 0; j < 8; j++)
      stud(g, 0.11 * sin((PI * j) / 4), 0.117 + 0.11 * cos((PI * j) / 4), 0.064, 0.012, silver)
    for (let j = 0; j < 5; j++)
      box(g, c, -0.058 + j * 0.029, 0.096, 0.069, 0.021, 0.04, 0.012, 0.004, 'lit')
    if (cryo) {
      cone(g, 0x49cdd9, 0, 0.289, -0.159, 0.082, 0.204, 0.082, 'wet')
      for (let y of [0.249, 0.294, 0.386]) band(g, silver, 0, y, -0.159, 0.083, 0.012)
      box(g, 0xe9fdff, 0, 0.327, -0.077, 0.064, 0.014, 0.008, 0.004, 'lit')
      box(g, 0xe9fdff, 0, 0.327, -0.077, 0.014, 0.064, 0.008, 0.004, 'lit')
    } else {
      spud(g, 0, 0.268, -0.284, 0.096)
      band(g, trim, 0, 0.242, -0.284, 0.099)
      box(g, trim, 0, 0.261, -0.057, 0.127, 0.073, 0.066, 0.018, 'metal')
      box(g, ink, 0, 0.273, -0.023, 0.059, 0.052, 0.022, 0.007)
    }
    box(g, leather, 0, -0.083, -0.091, 0.109, 0.223, 0.118, 0.029)
  } else if (id === 8) {
    grip(g, 0.021, 0.033, trim)
    cone(g, steel, 0, 0.296, 0, 0.059, 0.22, 0.077, 'metal')
    for (let j = 0; j < 7; j++)
      band(g, j % 2 ? 0xbc79ff : trim, 0, 0.231 + j * 0.028, 0, 0.092, 0.012, j % 2 ? 'lit' : 'metal')
    for (let j = 0; j < 3; j++)
      ring(g, j === 1 ? trim : silver, 0, 0.536, 0, 0.144, 0.012, 'metal').rotation.y = (j * PI) / 3
    ball(g, 0xd895ff, 0, 0.534, 0, 0.081, 0.081, 0.081, 'lit')
    glow(g, 0xa67aff, 0, 0.532, 0.057, 0.61, 0.68)
  } else if (id === 9) {
    ball(g, 0xbd6a29, 0, 0.169, -0.069, 0.277, 0.277, 0.077)
    for (let r of [0.13, 0.226, 0.253, 0.27])
      ring(g, r === 0.226 ? steel : trim, 0, 0.169, -0.026, r, 0.014, 'metal')
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      stud(g, 0.235 * sin(a), 0.169 + 0.235 * cos(a), -0.005, 0.016, silver)
      box(
        g,
        0xf6b843,
        0.168 * sin(a),
        0.169 + 0.168 * cos(a),
        0.008,
        0.031,
        0.063,
        0.024,
        0.01,
      ).rotation.z = -a
    }
    emblem(g, trim, 0, 0.169, 0.016, 2.13)
  }
}
export function gear(id, level = 1, held = false) {
  const tier = level >= 10 ? 3 : level >= 7 ? 2 : level >= 4 ? 1 : 0
  const g = cached(`gear-${id}-${tier}`, (g) =>
    makeGear(g, id, [0xd68c38, 0xf5cc79, 0x70dace, 0xe4abff][tier]),
  )
  if (held) {
    const glove = cached('glove', (h) => {
      ball(h, leather, 0, -0.054, 0.049, 0.083, 0.095, 0.082)
      for (let i = 0; i < 4; i++)
        box(h, 0x965639, 0, 0.005 - 0.031 * i, 0.093, 0.133, 0.032, 0.057, 0.014)
      const sleeve = group(h, 0, -0.128, 0.125)
      sleeve.rotation.x = -0.751
      cone(sleeve, 0x164355, 0, -0.154, 0, 0.127, 0.343, 0.074, 'cloth')
      for (let i = 0; i < 3; i++)
        band(sleeve, i === 1 ? brass : leather, 0, -0.042 - i * 0.023, 0, 0.095, 0.012)
    })
    g.add(glove)
  }
  return g
}
export function cacheBox() {
  return cached('supply', (g) => {
    box(g, 0x0f444b, 0, 0.404, 0, 1.23, 0.79, 0.886, 0.081)
    for (let i = 0; i < 5; i++) box(g, 0x925229, 0, 0.165 + i * 0.12, 0, 1.158, 0.11, 0.907, 0.016)
    for (let s of [-1, 1]) {
      box(g, steel, s * 0.39, 0.41, 0, 0.149, 0.819, 0.97, 0.025, 'metal')
      for (let h of [0.183, 0.633]) stud(g, s * 0.39, h, 0.487, 0.035, silver)
    }
    box(g, 0x30c1b0, 0, 0.806, 0, 1.28, 0.103, 1, 0.026)
    for (let z of [-0.475, 0.475]) {
      box(g, 0x163647, 0, 0.391, z, 0.377, 0.346, 0.047, 0.031)
      for (let j of [0, 1])
        box(g, 0xaffff0, 0, 0.394, z * 1.082, 0.241, 0.066, 0.031, 0.014, 'lit').rotation.z =
          (j * PI) / 2
    }
    cone(g, 0x80ffdb, 0, 0.958, 0, 0.096, 0.197, 0.096, 'lit')
    glow(g, 0x5effdb, 0, 1, 0, 2.21, 0.83)
  })
}
