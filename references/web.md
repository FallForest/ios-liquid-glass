# Web 实现

复用 [../assets/liquid-glass.css](../assets/liquid-glass.css) 和 [../assets/liquid-glass.js](../assets/liquid-glass.js)（零依赖）。完整可运行示例见 [../assets/demo.html](../assets/demo.html)。

## 为什么不能只用 backdrop-filter

`backdrop-filter: blur()` 只能做出"毛玻璃"。液态玻璃的辨识度是**边缘透镜折射**：靠近边缘的背景被向内弯折压缩，中心几乎通透。做法：

1. **物理折射剖面**：用凸面 squircle 高度函数 `y = (1 - (1 - u)^4)^0.25` 配合斯涅尔定律（玻璃折射率 `n = 1.5`）算出边框带内的光线偏移曲线；同时按边缘法线与斜向光源夹角生成镜面高光贴图（`spec`）。位移只发生在边框带（`bezel`），中心保持 `128`（零位移）。
2. **SVG 三通道 RGB 色散滤镜链（`sRGB`）**：先用 `<feImage>` 放位移贴图（边框带斯涅尔折射 + 中心 `dx * 10 / dy * 10` 凸面弯月面微放大），对清晰的 `SourceGraphic` **先执行** 3 个 `<feDisplacementMap>` 按 `scaleR / scaleG / scaleB` 采样红/绿/蓝波长通道 → `feColorMatrix` + `feBlend(screen)` 合并色散 → `feColorMatrix(saturate)` 提饱和度 → **再执行**轻度 `feGaussianBlur`（不要先糊再折，否则边缘折弯会被雾化吞掉）。高光环由矢量 CSS `::before` 单独绘制，默认置 `--lg-spec: 0` 跳过位图 `specImg` 以免双采样泛白。`<filter>` 采用 24 项 LRU `filterPool` 复用并通过 `Image.decode()` 门控：冷首次打开在贴图解码完成前保留 CSS `backdrop-filter`（绝不出现不透明灰块），再次打开直接命中共用已解码 `<filter>`，从第 0 帧起呈现连续 `refract`。
3. 用 `backdrop-filter: url(#滤镜)` 把滤镜作用在元素背后的内容上（仅 Chromium 支持；非 Chromium 自动走 CSS `blur` 降级）。
4. 元素本身叠：悬停流光 + 按压泛光、表面光泽、极淡的 tint（深色模式额外叠一层白光提亮）、边缘高光环、iOS 27 的 `0.75px` **暗边与受光内斜角**、轻外阴影；大圆角面板加 `.lg-squircle`，导航栏/Tab Bar 下方用 `.lg-scroll-edge-top/bottom` 做三层渐进模糊。

`liquid-glass.js` 的 `LiquidGlass.mount(el)` 做第 1–3 步，并在元素尺寸/圆角/深浅色变化时用 rAF 合并重建贴图。CSS 变量控制外观，档位数值见 tokens.md。

## 用法

```html
<link rel="stylesheet" href="liquid-glass.css">
<script src="liquid-glass.js"></script>

<div class="lg-glass" data-lg="regular">
  <span>按钮</span>
</div>
<script>LiquidGlass.mountAll();</script>
```

`data-lg`：`regular`（默认，iOS 27 档位，`--lg-opacity` 默认 `0.6`）/ `regular-26`（iOS 26 档位）/ `clear`。
CSS 变量（可覆盖）：`--lg-opacity`（默认 `0.6`，0 清透 → 1 全着色）、`--lg-blur`（默认 `calc(0.8px + var(--lg-opacity) * 6.8px)`；`.lg-popover` 为 `calc(1.2px + var(--lg-opacity) * 8.0px)`）、`--lg-tint`、`--lg-refract`（折射峰值位移 px，JS 内 `scale = 2 × peak`）、`--lg-dispersion`（RGB 色散比例）、`--lg-bezel`（边框折射带宽度 px，默认自动，`.lg-popover` 为 `28`）、`--lg-saturate`（饱和度，默认 `1.8`）、`--lg-spec`（位图高光强度，默认 `0` 以免双采样泛白）、`--lg-rim-spec`（矢量垂直上下 `1px` 高光环强度，浅色 `0.78` / 深色 `0.48`）、`--lg-edge`（暗边颜色）、`--lg-glare`（按压泛光强度 0–1，由 JS 写入）、`--lg-hover`（指针悬停流光强度 0–1，由 JS 写入）、`--lg-radius`、`--lg-shadow`。
辅助工具类：`.lg-squircle`（面板/卡片/Sheet/侧栏专用连续曲率超椭圆）、`.lg-popover`（压在密集文字/表格上的浮层平衡扩散档位，60% 时 `blur 6.0px` / `alpha ~50%`）、`.lg-scroll-edge-top` / `.lg-scroll-edge-bottom`（三层渐进模糊滚动边缘）。

iOS 27 透明度滑块：
```js
document.documentElement.style.setProperty('--lg-opacity', t); // 0 清透 → 1 全着色
```
CSS 里 blur/tint/scale 都用 `calc()` 随 `--lg-opacity` 插值（见 css 文件顶部）。

## 交互

```html
<button class="lg-glass lg-pressable" data-lg="regular">收藏</button>
```
`lg-pressable`：按下放大 + 触点泛光 + 果冻拉伸，松开弹簧回弹（参数见 motion.md）。

## 弹簧与单水滴原地形变（createMorph）

```js
const s = LiquidGlass.spring({ value: 0, velocity: 0 }, { duration: 0.45, bounce: 0.25 });
s.to(1, { velocity: pointerVelocity / distance });   // 保留速度，可打断
s.on(v => el.style.transform = `translateX(${v * 200}px)`);
```
手势工具：`LiquidGlass.velocityTracker()`、`LiquidGlass.rubberband(x, d)`、`LiquidGlass.project(pos, vel, rate)`，用法见 motion.md。

菜单 / 弹出框 / 日期选择器从触发器长出时，直接用内置单水滴原地液态形变（Y 先行 + X 滞后 + 速度耦合束腰 + 触发器平滑接力与承接回弹）：
```js
const morph = LiquidGlass.createMorph(menuEl, {
  content: contentEl,   // 后半段 0.90→1 渐显；收起前半段先清空
  trigger: triggerEl,   // 1:1 覆盖起点，收起末段交叉淡入并轻回弹
});
morph.open(LiquidGlass.menuFrame(triggerEl));
// 收起：morph.close(() => { open = false; });
```
`SVG stdDeviation` 与 CSS 降级保持 `1:1`（`B = Math.max(0.2, blurPx)`，禁止除以 2），`filterPool`（24 项 LRU）+ `Image.decode()` 保证冷首次打开不闪不透明灰块、后续打开第 0 帧即连续 `refract`。

## 融合（goo）

相邻玻璃放进同一个 `.lg-container`，设置 `--lg-spacing`（融合距离）：
```html
<div class="lg-container" style="--lg-spacing: 24px">
  <div class="lg-glass lg-pressable"></div>
  <div class="lg-glass lg-pressable"></div>
</div>
```
实现：`mountAll` 在容器里插一层只含"形状"的克隆（`.lg-goo-layer`），对它用 `filter: url(#lg-goo)`（blur + alpha 阈值）连成一块；真正的玻璃元素仍各自做 backdrop 折射。容器需要 `position: relative`。**注意**：goo 滤镜和 backdrop 折射滤镜不能叠在同一个元素上（一个作用自身、一个作用背景），所以融合态下折射只保留在每个子元素中心，桥接处只有 tint + 高光。这是 Web 的已知局限。

## 滚动边缘（iOS 27 Scroll Edge Effect）

内容滚过顶部栏或底部 Tab Bar 时，不要用硬色块背景，而是在浮动栏下方叠一层三段渐进模糊（`.lg-scroll-edge-top` / `.lg-scroll-edge-bottom`），随 `scrollTop` 逐帧淡入：

```html
<div class="lg-scroll-edge-top" id="navEdge" style="position:absolute;inset:0 0 auto 0;height:116px;opacity:0"></div>
```
```js
scroller.addEventListener('scroll', () => {
  navEdge.style.opacity = Math.max(0, Math.min(1, scroller.scrollTop / 24)).toFixed(3);
}, { passive: true });
```

## 已知局限（必须知道）

1. 只有 **Chromium** 内核浏览器（Chrome、Edge、Arc、Electron 等）支持 `backdrop-filter: url(#svg滤镜)`；**Safari、Firefox 以及 iOS 上所有浏览器**（底层均为 WebKit）都不支持，全部自动走降级（更强的 `blur + saturate` + 高光 + tint）。**真机 iPhone 网页看不到折射，所以降级效果必须单独做好看。**
2. SVG 滤镜里的 `feImage` 位移贴图用 data-URI，元素特别大（>600px）时贴图按比例缩小再放大，边缘会略软。
3. `backdrop-filter` 在 `transform`/`opacity` < 1 的祖先上会失效或变成采样该祖先。玻璃元素的动画只用自身的 transform；不要给它的父级加 transform。
4. 融合桥接处没有真实折射（见上）。
5. 所有 ≈ 数值都要在目标背景上与真机截图校准。

## 框架集成（Vue / React / Svelte + Tailwind）

1. **引擎不要依赖自己加的 class。** Vue 的 `:class`、React 的 `className` 每次渲染都会整串改写 `class` 属性，引擎用 `classList.add` 加的标记在下一次重渲染时就没了，玻璃会悄悄从折射退回到普通 blur。引擎写入的状态要放在框架不管的地方：`data-*` 属性，或 `style` 上的 CSS 自定义属性。框架只 diff 自己绑定过的 style 属性，不会清掉引擎写的变量。CSS 选择器写 `[data-lg-refract]`，不要写 `.lg-refract`。
2. **挂载与卸载跟随组件生命周期**：
   - Vue：`onMounted` 挂载，`onBeforeUnmount` 卸载。
   - React：用 `useLayoutEffect` 挂载，并返回清理函数。
   - 路由视图和 Teleport/Portal 里的元素靠 MutationObserver 接住。不卸载的话，`<defs>` 里的 filter 会越积越多。
   - `<KeepAlive>` / 隐藏的 Tab 在不可见时尺寸为 0，重新激活（`onActivated`）后要 rebuild。
3. **Tailwind 工具类会覆盖玻璃属性**：
   - `shadow-*` 和 `ring-*` 都写 `box-shadow`，高光或暗边要是写在 box-shadow 里，会被整个替换掉。
   - `backdrop-blur-*` / `backdrop-saturate-*` 会覆盖 `backdrop-filter: url(#…)`。
   - 所以玻璃元素上不要用这几类工具类：高光和暗边画在 `::before` / `::after`，投影用 `--lg-shadow`。
   - Tailwind 4 用 `@utility` 定义玻璃，只暴露变量（`[--lg-tint:…]`）给模板去覆盖。
4. **全局样式会改到玻璃**：
   - `*:focus-visible { border-radius: … }` 会让圆角行在获得焦点的瞬间变方。焦点规则只设 outline，现代浏览器的 outline 会跟随元素自身的圆角。
   - `* { transition: all }`，或者 transition 里含 `transform`，会和弹簧抢同一个属性，造成抖动和滞后。弹簧驱动的元素不要带 transform 过渡。
5. **每帧的值不要放进响应式状态。** 按压量、拖动位置、弹簧值存在 Vue `ref` / React `state` 里，每帧都会触发一次组件渲染。在 rAF 里直接写 `el.style.transform`，只在手势结束时同步 `v-model` / `onChange`。
6. **抽屉、浮层不要放在带 transform 的祖先里**（见已知局限 3）。用 Teleport / Portal 挂到 body。
7. **接入示例（Vue / React）**：把 `assets/liquid-glass.js` 与 `liquid-glass.css` 原样复制到项目（如 `src/vendor/liquid-glass/`），`import './vendor/liquid-glass/liquid-glass.js'` 后从 `window.LiquidGlass` 取用。

Vue 3 自定义指令：
```js
// directives/glass.js
import '../vendor/liquid-glass/liquid-glass.js'

export const vGlass = {
  mounted(el) {
    const LG = window.LiquidGlass
    LG.mount(el)
    if (el.classList.contains('lg-pressable')) LG.bindPressable(el)
  },
  beforeUnmount(el) {
    window.LiquidGlass.unmount(el)
  },
}
```

React Hook：
```jsx
import { useLayoutEffect, useRef } from 'react'
import '../vendor/liquid-glass/liquid-glass.js'

export function useLiquidGlass({ pressable = false } = {}) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const LG = window.LiquidGlass
    if (!el || !LG) return
    LG.mount(el)
    if (pressable) LG.bindPressable(el)
    return () => LG.unmount(el)
  }, [pressable])
  return ref
}
```

## 常见坑（实测踩过，照做就不会再踩）

1. **位移贴图必须"向内采样"。** backdrop 输入只截到元素边框盒以内；贴图若让边缘像素去取盒外的背景，取到的是透明像素，结果是一圈黑边（小圆钮上最明显）。`buildMap` 里写的是 `128 − 法线 × 量`，自己改贴图时不要改回加号。
2. **`.lg-glass` 必须有尺寸。** 挂在 `<span>` 上默认 inline，宽高不生效，尺寸为 0：玻璃看不见，贴图也不生成。给它 `display:block` / `flex` / `grid`。
3. **`<button class="lg-glass">` 要先清掉浏览器默认样式**（`border:0; padding:0; background:none; color:inherit; font:inherit`）。默认 2px 外凸边框叠在 iOS 27 暗边上，看起来就是一圈黑环。liquid-glass.css 已用 `:where(button.lg-glass)` 做了重置（特异性 0，项目自己的 padding 能正常覆盖）。
4. **自己写了 `display` 的元素，`hidden` 属性会失效**：作者样式盖过浏览器的 `[hidden]{display:none}`，一加载就显示出来。liquid-glass.css 已加 `.lg-glass[hidden]{display:none!important}`；其他自定义容器同理补一条。
5. **小控件折射要减弱。** 直径 < 64 的圆钮把 `--lg-refract` 设到 ≈ 8–12。JS 已按短边 × 0.22 封顶，并按实际半径算 `bezel`。⚠️ 经验值
6. **顶部浮动按钮放在安全区下面**：`top: env(safe-area-inset-top)`（灵动岛机型 ≈ 62，按钮 44 高垂直居中在导航栏里）。贴着顶边放会压在状态栏和灵动岛上。在桌面上用手机框模拟时，env() 是 0，要手动按 62 算。
7. **开关拇指静止时是白色实心胶囊**，只在按下 / 拖动时放大并变成透明透镜（motion.md 开关拆解）。静止就做成透明玻璃，在绿色轨道上会看不清。
8. **Tab 选中液滴不是玻璃**：用浅色填充 `rgba(120,120,128,.16)`（深色 `.32`），不要再挂一层折射。玻璃叠玻璃会把下面的标签文字折出重影。
9. **动画加在玻璃元素自身。** 缩放 Tab Bar 时 transform 写在 `.lg-glass` 本身，不要写在它的外层容器上（见已知局限 3）。
10. **验证折射要放在有细节的背景上，并看真实浏览器。** 纯色或渐变上折射完全看不出来，会误以为没生效；验证时放条纹、文字、照片。另外无头浏览器加 `--disable-gpu` 截图时 SVG backdrop 滤镜可能不生效或与 GPU 渲染不同 ⚠️，截图里没有折射不一定是代码错，要在开着 GPU 的 Chrome / Safari 里确认。本地起静态服务（`python -m http.server`，`file://` 下 feImage 的 data-URI 有时被拦），截图用 `--headless=new --screenshot --virtual-time-budget=6000`，深色模式加 `--force-dark-mode --blink-settings=preferredColorScheme=0`。

11. **藏在屏外的抽屉和面板会漏出阴影。** `translateX(-100%)` 只把盒子移出去，32px 模糊的投影还有一截留在屏幕边缘，成了一条灰带。关闭态要同时去掉阴影，或者在过渡结束后设 `visibility: hidden`（这样也不会被 Tab 键聚焦到）。
12. **手机宽度要用真实视口测。** Windows 上 headless Chrome 的窗口有最小宽度（≈ 500 ⚠️），`--window-size=402,874` 实际可能按更宽的宽度排版再截掉右边，看起来像"横向溢出"，导航栏右侧按钮也不见了。改用 Playwright 的 `viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true`（或 CDP `Emulation.setDeviceMetricsOverride`），并断言 `document.documentElement.scrollWidth <= innerWidth`。截图里右侧被裁，先排查截图方式，再去改布局。
13. **深色模式下玻璃要比背景亮。** 纯黑页面上，tint 接近黑、高光又弱的玻璃圆钮会变成看不见的黑圈。深色 tint 用白色 ≈ 8–14%（不是黑色），高光边 α ≥ .25；在纯黑背景上截图，确认能看清轮廓。
14. **纯色背景上看不到折射，这是正常的。** 没有内容滚到玻璃下面时，玻璃只剩 tint、高光和阴影。这时要靠高光边和轻微 tint 让它可读，不要加大阴影，否则它就成了"白圆片 + 投影"。要让折射显现，就让内容真的在玻璃下面滚动（layout.md §1），或让背景延伸到侧栏下面（§15）。
15. **Windows 字体与字重。** `-apple-system` 在 Windows 上会落到 Segoe UI / 微软雅黑。雅黑只有 Light、Regular、Bold 三档：500 落到 Regular，600 和 700 都落到 Bold，所以 Semibold 处的中文会明显偏粗，34pt 大标题也会很重。字体栈见 polish.md §10。Windows 上（`navigator.userAgentData?.platform === 'Windows'` 时给 html 加 class），中文的 600 改用 Regular，靠颜色拉开层级 ⚠️。
16. **全局焦点规则会画出"大蓝框"。** `*:focus-visible { outline: 3px … }` 在 Chrome 里会命中带 `tabindex` 的滚动容器、程序 `focus()` 过的面板、以及鼠标点击后又按了键的元素，于是整块列表或详情栏外面套一圈蓝框，一眼就是网页。焦点环只给控件、用细 outline 跟随圆角；输入框聚焦用底色变化，不用 `focus:ring-*`；容器一律 `outline: none`。写法见 polish.md §10。
17. **横向滚动卡片行（App Store 式）三件事：**
    - 等宽：卡片用同一宽度。`flex` + `w-[146px] min-w-fit` 会让数字长的卡变宽、整行参差。用 `grid grid-flow-col auto-cols-fr w-max`，所有列取最宽卡的宽度（再给 `min-w`）。
    - 边距：`snap-start` 要配 `scroll-padding-inline` 等于屏幕边距（16/20），否则吸附后首卡贴边。行尾留出与边距相同的空白，不用 `w-1` 占位块。
    - 不裁切：`overflow-x: auto` 会把 `overflow-y` 也变成裁切，卡片的圆角抗锯齿、阴影、按压放大会被切掉。滚动容器上下各留 ≈ 4–8 的 padding（或负 margin 抵回去）。
18. **`color-interpolation-filters` 必须是 `sRGB`（不要写 `linearRGB`）**：在 Chrome 实测中，`sRGB` 下 `128` 才是零位移；`linearRGB` 会把 `128` 偏置成 ≈ 0.216，导致整面玻璃发生整体错位与非线性扭曲（2026-12 双框对比实测确认）。
19. **未注册的自定义属性 `calc(...)` 用 `parseFloat` 会得到 `NaN`**：`getComputedStyle(el).getPropertyValue('--lg-refract')` 对未注册属性会返回 `"calc(18 - 0 * 10)"` 原串，导致档位与透明度滑块完全失效。必须用 `@property` 注册数值型变量（`liquid-glass.css` 已注册 `--lg-opacity`、`--lg-refract`、`--lg-blur`）。
20. **不要仅用 `CSS.supports('backdrop-filter', 'url(#x)')` 判断折射**：Safari/iOS WebKit 等非 Chromium 浏览器可能对其返回 `true`，但写入 inline `url()` 后渲染无效并会覆盖 CSS `blur()` 兜底，导致玻璃变成完全透明。必须先判定为 Chromium（并排除 iOS 上的 `CriOS`/`FxiOS`/`EdgiOS`）再启用折射。
21. **`corner-shape: squircle` 仅用于面板/卡片/Sheet/侧栏，绝不用于 `9999px` 胶囊**。给超大圆角胶囊加 `corner-shape: squircle` 会让圆弧往外顶成近方形；技能已提供 `.lg-squircle`，只挂在大圆角矩形表面上。
22. **禁止双轨玻璃变量覆盖**：业务项目接入 `liquid-glass.js` 时，不得保留旧的极低 `frost`（如 `1.8px`）或极低 `alpha`（如 `0.10`）去覆盖 `liquid-glass.css` 的校准值，否则浮在文字上方时会直接透出底层文字、干扰阅读。
23. **响应式弹层/Sheet 必须加断点守卫**：仅窄屏显示的 `lg:hidden` Sheet，其 `inert`、滚动锁（`body { position: fixed }`）、`Escape` 拦截与焦点捕获**必须用 `matchMedia` 绑定同一个断点**（如 `(max-width: 1023px)`）。桌面端打开详情走分栏而非 Sheet；若未守卫断点，`inert` 与滚动锁会把整页桌面端的滚轮与点击全部锁死。跨断点缩放窗口时，还需在解除 `inert` 后迁移图表等子实例到当前可见容器。
24. **外层与子页不要重复叠加底部 Tab Bar 留白**：壳层 `App` 的滚动画布只在窄屏加底部 Tab Bar 安全区留白（如 Tailwind `max-md:pb-[...]`），子页浮动胶囊（如 `PaginationBar`）不要再在窄屏二次把列表和自身高度叠加垫高，桌面端更不能平白裁掉 99px 底部高度。
25. **动态挂载的形变弹层（`.lg-popover` / DatePicker / Select / Sheet）不要挂 10-primitive SVG 折射滤镜**：`buildMaps()` 的同步 canvas 像素循环 + PNG `toDataURL()` 编码会卡死点击首帧，且每帧缩放/位移会强制 Chromium 重复光栅化 SVG 滤镜。高透明/高模糊的弹层与 Sheet 直接走 GPU 合成的 CSS `backdrop-filter: blur() saturate(1.8)`（保留 `::before` 高光环、`::after` 暗边与 `.lg-squircle`），把 SVG 折射留给常驻悬浮栏/胶囊。
26. **禁止在动画循环中逐帧改写 `border-radius`、CSS 自定义属性或全屏 `filter: brightness()`**：在 `corner-shape: squircle` + `backdrop-filter` 元素上逐帧写 `border-radius` 会打断 GPU 合成、触发每帧超椭圆裁剪重建；在整页 `#app` 上逐帧写 `filter: brightness()` 会导致全屏重绘暴跌至 `<30fps`（暗化应完全交给独立 scrim 层的 `opacity`）。
27. **SVG 折射/高光贴图的 SDF 必须与 CSS `corner-shape: squircle` 同步**：`buildMaps()` 若对 `.lg-squircle`（`superellipse(2)`，即 `L4` 曲线）仍用圆形 `L2` SDF 计算，高光环 `spec` 会向内缩 `≈0.134×r`（3–5px），在圆角处形成一条刺眼的弧线重影；`liquid-glass.js` 已通过读取 `getComputedStyle(el).cornerShape` 自动切换 `L4` SDF 与法线。同时所有位于 `.lg-squircle` 内的绝对定位遮罩层（如 `.qm-sheet-veil`、`::before`/`::after`）必须配 `corner-shape: inherit;`。

## 验证闭环（必跑）

改完样式或布局后，用 [../assets/lab.html](../assets/lab.html) 与 [../scripts/shoot.mjs](../scripts/shoot.mjs) 做可视化与交互回归（在已装 Playwright 的项目目录下执行）：

```bash
# 1. 启动静态服务（指向 skill 的 assets/）
python -m http.server 8765 --directory <skill>/assets

# 2. 材质测试台（浅色 / 深色 / 强制降级）
node <skill>/scripts/shoot.mjs http://localhost:8765/lab.html lab-light.png --viewport 1760x1250 --dpr 1 --scheme light
node <skill>/scripts/shoot.mjs http://localhost:8765/lab.html lab-dark.png  --viewport 1760x1250 --dpr 1 --scheme dark
node <skill>/scripts/shoot.mjs "http://localhost:8765/lab.html?fallback=1" lab-fallback.png --viewport 1760x1250 --dpr 1 --scheme light

# 3. 截自己的页面（窄屏 + 宽屏 + 滚动态）
node <skill>/scripts/shoot.mjs http://localhost:5173 page-phone.png --viewport 402x874 --dpr 2
node <skill>/scripts/shoot.mjs http://localhost:5173 page-desk.png  --viewport 1440x900 --dpr 1
```

看图逐条核对：
- 零位移对照列与大面板中心（边缘带以内）的条纹、文字和外界完全对齐，无整体错位与色偏；
- 圆钮、胶囊、Tab Bar 边缘条纹向边弯折压缩，带克制的 RGB 棱镜色散，中心清晰可读；
- 边缘无黑圈或白圈；高光左上与右下亮、两侧暗，且 `0.75px` 暗边与内斜角体现出玻璃厚度；
- `#F2F2F7` 上不是"白圆片 + 投影"；纯黑上能看清轮廓；深色模式文字可读；
- `?fallback=1` 降级截图呈干净磨砂且文字可读；`errors=0` 且无横向溢出警告。

**交互 E2E 必测项**（带模拟数据用 Playwright 跑一遍真实点击与滚轮）：
- 桌面宽屏点开详情/列表项后：`#app` 无 `inert`、`document.body.style.position === ''`；
- 鼠标放在列表区与图表区（含主图和成交量区）发送 `mouse.wheel`，`scrollTop` 与图表均正常响应；
- 详情打开态下把视口从桌面缩到手机（`402×874`）再拉回桌面（`1440×900`）：手机态 Sheet 正常锁背景、回到桌面态自动解除 `inert` 且图表迁回桌面容器。

## 性能

- 只动画 `transform` 和 `opacity`；位移贴图只在尺寸/圆角变化时重建（ResizeObserver，节流）。
- 弹簧用 rAF + 半隐式欧拉（1/240s 子步），静止时自动停表。
- 同屏玻璃元素超过 ≈ 12 个时，把不可见的卸载（`LiquidGlass.unmount`）。
- 动态弹层与 Sheet 形变时走 GPU `backdrop-filter: blur() saturate()`（不挂 SVG 位移滤镜），且不逐帧改写 `border-radius` 或整页 `filter`。

## 无障碍

css 文件已含三个 media query：`prefers-reduced-transparency`（去折射、加实底）、`prefers-contrast: more`（实色描边）、`prefers-reduced-motion`（JS 里 `LiquidGlass.reducedMotion` 为 true 时弹簧直接跳到目标值；需要淡入淡出的地方自己用 opacity 过渡代替位移，见 polish.md §4）。
