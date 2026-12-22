import * as T from 'three'
import { shadow, group, point } from './primitives.js'
import { monster, pose } from '../characters/rig.js'
import { dayScene } from './day.js'
import { nightScene } from './night.js'
import { guest } from '../game/economy.js'
import { rank } from '../game/market.js'
import { showcase } from './showcase.js'
export function createWorld(scene, fx, settings) {
  const preview = showcase()
  const ctx = fx.getContext('2d')
  const render = new T.WebGLRenderer({
    canvas: scene,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(55, 1, 0.035, 170)
  camera.rotation.order = 'YXZ'
  const alley = nightScene(),
    day = dayScene(),
    intro = group(alley.scene)
  function cast(id, x, z, size, yaw) {
    const m = monster(id)
    intro.add(m)
    m.position.set(x, 0, z)
    m.rotation.y = yaw
    m.scale.setScalar(size)
    shadow(intro, x, z, size * 2)
    return m
  }
  const star = cast(2, 1.58, 3.05, 1.14, -0.57),
    extra = cast(4, 1.78, -1.4, 0.89, -0.29),
    carrot = cast(3, -2, -4, 1, 0.24)
  point(intro, 0xe93715, 3, 2.8, 2, 7, 5)
  function resize() {
    let w = innerWidth,
      h = innerHeight
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const ratio = Math.min(devicePixelRatio, 1.45, Math.sqrt(1950000 / (w * h))) * settings.quality
    render.setPixelRatio(ratio)
    render.setSize(w, h, false)
    const d = Math.min(2, devicePixelRatio)
    fx.width = w * d
    fx.height = h * d
    ctx.setTransform(d, 0, 0, d, 0, 0)
  }
  addEventListener('resize', resize)
  resize()
  function lens(fov) {
    if (camera.fov !== fov) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  }
  function beginFrame(mode) {
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    if (mode === 'hunt') lens(camera.aspect < 0.8 ? 82 : 69)
  }
  function draw(mode, state, { clock, cookedAt, servedAt, servedGuest, preview: chosen }) {
    const narrow = camera.aspect < 0.8
    intro.visible = mode === 'title'
    if (mode === 'title') {
      lens(narrow ? 65 : 53)
      camera.position.set(
        -0.79 + Math.sin(clock * 0.21) * 0.111,
        1.27 + Math.sin(clock * 0.47) * 0.032,
        6.52,
      )
      camera.rotation.set(
        narrow ? -0.205 : 0.024,
        narrow ? -0.574 : -0.595 + Math.atan(0.249 * camera.aspect),
        0,
      )
      pose(star, clock * 1.58)
      pose(extra, clock * 1.4)
      pose(carrot, clock * 1.8)
      alley.rim.position.set(3, 3, 3)
      alley.key.position.set(-3, 3, -2)
      alley.light.intensity = 0
    } else if (mode === 'day') {
      const host = document.querySelector('#model')
      if (host) preview(host, clock)
      lens(narrow ? 62 : 50)
      camera.position.set(0, narrow ? 2.22 : 2.49, narrow ? 3.3 : 2.98)
      camera.lookAt(0, narrow ? 0.73 : 1.675, 0)
      const elapsed = clock - servedAt,
        serving = elapsed < 1
      const level = rank(state.stars)
      day.plaques.forEach((plaque, i) => {
        plaque.visible = i === level
      })
      day.animate(clock, state.pot || chosen, clock - cookedAt, elapsed)
      day.guests.forEach((m, i) => {
        const count = day.guests.length
        m.visible = i === (serving ? servedGuest % count : guest(state))
        m.position.y = 0.061 + 0.021 * Math.sin(clock * 2)
        m.rotation.z = 0.017 * Math.sin(clock * 1.5)
        m.position.x = serving ? 0 : Math.max(0, 1.27 - elapsed) * 4
        m.rotation.x = serving ? 0.07 * Math.sin(elapsed * 9) : 0
        const face = m.getObjectByName('face')
        face.rotation.y = 0.082 * Math.sin(clock * 1.57 + i)
        face.rotation.x = serving
          ? 0.15 * Math.sin(elapsed * Math.PI)
          : -0.103 + 0.023 * Math.sin(clock * 2.5)
      })
      day.steam.forEach((m, i) => {
        let u = (clock * 0.5 + i / 9) % 1
        m.position.set(0.15 * Math.sin(i * 7 + clock) + u * 0.115, 1.414 + u * 0.624, 0.606)
        m.scale.setScalar(0.16 + 0.28 * u)
      })
    }
    alley.rain.position.set(camera.position.x, -(clock * 8) % 11, camera.position.z)
    render.render(mode === 'day' ? day.scene : alley.scene, camera)
  }
  return { scene, ctx, camera, alley, beginFrame, draw, resize }
}
