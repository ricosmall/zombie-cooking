import { tools } from '../game/catalog.js'
import { progress } from '../game/orders.js'
import { V } from '../graphics/primitives.js'
import { range, clamp } from './space.js'
const { min, floor, PI } = Math
export function drawHud(run, dt, dist) {
  const c = run.ctx,
    w = innerWidth,
    h = innerHeight,
    x = w / 2,
    y = h / 2,
    t = run.time,
    compact = w < 710 || h < 510
  c.save()
  c.shadowColor = '#010409'
  c.shadowBlur = 4
  const amber = '#ffbc53',
    cream = '#fff2dc',
    red = '#ff765b',
    small = compact ? 11 : 13
  function text(str, x, y, size = small, col = cream, align = 'center') {
    c.font = `bold ${size}px "Microsoft YaHei",sans-serif`
    c.textAlign = align
    c.fillStyle = col
    c.fillText(str, x, y)
  }
  function bar(x, y, w, v, col, h = 5) {
    c.fillStyle = '#071221b5'
    c.fillRect(x, y, w, h)
    c.fillStyle = col
    c.fillRect(x, y, w * clamp(v, 0, 1), h)
  }
  const screen = (p) => {
    let v = p.clone().project(run.camera)
    return v.z > 1 || v.z < 0 ? null : [x + v.x * x, y - v.y * y]
  }
  if (run.hurt > 0) {
    let g = c.createRadialGradient(x, y, h * 0.23, x, y, w * 0.66)
    g.addColorStop(0, '#a0000000')
    g.addColorStop(1, `rgba(255,31,0,${run.hurt * 1.6})`)
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.save()
    c.translate(x, y)
    c.rotate(Math.atan2(run.from.x, -run.from.z) - run.yaw)
    c.strokeStyle = red
    c.lineWidth = 4
    c.beginPath()
    c.arc(0, 0, min(y, x) * 0.48, -1.96, -1.18)
    c.stroke()
    c.restore()
  }
  if (run.flash > 0.25) {
    c.fillStyle = `rgba(255,160,46,${run.flash - 0.15})`
    c.fillRect(0, 0, w, h)
  }
  for (let a of run.enemies) {
    let v = screen(a.p.clone().add(V(0, a.size * 2.33, 0)))
    if (!v || a.boss) continue
    if (a.elite || a.hp < a.maxHp || a.wind > 0 || range(a.p, run.pos) < 9) {
      bar(v[0] - 31, v[1], 62, a.hp / a.maxHp, a.slow > 0 ? '#75ebff' : a.elite ? '#da8fff' : red)
      if (a.wind > 0) text('！', v[0], v[1] - 6, 23, red)
      else if (a.elite || a.slow > 0)
        text(a.slow > 0 ? '冰缓' : '精英', v[0], v[1] - 5, small, a.slow > 0 ? '#75ebff' : '#da8fff')
    }
  }
  for (let m of run.hitNums) {
    const v = screen(m.p)
    m.age += dt
    if (!v) continue
    c.globalAlpha = min(1, (0.75 - m.age) * 3)
    text(m.text, v[0] + 33, v[1] - m.age * 95, m.crit ? 24 : 18, m.crit ? amber : cream)
  }
  c.globalAlpha = 1
  run.hitNums = run.hitNums.filter((m) => m.age < 0.75)
  const margin = compact ? 13 : 28,
    top = compact ? 26 : 41
  text(
    `第 ${run.state.day} 夜　${String(floor(t / 60)).padStart(2, '0')}:${String(floor(t % 60)).padStart(2, '0')}`,
    margin,
    top,
    compact ? 14 : 20,
    cream,
    'left',
  )
  text(
    `深入 ${floor(dist)} m　危险 ${run.risk + 1} · ${run.weather.name}`,
    margin,
    top + 22,
    small,
    run.risk > 3 ? red : amber,
    'left',
  )
  if (!compact || w > 570) {
    c.save()
    c.beginPath()
    c.rect(x - min(w * 0.182, 195), 0, min(w * 0.364, 390), 60)
    c.clip()
    for (let i = -5; i <= 5; i++) {
      let n = Math.round((run.yaw * 4) / PI) + i,
        xx = x + ((n * PI) / 4 - run.yaw) * 103
      text(['北', '东北', '东', '东南', '南', '西南', '西', '西北'][((n % 8) + 8) % 8], xx, 26, 13)
      for (let j = 0; j < 6; j++) {
        c.fillStyle = '#ffffff9f'
        c.fillRect(xx + j * 13.48, 32, 1, j === 0 ? 9 : 4)
      }
    }
    c.restore()
    text('▲', x, 51, 12, amber)
  }
  const boss = run.boss
  const mission = progress(run)
  text(
    mission.complete ? '✓ 委托达成 · 撤回领奖' : mission.text,
    margin,
    top + 44,
    small,
    mission.complete ? '#a4ffc0' : cream,
    'left',
  )
  text(`零件 ${run.parts}　箱 ${run.opened}/3`, margin, top + 64, small, '#79e3da', 'left')
  const cache = run.caches.find((b) => !b.open)
  if (cache) {
    const p = cache.model.position
    let pos = screen(p.clone().add(V(0, 1.61, 0)))
    const distance = range(p, run.pos)
    if (pos && pos[0] > 46 && pos[0] < w - 46 && distance < 39) {
      const cx = pos[0],
        cy = Math.max(92, Math.min(pos[1] - 45, h * 0.28))
      c.fillStyle = '#071719cc'
      c.fillRect(cx - 46, cy - 16, 92, 22)
      text('补给箱 ' + Math.ceil(distance) + 'm', cx, cy, 12, '#90ffee')
      text('◆', cx, cy + 20, 12, '#61ebdf')
    }
  }
  if (run.guard > 0) text(`格挡 ${run.guard.toFixed(1)}s`, x, y - 42, 14, amber)
  if (boss && boss.hp > 0) {
    let width = min(330, w * 0.56)
    text('金 瓜 王', x, 69, 16, amber)
    bar(x - width / 2, 76, width, boss.hp / boss.maxHp, red, 7)
  }
  const gy = h - (run.touch ? 13 : margin)
  text(
    `＋ ${Math.ceil(run.hp)} / ${run.maxHp}`,
    margin,
    gy - 17,
    compact ? 15 : 22,
    run.hp < 32 ? red : cream,
    'left',
  )
  bar(margin, gy - 9, min(183, w * 0.245), run.hp / run.maxHp, run.hp < 32 ? red : '#b9df8a', 8)
  text(
    `食材 ${run.bag.length} / ${run.cap}　击杀 ${run.kills}`,
    w - margin,
    gy - 17,
    compact ? 12 : 17,
    cream,
    'right',
  )
  if (!run.touch)
    text(
      `空格 闪避${run.dash > 0 ? ' ' + run.dash.toFixed(1) + 's' : ''}　 R 撤回`,
      w - margin,
      gy + 4,
      small,
      amber,
      'right',
    )
  for (let j = 0; j < 2; j++) {
    let id = run.state.hands[j],
      side = j ? 1 : -1,
      bw = min(124, w * 0.17)
    if (w > 640 || !run.touch) {
      let hx = x + side * (bw / 2 + 7),
        hy = compact && w < 610 ? h - 79 : gy - 13
      text(`${j ? '右' : '左'} · ${tools[id][0]}`, hx, hy, small, id < 2 ? cream : amber)
      if (id >= 2) bar(hx - bw / 2, hy + 7, bw, 1 - run.cd[j] / run.stats[id].cd, amber, 3)
    }
    if (run.swing[j] > 0 && id >= 2 && id <= 4) {
      let a = run.swing[j]
      c.save()
      c.translate(x, y)
      c.scale(side, 1)
      c.rotate(a * 1.54 - 1)
      c.globalAlpha = 0.57 * a
      c.strokeStyle = '#ffe6a6'
      c.lineWidth = 6
      c.beginPath()
      c.ellipse(0, -h * 0.19, h * 0.39, h * 0.28, 0.13, 0.45, 2.36)
      c.stroke()
      c.restore()
    }
  }
  c.fillStyle = cream
  c.fillRect(x - 1.5, y - 1.5, 3, 3)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(x, y)
    c.rotate((i * PI) / 2 + (run.hit > 0 ? PI / 4 : 0))
    c.fillStyle = run.hit > 0 ? amber : cream
    c.fillRect(-1, -17, 2, run.hit > 0 ? 11 : 7)
    c.restore()
  }
  if (run.extract > 0) {
    text('正在撤回 · 再按一次取消', x, y + 59, 16, amber)
    bar(x - 91, y + 69, 182, 1 - run.extract / 1.75, amber)
  } else if (run.bag.length >= run.cap)
    text(
      run.touch ? '已满 · 拾取换优 / 撤回' : '已满 · E 换入更稀有食材 / R 撤回',
      x,
      y + 58,
      small,
      amber,
    )
  if (run.risk !== run.wave) {
    const rising = run.risk > run.wave
    run.wave = run.risk
    run.note(
      !rising
        ? '危险下降 · 正在接近食堂'
        : run.torch
          ? '危险升级 · 火把驱散距离缩短'
          : '危险升级 · 稀有食材几率提升',
      rising ? red : cream,
    )
  }
  if (t < 8 && !run.extract) {
    const onboarding = run.touch
      ? '左侧移动 · 右侧瞄准 · 靠近采集'
      : `WASD 移动　${document.pointerLockElement ? '鼠标' : '拖动'}转向　左右键攻击　靠近采集　R 撤回`
    const prompt = t < 3 && run.state.day % 3 === 0 ? '首领出现 · 金瓜王' : onboarding
    let span = (compact ? 11 : 15) * prompt.length + 8
    c.fillStyle = '#091013ac'
    c.fillRect(x - span / 2, h * 0.732 - 21, span, 32)
    text(prompt, x, h * 0.732, compact ? 11 : 15, amber)
  }
  run.feed.forEach((f, i) => {
    if (f.until > t) text(f.text, margin, top + 91 + i * 21, small, f.color, 'left')
  })
  for (let p of run.touches.values())
    if (p.kind === 'move') {
      c.strokeStyle = '#fff9'
      c.lineWidth = 2
      c.beginPath()
      c.arc(p.x, p.y, 46, 0, 2 * PI)
      c.stroke()
      c.fillStyle = '#fff7'
      c.beginPath()
      c.arc(p.x + run.joy.x * 42, p.y + run.joy.z * 42, 17, 0, 2 * PI)
      c.fill()
    }
  c.restore()
}
