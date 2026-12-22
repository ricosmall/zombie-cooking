# 僵尸厨房 · 月光食堂

双击 [dist/僵尸厨房.html](dist/僵尸厨房.html)，用支持 WebGL 2 的浏览器离线游玩。只需这一个文件，不需要服务器、网络或 Node.js。[角色与音效预览.html](角色与音效预览.html) 是独立的对比预览，不参与游戏构建。

项目只在仓库根目录维护一套源码、依赖和测试。后续迭代直接修改 `src/` 并重新构建，旧版从 Git 历史查阅：[V2 模块化源码](https://github.com/ricosmall/zombie-cooking/commit/1cac52c098ffe97ee79cbf7cafe27ef506fbc857)、[V3 工坊与摊位改造](https://github.com/ricosmall/zombie-cooking/commit/1333aed8004ebc245c94514d060685427637dbbb)。

## 夜市玩法

- 入夜前点选手位、道具，拖动查看模型，再装备或强化。十件装备都有十级，4、7、10 级各有一项专长。冰薯喷筒减速，雷薯线圈连锁放电，薯饼圆盾震退并限时格挡。
- 每夜选择一项委托。普通委托奖励 1 工印，轮换的高阶委托奖励 2 工印，每三夜的金瓜王额外奖励 1 工印。只要能平安撤回，采集玩家不打首领也能攒齐材料。
- 靠近街道深处三处青色补给箱会自动开箱，回复 12 点体力并获得零件；紫光精英会远程攻击。第 4 夜起轮换菌雾、赤潮、雷雨和小雨。死亡时仅保留当夜一半食材，不保留当夜的零件或委托奖励。
- 料理台点选食材可在锅里预览，未尝过的风味仍须试吃。每售出 3 碗含顾客偏好食材的料理，额外获得 1 零件。
- 键鼠：WASD 移动，Shift 疾跑，鼠标转向，左右键或 J/K 使用对应装备，空格闪避，E 搜集或换优，R 撤回，P/Esc 暂停。触屏：左侧移动，右侧转向，点击屏幕按钮。

## 构建

安装 Node.js 20 或更高版本（推荐 22），在项目根目录执行：

```sh
npm ci
npm run build
```

首次安装需要访问 npm。依赖安装好后，运行 `npm run build` 就能离线重建 `dist/僵尸厨房.html`。不要直接打开 `src/index.html`，它是构建模板。

`scripts/build.mjs` 用 esbuild 从 `src/main.js` 解析 ES 模块与 CSS，内联 Three.js、游戏脚本、样式和授权声明。模型由代码生成，音效由 Web Audio 合成。若构建产生额外文件或未打包的依赖，脚本会报错。

## 改哪里

| 目录 | 负责内容 |
| --- | --- |
| `src/main.js` | 连接各模块，管理标题、白天、夜猎与暂停之间的切换和帧循环 |
| `src/game/` | `catalog.js` 道具及配方表；`forge.js` 强化曲线和专长；`orders.js` 委托、天气、奖励；`recipes.js` 食材和料理生成；`economy.js` 买卖、试吃、换装及结算；`save.js` 存档和偏好 |
| `src/hunt/` | `session.js` 单次夜猎、采集和丧尸行为；`input.js` 键鼠与触屏；`weapons.js` 攻击及弹道；`effects.js` 特效及布娃娃；`hud.js` 战斗界面 |
| `src/graphics/` | `world.js` 相机与渲染；`day.js` 帐篷；`night.js` 市场；`stall.js` 摊位；`kitchenware.js` 厨具与料理；`props.js` 手持装备与食材；`showcase.js` 工坊展示 |
| `src/characters/` | `customer.js` 顾客 A；`zombie.js` 丧尸 B；`shapes.js` 造型组件；`rig.js` 骨架与动作 |
| `src/audio/` | `bank.js` 样音合成；`mixer.js` 选版、分段、限幅与音量；`index.js` 音频上下文和界面提示音 |
| `src/ui/`、`src/styles/` | 菜单、料理台、装备工坊、事件、图标和分区样式 |

例如调整土豆锤数值，在 `src/game/catalog.js` 修改该行的伤害或冷却时间。要把某件道具从拟音 A 改成街机 B，在 `src/audio/mixer.js` 中调整传给 `Foley.render` 的版本号（1 为 A，2 为 B），并检查相应动作的分段时间。每次改完重新构建；直接编辑 `dist` 会在下一次构建时被覆盖。

## 存档兼容

进度保存在浏览器里，不在 HTML 文件内。夜猎中关闭页面会回到出发前。不同浏览器对 `file://` 的存储隔离方式不同，移动或改名可能让旧档不可见。升级前请备份旧文件，尽量沿用原浏览器、用户配置及文件路径（含文件名）。

- 优先续用 `moonlitKitchenV3` 中的工坊进度。仅有旧版 `moonlitKitchenSave3` 时，首次读取会保留原有七件装备的等级及顺序，为三件新装备补零并初始化工坊数据，写入当前存档。旧档不被改写。
- 清空当前存档不会再次导入旧进度，也不会清空 `moonlitKitchenPrefs3` 中的音量、灵敏度等偏好。
- 道具与食材的数组序号也是存档中的 ID。新增时应追加；改变既有 ID 或结构时需同时做存档迁移。

## 验证

```sh
npm test
npm run test:browser
```

`npm test` 先构建，再用 Node 内置测试器检查配方、试吃、经济、双手装备、结算、存档兼容、音频幅值和内联产物。无需浏览器。

`npm run test:browser` 需要本机安装 Chrome；非默认位置可设置环境变量 `CHROME_PATH` 指向 Chrome 或 Chromium 可执行文件。它会用临时浏览器配置断网加载构建产物，验证采集、撤回、试吃、销售与刷新续玩；另用第十夜结束的模拟 V2 存档验证迁移、委托、开箱、强化、新武器、首领和死亡结算。测试使用固定步进，长场景跳过中间帧的光栅化，不读写个人浏览器存档。
