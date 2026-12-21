import { tools, ingredients, tiers, inks, traits, customers } from '../game/catalog.js'
import { benefit, cook, effect } from '../game/recipes.js'
import { cost, price, isFav, guest, favorite } from '../game/economy.js'
import { icon, stamp } from './icons.js'
import { button } from './dom.js'
export function dayMarkup(state, tab, selection, slot) {
  const bonuses = () =>
    state.buffs
      .map((v, i) => (v ? effect(i, v) : ''))
      .filter(Boolean)
      .join('　') || '暂无加成'
  function item(a) {
    return `${icon(7 + a.id)}<span style="flex:1"><b style="color:${inks[a.tier]}">${ingredients[a.id]}</b><br><small>${tiers[a.tier]} · <span class="${a.trait >= 2 ? 'bad' : 'ok'}">${traits[a.trait]}</span></small></span>`
  }
  function kitchen() {
    let d = state.pot,
      known = d && state.known[d.key],
      chosen = selection.map((i) => state.bag[i]),
      preview = chosen.length === 2 ? cook(...chosen) : null
    return `<section class="panel"><div class="spread"><h3>食材箱</h3><small>${state.bag.length} 份</small></div>
 <div class="stock scroll">${state.bag.map((a, i) => button(`pick:${i}`, item(a) + (a.trait === 5 ? '<small>丢弃</small>' : selection.includes(i) ? '✓' : '+'), selection.includes(i) ? 'picked' : '', !!d && a.trait !== 5)).join('') || '<p class="muted">还没有食材。入夜去市场采集松茸、青菜，或击败植物丧尸。</p>'}</div>
 <small>${d ? '先处理锅里的菜。' : '点选两份食材下锅，再点一次可撤下。'}<br>木质化部位不可食用。</small></section>
 <div class="center"><div class="speech"><small>${customers[guest(state)]}　/　加价 50%</small><br>“有${ingredients[favorite(state)]}做的菜吗？”</div>
 <div class="buff"><span class="amber">下一夜　</span>${bonuses()}</div></div>
 <section class="panel">
 <div class="spread"><h3>${d ? '今日出品' : '双拼料理'}</h3><small>${d ? `还剩 ${d.left} 碗` : '每锅两碗'}</small></div>
 ${
   d
     ? `<div class="recipe">${known ? `<h2 class="amber">${d.title}</h2><p>${benefit(d)}</p>` : `<div class="unknown">？</div><b>未尝过的料理</b><p class="muted">先吃一碗，才知道好坏。</p>`}</div>
 <p>${ingredients[d.i]} ＋ ${ingredients[d.j]}</p><div class="line"></div>
 ${button('taste', known ? '自己吃一碗' : '试吃并记录', 'main')}
 ${button('sell', !known ? '试吃后可出售' : d.price ? `端给顾客 · ${price(state, d)} 金币` : '坏菜不可出售', '', !known || !d.price)}
 ${known && isFav(state, d) && d.price ? '<small class="ok">合客人口味，已计入加价。</small>' : ''}
 ${button('discard', '倒掉剩菜', 'bare')}`
     : `${[0, 1].map((i) => (chosen[i] ? button(`pick:${selection[i]}`, item(chosen[i]), 'slot') : `<div class="slot">＋　食材 ${i + 1}</div>`)).join('')}
 <div class="line"></div>
 <div class="recipe"><small>预计出品</small><h3 class="amber">${preview ? (state.known[preview.key] ? preview.title : '？　未知料理') : '等待选料'}</h3><small>${preview && state.known[preview.key] ? benefit(preview) : '试吃后记入菜谱，效果只持续一夜。'}</small></div>
 ${button('cook', '开火烹饪', 'main', !preview)}${selection.length ? button('clear', '撤下食材', 'bare') : ''}`
 }
 </section>`
  }
  function book() {
    const list = Object.values(state.known).reverse(),
      bases = new Set(list.map((d) => d.i * 10 + d.j))
    return `<section class="workshop"><div class="spread"><h2>试菜手记</h2><span>配方 ${bases.size} / 21　·　风味 ${list.length}</span></div>
 <small>首次试吃后才会记录。食材稀有度会提高售价和正面效果，以下为最近一次试吃的结果。</small>
 <div class="book scroll">${list.map((d) => `<div>${icon(d.i + 7)} ${icon(d.j + 7)}<h3 class="amber">${d.title}</h3>${ingredients[d.i]} ＋ ${ingredients[d.j]}<br><small>${benefit(d)}　·　${d.price ? d.price + ' 金币' : '不可出售'}</small></div>`).join('') || '<div>没有尝过的料理。<br>第一次开火时，所有配方都藏在问号后面。</div>'}</div>
 <div class="muted">累计售出 ${state.sales} 碗　·　击杀 ${state.slain}　·　讨伐金瓜王 ${state.boss} 次</div></section>`
  }
  function equip() {
    return `<section class="workshop"><div class="spread"><h2>入夜整备</h2><small>${state.day % 3 === 0 ? '<b class="bad">今夜金瓜王出没</b>' : '距金瓜王 ' + (3 - (state.day % 3)) + ' 夜'}　·　选中手位后装入装备</small></div>
 <div class="hands row">${state.hands.map((id, h) => button(`hand:${h}`, `${icon(id)}<span>${h ? '右' : '左'}手　${tools[id][0]}</span>`, slot === h ? 'selected' : '')).join('')}</div>
 <div class="shopgrid scroll">${tools
   .map(([name, desc, , dmg], i) => {
     const lv = state.levels[i],
       c = cost(lv, i),
       h = state.hands.indexOf(i)
     return `<div class="entry">${icon(i)}<div class="info"><h3>${name} ${dmg && lv ? `<small>Lv.${lv}</small>` : ''}</h3><small>${desc}${dmg ? ' · ' + Math.round(dmg * (1 + 0.36 * Math.max(0, lv - 1))) + ' 伤害' : ''}</small></div>
 ${lv ? button(`equip:${i}`, h === slot ? '已装备' : h !== -1 ? '换手' : '装备', h === slot ? 'amber' : '', h === slot) : ''}
 ${dmg && lv < 4 ? button(`buy:${i}`, `${lv ? '升级' : '购买'} ${c}`, state.coins >= c ? 'main' : '', state.coins < c) : ''}</div>`
   })
   .join('')}</div>
 <div class="spread"><small>${state.hands.every((id) => id < 2) ? '<b class="bad">采集搭配 · 无法攻击</b>' : '鼠标左右键 / J K 使用对应手的武器'}<br>下一夜：${bonuses()}</small>${button('go', `进入第 ${state.day} 夜　›`, 'main')}</div></section>`
  }
  return `<section class="screen">
 <header class="top"><div class="row">${stamp}<div><div class="cap">南山市场　/　月光食堂</div><h3 class="date">${state.plays ? `第 ${state.plays} 天 · 午市` : '开业前夕'}</h3></div></div>
 <div class="nav">${[
   ['kitchen', '料理台'],
   ['book', '菜谱'],
   ['equip', '装备铺'],
 ]
   .map(([k, t]) => button(k, t, tab === k ? 'active' : ''))
   .join('')}</div>
 <div class="row"><b class="amber">${state.coins} 金币</b>${button('menu', '菜单')}${tab !== 'equip' ? button('equip', '准备入夜', 'main') : ''}</div></header>
 <div class="content">${tab === 'kitchen' ? kitchen() : tab === 'book' ? book() : equip()}</div></section>`
}
