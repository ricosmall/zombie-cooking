import { button } from './dom.js'
import { icon } from './icons.js'
import { tools } from '../game/catalog.js'
import { MAX_LEVEL, quote, affordable, perks, ranks, summary } from '../game/forge.js'
import { contracts, forecast } from '../game/orders.js'

export function workshop(state, slot, id, bonus) {
  const { hands, levels, day, contract } = state
  const lv = levels[id],
    q = quote(lv, id),
    equipped = hands.indexOf(id)
  const hand = slot ? '右' : '左'
  const jobs = contracts(day)
  const weather = forecast(day)
  const costLine = q
    ? ['coins', 'parts', 'seals']
        .map((k, j) =>
          q[k]
            ? `<span class="${state[k] < q[k] ? 'bad' : 'ok'}">${q[k]} ${['金币', '零件', '工印'][j]}</span>`
            : '',
        )
        .join('')
    : '<span class="amber">已达大师级</span>'
  return `<section class="forge">
 <div class="spread forgeTop"><h2>入夜整备</h2><div class="row"><b class="mint">${state.parts} 零件</b><b class="violet">${state.seals} 工印</b>${button('materials', '获取途径', 'mini')}</div></div>
 <div class="bench scroll">
  <div class="loadout">
   <div class="spread"><h3>双手装备</h3><small>选手位，再选道具</small></div>
   <div class="hands row">${hands.map((t, h) => button(`hand:${h}`, `${icon(t)}<span><small>${h ? '右' : '左'}手 · Lv.${levels[t]}</small><br>${tools[t][0]}</span>`, h === slot ? 'selected' : '')).join('')}</div>
   <div class="locker">${tools
     .map(([name], i) => {
       const placement = hands.indexOf(i),
         label = placement < 0 ? '' : placement ? '右 · ' : '左 · '
       return button(
         'inspect:' + i,
         `${icon(i)}<span>${name}<small>${label}${levels[i] ? 'Lv.' + levels[i] + ' / ' + MAX_LEVEL : '未购入'}</small></span>`,
         `${id === i ? 'selected' : ''} ${!levels[i] ? 'locked' : ''}`,
       )
     })
     .join('')}</div>
  </div>
  <div class="display">
    <div class="spread"><h3 class="amber">${tools[id][0]}</h3><small>${lv ? `Lv.${lv} / ${MAX_LEVEL}` : '未购入'}</small></div>
    <div id="model" data-id="${id}" data-level="${lv}"><small>拖动旋转</small></div>
    <div class="pips">${Array.from({ length: 10 }, (_, i) => `<i class="${lv > i ? 'filled' : ''}"></i>`).join('')}</div>
    <div class="specs">${tools[id][1]}<br><small>${summary(id, lv)}${q && lv ? `<br><span class="mint">下级 · ${summary(id, lv + 1)}</span>` : ''}</small></div>
    ${perks[id].map((text, i) => `<div class="ability ${lv >= ranks[i] ? 'ok' : 'muted'}"><b>${lv >= ranks[i] ? '✓' : '◇'} Lv.${ranks[i]}</b>${text}</div>`).join('')}
    <div class="priceLine">${costLine}</div>
    <div class="row purchase">
    ${lv ? button('equip:' + id, equipped === slot ? '已装备' : equipped !== -1 ? '交换双手' : '装到' + hand + '手', '', equipped === slot) : ''}
    ${q ? button('buy:' + id, lv ? '强化至 Lv.' + (lv + 1) : '购买并装到' + hand + '手', 'main', !affordable(state, q)) : ''}
    </div>
  </div>
  <div class="orders">
    <div class="spread"><h3>今晚的委托</h3><small>三选一</small></div>
    ${jobs
      .map((job, i) =>
        button(
          'order:' + i,
          `<div><div class="spread"><b>${job.name}</b><span>${contract === i ? '✓ 已接取' : '选择'}</span></div>
     <p>${job.action} × ${job.need}${job.depth ? ` · 深入 ${job.depth}m` : ''}</p><small>${job.coins} 金币　${job.parts} 零件　${job.seals} 工印</small></div>`,
          i === contract ? 'chosen' : '',
        ),
      )
      .join('')}
    <small><b class="mint">${weather.name}</b> · ${weather.tip}。达标后安全撤回才发奖。</small>
    <div class="nightTag">${day % 3 === 0 ? '今夜金瓜王出没 · 额外 1 工印' : '距金瓜王 ' + (3 - (day % 3)) + ' 夜'}</div>
  </div>
 </div>
 <footer class="spread"><div><button class="jumpOrder" data-do="jumpOrder" title="查看或更换委托">${jobs[contract].name} ↗</button>　${jobs[contract].action} × ${jobs[contract].need}
 <br><small>${hands.every((i) => i < 2) ? '采集搭配 · 避开精英' : '下一夜：' + bonus}</small></div>${button('go', `进入第 ${day} 夜　›`, 'main')}</footer>
 </section>`
}
