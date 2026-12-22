import './slice.css'
import { cast } from './cast.js'
import { chase } from './hunt.js'
import { kitchen } from './kitchen.js'
import { clamp, rad, grad, rect } from './paint.js'
import { createAudio } from '../audio/index.js'
import { ready } from './plates.js'

const get = (id) => document.getElementById(id)
const canvas = document.querySelector('canvas')
const g = canvas.getContext('2d', { alpha: false })
const message = document.querySelector('output')
const settings = { volume: 0.45 }
const audio = createAudio(settings)
const actor = cast()
let alley, table
let scale,
  state,
  clock = 0,
  last = performance.now()
function resize() {
  const w = innerWidth,
    h = innerHeight
  const ratio = Math.min(2, devicePixelRatio, Math.sqrt(2600000 / (w * h)))
  canvas.width = w * ratio
  canvas.height = h * ratio
  scale = Math.min(
    canvas.width / 870,
    canvas.height / 810,
    Math.max(canvas.width / 1600, canvas.height / 900),
  )
}
resize()
addEventListener('resize', resize)

function stage(next) {
  state.stage = document.body.dataset.stage = next
  document.body.dataset.scene = state.night ? 'night' : 'kitchen'
  state.age = 0
}
function restart(night) {
  state = {
    night,
    pan: 0,
    direction: 0,
    lane: 0,
    target: 0,
    phase: 0,
    blow: 1,
    injury: 0,
    evade: 0,
    invincible: 0,
    hp: 4,
    life: 3,
    started: false,
    spicy: false,
  }
  stage(night ? 'hunt' : 'prep')
  get('night').classList.toggle('active', night)
  get('kitchen').classList.toggle('active', !night)
  audio.stop()
}
function hint(text, act, left = '', right = '') {
  const labels = { left, act, right, info: text, sound: settings.volume ? '音效 开' : '音效 关' }
  for (const [id, label] of Object.entries(labels)) {
    const el = get(id)
    if (el.textContent !== label) el.textContent = label
    el.hidden = !label
  }
}
function far(s) {
  return s.started && Math.abs(s.pan - s.target) > 0.34 && s.phase < 1.42
}
function controls() {
  const s = state
  const touch = matchMedia('(pointer:coarse)').matches
  const key = touch ? '' : ' · 空格'
  switch (s.stage) {
    case 'hunt': {
      const warning = s.phase >= 1.42 && s.phase < 2.1
      const chase = far(s)
      const title = warning
        ? '红光扑击！侧闪或抢先反击'
        : chase
          ? s.target < 0
            ? '它逃进了青灯菜市！'
            : '它逃进了赤灯猎场！'
          : s.blow < 0.39
            ? '命中！'
            : s.started
              ? `番茄王　${'◆'.repeat(s.hp)}　　体力　${'♥'.repeat(s.life)}`
              : '点击番茄王挥刀，红光时侧闪或反击'
      return hint(
        title,
        (warning ? '迎击' : chase ? '追上去' : '挥刀') + key,
        touch ? '‹ 左闪' : '‹ 左闪　A',
        touch ? '右闪 ›' : 'D　右闪 ›',
      )
    }
    case 'lost':
      return hint('差一点！红光亮起时试试侧闪', '再战一次')
    case 'catch':
      return hint('番茄心到手，趁热回去开火', '带回食堂　›')
    case 'prep':
      return hint('雨还没停。给夜班客人煮一碗热的。', '番茄心下锅' + key)
    case 'drop':
      return hint('', '')
    case 'garnish':
      return hint(
        '给这碗番茄面添一味',
        '',
        touch ? '溏心蛋' : 'A　溏心蛋',
        touch ? '炝辣椒' : 'D　炝辣椒',
      )
    case 'serve':
      return hint(s.spicy ? '炝辣番茄面' : '溏心番茄面', '趁热上菜' + key)
    case 'bite':
      return hint('', '')
    case 'done':
      return hint(
        s.spicy ? '“哈，辣得我手都暖了！”' : '“这一口，等了一整夜。”',
        '再猎一回',
        '',
        '再做一碗',
      )
  }
}
function action(which) {
  if (!state) return
  audio.unlock()
  const s = state
  if (which === 'hide') return document.body.classList.toggle('clean')
  if (which === 'sound') {
    settings.volume = settings.volume ? 0 : 0.45
    audio.volume()
    return
  }
  if (which === 'again') return restart(s.night)
  if (which === 'night' || which === 'kitchen') return restart(which === 'night')
  const dir = which === 'left' ? -1 : which === 'right' ? 1 : 0
  if (s.stage === 'hunt') {
    if (dir || far(s)) {
      s.direction = dir || s.target
      s.evade = s.direction
      s.invincible = 0.78
      audio.sound(274, 0.17, 0.15, 'triangle', 78)
      return
    }
    if (s.blow < 0.39) return
    const counter = s.phase >= 1.42 && s.phase < 2.1
    s.started = true
    s.blow = 0
    s.hp = Math.max(0, s.hp - (counter ? 2 : 1))
    audio.play(3, 'all', 0.86, counter ? 0.71 : 1.17)
    if (counter) {
      audio.chime()
      s.phase = 0
    }
    if (s.hp >= 2) {
      s.phase = 0
      s.target = s.hp === 3 ? -1 : 1
    }
    if (!s.hp) {
      stage('catch')
      audio.play(0)
    }
  } else if (s.stage === 'lost') restart(true)
  else if (s.stage === 'catch') restart(false)
  else if (s.stage === 'prep') {
    stage('drop')
    audio.sound(392, 0.41, 0.1, 'triangle', 147)
  } else if (s.stage === 'garnish') {
    s.spicy = dir === 1
    stage('serve')
    audio.play(7, 'all', 0.48, 1.24)
  } else if (s.stage === 'serve') {
    stage('bite')
    audio.sound(564, 0.38, 0.08, 'sine', 312)
  } else if (s.stage === 'done') restart(dir !== 1)
}
for (const button of document.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    action(button.id)
    button.blur()
  })
}
const keys = {
  Digit1: 'night',
  Digit2: 'kitchen',
  KeyH: 'hide',
  KeyR: 'again',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'act',
  Enter: 'act',
}
addEventListener('keydown', (e) => {
  if (
    !keys[e.code] ||
    e.repeat ||
    (e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter'))
  )
    return
  e.preventDefault()
  action(keys[e.code])
})
canvas.addEventListener('pointerdown', (e) => {
  if (!state) return
  if (e.clientY < 75 && document.body.classList.contains('clean')) return action('hide')
  const x = ((e.clientX / innerWidth - 0.5) * canvas.width) / scale + 800
  if (state.stage === 'garnish') return action(x < 800 ? 'left' : 'right')
  if (state.stage === 'hunt' && state.enemy && Math.abs(x - state.enemy.x) > state.enemy.s * 0.37)
    return action(x < 800 ? 'left' : 'right')
  action('act')
})

function simulate(dt) {
  const s = state
  s.age += dt
  s.blow += dt
  s.pan += (s.direction - s.pan) * (1 - Math.exp(-dt * 4))
  s.lane += (s.target - s.lane) * (1 - Math.exp(-dt * 6))
  s.evade *= Math.exp(-dt * 4)
  s.invincible = Math.max(0, s.invincible - dt)
  s.injury = Math.max(0, s.injury - dt * 2)
  if (s.stage === 'hunt' && s.started) {
    const old = s.phase
    s.phase += dt
    if (old < 1.42 && s.phase >= 1.42) audio.sound(168, 0.43, 0.13, 'sawtooth', 313)
    if (old < 2.1 && s.phase >= 2.1) {
      if (!s.invincible) {
        s.injury = 1
        audio.sound(172, 0.39, 0.19, 'sawtooth', 61)
        if (!--s.life) stage('lost')
      } else audio.chime()
    }
    if (s.phase >= 2.74) s.phase = 0
  }
  if (s.stage === 'drop') {
    if (s.age >= 0.98 && !s.sizzle) {
      audio.play(7)
      s.sizzle = true
    }
    if (s.age >= 2.35) stage('garnish')
  }
  if (s.stage === 'bite' && s.age > 4.05) {
    stage('done')
    audio.chime()
  }
}
function frame(now) {
  const dt = clamp((now - last) / 100) * 0.1
  last = now
  clock += dt
  simulate(dt)
  controls()
  g.setTransform(1, 0, 0, 1, 0, 0)
  rect(g, '#090e18', 0, 0, canvas.width, canvas.height)
  g.translate(canvas.width / 2, canvas.height / 2)
  g.scale(scale, scale)
  g.translate(-800, -450)
  g.lineCap = g.lineJoin = 'round'
  g.save()
  if (state.night) alley(g, state, clock, actor)
  else table(g, state, clock, actor)
  g.restore()
  rect(
    g,
    rad(g, 800, 426, 954, '#03051400', '#03051400', '#08061c27', '#02040bc4'),
    -200,
    -120,
    2000,
    1200,
  )
  if (canvas.height > scale * 940) {
    const shade = state.night ? '#090e18' : '#1a0d14'
    const h = canvas.height / scale / 2
    rect(g, grad(g, 0, -13, 0, 94, shade, shade + '00'), -200, 450 - h, 2000, h - 354)
    rect(g, grad(g, 0, 833, 0, 915, shade + '00', shade), -200, 833, 2000, h - 380)
  }
  message.hidden = true
  requestAnimationFrame(frame)
}
ready
  .then(() => {
    alley = chase()
    table = kitchen()
    restart(true)
    last = performance.now()
    requestAnimationFrame(frame)
  })
  .catch((error) => {
    message.textContent = '场景未能解码，请用新版浏览器重新打开。'
    console.error(error)
  })
