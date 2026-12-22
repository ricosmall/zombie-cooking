export const $ = (s) => document.querySelector(s)
export const ui = $('#ui'),
  modal = $('#modal'),
  hud = $('#hud')
let toastTimer
export function toast(text) {
  const e = $('#toast')
  e.textContent = text
  e.style.opacity = 1
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (e.style.opacity = 0), 2800)
}
export const button = (action, text, cls = '', disabled = false) =>
  `<button data-do="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`
export function dialog(label, heading, html) {
  modal.innerHTML = `<div class="dialog"><div class="cap">${label}</div><h2>${heading}</h2>${html}</div>`
}
