import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import {
  V,
  group,
  mesh,
  texture,
  quad,
  bake,
  sign,
  box,
  rod,
  glow,
  orb,
  point,
  sun,
} from './primitives.js'
import { lantern, stall } from './stall.js'
import { mapOf } from './art.js'
import { plates } from '../slice/plates.js'
import { random } from '../slice/paint.js'
const { sin, PI } = Math

// A single 640×360 planar pass reflects the actual free camera,
// animated actors and stall lights. Rough stone breaks up the reflected image.
function paving(scene, renderer) {
  const stone = mapOf('stone')
  stone.wrapS = stone.wrapT = T.RepeatWrapping
  stone.repeat.set(4, 16)
  stone.anisotropy = 4
  const ground = mesh(
    scene,
    quad,
    new T.MeshPhongMaterial({
      map: stone,
      bumpMap: stone,
      bumpScale: 0.08,
      shininess: 22,
      specular: 0x638595,
    }),
    0,
    -0.003,
    -49,
    28,
    120,
    1,
  ).rotateX(-PI / 2)
  if (!renderer.extensions.has('EXT_color_buffer_float')) return () => {}
  const mirror = new Reflector(new T.PlaneGeometry(28, 120), {
    textureWidth: 640,
    textureHeight: 360,
    multisample: 0,
    shader: {
      uniforms: {
        ...Reflector.ReflectorShader.uniforms,
        stone: { value: null },
        time: { value: 0 },
      },
      vertexShader: `uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec2 tile;
        void main(){
          mirror=textureMatrix*vec4(position,1.);
          tile=uv*vec2(4.,16.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `uniform sampler2D stone,tDiffuse;
        uniform float time;
        varying vec4 mirror;
        varying vec2 tile;
        void main(){
          vec3 rock=texture2D(stone,tile).rgb;
          vec2 ripple=texture2D(stone,tile*vec2(1.3,7.)+vec2(0.,time*.03)).rg;
          vec2 distortion=(ripple-.035)*vec2(.19,.42)+(rock.rg-.035)*vec2(.1,.27);
          float water=smoothstep(.006,.059,rock.g);
          // Each patch has its own phase. Distort the reflected lights
          // across the leading rim of each raindrop rather than drawing dots.
          vec2 cell=tile*vec2(7.,7.5);
          float seed=fract(sin(dot(floor(cell),vec2(19.73,28.42)))*4312.);
          float age=fract(time*.84+seed);
          vec2 offset=fract(cell)-.5+.28*vec2(seed-.5,fract(seed*12.)-.5);
          float edge=abs(length(offset)-.32*age);
          float wave=(1.-smoothstep(.001,.022,edge))*water*(1.-age);
          vec3 reflection=texture2D(tDiffuse,mirror.xy/mirror.w+distortion+offset*wave*.28).rgb;
          gl_FragColor=vec4(rock*vec3(.37,.51,.72)+reflection*(.12+.45*water)+vec3(.04,.06,.08)*wave,1.);
          #include <colorspace_fragment>
        }`,
    },
  })
  mirror.rotation.x = -PI / 2
  mirror.position.set(0, 0, -49)
  mirror.material.uniforms.stone.value = stone
  scene.add(mirror)
  return (clock, quality) => {
    mirror.visible = quality >= 0.85
    ground.visible = !mirror.visible
    mirror.material.uniforms.time.value = clock
  }
}

// Extend the cloud banks around the whole street without repeating the moon.
function panorama(scene) {
  const map = texture(4096, 1460, (g, w, h) => {
    g.fillStyle = '#07152a'
    g.fillRect(0, 0, w, h)
    g.drawImage(plates.sky, 1408, 740)
    for (const side of [-1, 1]) {
      g.save()
      g.translate(2048 + side * 640, 740)
      g.scale(side, 1)
      for (let i = 0; i < 4; i++) {
        g.save()
        g.translate(352 * (i + (i % 2)), 0)
        g.scale(i % 2 ? -1 : 1, 1)
        if (side > 0) {
          g.translate(352, 0)
          g.scale(-1, 1)
        }
        g.drawImage(plates.sky, side > 0 ? 928 : 0, 0, 352, 720, 0, 0, 352, 720)
        g.restore()
      }
      g.restore()
    }
    const grad = g.createLinearGradient(0, 740, 0, 821)
    grad.addColorStop(0, '#07152a')
    grad.addColorStop(1, '#07152a00')
    g.fillStyle = grad
    g.fillRect(0, 740, w, 81)
    const rand = random(87)
    g.fillStyle = '#d0e6ff99'
    for (let i = 0; i < 1900; i++) g.fillRect(rand() * w, rand() * 761, rand() * 2, 1)
  })
  return mesh(
    scene,
    new T.CylinderGeometry(78, 78, 175, 96, 1, true),
    new T.MeshBasicMaterial({ map, fog: false, side: T.BackSide }),
    0,
    0,
    0,
    -1,
    1,
    1,
  )
}

function facade(side, block) {
  const names =
    side < 0
      ? ['青蔬行', '竹笼点心', '山货铺', '鲜果行', '蒸饺铺', '香料行']
      : ['南山菜铺', '一品鲜', '老街杂货', '山野香', '热汤铺', '茶叶行']
  const map = texture(1280, 720, (g) => {
    g.drawImage(plates.wall, 0, 0)
    g.textAlign = 'center'
    for (let i = 0; i < 3; i++) {
      const x = [228, 642, 1060][i]
      g.fillStyle = i === 1 ? '#471718' : '#0a2a2c'
      g.fillRect(x - 116, 375, 232, 50)
      g.fillStyle = '#ffd397'
      g.font = 'bold 41px serif'
      g.fillText(names[block * 3 + i].split('').join(' '), x, 416)
    }
    for (const x of [110, 327, 925]) {
      g.fillStyle = '#102823'
      g.fillRect(x, 480, 49, 56)
      g.fillStyle = '#e5c886'
      g.font = 'bold 16px serif'
      g.fillText(x === 327 ? '松茸' : '时蔬', x + 24, 510)
    }
    g.fillStyle = '#531518'
    g.fillRect(502, 434, 253, 54)
    g.font = 'bold 34px serif'
    g.fillStyle = '#ffe6ad'
    g.fillText('现  蒸  现  卖', 630, 474)
  })
  map.anisotropy = 4
  return new T.MeshBasicMaterial({ map })
}
function street(scene) {
  const trim = group(scene)
  for (const side of [-1, 1]) {
    const walls = [facade(side, 0), facade(side, 1)]
    const color = side < 0 ? 0x36ffed : 0xff4216
    for (let i = 0; i < 8; i++) {
      const z = 2 - i * 15
      mesh(scene, quad, walls[i % 2], side * 11.95, 4.2, z, 15.04, 8.44, 1).rotateY(
        (-side * PI) / 2,
      )
      box(trim, 0x131421, side * 12.3, 4, z, 0.58, 7.95, 15)
      for (const y of [4.04, 8.08]) {
        box(trim, 0x122238, side * 11.42, y, z, 1.47, 0.16, 15.08).rotation.z = side * 0.28
        box(trim, 0x4a4741, side * 10.73, y - 0.18, z, 0.11, 0.085, 15.1)
      }
      for (let k = -1; k <= 1; k++) {
        const at = z + 5 * k
        box(trim, 0x391820, side * 11.53, 1.94, at - 2.44, 0.26, 3.89, 0.24)
        box(trim, 0x875435, side * 11.49, 1.16, at, 0.86, 0.08, 4.77)
        if (side === 1 && at > -7 && at < 4) continue
        const lamp = group(scene, side * 10.94, 3.13, at - 1.93)
        lamp.scale.setScalar(1.38)
        if (side > 0) lantern(lamp, 0, 0, 0)
        else {
          orb(trim, 0x66ffe1, side * 10.94, 3.13, at - 1.93, 0.25, 0.35, 0.25, false)
          for (const d of [-1, 1])
            box(trim, 0x765139, side * 10.94, 3.13 + d * 0.32, at - 1.93, 0.28, 0.065, 0.29)
        }
        glow(lamp, color, 0, 0, 0, 2.1, 0.48)
      }
    }
    box(trim, 0x202936, side * 11.24, 0.063, -49, 1.24, 0.13, 118)
    for (let k = 0; k < 80; k++)
      box(trim, 0x56616a, side * 10.72, 0.108, 8.1 - k * 1.44, 0.22, 0.094, 1.41)
  }
  for (const z of [8.7, -106]) {
    const signDir = z > 0 ? -1 : 1
    mesh(
      scene,
      quad,
      new T.MeshBasicMaterial({ map: mapOf('alley') }),
      0,
      6.65,
      z,
      24,
      13.5,
      1,
    ).rotateY(signDir === 1 ? 0 : PI)
    for (let k = -5; k <= 5; k++)
      box(trim, 0x492421, k * 2, 0.69, z + signDir * 0.2, 0.22, 1.38, 0.22)
    for (const y of [0.3, 1.15]) box(trim, 0x8b4f27, 0, y, z + signDir * 0.2, 23, 0.13, 0.11)
    sign(
      scene,
      z > 0 ? '月光食堂' : '封锁区域',
      0,
      1.46,
      z + signDir * 0.39,
      3.25,
      0.79,
      '#ffedbb',
      '#822624',
      z > 0 ? PI : 0,
    )
  }
  for (let j = 0; j < 11; j++) {
    const z = -4 - j * 10
    const at = (i) =>
      V(i * 1.2 - 10.8, 6.45 - 1.65 * sin((i * PI) / 18), z + 0.35 * sin(i * 0.26 + j))
    for (let i = 0; i < 18; i++) {
      const a = at(i)
      rod(trim, 0x100f16, a, at(i + 1), 0.018)
      orb(trim, 0xffe7a0, a.x, a.y - 0.12, a.z, 0.069, 0.093, 0.069, false)
      if (i % 2) glow(scene, 0xff9e37, a.x, a.y - 0.12, a.z, 1.38, 0.64)
    }
    if (j % 2) {
      const s = j % 4 === 1 ? -1 : 1
      sign(
        scene,
        ['旧城市场', '温室大道', '孢子街区', '隔离农场', '南山尽头'][(j - 1) / 2],
        s * 10.71,
        5.39,
        z,
        0.88,
        3.51,
        '#ffe295',
        '#641b1c',
        -s * 0.48,
        true,
      )
    }
  }
  bake(trim)
}
export function nightScene(renderer) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x07152a)
  scene.fog = new T.FogExp2(0x23425a, 0.036)
  scene.add(new T.HemisphereLight(0xb4d9ff, 0xb97863, 1.13))
  sun(scene, 0x72dfff, -1, 2, -1, 1.6)
  sun(scene, 0xffd5ac, 0.25, 1, 1, 0.82)
  const sky = panorama(scene)
  const floor = paving(scene, renderer)
  street(scene)
  stall(scene)
  const rim = point(scene, 0xff6930, 3, 3, 3, 15, 7),
    key = point(scene, 0x32ebef, -3, 3, -2, 15, 10)
  const light = point(scene, 0xffe4ad, 0, 1, 0, 0, 10)
  const r = random(731),
    rainGeo = new T.BufferGeometry(),
    p = []
  for (let i = 0; i < 2250; i++) {
    const x = r() * 24 - 12,
      z = r() * 24 - 12,
      y = r() * 18
    p.push(x, y, z, x + 0.071, y + 0.32, z)
  }
  rainGeo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  const rain = new T.LineSegments(
    rainGeo,
    new T.LineBasicMaterial({
      color: 0xb3daff,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  )
  scene.add(rain)
  function update(camera, clock, quality) {
    sky.position.copy(camera.position)
    sky.position.y += 49
    rain.position.set(camera.position.x, -(clock * 8) % 11, camera.position.z)
    floor(clock, quality)
  }
  return { scene, rim, key, light, rain, update }
}
