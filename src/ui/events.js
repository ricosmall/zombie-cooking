import { $, modal } from './dom.js'
export function bindEvents({ action, pause, getMode, getSession, resume }) {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]')
    if (b && !b.disabled) action(b.dataset.do)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('blur', pause)
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (getMode() === 'hunt') {
      if (['KeyP', 'Escape'].includes(e.code)) pause()
      else getSession().press(e.code)
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      if (getMode() === 'paused' && $('[data-do=resume]')) resume()
      else if (modal.innerHTML) action('close')
      else if (getMode() === 'day') action('menu')
    }
  })
  for (const type of [
    'pointerdown',
    'pointerup',
    'pointercancel',
    'pointermove',
    'keyup',
    'pointerlockchange',
  ])
    document.addEventListener(type, (e) => {
      if (getMode() === 'hunt') getSession().event(e)
    })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
}
