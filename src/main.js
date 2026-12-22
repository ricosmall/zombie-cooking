import './styles/game.css'
import { createSaveStore } from './game/save.js'
import { settle } from './game/economy.js'
import { createAudio } from './audio/index.js'
import { createWorld } from './graphics/world.js'
import { Hunt } from './hunt/session.js'
import { $, modal, ui, hud, dialog, button } from './ui/dom.js'
import { titleMarkup, help, options, menu, pauseDialog, resultDialog } from './ui/menus.js'
import { createShop } from './ui/shop.js'
import { bindEvents } from './ui/events.js'
import { artReady } from './graphics/art.js'

const store = createSaveStore()
const { settings } = store
const audio = createAudio(settings)
let world
const time = { clock: 0, cookedAt: -5, servedAt: -5 }
const shop = createShop(store, audio, time)
let mode = 'title',
  session

function title() {
  shop.endCloseup()
  mode = 'title'
  modal.innerHTML = ''
  hud.hidden = true
  ui.innerHTML = titleMarkup(store.state, store.saved)
}
function pause() {
  if (mode !== 'hunt') return
  mode = 'paused'
  session.release()
  session.locked = false
  document.exitPointerLock?.()
  audio.stop()
  pauseDialog(store.state, session)
}
function resume() {
  mode = 'hunt'
  modal.innerHTML = ''
  session.lock()
}
function launch() {
  store.save()
  mode = 'hunt'
  modal.innerHTML = ''
  ui.innerHTML = ''
  hud.hidden = false
  $('#toast').style.opacity = 0
  audio.stop()
  session = new Hunt({
    state: store.state,
    world: world.alley,
    camera: world.camera,
    scene: world.scene,
    ctx: world.ctx,
    sound: audio.sound,
    play: audio.play,
    settings,
    pause,
    finish,
  })
  session.lock()
}
function finish(dead) {
  mode = 'day'
  hud.hidden = true
  session.dispose()
  document.exitPointerLock?.()
  audio.stop()
  const { got, lost, reward } = settle(store.state, session, dead)
  store.save()
  shop.show('kitchen')
  if (dead) audio.sound(206, 0.65, 0.2, 'triangle', 57)
  else audio.chime()
  resultDialog(store.state, session, dead, got, lost, reward)
  session = null
}

function closeDialog() {
  if (mode === 'paused') pauseDialog(store.state, session)
  else modal.innerHTML = ''
}
function action(raw) {
  audio.unlock()
  const [key, value] = raw.split(':')
  if (!['cook', 'sell', 'buy', 'pick', 'apply'].includes(key)) audio.sound(437, 0.06, 0.048)
  switch (key) {
    case 'title':
      return title()
    case 'start':
      mode = 'day'
      return shop.show(store.state.plays ? 'kitchen' : 'plan')
    case 'settings':
      return options(settings, mode, store.saved, store.available)
    case 'reset':
      return dialog(
        '不可撤销',
        '清空本机营业记录？',
        `<div class="actions">${button('close', '取消', 'main')}${button('wipe', '清空记录')}</div>`,
      )
    case 'wipe':
      store.reset()
      shop.reset()
      return title()
    case 'apply':
      Object.assign(settings, {
        volume: +$('#vol').value,
        mouse: +$('#sens').value,
        quality: +$('#quality').value,
        jolt: $('#shake').checked,
      })
      audio.volume()
      store.saveSettings()
      world.resize()
      return closeDialog()
    case 'close':
      return closeDialog()
    case 'help':
      return help()
    case 'menu':
      return menu(store.available)
    case 'pause':
      return pause()
    case 'resume':
      return resume()
    default:
      if (mode === 'day' && shop.handle(key, value)) launch()
  }
}

let last
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  time.clock += dt
  if (mode !== 'paused') {
    world.beginFrame(mode)
    if (mode === 'hunt') session.update(dt)
    if (mode === 'day') {
      shop.tick()
    }
    world.draw(mode, store.state, time)
  }
  requestAnimationFrame(frame)
}
artReady
  .then(() => {
    world = createWorld($('#scene'), $('#effects'), settings)
    bindEvents({ action, pause, resume, getMode: () => mode, getSession: () => session })
    title()
    last = performance.now()
    requestAnimationFrame(frame)
  })
  .catch((error) => {
    if ($('#ui p')) $('#ui p').textContent = '初始化失败，请用支持 WebGL 2 的新版浏览器重新打开。'
    console.error(error)
  })
