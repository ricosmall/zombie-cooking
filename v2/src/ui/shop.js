import { tools } from '../game/catalog.js'
import { benefit } from '../game/recipes.js'
import { equip, buy, prepare, taste, sell } from '../game/economy.js'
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
    slot = 0,
    selection = []
  function reset() {
    tab = 'kitchen'
    slot = 0
    selection = []
  }
  function show(which = tab) {
    const scroll = which === tab ? $('.scroll')?.scrollTop || 0 : 0
    tab = which
    modal.innerHTML = ''
    hud.hidden = true
    ui.innerHTML = dayMarkup(store.state, tab, selection, slot)
    $('.scroll').scrollTop = scroll
  }
  // Return true only when the user has actually confirmed departure.
  function handle(k, value) {
    const i = Number(value),
      state = store.state,
      d = state.pot
    switch (k) {
      case 'kitchen':
      case 'book':
        return show(k)
      case 'hand':
        slot = i
        return show()
      case 'equip':
        if (value === undefined) return show('equip')
        if (!equip(state, i, slot)) return
        if (i < 2) audio.play(i, 'all', 0.63)
        break
      case 'buy': {
        const lv = state.levels[i]
        if (!buy(state, i, slot)) return
        toast(lv ? `${tools[i][0]} 升至 Lv.${lv + 1}` : `${tools[i][0]} 已装入${slot ? '右' : '左'}手`)
        audio.play(8, 'all', 0.81, 0.83)
        break
      }
      case 'go':
        if (d || selection.length)
          return dialog(
            '夜猎准备',
            '食材箱可以留到明天',
            `<p>${d ? '锅里的剩菜过夜会倒掉。' : '已选食材会退回食材箱。'}确认出发？</p><div class="actions">${button('kitchen', '继续做菜')}${button('confirm', '确认出发', 'main')}</div>`,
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
        if (!prepare(state, selection)) return
        selection = []
        time.cookedAt = time.clock
        audio.play(7)
        break
      case 'discard':
        state.pot = null
        break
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
        const amount = sell(state)
        if (!amount) return
        time.servedAt = time.clock
        audio.play(8)
        toast('已上菜　＋' + amount + ' 金币')
        break
      }
      default:
        return
    }
    store.save()
    show()
  }
  return { show, handle, reset }
}
