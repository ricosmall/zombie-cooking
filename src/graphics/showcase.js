import * as T from 'three'
import { gear } from './props.js'
import { group, sun } from './primitives.js'

// Reuse one canvas across all shop tabs. The weapon is the same mesh as the held model.
export function showcase() {
  let renderer,
    host,
    drag,
    yaw = 0,
    zoom = 1
  const scene = new T.Scene(),
    root = group(scene),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30)
  scene.add(new T.HemisphereLight(0xfff5e4, 0xb1c7e7, 1.53))
  sun(scene, 0xffe6bd, -4, 5, 6, 2.27)
  sun(scene, 0x67dbe1, 3, 2, -5, 3.75)
  cam.position.set(0, 0.83, 5)
  cam.lookAt(0, 0, 0)
  function draw(next, t) {
    if (!renderer) {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
      const canvas = renderer.domElement
      canvas.onpointerdown = (e) => {
        drag = { x: e.clientX, at: yaw }
        canvas.setPointerCapture(e.pointerId)
      }
      canvas.onpointermove = (e) => {
        if (drag) yaw = drag.at + (e.clientX - drag.x) * 0.022
      }
      canvas.onlostpointercapture = () => {
        drag = null
      }
      renderer.setPixelRatio(Math.min(1.75, devicePixelRatio))
    }
    if (host !== next) {
      host = next
      drag = null
      const id = +host.dataset.id
      host.appendChild(renderer.domElement)
      const item = gear(id, +host.dataset.level)
      root.clear()
      // Measure in model space before parenting, or the previous preview's
      // rotation and scale leak into each subsequent bounding box.
      const bb = new T.Box3().setFromObject(item, true)
      item.position.sub(bb.getCenter(new T.Vector3()))
      root.add(item)
      yaw = id === 6 || id === 7 ? 1.14 : -0.46
      root.rotation.z = id === 4 || id === 3 || id === 2 || id === 8 || id === 1 ? -0.77 : 0.16
      zoom =
        (id === 6 || id === 7 ? 1.24 : id === 9 ? 0.96 : 1.11) /
        Math.max(...bb.getSize(new T.Vector3()).toArray())
    }
    const w = host.clientWidth,
      h = host.clientHeight
    if (!w || !h) return
    if (
      renderer.domElement.clientWidth !== w ||
      renderer.domElement.clientHeight !== h ||
      Math.abs(renderer.domElement.width - w * renderer.getPixelRatio()) > 1 ||
      Math.abs(renderer.domElement.height - h * renderer.getPixelRatio()) > 1
    ) {
      renderer.setSize(w, h, false)
    }
    cam.left = -w / h
    cam.right = w / h
    cam.updateProjectionMatrix()
    root.scale.setScalar(zoom * Math.min(1, w / h) * 1.61)
    root.rotation.y = yaw + 0.14 * Math.sin(t * 1.13)
    root.position.y = 0.028 * Math.sin(t * 2)
    renderer.render(scene, cam)
  }
  return draw
}
