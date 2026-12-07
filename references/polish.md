# Apple 质感细节与文案规范

layout.md 管"骨架对不对"，本文件管"摸起来像不像"。很多仿 iOS 的界面尺寸都对，却一眼假——问题几乎都出在下面这些细节上。标 ⚠️ 的是经验值或推断，未见官方明文。

---

## 1. 形状

- **连续曲率圆角（squircle）**：Apple 的圆角不是圆弧接直线，而是曲率连续过渡，转角更"饱"。SwiftUI 用 `RoundedRectangle(cornerRadius:, style: .continuous)`（iOS 26 的 `ConcentricRectangle` / 玻璃形状默认就是连续的）。Web：
  - 支持时用 `corner-shape: squircle`（⚠️ 新 CSS 属性，Chromium 新版已支持，Safari 支持情况未核实，必须 `@supports` 检测）；**注意 CSS `corner-shape` 不是可继承属性**，所有带 `::before` / `::after` 边框、高光环或内遮罩的 `.lg-squircle` 容器必须在伪元素和子遮罩上显式写 `corner-shape: inherit`，否则内框会退化成圆弧切在超椭圆角内侧形成"假圆角线"；
  - 否则大圆角（≥ 20）用 SVG `clip-path: path()` 生成平滑路径；小圆角（≤ 12）普通 `border-radius` 差别看不出，不必处理。
- **同心**：嵌套圆角满足 内圆角 = 外圆角 − 间距。贴近屏幕边缘的元素以屏幕圆角（≈ 55）为外圆角计算。这是 iOS 26 起最显眼的形状规则，按钮在 Sheet 角落、卡片里的图片都要遵守。
- **胶囊优先**：iOS 26 起按钮、工具栏、Tab Bar、搜索框默认都是胶囊（圆角 = 高 / 2）。矩形圆角按钮只用于卡片和内容块。
- 发丝线：分隔线 1 物理像素（Web：`0.5px` 在 2x 屏，或 `transform: scaleY(.5)`；更稳的是 `box-shadow: inset 0 -0.5px 0 var(--separator)`）。Windows / Linux 的 1x 屏（1dppx）上，`0.5px` 会被取整成 0 或 1px，而且时有时无。默认用 `1px` 加更淡的 separator 色，只在 `@media (min-resolution: 2dppx)` 下改成 `0.5px`。

## 2. 光影与层次

- **内容层没有大阴影**。卡片、列表用实底与背景的明度差区分；阴影若有，只能是极淡、大半径的（如 `0 4px 24px rgba(0,0,0,.06)`）。
- 玻璃层的立体感来自**高光与边缘**（镜面高光、iOS 27 的暗边、折射），不是投影；投影只给浮动玻璃一层很淡的环境阴影（tokens.md）。
- **深色模式靠变亮表示层级**：越靠前的面越亮（#000 → #1C1C1E → #2C2C2E → #3A3A3C），不要在深色里加黑阴影。
- 深色模式不是反色：图片不反转，品牌色适当提亮（systemBlue 浅 #007AFF / 深 #0A84FF），所有语义色都有深色版本。
- 玻璃上的文字和图标用**活力色（vibrancy）**：不是固定灰，而是随背景调整的半透明混合，保证在任何背景上都可读。Web 近似：玻璃上的次级文字用 `rgba(60,60,67,.6)`（浅）/ `rgba(235,235,245,.6)`（深），主文字用纯 label 色。

## 3. 交互反馈

- **每次触碰都有即时反馈（< 1 帧感知）**。Web 上 iOS Safari 的 `:active` 需要在 document 上挂一个空的 `touchstart` 监听才生效；或者全部用 pointer 事件自己管理按压态。
- 按压态分两种，别混：
  - 玻璃控件：轻微放大 + 内部高光亮起（motion.md 的按压回弹）；
  - 内容（列表行、卡片）：行背景高亮（systemGray4 / 深色 systemGray5）或卡片缩到 ≈ 0.97；抬手后弹回。
- **从不使用 Material 涟漪、透明度闪烁、或按下变暗一大块**。
- 按压后**移出**控件再松手 = 取消，不触发；回到控件内又恢复按压态（热区可外扩 ≈ 70pt 再判定离开 ⚠️）。
- 禁用态：文字/图标降为 tertiaryLabel（或整体 ≈ 0.35 透明度 ⚠️），不响应按压，**保持原位不隐藏**。
- 选中、开启等状态变化都带动画（开关滑块弹簧、勾选 ✓ 绘出、符号替换），不硬切。
- 乐观更新：点"赞"、改开关立即生效，后台失败再回滚并就地提示。

## 4. 动效的"手感"规则

（参数见 motion.md，这里是原则）

- **所有动画可中断**：动画进行中再次触碰，从当前位置、当前速度接管，不等动画结束、不跳回起点。
- **空间连续**：东西从哪里来就回哪里去——Sheet 从按钮/底部长出并收回原处，菜单从按钮形变而出，详情从缩略图放大。不要凭空淡入。
- 只在**位置/尺寸/形状**变化时用弹簧；纯颜色或透明度变化用短的缓动（≈ 0.2s easeOut）。
- 永不使用 linear（进度条除外）和夸张的 overshoot；iOS 的弹簧大多"刚好不过冲或轻微过冲"。
- 进入稍慢、退出稍快（退出 ≈ 进入时长的 0.7–0.8 ⚠️）。
- 列表项批量出现不做逐个错开的"瀑布入场"——iOS 的列表是直接就在那里的。
- **降低动态效果**开启时：位移/缩放/形变改为交叉淡化，视差与自动播放关闭，但状态变化本身仍要可感知。

## 5. 滚动

- 原生滚动物理不可替代：惯性、橡皮筋回弹、减速曲线。Web 上**不要用 JS 模拟滚动**，用原生滚动容器，只在拖拽手势（Sheet、自定义滑块）上自己实现橡皮筋。
- 点状态栏回到顶部（Web 做不到时可忽略；原生 `ScrollView` 默认支持）。
- 大标题随滚动收缩、导航栏下的滚动边缘效果（内容在栏下渐隐模糊）要跟随滚动位置**逐帧**变化，而不是到阈值才切换。
- 分页/吸附滚动用 `scroll-snap-type: x mandatory`（Web）或 `.scrollTargetBehavior(.viewAligned)`，吸附目标按投射位置选（motion.md）。
- 下拉刷新、橡皮筋露出的区域用页面背景色填充，不露出白底或黑底。
- Web：`overscroll-behavior: contain` 阻止滚动链穿透到页面；浮层打开时锁住背后滚动。

## 6. 内容细节

- **时间**：今天显示"下午 3:20"，昨天显示"昨天"，一周内显示"星期二"，更早显示"2026/11/12"（同年可省略年份）。相对时间（"5 分钟前"）只用于动态流。跟随系统 12/24 小时制。
- **数字**：千分位按地区；表格、计时、价格用等宽数字；单位与数字之间按语言习惯（中文"12 GB"有空格，"5 分钟"有空格）。
- 图片：固定宽高比占位 + 渐显加载（≈ 0.25s），不出现布局跳动；头像圆形，无头像时用姓名首字母（字重 Medium，渐变灰底）。
- 截断：标题单行尾部省略；文件名中间省略（`报告…草稿.pdf`）；正文多行用行数限制而不是固定高度。
- 长文本可选中复制的地方要能选中；控件文字不可选中（Web：控件 `user-select: none`）。
- 不要出现"undefined""null"、裸露的错误码或技术术语。

## 7. 文案规范

Apple 的文案短、直接、口语、以用户为中心。

**通用**
- 用"你"（Apple 简体中文界面惯用"你"，不用"您"）⚠️ 以当前 iOS 简体中文界面为准。
- 动词开头的按钮：完成、取消、删除、存储、发送、继续、添加、编辑、共享、好。确认类用"好"，不用"确定""OK"。**禁止在按钮文案里硬编码 Unicode 箭头（`→` / `←`）或书名号/方括号引号（`「」`）**——导航前进用矢量 `chevron.right` 图标配合简短动词（如“查看买卖清单”）。
- 图表坐标轴、热力图、状态标签在本地化界面中必须翻译为对应语言的可读名称，禁止直接把英文后端字段 key（如 `turnover`、`volatility`）露在 UI 上。
- 按钮会**再要求输入**时加省略号："重命名…""另存为…"（英文"Rename…"）。直接执行的不加。
- 破坏性按钮写清后果："删除照片"，而不是只写"确定"；对应的说明写明影响："此操作无法撤销。"
- 不用感叹号，不用"哦""啦"之类语气词，不卖萌，不用"系统检测到""操作成功"这种机器腔。
- 错误提示三段式：发生了什么 + 原因（若用户关心）+ 怎么办。例："无法连接服务器。请检查网络连接后重试。"
- 空状态说明"这里会有什么"和"怎样开始"：标题"没有照片"，说明"你拍摄的照片会显示在这里。"
- 权限请求说明用途、具体到场景："允许'xx'访问你的相机，以便扫描文稿。"

**中文排版**
- 中文与英文、数字之间加空格："在 iPhone 上""共 12 项"（Apple 中文界面遵循此规则）。
- 中文语境用全角标点，引号用"“”"；英文语境用半角。
- 标题、按钮不加句号；完整句子的说明文字加句号。
- 产品名保持原样：iPhone、iPad、Apple ID、AirDrop、iCloud，不翻译不改大小写。

**英文**
- 按钮和标题用 Title Case（Add to Favorites），说明文字用 Sentence case。
- 用缩写式口语（You'll, Can't），避免 "Please"、"Successfully"。

## 8. 无障碍（不是附加项）

- 对比度：正文 ≥ 4.5:1，大字/图标 ≥ 3:1；玻璃上的文字在最差背景（纯白图、纯黑图、彩色照片）上都要验证。
- 尊重五个系统开关：**降低透明度**（玻璃变近实底）、**增强对比度**（加边框、文字加深）、**降低动态效果**（见 §4）、**粗体文本**、**按钮形状**（文字按钮显示底或下划线）。Web 对应 `prefers-reduced-transparency`、`prefers-contrast: more`、`prefers-reduced-motion`；粗体与按钮形状 Web 无法检测，提供应用内选项即可。
- 动态字体：最大字号下不截断关键内容，横排变竖排（layout.md §11）。
- VoiceOver：纯图标按钮必须有标签（"更多""关闭"），装饰元素隐藏；自定义控件声明角色与值（开关 = switch + 开/关；滑块 = adjustable + 当前值）。Web 用对应 `role` / `aria-*`。
- 不只靠颜色传达状态（错误同时有图标或文字）。

## 9. 性能即质感

- 动画保持 60/120fps。只动画 `transform` 和 `opacity`；`backdrop-filter` 面积越小越好，不要整页叠多层玻璃（web.md 性能章）。
- 交互响应 < 100ms；超过就先给按压反馈和就地加载态。
- 没有启动闪屏 Logo：启动画面就是首屏的空骨架，内容就位后无缝替换。
- 字体先用系统字体，没有自定义字体加载导致的闪烁。

## 10. Web 专项清单（让网页"不像网页"）

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F2F2F7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="color-scheme" content="light dark">
```

```css
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC",
               "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", system-ui, sans-serif;
               /* Windows 字重落差见 web.md 常见坑 15 */
  -webkit-font-smoothing: antialiased;
  overscroll-behavior-y: none;           /* 页面本身不整体回弹，滚动交给内部容器 */
  min-height: 100dvh;                    /* 不用 100vh，避免地址栏伸缩跳动 */
}
button, [role="button"], .lg-control {
  -webkit-tap-highlight-color: transparent;  /* 去掉灰色点击框 */
  -webkit-touch-callout: none;               /* 去掉长按系统菜单 */
  user-select: none;
  touch-action: manipulation;                /* 去掉双击缩放延迟 */
}
.scroller { overflow-y: auto; scrollbar-width: none; }
.scroller::-webkit-scrollbar { display: none; }
/* 安全区 */
.top-bar  { padding-top: env(safe-area-inset-top); }
.tab-bar  { bottom: calc(env(safe-area-inset-bottom) + 8px); }
/* 焦点：iOS 点按不画焦点框。不要写全局 `*:focus-visible { outline: … }`——
   Chrome 对「用鼠标点了以后再按键」、程序 focus()、带 tabindex 的滚动容器 / 面板
   都会命中 :focus-visible，结果是整块列表或详情栏外面套一个 3px 蓝框。 */
:focus { outline: none; }
/* 键盘焦点只给真正的控件，环要细、贴着元素自身圆角（outline 会跟随 border-radius）。 */
:is(button, a, input, select, textarea, [role="button"], [role="switch"], [role="slider"], [role="tab"]):focus-visible {
  outline: 2px solid color-mix(in srgb, var(--tint) 55%, transparent);
  outline-offset: 1px;
}
/* 输入框聚焦 = 底色变化（fill → surface），不画蓝环；`focus:ring-*` 也不要用。 */
/* 滚动区、面板、Sheet、tabindex="-1" 的容器永远不画环。 */
[tabindex="-1"]:focus, [data-scroll-region]:focus { outline: none; }
```

- 焦点环是 iPadOS 硬件键盘 / macOS 的「全键盘访问」才出现的东西：细、跟随圆角、只在控件上。**任何面积大于一个控件的蓝框都是错的。**
- 自查方法：用鼠标点一下列表行、详情栏空白处、滚动条区域，再按一下方向键，看有没有蓝框冒出来。

- 输入框字号 ≥ 16px，否则 iOS Safari 聚焦时会自动放大页面。
- 不用浏览器原生 `<select>`、`alert()`、复选框外观；全部换成 iOS 组件。
- 链接不显示下划线（正文内联链接除外，用 tint 色）。
- 文字不可意外被选中、图片不可被拖出（`-webkit-user-drag: none`）。

## 11. 最终"露馅"自查

做完后逐条看，命中任何一条就还没到位：

- [ ] 有任何 Material 元素：涟漪、FAB、Toast/Snackbar、下划线 Tab 指示器、复选框、单选圆点、汉堡菜单
- [ ] 卡片有明显投影；深色模式里用阴影表示层级
- [ ] 圆角不同心；大圆角是普通圆弧而非连续曲率；或 `.lg-squircle` 的 `::before`/`::after` 漏写 `corner-shape: inherit` 导致边框与圆角分离（假圆角线）
- [ ] 动画用 linear / ease-in-out 固定时长做位移；动画不可中断；元素凭空淡入
- [ ] 按压没有反馈，或反馈是变暗
- [ ] 分隔线贯穿整行、粗于 1 物理像素
- [ ] 灰色点击高亮框、长按弹出系统菜单、双击放大页面
- [ ] 文案出现"确定""操作成功""您""！"、技术错误码
- [ ] 中英文之间没空格；按钮该带"…"没带
- [ ] 玻璃叠玻璃、内容层用了玻璃、一屏超过一个着色主按钮
- [ ] 在降低透明度 / 降低动态效果 / 最大字号下界面坏掉
- [ ] 宽窗口：侧栏是贴边灰条加竖线、收起后成了 72px 图标栏、用 34pt 收缩大标题、内容左对齐右侧大片空白、有页码分页器（layout.md §15）
- [ ] 窄屏：用抽屉和汉堡按钮代替 Tab Bar；主从分类变成了分段控件
- [ ] 导航栏或工具栏里有深色模式按钮；同一设置出现在两处；外观设置没有"自动"
- [ ] 组头和组里唯一一项同名；一栏里出现两个标题；主从列表在详情并排时还带 chevron；侧栏选中项只变色、没有填充
- [ ] 空状态或错误装在空荡荡的大卡片里；同一个错误在每个模块里各说一遍
- [ ] 深色模式下玻璃控件看不清轮廓；纯色背景上的玻璃像"白圆片 + 投影"
- [ ] 顶部控件贴着窗口顶边；关闭的抽屉在屏幕边缘漏出阴影
- [ ] 图标语义错（设置用了滑杆图标，侧栏开关用了 ≡ 或 «）；分段控件没有底槽
- [ ] 点一下就出现蓝色描边/外发光：全局 `*:focus-visible { outline }`、`focus:ring-*`、`focus:border-blue`；大块区域（列表、详情栏、图表、滚动区）获得焦点时套了一圈大蓝框，或输入框聚焦时套蓝环（§10 焦点规则）
- [ ] 宽窗口主从两栏是写死的比例或固定宽度（`w-[430px]`、`col-span-2/3`），拖不动分隔线；拖动后详情栏里的图表不跟着重排（layout.md §15 主从）
- [ ] 横向卡片行：卡片宽度参差、首张吸附后贴死窗口边、圆角或阴影被滚动容器上下裁掉（layout.md §15 横向卡片行）
- [ ] 页面出现原生 `<select>`、`<input type="date">`、`<input type="time">`、`<input type="checkbox">` 或原生 `<details>` 带静态"展开"文字（必须换成 iOS 紧凑选择器、圆形勾选/开关、带旋转箭头的折叠行）
- [ ] 标题、状态条或徽标里混用 Emoji（🛑/⚠️/✅/🟢/⛔）替代 SF Symbols 与语义色标签
- [ ] 使用未定义的圆角 token（如 `rounded-control` 静默退化成 0px 直角）或徽标 `tone` 名称不匹配静默退化成灰底
- [ ] 按钮是扁平无高光无边缘的纯色块，缺少 iOS 27 顶部高光、`0.75px` 暗边与悬停反馈
- [ ] 浮层/菜单/日期选择器压在密集数据上时背景文字透出，或相反地被调成 `10–18px` / `90%` 死灰泥浆（必须用 `.lg-popover` 平衡扩散：`60%` 时 `blur 6.0px` / `alpha ~50%`）；或 `v-if` 首次打开弹出浮层时出现 `t=0ms` 不透明灰块（未用 `filterPool` + `Image.decode()` 门控），或未用 `LiquidGlass.createMorph` 从触发器做单水滴原地形变
- [ ] 高光与边缘露馅：仍然使用斜向 `135°` 随动高光导致左右白边炫光，或叠加位图 `specImg`（`--lg-spec > 0`）+ 粗 `::before` + 深色外侧白描边导致整圈泛白（必须保持 `--lg-spec: 0`、固定垂直 `180°` `1px` 上下边且 `24%–76%` 透明、深色下无外侧白圈），或 SVG `stdDeviation` 除以 2 导致折射态模糊稀薄一半
- [ ] 侧边栏/设置分类/表格/菜单选中态仍用蓝底蓝字矩形（必须改用 `rounded-full` 中性灰白胶囊 `bg-black/[0.08]` / 深色 `bg-white/[0.14]` + `font-semibold` + 彩色图标）；设置页宽屏左栏未 `sticky`、右栏缺少分类摘要头卡（`56×56` 圆角图标 + Title 2 Bold + 说明）、玻璃滑块缺少「透明 / 色调」图标或 `60%` 默认刻度
- [ ] **收回动画逐项检查（绝不只展开不收回）**：对 Menu、DatePicker、TimePicker、Select、Modal/Sheet、侧边栏与折叠区逐一测试「点外部 / 按 Escape / 选中条目 / 点关闭」，确认全部有平滑收回动画（`open` 与 `mounted` 双标志分离、侧栏 `visibility` 延迟 `0.36s`、折叠区双向过渡），无瞬间消失
- [ ] 桌面居中弹窗仍保留移动端顶部灰色拖拽条（应加 `sm:hidden`）；底部浮动栏缺少 `.lg-scroll-edge-bottom` 渐进模糊；6 卡网格出现 `5+1` 孤儿换行；KPI 数字/单位折成两行；按钮文案出现 `→`/`←` 或 `「」` 引号，图表坐标轴出现英文原始字段名
- [ ] 手机底部 Tab Bar 与桌面侧栏目的地不一致（如漏掉某个一级页面）
- [ ] 浏览器原生 `<input type="number">` 悬停冒出上下微调箭头，或整数范围调节没用 iOS `UIStepper`
- [ ] 桌面端顶部工具栏右侧空荡荡，视图级操作全挤在内容卡片内部
