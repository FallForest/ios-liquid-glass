---
name: ios-liquid-glass
description: 近乎 1:1 还原 Apple iOS 26/27 的 Liquid Glass（液态玻璃）材质、系统动效与 iOS 界面规范（布局、组件、间距、字体、文案）。只要用户要做 iOS 风格界面、液态玻璃、玻璃拟态、Apple 风格浮动 Tab Bar / 工具栏 / 按钮 / 开关 / 滑块 / Sheet / 列表 / 设置页，或要做 iOS 动效（弹簧、按压回弹、形变 morph、玻璃融合分离、Tab Bar 收缩、橡皮筋回弹、带速度的手势衔接），就用这个 skill，不管目标是 Web（HTML/CSS/JS/React/Vue）、SwiftUI 还是 UIKit。Triggers: liquid glass, iOS 26, iOS 27, Apple glass effect, glassEffect, GlassEffectContainer, iOS spring animation, iOS HIG, 液态玻璃, 毛玻璃, iOS 动效, 苹果风格, 仿 iOS。
---

# iOS Liquid Glass 还原

目标：做出来的东西放在 iPhone 截图旁边，看不出是仿的。要做到这一点需要三层同时到位：

1. **骨架**：导航结构、布局、间距、组件选型符合 iOS 规范（[references/layout.md](references/layout.md)），具体控件与设置页按实战蓝图（[references/components.md](references/components.md)）像素级落地。
2. **材质**：折射、高光、自适应、层级、同心圆角（本文件六条原则 + [references/tokens.md](references/tokens.md)）。
3. **手感**：弹簧动效、按压反馈、文案和细节（[references/motion.md](references/motion.md)、[references/polish.md](references/polish.md)）。

只加个 `backdrop-filter: blur()` 不是液态玻璃；材质再像，骨架是安卓/网页式的也一眼假。

## 版本说明（先读）

- 规格以 **iOS 26（WWDC25 推出 Liquid Glass）** 为确定基线，SwiftUI/UIKit API 均为 iOS 26 公开 API。
- **iOS 27 的增量变化在 [references/ios27-delta.md](references/ios27-delta.md)**，每条标了 ✅已核实 / ⚠️推断 / ❓待查。默认按 iOS 27 外观做（默认 60% 平衡雾化扩散、0.75px 暗边、固定垂直 180° 上下 1px 克制镜面高光且左右零反光、滚动时顶部/底部统一渐进模糊边缘、透明度滑块）。用户要某个 ❓ 条目时：先联网查 Apple HIG（Materials、Motion）、developer.apple.com 文档和 WWDC26 session，再动手，并把结论回写进 `ios27-delta.md`。
- 标"≈"的数值是对系统截图/录屏的近似实测，不是 Apple 公布值；标 ⚠️ 的是经验值。像素级还原时用真机截图叠图校准，结果回写到 [references/tokens.md](references/tokens.md)。

## 工作流程

1. **判定平台**
   - SwiftUI / UIKit（iOS 26+）：**用系统 API，不要手搓材质**。系统玻璃自带折射、自适应、无障碍降级，手搓的一定更差。读 [references/swiftui.md](references/swiftui.md)。
   - 需要兼容 iOS 18 及以下的原生项目：读 swiftui.md 末尾的"降级"小节。
   - Web / 跨端（React、Vue、Electron、小程序 WebView 等）：读 [references/web.md](references/web.md)。**硬规则：把 [assets/liquid-glass.js](assets/liquid-glass.js) 和 [assets/liquid-glass.css](assets/liquid-glass.css) 原样复制进项目（如 `src/vendor/liquid-glass/`），不要自己重写引擎；要改就改 skill 的资产再复制。** [assets/demo.html](assets/demo.html) 是可运行的完整示例，[assets/lab.html](assets/lab.html) 是 5×5 材质测试台，[scripts/shoot.mjs](scripts/shoot.mjs) 是截图工具。**先跑 `lab.html` 截图确认引擎正常，做完再用 `shoot.mjs` 截自己的页面并按清单逐条对照。** 动手前先读 web.md 的「常见坑」（尤其是 sRGB 颜色空间、`@property` 注册、Chromium 判定、向内采样、button 重置、hidden 失效、深色下玻璃要比背景亮等）；用 Vue / React / Tailwind 的再读「框架集成」。另外照 polish.md §10 加上 Web 专项设置（viewport、安全区、去点击高亮等）。
2. **先定骨架，再上材质**：读 [references/layout.md](references/layout.md)，回答开头三个问题（导航层级、内容形态、主操作），选定导航模式和组件（§16 速查表），按 8pt 网格、安全区、边距排好布局。**会在宽窗口里用的（iPad、桌面 Web、Electron）先读 layout.md §15**，按宽度定两套形态：窄屏用 Tab Bar 和推入，宽屏用浮动侧栏和主从并排，内容居中或用网格铺开，不用收缩大标题。这一步在没有任何玻璃效果时就应该已经"像 iOS"。
3. **取设计参数、组件蓝图与可复制模板**：尺寸、圆角、颜色、字体、材质档位全部从 [references/tokens.md](references/tokens.md) 取，不要凭感觉定；写具体控件前先读 [references/components.md](references/components.md)，并**直接复制 [references/templates.md](references/templates.md) 中对应组件的可运行 HTML/CSS/JS 模板骨架与弹簧接线**（原地形变弹层、顶部居中胶囊、4 弹簧分段控件、可拖拽 Sheet、玻璃透镜开关/滑块、sticky 设置页），不要仅凭文字描述从头猜写。
4. **上材质**：只给控件层上玻璃（原则 4），按六条原则做。
5. **做动效**：所有动画用弹簧，参数从 [references/motion.md](references/motion.md) 取；直接复用 `LiquidGlass.createMorph` / `LiquidGlass.createPillTrack` 与 [references/templates.md](references/templates.md) 的完整接线模板。每个组件的标志性动效（Tab 液滴、开关透镜、菜单从按钮长出来、Sheet 从浮动卡片变全屏）都在里面有拆解。
6. **打磨细节与文案**：按 [references/polish.md](references/polish.md) 处理连续曲率圆角、按压态、滚动、时间数字格式、文案措辞、无障碍。
7. **按文末清单自检**，再跑一遍 polish.md §11 的"露馅"自查，最好与真机截图/录屏并排对比。

## 六条核心原则（材质）

1. **折射与色散为主，模糊为辅。** 液态玻璃的辨识度来自边缘的透镜折射与克制的棱镜色散：靠近边缘的背景被弯折、压缩并带轻微 RGB 色散，中心区域通透或轻度扩散（iOS 27 默认更雾）。Web 上用 SVG 三通道 `feDisplacementMap` 做边缘位移与色散（见 web.md），只加 blur 永远不像。
2. **镜面高光与 iOS 27 立体暗边沿边缘走。** 固定垂直 180° 顶底光源，由 `::before` 单独绘制 1px 锐利上下镜面高光环（`24%–76%` 侧边完全透明、左右零反光；引擎位图高光 `--lg-spec: 0` 避免双采样泛白）；iOS 27 内侧叠加 `0.75px` 暗边与克制上下内斜角形成真实玻璃厚度（深色下无外侧白光晕）。桌面悬停时随指针泛起柔和流光，按压时从触点泛起柔光。
3. **自适应背景与渐进滚动边缘。** 玻璃下面是亮色内容时偏亮、阴影更轻；下面是暗色内容时偏暗并提亮轮廓，文字/图标随之翻转。内容滚到顶部导航栏或底部 Tab Bar 下方时，用三层渐进模糊（`.lg-scroll-edge-top/bottom`）平滑融化而非硬色块横条。
4. **玻璃只属于"控件层"。** 玻璃用于浮在内容上方的导航与控件（Tab Bar、工具栏、浮动侧栏、按钮、开关拇指、Sheet、菜单、弹出框）。内容本身（列表、卡片、正文）不做玻璃，用实底。**玻璃上不叠玻璃**；玻璃上的选中态用浅色填充或 tint，不要再套一层玻璃。
5. **同心圆角与连续曲率。** 内层圆角 = 外层圆角 − 内边距；面板、卡片、Sheet、浮动侧栏大圆角使用连续曲率超椭圆（`.lg-squircle` / `corner-shape: squircle`），胶囊形（`9999px`）不使用 `corner-shape: squircle`。
6. **一切都是流体。** 所有状态变化都是可打断、带速度衔接的弹簧；相邻玻璃元素靠近时像水滴一样融合、分开时拉丝断开；形状之间是形变（morph）而不是淡入淡出。

## 不要做

- 不要把 blur 半径开到 20–40px 的"毛玻璃"；液态玻璃的 blur 很轻（见 tokens.md 材质档位），也不要把 SVG `stdDeviation` 除以 2 导致折射态比 CSS 降级稀薄一半。
- 不要用均匀 1px 白描边代替高光，也不要叠加位图 `specImg` + 粗 `::before` + 深色外侧白描边导致整圈泛白（必须保持 `--lg-spec: 0`、垂直 `180°` `1px` 上下边且 `24%–76%` 透明）。
- 不要用侧边栏/菜单蓝底蓝字矩形选中态、不要在桌面居中弹窗上保留移动端顶部灰色拖拽条、不要在按钮文案里硬编码 Unicode 箭头（`→`/`←`）或书名号引号。
- 不要用 `ease-in-out` / 固定时长 CSS 过渡做交互动画；用弹簧，且手势结束时把手指速度传给弹簧。
- 不要给内容层大面积上玻璃，不要玻璃套玻璃。
- 不要用 iOS 没有的组件：复选框、单选圆点、Toast/Snackbar、右下角 FAB、汉堡菜单、下划线 Tab 指示器、Material 涟漪（替代品见 layout.md §16）。
- 不要把手机布局直接放大到桌面：贴边灰侧栏、72px 图标栏、34pt 收缩大标题、左对齐的窄内容列、页码分页器都是网页后台的样子（layout.md §15）。
- 不要在导航栏或工具栏放深色模式按钮：外观默认跟随系统，覆盖选项只放在设置里（自动 / 浅色 / 深色）。
- 不要用 Tab Bar 放操作按钮；不要让导航栏/Tab Bar 带整条实底背景（iOS 26 起它们浮在内容上）。
- 原生 iOS 26+ 不要用 `.ultraThinMaterial` 或自绘背景去"模拟"液态玻璃；用 `.glassEffect()`。自定义 `.presentationBackground`、`toolbarBackground` 会把系统玻璃关掉，除非用户要求，不要加。
- 不要忽略无障碍：降低透明度、增强对比度、减弱动态效果都要有降级（web.md / swiftui.md / polish.md §8 都有写法）。

## 自检清单

**骨架**
- [ ] 导航模式选对了（Tab / Push / Sheet / Menu / Alert 各在该用的地方，layout.md §3）；返回按钮显示上一页标题，支持右滑返回。
- [ ] 内容铺满全屏在玻璃下滚动，首尾有足够内边距不被遮挡；安全区正确。
- [ ] 间距符合 8pt 网格，屏幕边距 16/20；组内紧、组间松。
- [ ] 列表用 inset grouped，行高 ≥ 44，分隔线从文字起点开始、最后一行不画，chevron 只用于推入。
- [ ] 每屏只有一个突出的主操作；所有点击区域 ≥ 44×44。
- [ ] 窄屏和宽屏各看一遍（layout.md §15）：窄屏是 Tab Bar 或推入，没有抽屉；宽屏是浮动侧栏，选中项用中性全圆角胶囊（`rounded-full`）配彩色图标，**收起侧栏后顶部正中浮现 `44px` 合并液态玻璃 Tab 胶囊（`[显示边栏] | 导航分段…`）**，同排工具栏玻璃控件严格 `44px` 等高；内容居中或用多卡网格（如 6 卡用 `2/3/6` 整除列数，无 `5+1` 孤儿），每栏一个标题。
- [ ] 设置页宽屏左栏 sticky 锚定（`top: 24px`），右栏顶部带分类摘要头卡（`56×56` 圆角图标 + Title 2 加粗 + 说明），透明度滑块带「透明 / 色调」重叠玻璃图标与 `60%` 默认刻度；桌面居中弹窗已隐藏移动端顶部拖拽条（`sm:hidden`）。
- [ ] 空状态和错误就地显示，不装进大卡片；没有组头和唯一子项同名的情况；图标语义对（设置 = 齿轮）。

**材质**
- [ ] `assets/lab.html`（浅色、深色、`?fallback=1`）截图验证通过，零位移对照与面板中心均无错位与色偏，无 pageerror。
- [ ] 放在**有文字、照片、高对比条纹**的背景上看（纯色/渐变背景上折射是看不出来的，测试背景不能只用渐变）。
- [ ] 默认 `--lg-opacity: 0.6` 平衡雾化扩散（工具栏 `~4.9px` / 浮层 `~6.0px`，`stdDeviation = blurPx` 1:1 对齐）；边缘有可见透镜弯折与克制 RGB 色散；`--lg-spec: 0` + 垂直 `180°` `1px` 上下高光（左右 `24%–76%` 零反光），带 `0.75px` 暗边与克制内斜角，深色下无外侧白光晕；大圆角面板已启用 `.lg-squircle`，顶部与底部浮动栏均使用 `.lg-scroll-edge-top` / `.lg-scroll-edge-bottom`。
- [ ] 宽屏侧栏（iPadOS/macOS 27）功能图标有彩色指示，不全部灰线框。
- [ ] 浅色与深色模式、亮背景与暗背景下都可读，文字对比度 ≥ 4.5:1（小号文字）。纯黑背景上能看清玻璃控件的轮廓；纯色背景上它不是"白圆片 + 投影"。
- [ ] 圆角同心、大圆角是连续曲率；控件尺寸、间距与 tokens.md 一致；菜单遵循 `UIMenu` 规范（左侧固定 `✓` 勾选列 + 行尾图标 + 内嵌高亮胶囊 + 按需顶部双列快捷头）；字体是 SF Pro / 苹方（Web：`-apple-system` 栈）。

**手感**
- [ ] 所有动画是弹簧，可中途打断并反向，不跳帧；拖动松手时速度连续；菜单/浮层使用单水滴原地液态形变 `LiquidGlass.createMorph` 从触发器长出（`.lg-popover` 固定 GPU `fallback` 防形变/切月闪烁、玻璃触发器直接挂 `.lg-glass` 防 Backdrop Root 闪跳、展开/收回单位和交叉淡入淡出且临界阻尼安静落定，禁止收尾 WAAPI `scale(0.95)` 跳变）。
- [ ] **展开与收回双向动画完整**：所有菜单/选择器分离 `open` 与 `mounted` 双标志并在 `morph.close()` 回调后卸载；Sheet 退场落定才卸载；侧边栏收起延迟 `visibility`；折叠区双向过渡；点外部 / `Escape` / 选中后均平滑收回触发器，绝不瞬间消失。
- [ ] 每次触碰都有即时按压反馈，移出控件松手不触发。
- [ ] 120Hz 设备上流畅（Web：只动画 `transform`/`opacity`，折射贴图只在尺寸变化时重建）。
- [ ] 文案符合 polish.md §7（"好"不是"确定"，用"你"，中英文间加空格，会再要求输入的按钮带"…"）。

**兼容与校准**
- [ ] 降低透明度 / 增强对比度 / 减弱动态效果 / 最大动态字体都验证过。
- [ ] polish.md §11 的"露馅"自查全部通过。
- [ ] 交互 E2E 无锁死：桌面点开详情后列表与图表滚轮正常；打开/关闭 Sheet 后无残留 `inert` 或 `body { position: fixed }`；跨断点缩放后交互正常。
- [ ] 和真机截图叠图对比过尺寸与位置；有偏差就校准并更新 tokens.md。
