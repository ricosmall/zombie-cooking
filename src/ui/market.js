import { awards, bookings, meals, pairs, rank, signs, thresholds } from '../game/market.js'
import { tools, ingredients } from '../game/catalog.js'
import { contracts, forecast } from '../game/orders.js'
import { button } from './dom.js'
import { icon } from './icons.js'

function reputation(state) {
  const { stars } = state
  const level = rank(stars)
  const goal = thresholds[level + 1]
  return `<div class="fame"><div class="spread"><b>${signs[level]}</b><b class="amber">★ ${stars}${goal ? ` / ${goal}` : ''}</b></div>
    <div><i style="width:${goal ? (stars / goal) * 100 : 100}%"></i></div>
    <small>${goal ? `下一档 · ${awards[level + 1]}` : `金匾到手 · ${awards[level]}`}</small></div>`
}

export function departure(state, bonuses) {
  const { day, route, hands, contract, meal } = state
  const jobs = contracts(day),
    weather = forecast(day),
    list = bookings(day)
  const target = list[route]
  return `<section class="panel routes scroll">
  <div class="spread"><h3>明日预订</h3><small>可接两单</small></div>
  ${list
    .map((b) =>
      button(
        `track:${b.index}`,
        `
    <div class="spread"><b>${b.index ? '02' : '01'}　${b.name}</b><strong>${b.index ? '右' : '左'}街 ${-b.z} m</strong></div>
    <div class="row">${icon(b.i + 10)}${icon(b.j + 10)}<div><h3>${b.title}</h3><small>${b.recipe}</small></div></div>
    <div class="spread"><span>加 ${b.tip} 金　${'★'.repeat(b.stars)}</span><b>${route === b.index ? '✓ 导航中' : '改道 →'}</b></div>`,
        `ticket ${b.index ? 'hunt' : ''} ${route === b.index ? 'tracking' : ''}`,
      ),
    )
    .join('')}
  ${reputation(state)}</section>
  <div class="center"><div class="speech"><small>南山市场　/　${weather.name}</small><br>“明早想吃${target.title}！”</div>
    <div class="buff">守灯取单　›　平安回摊　›　交菜攒 ★</div></div>
  <section class="panel launch"><div class="spread"><h3>第 ${day} 夜</h3><small>${weather.name} · ${weather.tip}</small></div>
  <div class="brief"><b class="${route ? 'amber' : 'mint'}">${target.name} · 守圈 ${target.seconds} 秒</b>
    <p>${route ? `击败${target.j === 5 ? '金瓜王' : '目标菜怪'}取${ingredients[target.j]}。` : '沿路拾取发光食材。'}进入灯下光圈，守住后撤回。${hands.every((i) => i < 2) && route ? '当前无武器，建议换装。' : ''}</p></div>
  ${button('equip', `<div class="row">${hands.map((i) => icon(i) + tools[i][0]).join('　')}</div><small>换装 / 强化 ›</small>`, 'gearLink')}
  <small>随身 · ${meal ? `Q ${meals[meal].name}　` : ''}${bonuses}</small>
  <div class="spread"><b>顺路委托</b>${button('equip', '改委托 ›', 'mini bare')}</div>
  <small>${jobs[contract].action} × ${jobs[contract].need}${jobs[contract].depth ? ' · 深入 18m' : ''}　＋${jobs[contract].coins} 金</small>
  ${button('go', '开始夜猎　›', 'main')}</section>`
}

export function reservations(state) {
  if (!state.tickets.some(Boolean)) return ''
  return bookings(state.day - 1)
    .map((b) => {
      if (!state.tickets[b.index]) return ''
      const ready = pairs(state.bag, b).length
      return button(
        `auto:${b.index}`,
        `<div class="spread"><b>${b.title} · 预订</b><b>★${b.stars}</b></div>
      <small>${b.recipe}　＋${b.tip} 金</small>
      ${state.pot ? '' : `<div>${ready ? '一键配料 →' : '食材不足'}</div>`}`,
        'slip',
        !!state.pot || !ready,
      )
    })
    .join('')
}

export function packing() {
  return `<small>或留一碗作便当 · 下夜按 Q</small><div class="row lunch">
    ${meals
      .slice(1)
      .map((meal, i) =>
        button(`pack:${i + 1}`, `${meal.name}<small>${i ? '范围伤害 160' : '回血 40 + 冰缓'}</small>`),
      )
      .join('')}</div>`
}
