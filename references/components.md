# iOS 27 高还原组件蓝图（Component Blueprints）

本文件把难做对、最容易“露馅”的 10 类 iOS 27 组件与页面骨架沉淀为可直接落地的几何尺寸、DOM 结构、CSS 配方、弹簧参数与避坑点。写具体组件前先查对应小节，**可直接复制完整 HTML/CSS/JS 代码模板见 [templates.md](templates.md)**。

---

## 1. 文本输入框 (`TextField`) & 搜索框 (`SearchField` / 悬浮玻璃搜索栏)

### 1.1 文本输入框 (`TextField`)
- **几何与防缩放**：`min-h-11`（44px 保底，动态字体可撑高不裁切）；字号 **`≥ 16px`**（Callout，防止 iOS Safari 聚焦时自动放大整页）；圆角 `10px`（与分组卡片 `26px - 16px` 同心）。
- **聚焦与报错绝不移位**：默认浅灰底 `bg-surface-2` + 极细内描边 `inset 0 0 0 1px rgba(0,0,0,.04)`（深色 `rgba(255,255,255,.06)`）；**聚焦改为底色加深（`focus:bg-fill`），不画蓝框也不改 `border-width`**（改变边框宽会让文字横跳 1px）。报错用 `ring-1 ring-red/50` 并在输入框下方放 13pt `Footnote` 提示，不弹 Alert。
- **数字/价格/时间**：加 `font-mono tabular-nums`；`<input type="time">` 加 `color-scheme: light` / 深色 `dark`。

```html
<label class="block">
  <span class="block text-footnote font-medium text-label-2-strong mb-1.5">目标资金</span>
  <span class="relative flex items-center">
    <span class="absolute left-3.5 text-label-3 pointer-events-none"><!-- prefix --></span>
    <input
      class="w-full min-h-11 py-2 pl-10 pr-3.5 text-callout leading-callout rounded-[10px]
             bg-surface-2 focus:bg-fill outline-none transition-[box-shadow,background-color] duration-200
             ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]"
    />
  </span>
  <span class="block text-footnote text-red-ink mt-1.5"><!-- error --></span>
</label>
```

### 1.2 搜索框 (`SearchField`)
- **胶囊造型**：`rounded-full min-h-11`，底色 `bg-fill/70 focus:bg-fill`，左侧 `16px` 放大镜图标，禁用/聚焦都**不画蓝环**（覆盖全局焦点规则 `.qm-search:focus-visible { border-radius: 9999px; }`）。
- **清掉 WebKit 原生叉号**：必须加 `appearance: none` 与 `::-webkit-search-cancel-button { appearance: none }` / `::-webkit-search-decoration { appearance: none }`。
- **仅在“有值且聚焦”时显示清除键**：`v-if="modelValue && focused"`。热区是右侧 `44×44`（`h-11 w-11`），内部视觉圆钮是 `20×20` 实心 `bg-label-2 text-surface` 配白色 `✕`（空心圆 ⓧ 在 20px 下像网页链接）；按钮用 `@pointerdown.prevent` 防止点清除时丢焦点。

### 1.3 底部悬浮玻璃搜索栏（Floating Glass Search）
- **禁止双层套娃**：外层 `.lg-glass` 胶囊**直接承载透明 `<input>`**，绝不在玻璃胶囊里面再套一个灰色圆角输入框！
- 旁边若有分页或取消胶囊，拆成**两枚相邻独立 `.lg-glass` 胶囊**（间距 `≈ 10px`）。

---

## 2. 设置页 (`Settings`) 完整骨架与控件语法

- **宽屏双栏（`max-w-[1060px]` 居中）**：
  - 左栏分类导航：`position: sticky; top: 24px` 锚定在分组卡片 `rounded-group lg-squircle bg-surface p-2` 内；选中态用**中性灰白全圆角胶囊**（`rounded-full bg-black/[0.08] dark:bg-white/[0.14] font-semibold text-label`），配 `29×29 rounded-[8px]` **带顶部 `1px` 内高光的彩色图标底块**（`bg-gradient-to-b from-white/18 to-black/8 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]`）。窄屏（`< md`）自动切换为撑满宽度的 `SegmentedControl`。
  - 右栏顶部**分类摘要头卡**：`rounded-group lg-squircle bg-surface p-5 mb-7`，内含 `56×56`（`rounded-[14px] lg-squircle`）彩色图标 + `Title 2 Bold` 标题 + `Subheadline` 一句话说明。
- **分组节奏（组内紧 8 / 组间松 28）**：组标题到卡片 `8px`（`pb-2`），卡片到脚注 `8px`（`pt-2`），组与组之间 **`.group + .group { margin-top: 28px }`**。
- **行与分隔线**：行高 `min-h-[44–60px]`；分隔线从文字起点开始（`left-4 right-0 top-0` `1px`/`0.5px` 极细线），第一行不画；禁用项**保持原位**，文字降为 `text-label-3`（不隐藏）。
- **液态玻璃实时预览台**：卡片顶部放高对比彩色 K 线/网格背景舞台，上面放真实 `.lg-glass` 胶囊与圆形搜索按钮（胶囊内选中项用中性浅灰透明填充，绝不玻璃叠玻璃），右下角配非玻璃状态徽标（如 `通透 · 60%`）；下方依次放「减少透明度」开关与「玻璃强度」滑块（`tick = 60` 默认刻度 + 左侧空心「透明」/ 右侧实心「色调」重叠方形图标）。
- **长路径胶囊复制 & 折叠高级项**：
  - 本地路径等长字符串：用 `max-w-[340px] rounded-full bg-fill/60 px-3 py-1 font-mono truncate` 胶囊按钮，点击复制到剪贴板并给出瞬态提示。
  - 折叠区（Accordion）：按钮行 `aria-expanded` + 旋转 `chevron-down`（`rotate-180`），内容区用 **`grid-template-rows: 0fr ↔ 1fr` + `opacity` 双向过渡**，禁止裸 `v-if` 瞬闪。

---

## 3. 液态透镜开关 (`Switch`)

- **精确尺寸**：轨道 `64×28px`（`PAD = 2px`），拇指 **`38×24px` 白色实心胶囊**（`TRAVEL = 22px`；圆球拇指一眼假）。
- **核心原理（1:1 轨道复制透镜）**：`backdrop-filter` 只能采样元素自身盒内像素，而 `38×24` 拇指下面只有纯色轨道，折射算子对纯色无效果。因此在拇指内放一份 **1:1 轨道副本**，按 `scale(1.35)` 等比放大即可在拇指边缘折射出真实的轨道边界弯折：
  ```js
  // end = clamp01(progress), thumbX = PAD + progress * TRAVEL
  el.style.transform = `translate3d(${(p * TRAVEL).toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`
  el.style.transformOrigin = `${(end * 100).toFixed(1)}% 50%` // 向内生长不戳出轨道端盖
  copy.style.left = `${(-thumbX + (THUMB_W / 2 - end * THUMB_W) * (1 - scale)).toFixed(2)}px`
  copy.style.top = `${-THUMB_Y}px`
  ```
- **三弹簧协同**：`progress`（`0.35 / 0.2`）同时驱动位移与绿色轨道交叉淡入；`press`（`0.25 / 0.2`）放大到 `1.35×` 变透明玻璃透镜；`pulse`（`0 → 1 → 0` 通过 `onDone` 链式回落，`+7%` 膨胀 + `0.55` 透镜提亮）提供键盘/点击切换确认感；拖动支持 `rubberband` 过界与 `project()` 速度吸附。

---

## 4. 液态透镜滑块 (`Slider`)

- **DOM 结构**：底层自绘 `6px` 轨道 + `38×24` 胶囊拇指（内含 1:1 轨道副本，`1.3×` 透镜放大），上层覆盖透明 `<input type="range">` 保留原生键盘/无障碍/点击定位。
- **填充条精确算式**：蓝条终点必须对准**拇指中心**，且由实时 `position` 弹簧驱动（不可用 `ratio * 100`，否则会超前/滞后 `step`）：
  ```js
  const centrePx = position.value * (fieldW - THUMB_W) + THUMB_W / 2 + stretch.value
  const pct = Math.min(100, Math.max(0, (centrePx / fieldW) * 100))
  // track & lensCopy 共用同一 linear-gradient(to right, var(--qm-blue) pct%, var(--qm-fill) pct%)
  ```
- **刻度与过界橡皮筋**：默认刻度（如 `60%`）落在 `THUMB_W / 2 + r * (fieldW - THUMB_W)`；拖出左右端点时轨道向施力侧通过 `rubberband` 伸长（上限 `10px`，锚定对侧端点 `transformOrigin`），松手弹簧回弹。两侧可挂 `#leading` / `#trailing` 图标槽（如「透明 / 色调」）。

---

## 5. 分段控件 (`SegmentedControl`)

- **内嵌槽 + 实测指示块**：槽高随字体扩展（`sm: min-h-[30px]`, `md: min-h-[32px]`, `lg: min-h-[36px]`；独立充当主切换时用 `minTouch` 撑到 `44px`）。
- **四弹簧驱动**：`pillX` 与 `pillW`（`0.45 / 0.25`）独立驱动测量出的按钮 `offsetLeft / offsetWidth`；飞行或拖动期间 `lens` 弹簧把白胶囊抬升为玻璃透镜（`--qm-lens`），到达静止后落回实心/半透明纯色胶囊（绝不静止玻璃叠玻璃）；落定瞬间触发 `pop`（`+6%` 轻回弹）；支持按住选中胶囊左右拖动 + `project()` 投射切换。

---

## 6. 步进器 (`Stepper`)

- **尺寸与材质**：左侧等宽数字读数（`font-mono text-callout font-medium tabular-nums min-w-[3.5ch] text-right`），右侧 `94×34px` 胶囊分成 `−` / `+` 两个均分按钮，中间 `1px × 16px` 竖线分隔；底色 `tertiarySystemFill`（浅色 `rgb(118 118 128 / .12)` + `0.5px` 顶部白高光 + `0.5px` 细边；深色 `.24` + `.14` 高光 + `.10` 细边）。
- **凡是整数步长调节（如仓位槽位、并发线程数）优先用 `Stepper`，禁用 `<input type="number">` 浏览器微调箭头。**

---

## 7. 按钮层级 (`Button`) 与语义徽标 (`Badge`)

- **阶梯尺寸**：`sm` `min-h-[34px]` / `md` `min-h-[44px]` / `lg` `min-h-[52px]`，全胶囊 `rounded-full font-semibold`。**禁用态**用中性 `bg-fill text-label-3`（不要给蓝色主按钮整体加 `opacity-40`，会变成洗白蓝按钮抢视觉主次）。
- **文案**：禁止按钮内硬编码 Unicode 箭头（`→` / `←`）或书名号引号（`「」`），统一用简短动词 + 矢量 `chevron-right`；KPI 数值与小标签加 `whitespace-nowrap tabular-nums` 防换行跳动。
- **6 档核心样式（浅色 / `:where(.dark)`，扁平克制，禁止拟物凹凸斜角）**：
  - `filled`（`.glassProminent`，全屏唯一主提交）：均匀扁平纯色半透明玻璃底 `rgba(0,122,255,.94)`（深色 `rgba(26,136,255,.94)`）+ `backdrop-filter: blur(8px) saturate(1.4)` + 极微弱 `1px` `::before` 顶底高光环（`0% .22 / 14% .04 / 24%–76% 0 / 86% .03 / 100% .12`）+ 轻柔中性投影（**禁止**上亮下暗垂直渐变与 `inset 0 1px` / `inset 0 -1px` 凸起斜角）。
  - `destructive`：同级扁平系统红 `rgba(255,59,48,.94)`（深色 `rgba(255,69,58,.92)`）+ 同级极弱高光环。
  - `glass`（工具栏/浮层辅助按钮）：`.lg-glass` 真实液态玻璃，**仅浮在多彩/滚动内容上方**，不放纯白卡片内。
  - `tinted`：`rgb(0 122 255 / .12)`（深色 `rgb(10 132 255 / .22)`）+ 扁平 `0.5px` 细边。
  - `gray`：`tertiarySystemFill`（`.12` / 深色 `.24`）+ 扁平 `0.5px` 细边。
  - `plain`：纯文字色，悬停 `hover:bg-blue/10`。
- **WCAG 小字墨水对（`Badge` / 行情涨跌）**：大面积填充和 K 线保留系统亮色；12–14pt 小文字/徽标必须用高对比墨水色（浅色如 `#0062CC` / `#C41C10` / `#146C33` / `#B25000`，深色如 `#4DA3FF` / `#FF6961` / `#30D158` / `#FF9F0A`），确保对比度 `≥ 4.5:1`。

---

## 8. 原地形变弹层 (`Select` / `DatePicker` / `TimePicker` / `Menu`)

- **触发器分档**：工具栏内用 `36px` 胶囊（若用 `.lg-glass`，**必须把 `.lg-glass` 直接挂在传给 `createMorph` 的外层 `trigger` 容器上**，禁止放在内层子 `<span>` 防止 Backdrop Root 闪跳，且不加 `overflow-hidden`）；表单卡片内用 `rounded-[10px] min-h-10` `tertiarySystemFill`（`12%` / 深色 `24%`）。
- **浮层容器**：`Teleport` 到 `body`，`fixed z-[75] lg-glass lg-popover lg-squircle rounded-[26px]`，测量定位 `measure()` + `clampToViewport()`；`.lg-popover` 固定走 GPU `fallback`（`data-lg-mode="fallback"`），避免展开期 SVG 解码跳闪与切月高度变化重建闪烁；`createMorph` 使用单位和交叉淡入淡出与临界阻尼 `bounce = 0` 收回，禁止落定后追加 WAAPI `scale(0.95)` 跳变。
- **强制双标志双向生命周期**：必须分离 `open`（逻辑开关）与 `mounted`（DOM 挂载），**所有关闭入口（点击外部、`Escape`、选中条目、再点触发器、点完成）统一调用 `hide()` → `morph.close(() => { mounted = false })`**，彻底杜绝“只有展开没有收回”。
- **`DatePicker` 细节**：上方若带横向快捷日期胶囊条，容器右侧加 `mask-image: linear-gradient(to right, #000 0%, #000 calc(100% - 20px), transparent 100%)` 暗示可横滑；底部确认/关闭按钮用 `rounded-full` 胶囊；日期网格用 `tabular-nums`。

### 8.1 `UIMenu` 内部结构规范（iPadOS 27 实机）
- **顶部双列快捷图标头（按需）**：高频方向/视图切换（如`降序 | 升序`）放在菜单最顶部 `grid-cols-2`，采用图标 + `11pt` 标签上下排布 + 圆角胶囊高亮，下接内缩 `8px` 的 `hairline-b` 分隔线。
- **左侧固定宽度 `✓` 勾选列 + 右侧线性图标**：单选/多选菜单行左端预留 `16px` 固定宽度的 `✓` 列，确保所有文字纵向严格左对齐；关联线性图标紧贴行尾。
- **内嵌悬停胶囊高亮**：行高 `min-h-10`（`40px`），左右距菜单外框留 `6–8px` 内边距，悬停/按压与选中均呈 `rounded-full` 内嵌胶囊而非贴边直角矩形。
- **独立二级玻璃子菜单（按需）**：展开子菜单时在主菜单旁隔 `8px` 弹出另一枚独立 `.lg-glass.lg-popover`，同时父行维持选中胶囊态。

---

## 9. 浮动侧边栏 (`Sidebar`) & 浮动底部栏 (`TabBar`)

### 9.1 浮动侧边栏 (`Sidebar`)
- 离窗口三边 `8px`（`top-2 bottom-2 left-2`），`w-[260px] rounded-[22px] lg-squircle`，内容背景延伸到侧栏下方。
- **收起/展开双向动画**：收起时 `transform: translateX(calc(-100% - 16px))`、`boxShadow: none`、**`transition: transform 0.36s var(--qm-spring), visibility 0s linear 0.36s`**（`visibility: hidden` 必须延迟到滑出后！）；展开时 `visibility: visible` 立刻生效（`0s`）。
- **侧栏右上角切换圆盘 (`.qm-sidebar-toggle`)**：展开时放在侧栏自身右上角，采用带垂直 `180°` `1px` `::before` 高光环（`24%–76%` 透明）+ 渐变实底 + 轻抬升阴影的高光圆盘（不叠二次 `backdrop-filter`）；**收起后**在顶栏正中转为 `44px`（`h-11`）合并液态玻璃浮动 Tab 胶囊（`[显示边栏图标] | 主导航分段…`，配弹簧滑动指示块），且同排所有顶栏玻璃控件严格等高 `44px`。

### 9.2 浮动底部栏 (`TabBar`)
- **几何与安全区**：高 `min 62px`，左右边距 `clamp(16px, 5.2vw, 21px)`，离底 `max(21px, env(safe-area-inset-bottom) + 8px)`，选中的液滴高 `54px`（内嵌 `4px`）。
- **单一收缩弹簧 + 双弹簧液滴**：`collapseS`（`0.5 / 0`）同时驱动宽（`expandedW → 48px`）、高（`62 → 48px`）、胶囊圆角与内容行平移（**行保持展开宽度并在裁切框内平移，每帧零重排**）；液滴由 `LEAD (0.45 / 0.3)` 与 `TAIL (0.53 / 0.15)` 两根弹簧分别驱动前后缘，移动中拉伸并放大 `1.15×` 变为玻璃透镜。上方配 `.lg-scroll-edge-bottom` 渐进模糊边缘。

---

## 10. 模态弹窗与底部抽屉 (`Modal` / `Sheet`)

- **单一像素标量 + 双标志卸载**：使用 `props.open` 与 `mounted` 双标志 + 单一像素轴 `Spring`（`PRESENT: 0.5 / 0.08`、`DISMISS: 0.36 / 0`、`SNAP: 0.46 / 0.1`），退场落定回调里才把 `mounted` 置 `false`。
- **手机端 (`< sm`) vs 桌面端 (`≥ sm`)**：
  - 手机端：底部浮起 `8px` 边距、`rounded-[38px] lg-squircle` 玻璃卡片 + 顶部居中 `36×5px` 拖拽条（grabber），支持向上拉到大档（`inset → 0`、`radius 38 → 55`）与向下带速度投影拖走关闭；背后 `#app` 同步执行 `scale(0.92)` + `border-radius: 22px` 景深退后（退场落定后清除全部 inline 样式）。
  - 桌面居中弹窗：**必须用 `sm:hidden` 隐藏顶部拖拽条**，且禁用上拉全屏大档（`expandable = false`）。
