import * as T from 'three'
import { bakePart, monster, pose } from '../characters/rig.js'
import { customer } from '../characters/customer.js'
import { ball, stroke } from '../characters/shapes.js'
import { group, V, sun } from '../graphics/primitives.js'
import { sin, cos, smooth } from './paint.js'

// Bake two expressions without changing the game's shared character or materials.
function guest() {
  const { g, head } = customer(0)
  g.updateMatrixWorld(true)
  const pivot = V(0, 1.56, 0)
  const face = bakePart(head, 0.718, pivot)
  for (const eye of head.children.filter((o) => o.isGroup && o.position.y === -0.021)) {
    for (const child of eye.children.slice(0, 6)) child.visible = false
    for (const child of [...eye.children]) if (!child.visible) child.removeFromParent()
    stroke(
      eye,
      0x512630,
      [
        [-0.094, 0, 0.06],
        [0, 0.052, 0.084],
        [0.094, 0, 0.06],
      ],
      0.017,
    )
  }
  g.updateMatrixWorld(true)
  const smile = bakePart(head, 0.718, pivot)
  head.removeFromParent()
  const body = bakePart(g, 0.718, V())
  body.add(face, smile)
  const mouth = group(body, 0, 1.56, 0)
  const lip = ball(mouth, 0x6b2631, 0, -0.188, 0.41, 0.087, 0.065, 0.026)
  const tongue = ball(mouth, 0xf78b7c, 0, -0.209, 0.433, 0.052, 0.022, 0.008)
  return {
    body,
    update(t, bite, joy) {
      const blink = t % 4.8 > 4.63
      smile.visible = joy || blink
      face.visible = !smile.visible
      for (const part of [face, smile, mouth]) {
        part.rotation.x = 0.033 + 0.057 * sin(t * 2) + 0.085 * bite + (joy ? 0.085 * sin(7 * t) : 0)
        part.rotation.z = 0.033 * cos(1.85 * t) + (joy ? 0.104 : 0)
        part.position.y = 1.56 + 0.011 * sin(t * 3)
      }
      lip.visible = tongue.visible = bite > 0.08
      lip.scale.y = bite * 0.065
      tongue.scale.y = bite * 0.022
    },
  }
}

export function cast() {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(560, 560, false)
  const camera = new T.OrthographicCamera(-1.45, 1.45, 1.45, -1.45, 0.01, 12)
  camera.position.set(0, 1.22, 6)
  const scene = new T.Scene(),
    villain = monster(2),
    diner = guest()
  scene.add(villain, diner.body, new T.HemisphereLight(0xffedeb, 0x8e515d, 0.76))
  const key = new T.DirectionalLight(0xffe6d5, 1.68)
  key.position.set(-1, 2, 2)
  scene.add(key)
  sun(scene, 0x2befff, -3, 1, -3, 4.8)
  sun(scene, 0xff5817, 3, 0.5, -2, 4.3)
  const bounce = new T.PointLight(0xff6123, 1.6, 3)
  bounce.position.set(0.17, 0.69, 1.1)
  scene.add(bounce)
  const rims = new Map()
  scene.traverse((obj) => {
    if (!obj.material?.isMeshPhongMaterial) return
    const original = obj.material
    if (!rims.has(original)) {
      const m = original.clone()
      m.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          float edge = pow(1.0 - max(dot(normalize(vViewPosition),normal),0.0), 3.0);
          vec3 rim = mix(vec3(.0,.78,.97), vec3(1.,.23,.032), smoothstep(-.5,.55,normal.x));
          outgoingLight += rim * (edge * .88 + .018) * smoothstep(-.75,.18,normal.y);
          #include <opaque_fragment>`,
        )
      }
      rims.set(original, m)
    }
    obj.material = rims.get(original)
  })
  let last = -1,
    previous
  return function render(t, night, { strike = 0, hit = 0, turn = 0, bite = 0, joy = false }) {
    if (previous === night && t - last < 1 / 28) return renderer.domElement
    previous = night
    last = t
    villain.visible = night
    diner.body.visible = !night
    key.intensity = night ? 1.34 + hit * 5 : 1.5
    bounce.intensity = night ? 0.56 : 1.05
    if (night) {
      pose(villain, 6 * t, strike, hit)
      villain.rotation.y = turn * 0.39 + 0.1 * sin(3 * t)
      villain.rotation.z = hit * 0.21 - 0.042 * sin(t * 6)
      villain.children[1].rotation.y = 0.12 * cos(t * 2.6)
      villain.children[1].rotation.z += strike * 0.16
      villain.children[2].rotation.z = strike * 0.52
      villain.children[4].rotation.z = -strike * 0.52
      villain.scale.y = 1 - 0.08 * hit - 0.08 * smooth(-strike)
    } else diner.update(t, bite, joy)
    renderer.render(scene, camera)
    return renderer.domElement
  }
}
