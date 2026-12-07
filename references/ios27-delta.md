# iOS 27 相对 iOS 26 的液态玻璃变化

基线是 iOS 26（见 tokens.md / swiftui.md）。本文件只记录 iOS 27（WWDC26，2026-06-08 发布）的增量。
每条都标了核实状态：

- ✅ 已核实：有可靠报道或 Apple 文档原文支撑（附来源）
- ⚠️ 推断：根据报道描述推出的实现做法，数值是估计，需要真机校准
- ❓ 待查：报道没写，用到时先去 developer.apple.com / HIG / WWDC26 session 查，查到后回写本文件

## 材质外观

| 变化 | 状态 | 说明 / 还原做法 |
|---|---|---|
| 默认更不通透（系统默认位于平衡中点，略低于 iOS 26 清透度），背景内容被丝滑地"扩散"（diffuse）且保持色彩饱和，兼顾边缘折射与可读性 | ✅ MacRumors、AppleInsider、WWDC26、iPadOS 27 实机 | Web：60% 默认档位下工具栏/胶囊 `--lg-blur ≈ 4.9px`、浮层 `--lg-blur ≈ 6.0px`（`stdDeviation = blurPx` 与 CSS 降级 1:1 对齐），`saturate(1.8)`，`alpha ≈ 42%–50%`；先做边缘斯涅尔折射再做柔和扩散，既有丝滑雾化又保留边缘弯折与高光轮廓 |
| 玻璃元素边缘新增一圈**变暗的边**（darkened edge） | ✅ MacRumors、WWDC26 | Web：在亮高光环内侧再叠 `0.75px` 暗边 + 顶部受光内斜角 + 底部微暗斜角（`.lg-glass::after`） |
| 镜面高光**克制细腻**，边缘带微弱**色散**感；**移除陀螺仪随动反光，改为固定垂直顶光**（仅极薄上下 `1px` 边缘有克制高光，左右边缘 `24%–76%` 零反光） | ✅ LiquidGlassDesign、BetaProfiles、MacRumors、iPadOS 27 实机 | Web：`::before`（`0.78 / 0.14 / 0 (24%–76%) / 0.10 / 0.50`，深色 `--lg-rim-spec: 0.48`）单独绘制 `1px` 锐利上下高光环，默认置 `--lg-spec: 0` 关闭位图 `specImg` 以免双采样泛白；配合 `filterPool` 复用与 `Image.decode()` 门控的先 `feDisplacementMap` 后轻 `feGaussianBlur` 输出清透折射与色散 |
| 设置里新增透明度滑块：从"超清透（ultra clear）"到"完全着色（fully tinted）"连续可调 | ✅ MacRumors、AppleInsider、Stuff | Web：用一个 0–1 的 `--lg-opacity` 变量驱动 blur、tint、折射强度与色散联动（web.md）。原生：系统自动处理 |
| 设置里滑块的系统路径 | ✅ MacRumors、LiquidGlassDesign | `Settings > Appearance > Liquid Glass` |
| 已用液态玻璃的 App 不重新编译也自动获得大部分改进 | ✅ MacRumors | 原生项目：继续用 `.glassEffect()` / 系统控件即可，不要手搓 |
| 继续适配"降低透明度""增强对比度" | ✅ MacRumors | 两个开关的降级仍然必须做 |

## 控件与布局

| 变化 | 状态 | 说明 / 还原做法 |
|---|---|---|
| 内容滚到顶部/底部浮动栏下方时，出现**统一的工具栏底与渐进滚动边缘**（Scroll Edge Effect），且效果随透明度滑块动态联动 | ✅ MacRumors、WWDC26、iPadOS 27 实机 | 原生：标准工具栏自动生效，可用 `.scrollEdgeEffectStyle` 微调。Web：顶部与底部浮动栏（移动端 Tab Bar、底部浮动搜索/分页栏）下方均叠三层渐变遮罩渐进模糊 `.lg-scroll-edge-top` / `.lg-scroll-edge-bottom` |
| iPadOS 27 / macOS 27 侧边栏图标回归**彩色指示**，选中态改用**中性灰白全圆角胶囊（`rounded-full`）**而非蓝色矩形；设置页右栏顶部采用**分类摘要头卡**（`56×56` 圆角图标 + Title 2 加粗标题 + 说明文案），透明度滑块两侧配「透明 / 色调」重叠玻璃图标与 `60%` 默认刻度 | ✅ MacRumors、Lifehacker、iPadOS 27 实机 | 侧栏/设置分类/表格/菜单选中态统一用 `rounded-full` + 中性半透明填充（浅色 `bg-black/[0.08]` / 深色 `bg-white/[0.14]`）+ `text-label font-semibold`，保留彩色图标，禁用蓝色背景+蓝色文字；设置右栏顶部放 `rounded-group lg-squircle bg-surface p-5` 分类摘要头卡；`QmSlider` 在 `60%` 默认位置绘制中线刻度并配 `#leading` 空心 / `#trailing` 实心重叠玻璃图标 |
| 菜单可显示关键操作的图标（macOS / iPadOS，新 API，默认隐藏） | ✅（iPadOS 27 实机录屏） | `UIMenu` 采用顶部双列快捷图标头 + `hairline` 分隔 + 左侧固定宽度 `✓` 勾选列 + 行尾线性图标 + 带 `6–8px` 边距的 `rounded-full` 内嵌胶囊高亮；二级子菜单隔 `8px` 独立弹出 |
| 宽屏收起侧栏 → 顶部居中合并玻璃 Tab 胶囊；同排工具栏玻璃控件严格等高 `44px`；白底上浅色玻璃更轻盈通透 | ✅（iPadOS 27 实机录屏） | 收起侧栏后顶部正中浮现 `[显示边栏] \| Tab 1 \| 2 \| …` `44px` 玻璃胶囊（选中块弹簧 + 短暂玻璃透镜滑动）；同排工具栏按钮/胶囊统一 `44px` 等高；浅色模式外轮廓暗边与底边斜角轻量化（`dark-a` 降低 + 柔和 `lift` 与扩散投影），在纯白/亮底上不显灰脏 |
| Tab Bar、按钮、Sheet、开关、滑块的具体外观变化 | ✅（iPadOS 27 实机截图已校准）/ ⚠️ 其余沿用基线 | iOS 27 `.glass()` / `.glassProminent()` 按钮采用**扁平均匀着Tint的半透明玻璃胶囊**（浅色 `rgba(0,122,255,.94)` / 深色 `rgba(26,136,255,.94)` + 轻模糊与极微弱 `::before` 顶底边缘高光，**禁止**上亮下暗垂直渐变与凹凸斜角，避免出现 3D 凸起感）；**工具栏辅助操作按钮**（如同步/刷新/筛选）在浏览页使用单色液态玻璃胶囊（`.glass`），仅单页唯一主提交动作使用 `.glassProminent`；**返回/关闭按钮**采用 `40–44px` 圆形单色液态玻璃按钮（位于玻璃 Sheet 顶部时用圆形 `tertiarySystemFill` 底）；**侧边栏展开/收起按钮（`sidebar.left`）**在侧边栏展开时放在浮动侧边栏自身右上角，使用带垂直 `180°` 上下 `1px` 镜面高光环（`24%–76%` 透明、左右零反光）、内斜角与轻抬升阴影的**高光圆盘**（不叠二次 `backdrop-filter`，但明显浮于侧边栏表面之上），仅在侧边栏收起后才在主区域导航栏最左侧出现圆形液态玻璃按钮；**底部浮动搜索框**直接作为单层液态玻璃胶囊承载透明输入框，禁止再套内层灰色圆角输入框造成"两层"嵌套（旁有分页或取消时拆为相邻的两枚独立玻璃胶囊，间距 ≈ 10px）；紧凑型日期/时间选择器（`UIDatePicker .compact`）使用 `tertiarySystemFill` 胶囊/同心圆角触发器，点击后形变展开 `.glass-chrome` 液态玻璃日历/时间浮层；设置页折叠项使用带旋转 `chevron.down` 的分组列表行而非原生 `<details>` |

## 图标

| 变化 | 状态 | 说明 |
|---|---|---|
| 图标更锐利，重做了分层渲染 | ✅ | 不影响控件还原 |
| 图标可选开启折射效果；**Icon Composer 2** 支持多层液态玻璃、标注折射、旧系统预览 | ✅ MacRumors、Apple | 做 App 图标时用 Icon Composer 2 |

## 动效

| 变化 | 状态 | 说明 |
|---|---|---|
| 整体响应速度提升 | ✅ AppleInsider（标题） | 没有公布弹簧参数变化；沿用 motion.md 的 iOS 26 参数 |
| 具体动画曲线变化 | ❓ | |

## 来源

- MacRumors, *Here's How Liquid Glass Is Changing in iOS 27*, 2026-06-10 — https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27
- AppleInsider, *iOS 27 is here with better Liquid Glass and more responsiveness*, 2026-06-08 — https://appleinsider.com/articles/26/06/08/ios-27-gets-better-liquid-glass-and-more-responsiveness
- Cult of Mac, *5 biggest Liquid Glass changes in iOS 27 and macOS 27* — https://www.cultofmac.com/news/liquid-glass-changes-ios-27
- Stuff, *iOS 27 and macOS Golden Gate sees Apple backtrack on Liquid Glass design* — https://www.stuff.tv/news/ios-27-macos-golden-gate-liquid-glass-changes/

## 回写规则

查到新的确切信息（API 名、数值、设置路径）后：把对应行的状态改成 ✅、补上来源；数值同步写进 tokens.md 的 iOS 27 列。
