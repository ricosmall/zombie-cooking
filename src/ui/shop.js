import { tools } from '../game/catalog.js'
import { benefit } from '../game/recipes.js'
import { equip, buy, prepare, taste, sell, pack, deliver, guest } from '../game/economy.js'
import { bookings, pairs, heat, perfect, meals, signs, awards, rank } from '../game/market.js'
import { button, dialog, ui, hud, modal, toast, $ } from './dom.js'
import { dayMarkup } from './kitchen.js'

const tastingNotes = [
  '清爽鲜美，汤底刚好。',
  '鲜甜回甘，是招牌菜的味道。',
  '辣得冒烟，拳头也硬了。',
  '酸味不对劲，腿都软了。',
  '嘴唇发麻，下回可要看清食材。',
]

// Transient tab, hand and ingredient selections never enter the save file.
export function createShop(store, audio, time) {
  let tab = 'kitchen',
    slot = 1,
    focused = store.state.hands[1],
    selection = []
  function reset() {
    tab = 'kitchen'
    slot = 1
    focused = store.state.hands[1]
    selection = []
    endCloseup()
  }
  function endCloseup() {
    time.servedDish = null
    time.servedAt = time.cookedAt = -5
    ui.classList.remove('closeup')
  }
  function present(d, id) {
    // Economic actions have already committed. The pot may now be empty;
    // retain only the plated recipe and the customer who actually ordered it.
    time.servedAt = time.clock
    time.servedDish = { ...d }
    time.servedGuest = id
  }
  function show(which = tab) {
    const scroll = which === tab ? $('.scroll')?.scrollTop || 0 : 0
    tab = which
    time.tab = tab
    time.preview = selection.map((i) => store.state.bag[i].id)
    modal.innerHTML = ''
    hud.hidden = true
    ui.innerHTML = dayMarkup(store.state, tab, selection, slot, focused)
    ui.classList.toggle(
      'closeup',
      tab === 'kitchen' && (clockSinceCook() < 1.35 || !!time.servedDish),
    )
    $('.scroll').scrollTop = scroll
    time.heatStart = time.clock
  }
  const clockSinceCook = () => time.clock - time.cookedAt
  function tick() {
    if (
      ui.classList.contains('closeup') &&
      (time.servedDish ? time.clock - time.servedAt >= 2.42 : clockSinceCook() >= 1.35)
    )
      endCloseup()
    const needle = $('#needle')
    if (!needle) return
    const value = heat(time.clock - time.heatStart)
    needle.style.left = value * 100 + '%'
    const fire = $('[data-do="cook"]')
    const label = perfect(value)
      ? '开火 · 多一碗'
      : value < 0.4
        ? '慢炖 · 效果 +1'
        : '收汁 · 售价 +60%'
    if (fire.textContent !== label) fire.textContent = label
  }
  // Return true only when the user has actually confirmed departure.
  function handle(k, value) {
    endCloseup()
    if (k === 'skip') return
    const i = Number(value),
      state = store.state,
      d = state.pot
    switch (k) {
      case 'kitchen':
      case 'book':
      case 'plan':
        return show(k)
      case 'track':
        state.route = i
        break
      case 'auto':
        if (!state.tickets[i] || d) return
        selection = pairs(state.bag, bookings(state.day - 1)[i])
        return show()
      case 'hand':
        slot = i
        focused = state.hands[i]
        return show()
      case 'inspect':
        focused = i
        show()
        if (innerWidth <= 800) $('#model')?.parentElement.scrollIntoView({ block: 'nearest' })
        return
      case 'order':
        state.contract = i
        break
      case 'jumpOrder': {
        const board = $('.orders')
        board.scrollIntoView({ block: 'nearest' })
        board.classList.add('flash')
        setTimeout(() => board.classList.remove('flash'), 750)
        return
      }
      case 'materials':
        return dialog(
          '工坊手册',
          '怎么强化装备？',
          `<p><b class="amber">金币</b>　卖菜或完成委托。顾客点名食材可加价 50%。</p>
        <p><b class="mint">零件</b>　沿主街约 25 / 55 / 87 米处各有补给箱，靠近自动获得 1 / 2 / 3 个零件并恢复 12 体力。每个精英另给 2 个。白天每卖 3 碗合口味的菜得 1 个。</p>
        <p><b class="violet">工印</b>　每夜选择一张委托，达标后带回 1 或 2 枚。击败金瓜王额外获得 1 枚。夜里倒下会丢失本夜所有零件和工印。</p>
        <p>每件装备上限 10 级，4、7、10 级自动解锁专长，7 级起需要工印。</p>${button('close', '明白了', 'main')}`,
        )
      case 'equip':
        if (value === undefined) return show('equip')
        if (!equip(state, i, slot)) return
        if (i < 2) audio.play(i, 'all', 0.63)
        break
      case 'buy': {
        const lv = state.levels[i]
        if (!buy(state, i, slot)) return
        toast(
          lv ? `${tools[i][0]} 升至 Lv.${lv + 1}` : `${tools[i][0]} 已装入${slot ? '右' : '左'}手`,
        )
        audio.play(8, 'all', 0.81, 0.83)
        break
      }
      case 'go':
        if (d || selection.length || state.tickets.some(Boolean))
          return dialog(
            '夜猎准备',
            '食材箱可以留到明天',
            `<p>${state.tickets.some(Boolean) ? '未交付的预订将过期。' : ''}${d ? '锅里的剩菜过夜会倒掉。' : selection.length ? '已选食材会退回食材箱。' : ''}确认出发？</p><div class="actions">${button('kitchen', '继续做菜')}${button('confirm', '确认出发', 'main')}</div>`,
          )
        return true
      case 'confirm':
        selection = []
        state.pot = null
        return true
      case 'pick':
        audio.play(0, 'all', 0.39, 1.26)
        if (state.bag[i].trait === 5) {
          state.bag.splice(i, 1)
          selection = selection.map((j) => (j > i ? j - 1 : j))
          toast('木质纤维已回收')
          break
        }
        if (d) return
        if (selection.includes(i)) selection = selection.filter((j) => j !== i)
        else if (selection.length === 2) return toast('锅已满，点选中的食材撤下')
        else selection.push(i)
        return show()
      case 'clear':
        selection = []
        return show()
      case 'cook':
        if (!prepare(state, selection, heat(time.clock - time.heatStart))) return
        if (state.pot.left === 3) {
          toast('火候正好！多盛一碗')
          audio.chime()
        }
        selection = []
        time.cookedAt = time.clock
        audio.play(7)
        break
      case 'discard':
        state.pot = null
        break
      case 'pack':
        if (!pack(state, i)) return
        audio.play(0)
        toast(`打包${meals[i].name} · 下夜按 Q ${meals[i].text}`)
        break
      case 'deliver': {
        const before = rank(state.stars)
        const amount = deliver(state, i)
        if (!amount) return
        const level = rank(state.stars)
        present(d, guest(state))
        audio.chime()
        store.save()
        show()
        const receipt = `预订送达 · ＋${amount} 金币　口碑 ★ ${state.stars}`
        if (level === before) return toast(receipt)
        dialog(
          receipt,
          signs[level],
          `<p>${awards[level]}。</p>
          ${level === 3 ? `<p>你用 ${state.plays} 夜赢得了南山金匾！夜市常开，继续挑战御宴与全菜谱。</p>` : ''}
          ${button('close', '继续营业', 'main')}`,
        )
        $('.dialog').classList.add('promotion')
        return
      }
      case 'taste': {
        const result = taste(state)
        if (!result) return
        if (result.first) {
          store.save()
          show()
          dialog(
            '首次试吃　/　已写入菜谱',
            d.title,
            `<p>${tastingNotes[d.kind]}</p>
     <div class="summary">${benefit(d)}<br><small>下次夜猎生效。各项加成最多叠至 6 级，减益至 4 级。</small></div>${button('close', '记住了', 'main')}`,
          )
          audio.chime()
          return
        }
        toast('吃下 ' + d.title + ' · ' + benefit(d))
        break
      }
      case 'sell': {
        const oldParts = state.parts
        const diner = guest(state)
        const amount = sell(state)
        if (!amount) return
        present(d, diner)
        audio.play(8)
        toast(
          '已上菜　＋' + amount + ' 金币' + (state.parts > oldParts ? '　好评奖励 +1 零件' : ''),
        )
        break
      }
      default:
        return
    }
    store.save()
    show()
  }
  return { show, handle, reset, tick, endCloseup }
}
