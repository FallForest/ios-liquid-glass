# iOS 动效参数

iOS 的"手感"来自三件事：**弹簧**（不是贝塞尔曲线）、**可打断且速度连续**、**手势跟手 + 橡皮筋 + 惯性投射**。只要这三条做对，动效就像系统的。

## 1. 弹簧参数

Apple 用 (duration, bounce) 描述弹簧（WWDC23 "Animate with springs"）。mass = 1。

| 预设 | duration | bounce | 用途 |
|---|---|---|---|
| `.smooth` | 0.5 | 0 | 默认、无回弹：页面、Sheet、颜色/布局变化 |
| `.snappy` | 0.5 | 0.15 | 小控件、开关、选中块 |
| `.bouncy` | 0.5 | 0.3 | 玻璃融合/分离、按钮展开成工具栏、液滴 |
| 系统交互弹簧（UIKit 默认 `spring()`） | response 0.55 | dampingFraction 0.825 ≈ bounce 0.175 | |
| 按压缩放 | 0.25–0.3 | 0.2 | 按下 / 松开 |
| Tab 液滴移动 | ≈ 0.45 | ≈ 0.25 | |
| 开关拇指 | ≈ 0.35 | ≈ 0.2 | |
| Sheet 跟手松开 | 0.5 | 0（带初速度） | |

换算成物理参数（Web 弹簧引擎需要）：
```
stiffness k = (2π / duration)²            (mass = 1)
damping   c = 4π (1 − bounce) / duration  (bounce ≥ 0)
          c = 4π / (duration · (1 + bounce))  (bounce < 0，过阻尼)
dampingRatio ζ = 1 − bounce
response = duration
```
例：`.bouncy` → k ≈ 157.9，c ≈ 17.6。

**积分**：用解析解或半隐式欧拉，固定子步长 ≤ 1/240 s（120Hz 下不发散）。结束条件：|位移| < 0.001 × 幅度 且 |速度| < 0.01。assets/liquid-glass.js 的 `Spring` 已实现。

**可打断**：新目标到来时，**保留当前位置和速度**，只改目标值。绝不要从起点重播动画。CSS transition 做不到速度保留，所以交互动画不要用 CSS transition。

## 2. 手势

### 速度衔接
松手时把手指速度（pt/s）作为弹簧初速度。对归一化弹簧（0→1），初速度 = 手指速度 / (目标 − 当前)。速度用最近 ≈ 50–100ms 的指针样本做线性回归，不要只用最后两帧。

### 惯性投射（决定松手后去哪个档位）
```
projected = position + (velocity / 1000) · decelerationRate / (1 − decelerationRate)
decelerationRate: normal = 0.998（每毫秒）, fast = 0.99
```
用 projected 选最近的停靠点（Sheet 档位、分页、开关开/关），再用弹簧带初速度过去。

### 橡皮筋（超出边界）
```
rubberband(x, d, c = 0.55) = (1 − 1 / (x · c / d + 1)) · d
x = 超出量, d = 尺寸（滚动方向的视口长度）, c = 系数
```
松手后用 `.smooth` 弹簧带速度回到边界。

### 按压（所有可点击玻璃）
- 按下：scale 1 → ≈1.06–1.12（小控件放大，iOS 26 玻璃控件按下是**变大**不是变小）；触点处泛起径向柔光（半径 ≈ 控件高 ×1.2，白色 α ≈ .25–.35），柔光跟手移动
- 按住拖动：控件向手指方向轻微拉伸（"果冻"），位移 ≈ 拖动距离 × 0.08–0.15，有上限，用 rubberband 限制
- 松开：弹簧（0.3, bounce 0.25）回 1；柔光 ≈ 0.3s 淡出
- 触感：选中变化时轻触反馈（Web 无，原生 `.sensoryFeedback(.selection, trigger:)`）

### CSS 过渡 vs JS 弹簧（什么时候可以用 CSS）
- **必须用 JS 弹簧**：
  - 手指拖动后松手的一切：拖动、Sheet、开关、滑块、液滴、橡皮筋。
  - 位置、尺寸、形状的变化：侧栏展开收起、菜单形变、Tab Bar 收缩、分段选中块滑动。
  - 会被打断且要保留速度的动画。
- **可以用 CSS 过渡**：
  - 纯颜色或透明度变化（≈ 0.2s ease-out）。
  - 内容行按下时的高亮。
  - 小按钮的按压缩放（`:active` + `transition: transform`）。条件是只动 transform、时长 ≤ 0.3s、曲线不过冲（如 `cubic-bezier(.2,.8,.2,1)`）。CSS 过渡被打断时会从当前值重新开始，只丢掉速度，按压这种短促动作看不出来。
- **不要用带过冲的贝塞尔冒充弹簧**，比如 `cubic-bezier(.34,1.56,.64,1)`。它的过冲量和时长固定、与距离无关，被打断时速度归零重来，用在位移或宽度上一眼就能看出来。
- **不要用 CSS 过渡去动 `width` / `height` / `left` / `top`**，比如侧栏宽度或面板展开：每一帧都会重排。侧栏用 transform 整体滑出；内容区要让出位置时，用同一个弹簧驱动它的 transform，动画结束后再一次性改布局。

## 3. 组件动效拆解

### Tab Bar 选中液滴
1. 按下某 Tab：液滴（浅色填充胶囊）从当前 Tab 向目标拉伸——前缘先走，后缘晚 ≈ 40–60ms 跟上（用两个弹簧分别驱动左右边缘，前缘 bounce .3、后缘 bounce .15）
2. 移动中液滴短暂变成玻璃透镜并放大 ≈1.15×，能看到下方图标被折射
3. 到达后收回成浅色填充，轻微回弹
4. 可以按住液滴左右拖动，拖到哪个 Tab 松手就选中哪个（投射选最近）

### Tab Bar 滚动收缩
- 向下滚动超过 ≈ 阈值 10–20pt：整条收缩成只剩选中 Tab 的圆形（宽度弹簧 `.smooth`），文字标签淡出，配件条移到 Tab 旁边变小
- 向上滚动任意距离：展开
- 宽度、圆角、位置都要用同一组弹簧驱动，避免不同步

### 开关
- 点按：拇指平移 + 轨道颜色插值（弹簧 0.35 / .2）
- 按住：拇指立刻变玻璃透镜并放大 ≈1.35×（0.25 / .2），透出轨道；水平拉伸 ≈ +20% 宽
- 拖动：拇指跟手，越过中点就切换颜色；松手按投射吸附

### 滑块
- 按住拇指：变玻璃并放大，轨道在拇指下方可见被折射
- 拖到端点继续拖：整个滑块沿方向轻微伸长（rubberband），松手回弹

### 按钮展开成工具栏 / 菜单（单液滴整体形变 Single-Droplet In-Place Morph）
- **同一表面的锚定覆盖**：按钮与展开菜单是**同一个连续液态玻璃表面**而非按钮下方另弹一个框。展开菜单的锚定角直接覆盖触发按钮位置（`top: 0` / `bottom: 0`），首帧以 **1:1 触发器几何尺寸与 `opacity: 1`** 起步，同时原触发按钮平滑淡出（`1 → 0`）融入形变体，静止展开期间原触发器保持隐藏
- **体积守恒挤压展开（"水珠被挤压展开"）**：
  - 在单个 rAF 循环内同步积分双轴弹簧：主轴 `axisY`（`0.94×duration, bounce 0.28`）先行拉出，侧轴 `axisX`（`1.12×duration, bounce 0.32`）略微滞后并受主轴速度耦合产生轻微束腰（`waist = -0.055 · tanh(velY · 0.22)`），呈现水珠受挤压拉伸再横向蓬松舒展的液态张力；
  - 锚定角始终精确钉在原按钮角点，内容在后半段从 `0.90 → 1` 顺着展开方向轻滑淡入
- **水珠聚合收起（"水珠聚合"）**：内容在收起前半段迅速清空（只留纯液态玻璃水珠），`axisX` 先向内收拢（`0.62×`），`axisY` 紧随其后 1:1 聚合落回原按钮几何轮廓，末段交叉淡入原触发器并给原按钮一个极轻的**承接回弹**（`scale 0.95 → 1.03 → 1`）
- **Web 性能与光学一致性要点**：直接复用 `LiquidGlass.createMorph(menuEl, { content, trigger })` 与 `LiquidGlass.menuFrame(triggerEl)`；双轴弹簧在**同一个 rAF 循环**内积分并合并为每 rAF 只写 1 次 DOM；全程仅驱动 `transform` 与 `opacity`（禁止 `rotateX` 硬翻板或逐帧改写 `border-radius`）。`.lg-popover` 浮层通过 `filterPool`（24 项 LRU 缓存）+ `Image.decode()` 门控**持续保持在 `refract` 模式**（冷首次打开在解码前保留 CSS `backdrop-filter`，绝不出现 `t=0ms` 不透明灰块；再次打开从第 0 帧起直接命中已解码 `<filter>`，静止落定后只清 inline `transform`/`will-change`，不切模式不跳闪）。

### 展开与收回双态生命周期（绝不"只展开不收回"）
1. **菜单 / 浮层 / 日期与时间选择器**：**必须分离 `open`（逻辑开关）与 `mounted`（DOM 挂载）双标志**。点触发器打开时 `open = true; mounted = true`；点击外部、按 `Escape`、选中条目、再点触发器或点完成关闭时，只先将 `open = false` 防止重复触发，**`mounted = false` 必须放在 `morph.close(() => { mounted = false })` 回调里**。禁止 `v-if="open"` + 直接 `open = false`，否则 DOM 在第 0 帧即被销毁、收回动画 0 帧即消失。
2. **Sheet / Modal**：同样采用 `props.open` + `mounted` 双标志与**单一 `Spring`**（入场 `0.5s / bounce 0.08`，退场 `0.36s / bounce 0`），退场落定回调才置 `mounted = false`；背景页面 `#app` 的 `scale(.92)` 随同一标量同步退回 `1` 并清除 inline 样式。
3. **浮动侧边栏展开 / 收起**：收起滑出时 `transform: translateX(calc(-100% - 16px))`，`visibility: hidden` 必须**延迟到滑出动画结束**（`visibility 0s linear 0.36s`）；展开时 `visibility: visible` 立刻生效（`0s`），绝不在收起第 0 帧隐藏元素。
4. **设置页折叠区（Accordion）**：展开与收起均需双向平滑过渡（`grid-template-rows: 0fr ↔ 1fr` + `opacity`）并配合 `chevron.down` `rotate-180` 旋转，禁止裸 `v-if` 瞬闪。

### 玻璃融合 / 分离（metaball）
- 两块玻璃距离 < spacing 时，中间长出"桥"连接；距离增大时桥变细、拉丝、断开（断开瞬间两侧轻微回弹）
- Web：用 SVG goo 滤镜（blur → alpha 阈值）生成合并形状作为玻璃的遮罩，见 web.md

### Sheet
- 中档：离屏 8pt 浮动，圆角与屏幕同心
- 向上拉到大档：边距 → 0、圆角 → 屏幕圆角，背景页面缩小（scale ≈ .92–.94）、圆角化、变暗
- 跟手拖动 + 投射选档位 + `.smooth` 弹簧带速度；超出最大档用 rubberband

### 页面 Push / 缩放转场
- Push：新页从右滑入（`.smooth`，≈0.5s），旧页向左视差移动 ≈ 30% 并变暗
- 缩放转场（zoom）：卡片/按钮放大成全屏，可从任意位置下拉手势缩回，回到源位置

## 4. 减弱动态效果
`prefers-reduced-motion` / `accessibilityReduceMotion`：形变、果冻、视差、液滴拉伸全部关掉，改为 ≈ 200ms 交叉淡入；保留必要的位置变化但不回弹（bounce 0）。
