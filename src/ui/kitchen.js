import { ingredients, tiers, inks, traits, customers } from '../game/catalog.js'
import { benefit, cook, effect } from '../game/recipes.js'
import { price, isFav, guest, favorite } from '../game/economy.js'
import { icon, stamp, bowl } from './icons.js'
import { workshop } from './workshop.js'
import { departure, reservations, packing } from './market.js'
import { bookings, matches, meals, rank, signs } from '../game/market.js'
import { button } from './dom.js'
export function dayMarkup(state, tab, selection, slot, focused) {
  const bonuses = () =>
    state.buffs
      .map((v, i) => (v ? effect(i, v) : ''))
      .filter(Boolean)
      .join('　') || '暂无加成'
  function item(a) {
    return `${icon(10 + a.id)}<span style="flex:1"><b style="color:${inks[a.tier]}">${ingredients[a.id]}</b><br><small>${tiers[a.tier]} · <span class="${a.trait >= 2 ? 'bad' : 'ok'}">${traits[a.trait]}</span></small></span>`
  }
  function kitchen() {
    let d = state.pot,
      known = d && state.known[d.key],
      chosen = selection.map((i) => state.bag[i]),
      preview = chosen.length === 2 ? cook(...chosen) : null
    const ticket =
      state.tickets.some(Boolean) &&
      bookings(state.day - 1).find((b) => state.tickets[b.index] && matches(b, d || preview))
    const tomorrow = bookings(state.day)[state.route]
    return `<section class="panel"><div class="spread"><h3>食材箱</h3><small>${state.bag.length} 份</small></div>
 ${reservations(state)}
 <div class="stock scroll">${state.bag.map((a, i) => button(`pick:${i}`, item(a) + (a.trait === 5 ? '<small>回收</small>' : selection.includes(i) ? '✓' : '+'), selection.includes(i) ? 'picked' : '', !!d && a.trait !== 5)).join('') || '<p class="muted">还没有食材。入夜去市场采集松茸、青菜，或击败植物丧尸。</p>'}</div>
 <small>${d ? '先处理锅里的菜。' : '点选两份食材下锅，再点一次可撤下。'}<br>投其所好 ${state.favorites % 3}/3 · 每 3 碗得 1 零件。</small></section>
 <div class="center"><div class="speech"><small>${customers[guest(state)]}　/　加价 50%</small><br>“有${ingredients[favorite(state)]}做的菜吗？”</div>
 ${button('skip', '跳过特写　›', 'skip')}
 <div class="buff"><span class="amber">下一夜　</span>${bonuses()}${state.meal ? ' · ' + meals[state.meal].name : ''}<br>
 <small>明日 ${tomorrow.title} · 可留 ${tomorrow.recipe}</small></div></div>
 <section class="panel">
 <div class="spread"><h3>${d ? '今日出品' : '双拼料理'}</h3><small>${d ? `还剩 ${d.left} 碗` : '每锅两碗'}</small></div>
 ${
   d
     ? `<div class="recipe">${known ? `<h2 class="amber">${d.title}</h2><p>${benefit(d)}</p>` : `<div class="unknown">？</div><b>未尝过的料理</b><p class="muted">先吃一碗，才知道好坏。</p>`}</div>
 <p>${ingredients[d.i]} ＋ ${ingredients[d.j]}　<small class="mint">${d.method || ''}</small></p><div class="line"></div>
 ${known && ticket ? button(`deliver:${ticket.index}`, `交预订 · ${d.price + ticket.tip} 金币　★${ticket.stars}`, 'main') : ''}
 ${button('taste', known ? '自己吃一碗' : '试吃并记录', known ? '' : 'main')}
 ${button('sell', !known ? '试吃后可出售' : d.price ? `卖散客 · ${price(state, d)} 金币` : '坏菜不可出售', known && !ticket ? 'main' : '', !known || !d.price)}
 ${known && isFav(state, d) && d.price ? '<small class="ok">合客人口味，已计入加价。</small>' : ''}
 ${known && d.price && !state.meal ? packing() : ''}
 ${button('discard', '倒掉剩菜', 'bare')}`
     : `${[0, 1].map((i) => (chosen[i] ? button(`pick:${selection[i]}`, item(chosen[i]), 'slot') : `<div class="slot">＋　食材 ${i + 1}</div>`)).join('')}
 <div class="line"></div>
 <div class="recipe"><small>${ticket ? '符合预订 · 交菜得 ★' + ticket.stars : '预计出品'}</small><h3 class="amber">${preview ? (state.known[preview.key] ? preview.title : '？　未知料理') : '等待选料'}</h3><small>${preview && !preview.price ? '含腐烂或有毒食材，不可出售！' : preview && state.known[preview.key] ? benefit(preview) : '试吃后记入菜谱，效果只持续一夜。'}</small></div>
 ${preview?.price ? '<div class="flame"><small class="spread"><b class="mint">效果↑</b><b class="amber">多一碗</b><b class="bad">售价↑</b></small><div><i id="needle"></i></div></div>' : ''}
 ${button('cook', '开火烹饪', 'main', !preview)}${selection.length ? button('clear', '撤下食材', 'bare') : ''}`
 }
 </section>`
  }
  function book() {
    const list = Object.values(state.known).reverse(),
      bases = new Set(list.map((d) => d.i * 10 + d.j))
    return `<section class="workshop"><div class="spread"><h2>试菜手记</h2><span>配方 ${bases.size} / 21　·　风味 ${list.length}</span></div>
 <small>首次试吃后才会记录。食材稀有度会提高售价和正面效果，以下为最近一次试吃的结果。</small>
 <div class="book scroll">${list.map((d) => `<div>${bowl(d)}<h3 class="amber">${d.title}</h3>${ingredients[d.i]} ＋ ${ingredients[d.j]}<br><small>${benefit(d)}　·　${d.price ? d.price + ' 金币' : '不可出售'}</small></div>`).join('') || '<div>没有尝过的料理。<br>第一次开火时，所有配方都藏在问号后面。</div>'}</div>
 <div class="muted">委托 ${state.completed}　·　最远 ${state.record} 米　·　售出 ${state.sales} 碗　·　击杀 ${state.slain}　·　讨伐金瓜王 ${state.boss} 次</div></section>`
  }
  return `<section class="screen">
 <header class="top"><div class="row">${stamp}<div><div class="cap">${signs[rank(state.stars)]} · ★ ${state.stars}</div><h3 class="date">${state.plays ? `第 ${state.plays} 天 · 午市` : '开业前夕'}</h3></div></div>
 <div class="nav">${[
   ['kitchen', '料理台'],
   ['book', '菜谱'],
   ['equip', '装备工坊'],
   ['plan', '夜猎地图'],
 ]
   .map(([k, t]) => button(k, t, tab === k ? 'active' : ''))
   .join('')}</div>
 <div class="row"><b class="amber">${state.coins} 金币</b>${button('menu', '菜单')}${tab !== 'plan' ? button('plan', '准备入夜', 'main') : ''}</div></header>
 <div class="content">${tab === 'kitchen' ? kitchen() : tab === 'book' ? book() : tab === 'plan' ? departure(state, bonuses()) : workshop(state, slot, focused, bonuses())}</div></section>`
}
