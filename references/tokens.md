# 设计参数（Design Tokens）

单位：pt（= CSS px，在 @1x 逻辑像素下）。标 ≈ 的是对 iPhone 系统截图的近似测量，不是 Apple 公布值；做像素级还原时用真机截图叠图校准，校准后改这里。
参考机型：iPhone 16/17 Pro，逻辑分辨率 402×874。

## 屏幕与布局

| 项 | 值 |
|---|---|
| 屏幕圆角 | ≈55（Pro Max ≈62）。浮动元素外圆角与它同心 |
| 状态栏高度 | 62（灵动岛机型，含安全区） |
| 底部 Home 指示条安全区 | 34 |
| 系统水平边距 | 16（紧凑）/ 20（大屏） |
| 浮动元素离屏幕边距 | ≈ 8–12（让圆角与屏幕圆角同心：r_inner = 55 − 边距） |
| 最小点击区域 | 44×44 |

## 组件尺寸（iOS 26 形态）

| 组件 | 尺寸 | 圆角 | 备注 |
|---|---|---|---|
| 浮动 Tab Bar | 高 ≈ 62，左右离屏 ≈ 21，底部离屏 ≈ 21 | 胶囊 | 3–5 个 Tab；选中项是一块浅色"液滴"（不是玻璃），≈ 高 54 |
| Tab Bar 收缩态 | 只剩选中 Tab 的圆形 ≈ 48 + 旁边配件 | 圆 | 向下滚动时收缩，向上滚动展开 |
| 搜索 Tab（role: .search） | 独立圆形 ≈ 48，在 Tab Bar 右侧 | 圆 | |
| Tab 图标 / 文字 | SF Symbol ≈ 22–24 / 10 pt Medium | | 未选中 = 主文字色；选中 = tint 色 |
| 导航栏玻璃按钮 | 44×44 圆 / 胶囊（文字） | 胶囊 | 按钮组共享一个玻璃胶囊，组内图标间距 ≈ 4 |
| 底部工具栏 | 高 ≈ 48 浮动胶囊组 | 胶囊 | |
| 按钮 `.glass` | 高 34（small）/ 44（regular）/ 52（large） | 胶囊 | |
| 开关 Switch | 轨道 ≈ 64×28；拇指 ≈ 38×24（胶囊） | 胶囊 | 按住/拖动时拇指变成放大的玻璃透镜 ≈ 1.35×，能看见下方轨道被折射 |
| 滑块 Slider | 轨道高 6；拇指 ≈ 38×24 胶囊 | 胶囊 | 拖动时拇指变玻璃透镜并放大 ≈ 1.3× |
| 分段控件 | 高 ≈ 36；选中块可拖动 | 胶囊 | 选中块拖动时变玻璃 |
| Sheet（中档） | 离屏左右/底 ≈ 8；顶部圆角 ≈ 38–48 | 同心 | 拉到大档变全宽，圆角过渡到屏幕圆角 |
| 菜单 / 弹出框 | 圆角 ≈ 26–34 | | 从触发按钮的位置"长"出来（形变） |
| 警告框 Alert | 宽 ≈ 300，圆角 ≈ 34 | | |
| 紧凑日期 / 时间选择器 | 触发器高 ≈ 36（工具栏胶囊）/ 40（表单 `rounded-cell` 10px）；浮层宽 ≈ 264–312 | 胶囊 / `10` / 浮层 `26` + `.lg-squircle` | 触发器用 `tertiarySystemFill`（浅色 `.12` / 深色 `.24`）+ 0.5px 细边；浮层为 `glass-chrome` 从触发器形变展开 |
| 步进器 Stepper | 胶囊宽 ≈ 94 × 高 ≈ 34（`−` \| `+` 中间 0.5px×16 竖线） | 胶囊 | 左侧配等宽读数，使用 `tertiarySystemFill` + 0.5px 顶部高光；整数范围调节优先用 Stepper 而非数字文本框 |
| 工具栏玻璃按钮组 | 高 44，组内按钮以 `0.5px × 16px` 竖线分隔 | 胶囊 | 同组操作共享一个 `.lg-glass` 胶囊 |
| 圆形勾选（清单行） | 圈 24×24，热区 ≥ 36×36 | 圆 | 未选中 `1.5px separator` 空心圆；选中 `systemBlue` 实心圆 + 白色 `check` |

### 浮层 / 菜单 / 选择器高扩散玻璃档位（`.lg-popover`）

浮在表格、K 线或密集数字上的浮层（Menu、DatePicker、TimePicker）不能只用工具栏的 0.22 浅透明底，否则背景数字透出干扰阅读：
- `--lg-blur`：`calc(10px + var(--lg-opacity) * 8px)`（10–18px）
- 浅色 tint α：`0.66 → 0.90`；深色 tint α：`0.72 → 0.92`（保留外圈折射、高光环与 `0.75px` 暗边）

### 按钮变体（iOS 26/27）

| 变体 | 外观规范 |
|---|---|
| `.glassProminent`（每屏主操作） | 垂直渐变着Tint（如 `#0E7EFF → #0066E0`），顶部 `1px` 高光、`0.75px` 暗边轮廓与柔和环境光晕（`0 3px 10px rgba(0,122,255,.24)`），悬停微提亮 |
| `.glass`（浮层/工具栏按钮） | 使用 `.glass-chrome` 真实液态玻璃，只浮在内容/多彩背景上，不放纯白卡片内 |
| `.tinted` / `.gray`（次要操作） | `systemBlue` 12%/22% 或 `tertiarySystemFill`（`.12`/`.24`）底色，带 `0.5px` 顶部高光与细边 |
| `.destructive` | 红色垂直渐变 + 同级顶部高光与 `0.75px` 暗边 |

## 颜色

| 名 | 浅色 | 深色 |
|---|---|---|
| systemBlue（默认 tint） | #0088FF（iOS 26 ≈）/ 传统 #007AFF | #0091FF（≈）/ 传统 #0A84FF |
| systemGreen（开关开） | #34C759 | #30D158 |
| systemRed | #FF383C（≈）/ 传统 #FF3B30 | #FF4245（≈）/ 传统 #FF453A |
| label | #000000 | #FFFFFF |
| secondaryLabel | rgba(60,60,67,.60) | rgba(235,235,245,.60) |
| separator | rgba(60,60,67,.29) | rgba(84,84,88,.65) |
| systemBackground | #FFFFFF | #000000 |
| secondarySystemBackground | #F2F2F7 | #1C1C1E |
| 开关轨道（关） | rgba(120,120,128,.16) | rgba(120,120,128,.36) |
| Tab 选中液滴填充 | rgba(0,0,0,.06–.08) | rgba(255,255,255,.12–.16) |

## 字体

SF Pro（Web：`-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`；≥20pt 用 Display 字距）。

| 样式 | 字号 / 行高 / 字重 |
|---|---|
| Large Title | 34 / 41 / Bold |
| Title 1 | 28 / 34 / Bold（iOS 26 标题更粗） |
| Title 2 | 22 / 28 / Bold |
| Headline | 17 / 22 / Semibold |
| Body | 17 / 22 / Regular |
| Callout | 16 / 21 / Regular |
| Subheadline | 15 / 20 / Regular |
| Footnote | 13 / 18 / Regular |
| Caption 1 | 12 / 16 / Regular |
| Tab 标签 | 10 / 12 / Medium |

字距（tracking）：17pt ≈ −0.43，34pt ≈ +0.40（Display）。

## 材质档位（Web 还原起始值）

原生不需要这些数，直接用 `.glassEffect(.regular / .clear)`。下面是 Web 端的起点，**必须在有文字/照片的背景上校准**。

| 参数 | regular · iOS 27 默认 | regular · iOS 26 | clear |
|---|---|---|---|
| 折射峰值位移 `--lg-refract`（px，JS `scale = 2 × peak`） | `18`（按短边 × 0.22 封顶） | `22` | `26` |
| RGB 棱镜色散 `--lg-dispersion`（R/B 相对 G 位移比例） | `0.065`（随 `--lg-opacity` 衰减） | `0.075` | `0.09` |
| 折射边框带宽度 `--lg-bezel`（px） | 自动 `clamp(min(r, 短边/2) × 0.6, 6, 32)` | 同左 | 同左 |
| backdrop 模糊 `--lg-blur` | `4px`（降级：`calc(blur × 2 + 4px)` = 12px） | `2px` | `0.5px` |
| 饱和度 `--lg-saturate` | `1.6`（降级 `1.8`） | `1.6` | `1.6` |
| 浅色 tint | `rgba(255,255,255,.18)` + 轻微表面光泽 | `rgba(255,255,255,.12)` | `rgba(255,255,255,.04)` |
| 深色提亮 + tint | 白色提亮 `.10` 叠 `rgba(28,28,30,.15)` | 白色提亮 `.10` 叠 `rgba(28,28,30,.12)` | 白色提亮 `.06` 叠 `rgba(0,0,0,.08)` |
| 高光环 | 滤镜内法线 `spec`（`(1-u)^5.5`）+ `::before` 渐变框（折射态 ×0.6） | 同左 | 同左 |
| 暗边与内斜角（iOS 27 新增） | `inset 0 0 0 0.75px` 暗边（`.10` / 深色 `.28`）+ 顶部亮斜角 / 底部微暗斜角 | 无 | 无 |
| 外阴影 | `0 4px 16px rgba(0,0,0,.08), 0 0 1px rgba(0,0,0,.08)` | 同左 | 更弱 |
| 超椭圆与滚动边缘 | `.lg-squircle`（仅面板/卡片/Sheet/侧栏）；`.lg-scroll-edge-top/bottom` 三层渐进模糊（2/6/14px） | — | — |

`clear` 档只能用在照片/视频等丰富背景上，并且需要在玻璃后加一层 ≈ 20–35% 的暗化（dimming）保证上面的白色图标可读。

### 透明度滑块（iOS 27）映射

`t ∈ [0,1]`（`--lg-opacity`），0 = 超清透，1 = 完全着色：
- `--lg-blur` = `lerp(4, 12, t)` px（regular-26: 2→8；clear: 0.5→9.5）
- `--lg-refract` = `lerp(18, 8, t)`（regular-26: 22→10；clear: 26→12）
- `--lg-dispersion` = `base * (1 - 0.85 * t)`（`0.065 → 0.00975`）
- 浅色 tint α = `lerp(.18, .73, t)`
- 深色白色提亮 α = `lerp(.10, .06, t)`，深色 tint α = `lerp(.15, .85, t)`
- 暗边 α = `lerp(.10, .18, t)`（深色 `lerp(.28, .42, t)`）

（⚠️ 映射曲线为估计，用于复刻"可调"这一行为；真机校准后回写。）

## 无障碍降级

| 系统开关 | 原生 | Web |
|---|---|---|
| 降低透明度 | 系统自动变为不透明磨砂 | `@media (prefers-reduced-transparency: reduce)`：去掉折射，blur 20px + tint α .85 |
| 增强对比度 | 系统自动加深边框/文字 | `@media (prefers-contrast: more)`：1px 实色描边 rgba(0,0,0,.4)/rgba(255,255,255,.5)，tint α +.3 |
| 减弱动态效果 | 系统自动 | `@media (prefers-reduced-motion: reduce)`：弹簧改为短淡入淡出（≈200ms），关闭果冻形变与视差 |
