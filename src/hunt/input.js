import { clamp, dir } from './space.js'
import { useMeal } from './market.js'
import { counter } from './counter.js'
const { PI } = Math
export function release(run) {
  run.keys = {}
  run.held = [false, false]
  run.justPressed = [false, false]
  run.joy.set(0, 0, 0)
  run.touches.clear()
}
export function lock(run) {
  if (run.touch || !run.scene.requestPointerLock) return
  try {
    run.scene.requestPointerLock()?.catch(() => {})
  } catch {}
}
export function press(run, code) {
  run.keys[code] = true
  if (code === 'Space' && run.dash <= 0) {
    run.extract = 0
    run.dash = 1.5
    run.step = 0.186
    run.dashDir.copy(run.move())
    if (run.dashDir.lengthSq() < 0.01) run.dashDir = dir(run.yaw + PI)
    run.invul = Math.max(0.31, run.invul)
    run.sound(176, 0.19, 0.12, 'triangle', 57)
    counter(run)
  }
  if (code === 'KeyQ') useMeal(run)
  if (code === 'KeyR') {
    run.extract = run.extract ? 0 : 1.75
    if (run.extract) run.sound(343, 0.17)
  }
  if (code === 'KeyE') run.collect(run.basket && run.state.levels[0] >= 10 ? 6 : 3.65, true)
  if (code === 'KeyJ' || code === 'KeyK') run.justPressed[code === 'KeyJ' ? 0 : 1] = true
}
export function aim(run, dx, dy, s = 0.0024) {
  run.yaw += dx * s * run.settings.mouse
  run.pitch = clamp(run.pitch - dy * s * run.settings.mouse, -1.22, 1.045)
}
export function event(run, e) {
  if (e.type === 'keyup') {
    run.keys[e.code] = false
    return
  }
  if (e.type === 'pointerlockchange') {
    if (!document.pointerLockElement && run.locked) {
      run.locked = false
      run.pause()
    } else run.locked = !!document.pointerLockElement
    return
  }
  const id = e.pointerId,
    x = e.clientX,
    y = e.clientY,
    t = run.touches.get(id)
  if (e.type === 'pointerdown') {
    if (e.target.closest('[data-do]')) return
    if (e.pointerType === 'touch') {
      if (e.target.dataset.key) {
        run.press(e.target.dataset.key)
        return
      }
      let hand = e.target.dataset.held
      let kind = hand !== undefined ? 'fire' : x < innerWidth * 0.45 ? 'move' : 'look'
      if (kind === 'fire') run.held[+hand] = run.justPressed[+hand] = true
      run.touches.set(id, { kind, x, y, h: +hand })
      e.target.setPointerCapture(id)
    } else {
      if (!document.pointerLockElement) run.lock()
      if (e.button === 0 || e.button === 2) run.held[e.button / 2] = run.justPressed[e.button / 2] = true
    }
  } else if (e.type === 'pointermove') {
    if (t) {
      if (t.kind === 'move') run.joy.set((x - t.x) / 48, 0, (y - t.y) / 48).clampLength(0, 1)
      else {
        run.aim(x - t.x, y - t.y, 0.0052)
        t.x = x
        t.y = y
      }
    } else if (e.pointerType === 'mouse') {
      if (e.buttons || document.pointerLockElement) run.aim(e.movementX, e.movementY)
      run.held = [!!(e.buttons & 1), !!(e.buttons & 2)]
    }
  } else if (t) {
    if (t.kind === 'move') run.joy.set(0, 0, 0)
    if (t.kind === 'fire') run.held[t.h] = false
    run.touches.delete(id)
  } else if (e.pointerType === 'mouse') {
    run.held = [!!(e.buttons & 1), !!(e.buttons & 2)]
  }
}
export function move(run) {
  const k = run.keys
  let f = +!!k.KeyW - !!k.KeyS - run.joy.z,
    s = +!!k.KeyD - !!k.KeyA + run.joy.x
  return dir(run.yaw)
    .multiplyScalar(f)
    .addScaledVector(dir(run.yaw + PI / 2), s)
    .clampLength(0, 1)
}
