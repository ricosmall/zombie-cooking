import { group } from '../graphics/primitives.js'
import {
  ball,
  box,
  path,
  stroke,
  cone,
  ring,
  boots,
  stud,
  badge,
  cream,
  ink,
  gold,
  brass,
} from './shapes.js'
const { sin, cos, PI } = Math
export function customer(role) {
  const nurse = role === 0,
    night = false
  const reader = role === 2,
    runner = role === 3
  const g = group(),
    arms = [],
    skin = [0xffbc8c, 0xe49660, 0xf7ae77, 0xdc895c][role],
    hair = [0x643027, 0x34232b, 0x625762, 0x4a2633][role]
  const coat = [0x38b8b4, 0xf4a62e, 0x60477d, 0x68b355][role]
  const trim = [0xf9efd8, 0x22506a, 0xefd6ab, 0x134851][role],
    cloth = 0x2a4057
  boots(g, 0.218, cloth, night ? 0x38293a : 0xf9e8d6, night ? 0x797279 : coat, true)
  ball(g, cloth, 0, 0.771, 0, 0.429, 0.312, 0.345)
  box(g, coat, 0, 1.22, 0, 0.909, 1.04, 0.72, 0.264, 'cloth')
  const hem = ring(g, trim, 0, 0.852, 0, 0.437, 0.049)
  hem.rotation.x = PI / 2
  hem.scale.y = 0.819
  box(g, trim, 0, 1.193, 0.362, 0.037, 0.826, 0.018)
  box(g, gold, 0, 1.319, 0.385, 0.044, 0.083, 0.032, 0.012, 'metal')
  ball(g, skin, 0, 1.696, 0, 0.188, 0.192, 0.207, 'skin')
  for (let i of [-1, 1]) {
    box(g, trim, i * 0.132, 1.593, 0.312, 0.135, 0.368, 0.073, 0.032, 'cloth').rotation.z = -i * 0.72
    box(g, night ? cloth : coat, i * 0.225, 1.02, 0.354, 0.276, 0.191, 0.061, 0.031, 'cloth')
    box(g, trim, i * 0.225, 1.092, 0.39, 0.25, 0.026, 0.018)
    const arm = group(g, i * 0.396, 1.522, 0)
    arms.push(arm)
    stroke(
      arm,
      coat,
      [
        [0, 0, 0],
        [i * 0.166, -0.278, 0],
        [i * 0.137, -0.533, 0.169],
      ],
      0.161,
      'cloth',
    )
    ball(arm, trim, i * 0.139, -0.545, 0.173, 0.171, 0.11, 0.16)
    ball(arm, skin, i * 0.127, -0.662, 0.225, 0.127, 0.145, 0.129, 'skin')
    ball(arm, skin, i * 0.03, -0.607, 0.278, 0.069, 0.084, 0.071, 'skin')
    for (let j = 0; j < 3; j++)
      ball(arm, skin, i * (0.058 + j * 0.067), -0.711, 0.298, 0.04, 0.07, 0.044)
    box(arm, nurse ? cream : 0xffdc70, i * 0.29, -0.261, 0.018, 0.053, 0.071, 0.216)
  }
  if (reader) {
    for (let i of [-1, 1])
      ball(g, 0x943638, i * 0.083, 1.466, 0.416, 0.124, 0.07, 0.044).rotation.z = i * 0.197
    stud(g, 0, 1.46, 0.464, 0.041)
    let book = group(g, -0.51, 0.968, 0.377)
    book.rotation.z = 0.16
    box(book, 0x804224, 0, 0, 0, 0.351, 0.444, 0.106)
    box(book, cream, 0.015, 0, 0.025, 0.318, 0.408, 0.084)
    box(book, 0x984c27, 0, 0, 0.072, 0.351, 0.444, 0.022)
    box(book, gold, 0, 0.071, 0.089, 0.18, 0.017, 0.011)
  } else if (runner) {
    for (let i of [-1, 1])
      stroke(
        g,
        cream,
        [
          [i * 0.13, 1.567, 0.368],
          [i * 0.176, 1.41, 0.402],
          [i * 0.111, 1.245, 0.397],
        ],
        0.018,
      )
    box(g, cream, 0, 1.176, 0.382, 0.31, 0.189, 0.041)
    ring(g, trim, -0.067, 1.179, 0.409, 0.05, 0.012).scale.x = 0.668
    path(
      g,
      trim,
      [
        [0.013, 1.236, 0.409],
        [0.09, 1.236, 0.409],
        [0.063, 1.191, 0.409],
        [0.045, 1.128, 0.409],
      ],
      0.013,
    )
    cone(g, 0x59cad9, 0.549, 0.755, 0.393, 0.101, 0.385, 0.094)
    cone(g, 0xece6ad, 0.549, 0.966, 0.393, 0.073, 0.067, 0.073)
  } else if (nurse) {
    const id = group(g, 0.208, 1.326, 0.399)
    id.rotation.z = -0.154
    box(id, cream, 0, 0, 0, 0.195, 0.197, 0.031)
    box(id, 0x245b77, 0, 0.062, 0.016, 0.175, 0.043, 0.012)
    box(id, 0xd3e7df, 0, 0.121, 0, 0.05, 0.066, 0.022)
    badge(id, -0.04, -0.033, 0.011, 0.246, 0xe7554a)
    for (let i = 0; i < 2; i++) box(id, 0x65848e, 0.042, -0.016 - 0.04 * i, 0.019, 0.064, 0.013, 0.012)
    path(
      g,
      0x2b344b,
      [
        [-0.121, 1.737, -0.26],
        [-0.354, 1.632, 0.22],
        [-0.313, 1.383, 0.409],
        [-0.195, 1.191, 0.446],
        [-0.095, 1.295, 0.444],
        [-0.111, 1.485, 0.406],
      ],
      0.022,
    )
    stud(g, -0.11, 1.47, 0.42, 0.072, 0xa2c4ba)
    stud(g, -0.11, 1.47, 0.457, 0.047, 0x33505d)
    const bag = group(g, -0.56, 0.512, 0.34)
    stroke(
      bag,
      0x392731,
      [
        [-0.133, 0.183, 0],
        [-0.104, 0.335, 0],
        [0.105, 0.335, 0],
        [0.133, 0.183, 0],
      ],
      0.028,
    )
    box(bag, night ? 0x794234 : 0xd34735, 0, 0, 0, 0.518, 0.373, 0.236, 0.054)
    box(bag, 0xffb960, 0, 0.064, 0, 0.531, 0.021, 0.24)
    badge(bag, 0, 0, 0.121, 0.777, 0xad2f29)
  } else {
    box(g, cloth, 0, 1.271, -0.516, 1.064, 1.003, 0.553, 0.148)
    box(g, coat, 0, 1.224, -0.611, 1.086, 0.749, 0.447, 0.082)
    box(g, trim, 0, 1.503, -0.819, 1.041, 0.104, 0.063)
    box(g, cream, 0, 1.203, -0.842, 0.441, 0.191, 0.027)
    for (let i = -1; i <= 1; i++)
      box(g, cloth, i * 0.088, 1.202, -0.86, 0.045, 0.116, 0.026).rotation.z = -0.4
    for (let i of [-1, 1]) {
      box(g, cloth, i * 0.321, 1.366, 0.329, 0.103, 0.598, 0.084, 0.04).rotation.z = i * 0.092
      box(g, gold, i * 0.325, 1.318, 0.374, 0.116, 0.089, 0.025, 0.011, 'metal')
      box(g, cream, i * 0.332, 1.473, 0.374, 0.071, 0.052, 0.025)
    }
    const parcel = group(g, 0.543, 0.592, 0.306)
    parcel.rotation.z = 0.15
    box(parcel, 0xc78b4c, 0, 0, 0, 0.476, 0.339, 0.339)
    box(parcel, 0xffcb82, 0, 0, 0, 0.086, 0.344, 0.345)
    box(parcel, cream, 0.109, 0.017, 0.171, 0.126, 0.119, 0.008)
    for (let j = -2; j <= 2; j++)
      box(parcel, 0x534045, 0.109 + j * 0.018, 0.015, 0.177, 0.009, 0.074, 0.008)
  }
  const head = group(g, 0, 2.189, 0)
  ball(head, hair, 0, 0.189, -0.148, 0.694, 0.652, 0.591)
  ball(head, skin, 0, 0, 0.031, 0.658, 0.621, 0.592, 'skin')
  for (let i of [-1, 1]) {
    ball(head, skin, i * 0.629, -0.054, 0, 0.116, 0.164, 0.099, 'skin')
    ball(head, 0xe48462, i * 0.68, -0.047, 0.076, 0.056, 0.081, 0.028)
    if (nurse) stud(head, i * 0.669, -0.187, 0.051, 0.041)
    const eye = group(head, i * 0.243, -0.021, 0.572)
    eye.rotation.y = i * 0.329
    ball(eye, 0xfff9e5, 0, 0, 0.013, 0.133, 0.145, 0.041)
    ball(eye, night ? 0x21565e : 0x633625, -i * 0.007, 0.007, 0.041, 0.092, 0.126, 0.041, 'wet')
    ball(eye, ink, -i * 0.007, 0.01, 0.067, 0.068, 0.095, 0.022)
    ball(eye, cream, -0.037, 0.053, 0.087, 0.024, 0.031, 0.01, 'lit')
    ball(eye, cream, 0.022, -0.03, 0.087, 0.011, 0.012, 0.006, 'lit')
    stroke(
      eye,
      hair,
      [
        [-i * 0.122, 0.076, 0.026],
        [-i * 0.034, 0.141, 0.029],
        [i * 0.088, 0.11, 0.027],
        [i * 0.145, 0.043, 0.011],
      ],
      nurse ? 0.018 : 0.013,
    )
    stroke(
      eye,
      hair,
      [
        [-i * 0.093, 0.177, -0.016],
        [i * 0.013, 0.227, -0.018],
        [i * 0.128, 0.196, -0.041],
      ],
      nurse ? 0.021 : 0.03,
    )
    ball(eye, 0xf18968, i * 0.088, -0.188, -0.018, 0.087, 0.046, 0.027)
    for (let j = 0; j < 3; j++)
      ball(eye, 0xbc6049, i * (0.05 + j * 0.036), -0.183 + 0.02 * sin(j * 4), 0.009, 0.011)
    ball(head, hair, i * 0.578, 0.182, 0.184, 0.092, 0.263, 0.181)
    if (reader || nurse)
      ring(eye, reader ? 0x402b29 : 0x754333, 0, -0.01, 0.093, 0.185, reader ? 0.025 : 0.014, 'metal')
  }
  if (reader || nurse)
    path(
      head,
      brass,
      [
        [-0.082, 0.002, 0.71],
        [0, 0.03, 0.708],
        [0.082, 0.002, 0.71],
      ],
      0.013,
      'metal',
    )
  ball(head, 0xf39c6d, 0, -0.134, 0.595, 0.047, 0.039, 0.048)
  if (night && nurse) {
    for (let i of [-1, 1])
      path(
        head,
        0x92c2c1,
        [
          [i * 0.26, -0.291, 0.546],
          [i * 0.521, -0.204, 0.351],
          [i * 0.669, -0.083, 0.07],
        ],
        0.015,
      )
    ball(head, 0xb7ddd8, 0, -0.314, 0.488, 0.365, 0.202, 0.158)
    for (let j = 0; j < 2; j++)
      path(
        head,
        0x6aa6aa,
        [
          [-0.246, -0.27 - j * 0.064, 0.594],
          [0, -0.293 - j * 0.064, 0.646],
          [0.246, -0.27 - j * 0.064, 0.594],
        ],
        0.008,
      )
  } else
    stroke(
      head,
      0x872f36,
      [
        [-0.108, -0.246, 0.553],
        [-0.04, -0.29, 0.561],
        [0.05, -0.282, 0.563],
        [0.112, -0.232, 0.556],
      ],
      0.016,
    )
  for (let j = -3; j <= 3; j++) {
    let lock = ball(
      head,
      hair,
      j * 0.155,
      0.417 + 0.041 * cos(j * 2),
      0.421 - j * j * 0.026,
      0.149,
      0.199 + (j % 2) * 0.057,
      0.154,
    )
    lock.rotation.z = 0.417
  }
  if (reader) {
    for (let i of [-1, 1]) {
      ball(head, 0x9e9391, i * 0.121, -0.216, 0.579, 0.151, 0.061, 0.047).rotation.z = -i * 0.194
      ball(head, 0xb7b4ad, i * 0.57, 0.234, 0.26, 0.081, 0.251, 0.164).rotation.z = i * 0.3
    }
    const hat = group(head, -0.057, 0.562, 0)
    hat.rotation.z = 0.117
    ball(hat, 0x71433a, 0, 0.093, 0, 0.712, 0.256, 0.623, 'cloth')
    ball(hat, 0x492c2a, 0.015, -0.027, 0.379, 0.584, 0.077, 0.328)
    ball(hat, 0x8e5c45, 0, 0.343, 0, 0.062, 0.036, 0.061)
  } else if (runner) {
    ball(head, hair, -0.114, 0.735, -0.308, 0.324, 0.32, 0.284)
    for (let i of [-1, 1]) {
      ball(head, trim, i * 0.706, 0.039, 0.069, 0.123, 0.208, 0.173)
      ball(head, 0xff874b, i * 0.752, 0.039, 0.161, 0.083, 0.142, 0.121)
    }
    for (let i = 0; i < 3; i++) {
      let y = 0.358 + 0.063 * i
      path(
        head,
        i === 1 ? 0x40a557 : cream,
        [
          [-0.694, y, 0],
          [-0.534, y, 0.466],
          [0, y, 0.611],
          [0.534, y, 0.466],
          [0.694, y, 0],
        ],
        0.051,
      )
    }
  } else if (nurse) {
    ball(head, hair, -0.115, 0.557, -0.557, 0.388, 0.373, 0.347)
    ring(head, 0xd78b65, -0.106, 0.484, -0.628, 0.329, 0.031).rotation.x = -0.63
    const cap = group(head, 0, 0.648, 0.047)
    cap.rotation.z = -0.083
    ball(cap, night ? 0x21414d : cream, 0, 0, 0, 0.606, 0.247, 0.461)
    box(cap, night ? 0x34545f : 0xfff8e9, 0, 0.047, 0.36, 0.82, 0.271, 0.184, 0.087)
    badge(cap, 0, 0.026, 0.463, 0.918, 0xdb4c40)
    if (night) {
      for (let i of [-1, 1]) {
        ball(head, 0x243747, i * 0.694, 0.012, 0.061, 0.126, 0.213, 0.189)
        ball(head, 0x57d5cd, i * 0.804, 0.017, 0.065, 0.023, 0.099, 0.093, 'lit')
      }
      path(
        head,
        0x212338,
        [
          [0.711, -0.082, 0.119],
          [0.57, -0.267, 0.456],
          [0.337, -0.331, 0.583],
        ],
        0.016,
      )
      ball(head, 0x252737, 0.336, -0.331, 0.582, 0.059, 0.035, 0.034)
    }
  } else {
    ball(head, night ? cloth : coat, 0, 0.541, -0.03, 0.728, 0.395, 0.697, 'cloth')
    ball(head, night ? coat : cloth, 0, 0.477, 0.532, 0.671, 0.067, 0.437)
    ball(head, coat, 0, 0.938, -0.03, 0.056, 0.044, 0.056)
    if (!night) {
      box(head, cream, 0, 0.681, 0.625, 0.354, 0.143, 0.052, 0.028)
      for (let i = -1; i <= 1; i++)
        box(head, cloth, i * 0.071, 0.681, 0.657, 0.042, 0.09, 0.012).rotation.z = -0.42
    } else {
      box(head, 0x724332, 0, 0.661, 0.598, 0.978, 0.098, 0.127)
      for (let i of [-1, 1]) {
        let lens = group(head, 0.231 * i, 0.668, 0.674)
        lens.rotation.y = i * 0.231
        ball(lens, 0x157980, 0, 0, 0.003, 0.176, 0.164, 0.102, 'wet')
        ring(lens, brass, 0, 0, 0.04, 0.166, 0.033, 'metal')
        ball(lens, 0xaefaea, -0.05, 0.063, 0.092, 0.039, 0.014, 0.009, 'lit').rotation.z = 0.4
      }
      const scarf = ring(g, 0xa03039, 0, 1.644, 0, 0.373, 0.124, 'cloth')
      scarf.rotation.x = 1.496
      box(g, 0xae2c36, -0.286, 1.395, 0.426, 0.149, 0.501, 0.093, 0.034, 'cloth').rotation.z = -0.289
    }
  }
  return { g, head, arms }
}
