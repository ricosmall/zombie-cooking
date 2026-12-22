import { button, dialog } from './dom.js'
import { stamp } from './icons.js'
import { inks, traits, ingredients } from '../game/catalog.js'
import { progress } from '../game/orders.js'

function loot(items) {
  return items
    .map((a) => `<span style="color:${inks[a.tier]}">${traits[a.trait]}${ingredients[a.id]}　</span>`)
    .join('')
}
export function pauseDialog(state, session) {
  dialog(
    `第 ${state.day} 夜　/　已暂停`,
    '喘口气',
    `<p>击杀 ${session.kills}　拾取 ${session.bag.length} / ${session.cap}</p>
 <p class="mint">${session.order.name} · ${progress(session).text}　零件 ${session.parts}</p>
 <div class="summary">${loot(session.bag) || '背包里还没有食材。'}</div>
 <div class="actions">${button('resume', '继续夜猎', 'main')}${button('help', '生存手册')}${button('settings', '设置')}</div>`,
  )
}
export function resultDialog(state, session, dead, got, lost, reward) {
  dialog(
    `第 ${state.plays} 夜　/　${Math.floor(session.time)} 秒　·　最远 ${Math.round(session.record)} 米`,
    dead ? '倒在了雨夜' : '平安回摊',
    `
 <p>击杀 ${session.kills}　·　带回 ${got.length} 份食材${session.bossKill ? '　·　金瓜王已击败' : ''}</p>
 <div class="summary"><b class="${reward.complete ? 'ok' : 'amber'}">${session.order.name} · ${dead ? '撤回失败' : reward.complete ? '委托完成' : '未达标'}</b>　${progress(session).text}
 <br>${dead ? '本次夜猎零件和工印未能带回。' : `合计　${reward.coins} 金币　<span class="mint">${reward.parts} 零件</span>　<span class="violet">${reward.seals} 工印</span>`}</div>
 ${dead ? `<p class="bad">急救队带你回来，遗失 ${lost} 份食材。下次出发前会恢复体力。</p>` : ''}
 <div class="summary">${loot(got) || '空手而归。靠近有光的蔬菜、蘑菇或击杀掉落物即可拾取。'}</div>
 ${button('kitchen', '开摊做菜　›', 'main')}`,
  )
}
export function titleMarkup(state, saved) {
  return `<section class="title"><div class="brand">${stamp} 月光食堂 <i></i> 南山市场</div>
 <h1>僵尸<b>厨房</b></h1>
 <p class="premise">夜里接委托，天亮开摊。今晚的菜自己抓。</p>
 <div class="actions">${button('start', saved ? `继续营业　›` : '开始营业　›', 'main')}${button('help', '生存手册')}${button('settings', '设置')}</div>
 <footer><span>${saved ? '第 ' + state.day + ' 夜　/　已记录 ' + Object.keys(state.known).length + ' 道菜　/　' + state.coins + ' 金币' : '第一人称生存　 /　 路边摊经营'}</span>
 <span><kbd>W A S D</kbd> 移动　 <kbd>鼠标</kbd> 视角　 <kbd>左 / 右键</kbd> 双手　 <kbd>R</kbd> 撤回</span></footer></section>`
}
export function help() {
  dialog(
    '月光食堂　/　生存手册',
    '从街头到餐桌',
    `
 <p><b class="amber">01　准备</b>　先选手位，再选道具、点装备。推荐藤编篮＋土豆锤起步，也可以双持武器。篮子和火把不能主动攻击。每夜可从三张委托中选一张。</p>
 <p><b class="amber">工坊</b>　补给箱、精英和好评可得零件；委托和首领可得工印。夜间奖励须安全撤回。第 4、7、10 级各解锁一项专长。</p>
 <p><b class="amber">02　夜猎</b>　WASD 移动，鼠标转向，按住左右键分别挥动双手。无法锁定鼠标时拖动视角，或用方向键转向、J / K 攻击。Shift 疾跑，空格闪避，E 搜集附近食材，R 撤回，P / Esc 暂停。触屏左滑移动、右滑瞄准。</p>
 <p>走近光点自动拾取。每深入 20 米或停留 25 秒，危险与稀有率上升。包满后用 E 换入稀有度更高的食材。每三夜出现一只金瓜王。撤回需站稳片刻，受伤会中断；倒下将丢失当夜一半收获。</p>
 <p><b class="amber">03　开摊</b>　两份食材煮一锅，先尝再卖。相同搭配的不同风味要分别试吃。每锅两碗，效果叠加到下一夜。坏菜不能卖，木质化部位不能吃。偏好食材多赚 50%。</p>
 ${button('close', '知道了', 'main')}`,
  )
}
export function options(settings, mode, saved, local) {
  dialog(
    '本机偏好',
    '游戏设置',
    `
 <label>音效音量<input id="vol" type="range" min="0" max="1" step=".02" value="${settings.volume}"></label>
 <label>视角灵敏度<input id="sens" type="range" min=".3" max="2.5" step=".1" value="${settings.mouse}"></label>
 <label>渲染精度<select id="quality">${[
   [1, '清晰'],
   [0.75, '均衡'],
   [0.52, '流畅'],
 ]
   .map(([v, n]) => `<option value="${v}" ${settings.quality === v ? 'selected' : ''}>${n}</option>`)
   .join('')}</select></label>
 <label>打击时视角震动<input id="shake" type="checkbox" ${settings.jolt ? 'checked' : ''}></label>
 <small>${local ? '自动保存营业进度。夜猎中关闭页面会回到出发前。' : '浏览器不允许存档，本局进度只能保留到关闭页面。'}</small>
 <div class="actions">${button('apply', '保存设置', 'main')}${button('close', '返回')}${mode === 'title' && saved ? button('reset', '清空存档', 'bare') : ''}</div>`,
  )
}
export function menu(local) {
  dialog(
    '月光食堂',
    '营业菜单',
    `<p>${local ? '已自动保存到此浏览器。' : '无法存档，刷新后进度将丢失。'}</p><div class="actions">${button('close', '继续', 'main')}${button('help', '生存手册')}${button('settings', '设置')}${button('title', '回到标题')}</div>`,
  )
}
