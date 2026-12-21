# 僵尸厨房 V2 · 模块化源码

开发时修改 `src/`，交付时只需要 `dist/僵尸厨房_V2.html`。构建不会读取原版 HTML、预览页或其他项目文件。

## 构建

安装 Node.js 20 或更高版本（推荐 22），在有 `package.json` 的目录执行：

```sh
npm ci
npm run build
```

首次安装需要访问 npm。依赖安装好后，只需运行 `npm run build` 就能离线重建。双击生成的 HTML，用支持 WebGL 2 的浏览器打开，不需要服务器或网络。不要直接打开 `src/index.html`，它是构建模板。

`scripts/build.mjs` 用 esbuild 从 `src/main.js` 解析 ES 模块与 CSS，内联 Three.js、游戏脚本、样式和授权声明。模型由代码生成，音效由 Web Audio 合成。若构建产生额外文件或未打包的依赖，脚本会报错。

## 改哪里

| 目录 | 负责内容 |
| --- | --- |
| `src/main.js` | 连接各模块，管理标题、白天、夜猎与暂停之间的切换和帧循环 |
| `src/game/` | `catalog.js` 道具及配方表；`recipes.js` 食材和料理生成；`economy.js` 买卖、试吃、换装及结算；`save.js` 存档和偏好 |
| `src/hunt/` | `session.js` 单次夜猎、采集和丧尸行为；`input.js` 键鼠与触屏；`weapons.js` 攻击及弹道；`effects.js` 特效及布娃娃；`hud.js` 战斗界面 |
| `src/graphics/` | `world.js` 相机与渲染；`day.js` 帐篷；`night.js` 市场；`stall.js` 摊位；`props.js` 手持装备与食材 |
| `src/characters/` | `customer.js` 顾客 A；`zombie.js` 丧尸 B；`shapes.js` 造型组件；`rig.js` 骨架与动作 |
| `src/audio/` | `bank.js` 样音合成；`mixer.js` 选版、分段、限幅与音量；`index.js` 音频上下文和界面提示音 |
| `src/ui/`、`src/styles/` | 菜单、料理台、装备铺、事件、图标和分区样式 |

例如调整土豆锤数值，在 `src/game/catalog.js` 修改该行的伤害或冷却时间。要把某件道具从拟音 A 改成街机 B，在 `src/audio/mixer.js` 中调整传给 `Foley.render` 的版本号（1 为 A，2 为 B），并检查相应动作的分段时间。每次改完重新构建；直接编辑 `dist` 会在下一次构建时被覆盖。

保留了 `moonlitKitchenSave3` 和 `moonlitKitchenPrefs3`。道具与食材的数组序号也是存档中的 ID；新增时应追加，改变既有 ID 或结构时需同时做存档迁移。浏览器对 `file://` 本地存储的隔离方式不同，建议使用原浏览器和用户配置，保留旧文件及存档。

## 验证

```sh
npm test
npm run test:browser
```

`npm test` 先构建，再用 Node 内置测试器检查配方、试吃、经济、双手装备、结算、存档兼容、音频幅值和内联产物。无需浏览器。

`npm run test:browser` 需要本机安装 Chrome；非默认位置可设置环境变量 `CHROME_PATH` 指向 Chrome 或 Chromium 可执行文件。它会用临时浏览器配置断网加载构建产物，验证采集、撤回、试吃、销售与刷新续玩，不读写个人浏览器存档。
