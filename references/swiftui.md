# SwiftUI / UIKit 原生实现（iOS 26+）

原则：**系统控件和 `.glassEffect()` 优先，手搓为下策。** 系统玻璃自带折射、亮度自适应、无障碍降级，iOS 27 的材质改进（更强扩散、暗边、更亮高光、透明度滑块）也会自动生效，不用重新编译。

API 以 iOS 26 SDK 为准。iOS 27 新增 API 见 ios27-delta.md（多数待查）。拿不准签名时以 Xcode 自动补全 / developer.apple.com 为准。

## 1. 先让系统帮你做

重新编译到 iOS 26 SDK 后，下面这些自动变成液态玻璃，**不要再加自定义背景**：

- `TabView`（浮动胶囊 Tab Bar）、`NavigationStack` 的导航栏按钮、`.toolbar` 项
- `.sheet`（中档浮动、圆角同心）、`.popover`、`Menu`、`.confirmationDialog`、`alert`
- `Toggle`、`Slider`、`Picker(.segmented)` 的拇指交互
- 搜索：`.searchable` + `Tab(role: .search)`

会**关掉**系统玻璃的写法（除非用户要求，否则删掉）：
- `.toolbarBackground(.visible, …)` / 自定义 `toolbarBackground` 颜色
- `.presentationBackground(...)`
- 给 `TabView` 加 `UITabBarAppearance` 背景
- 在导航栏上铺自定义 `Color`/`Material`

## 2. Tab Bar

```swift
TabView {
    Tab("首页", systemImage: "house") { HomeView() }
    Tab("资料库", systemImage: "square.stack") { LibraryView() }
    Tab(role: .search) { SearchView() }          // 独立圆形搜索按钮
}
.tabBarMinimizeBehavior(.onScrollDown)            // 向下滚动收缩，向上展开
.tabViewBottomAccessory {                         // Tab Bar 上方的配件条（如迷你播放器）
    NowPlayingBar()
}
```

在配件里根据收缩状态切换布局：
```swift
@Environment(\.tabViewBottomAccessoryPlacement) var placement   // .inline / .expanded
```

## 3. 工具栏

```swift
.toolbar {
    ToolbarItemGroup(placement: .topBarTrailing) {   // 组内按钮共享一个玻璃胶囊
        Button("分享", systemImage: "square.and.arrow.up") {}
        Button("更多", systemImage: "ellipsis") {}
    }
    ToolbarSpacer(.fixed, placement: .topBarTrailing) // 切开成两个独立胶囊
    ToolbarItem(placement: .topBarTrailing) {
        Button("完成", systemImage: "checkmark") {}
            .buttonStyle(.glassProminent)             // 着色的主操作
    }
}
```

- 不想要某项的共享玻璃底：`.sharedBackgroundVisibility(.hidden)`（加在 ToolbarItem 上）
- 主操作着色：`.tint(.blue)` + `.buttonStyle(.glassProminent)`
- 滚动边缘效果：`.scrollEdgeEffectStyle(.soft, for: .top)`（`.hard` 用于有固定表头的列表）。iOS 27 的"统一工具栏底"由系统在此基础上自动处理。
- 让背景图延伸到侧栏/安全区下方：`.backgroundExtensionEffect()`

## 4. 自定义玻璃：`.glassEffect`

```swift
Text("Hello")
    .padding(.horizontal, 20).padding(.vertical, 12)
    .glassEffect()                                    // = .regular, in: .capsule

Image(systemName: "heart.fill")
    .frame(width: 48, height: 48)
    .glassEffect(.regular.tint(.pink.opacity(0.6)).interactive(), in: .circle)
```

- 材质：`.regular`（默认，适合大多数）、`.clear`（只用于照片/视频上方，需自行加暗化层）、`.identity`（不加玻璃，用于条件切换）
- `.tint(Color)`：只用于表达语义/主操作，不要当装饰色
- `.interactive()`：按压时放大回弹 + 触点泛光 + 跟手形变（仅 iOS，自定义可点击控件都应加）
- 形状：`.capsule`（默认）、`.circle`、`.rect(cornerRadius:)`、`ConcentricRectangle()` / `.rect(corners: .concentric)`（与容器同心，配合 `.containerShape(...)`）
- 修饰符顺序：`.glassEffect` 放在 padding/frame **之后**、其他外观修饰符之后；它会把内容当作前景放在玻璃上面

按钮：
```swift
Button("继续") {}.buttonStyle(.glass)
Button("购买") {}.buttonStyle(.glassProminent).tint(.blue)
Button("关闭", systemImage: "xmark") {}
    .buttonStyle(.glass).buttonBorderShape(.circle).controlSize(.large)
```

## 5. 融合与形变：GlassEffectContainer

玻璃不能采样玻璃，相邻的多个玻璃元素**必须**放进同一个容器，才能正确渲染并像水滴一样融合/分离：

```swift
@Namespace private var ns
@State private var expanded = false

GlassEffectContainer(spacing: 20) {           // spacing：多近开始融合
    HStack(spacing: 20) {
        Button { withAnimation(.bouncy) { expanded.toggle() } } label: {
            Image(systemName: expanded ? "xmark" : "plus").frame(width: 48, height: 48)
        }
        .glassEffect(.regular.interactive(), in: .circle)
        .glassEffectID("toggle", in: ns)

        if expanded {
            ForEach(["camera", "photo", "doc"], id: \.self) { s in
                Image(systemName: s).frame(width: 48, height: 48)
                    .glassEffect(.regular.interactive(), in: .circle)
                    .glassEffectID(s, in: ns)          // 有 ID 才会从按钮里"长"出来
            }
        }
    }
}
```

- `.glassEffectID(_:in:)`：出现/消失时与同容器内的玻璃做形变，必须配合 `withAnimation`
- `.glassEffectUnion(id:namespace:)`：把不相邻的几个元素合成一块玻璃
- `.glassEffectTransition(.matchedGeometry)`（默认，形变）/ `.materialize`（原地浮现）/ `.identity`
- 动画用 `.bouncy` 或 `.spring(duration: 0.4, bounce: 0.25)`（见 motion.md）

## 6. 转场

```swift
// 从按钮放大进入 Sheet / 详情页
.matchedTransitionSource(id: "compose", in: ns)          // 加在触发源上
.navigationTransition(.zoom(sourceID: "compose", in: ns)) // 加在目标视图上
```
工具栏按钮弹出的 Sheet / Menu / Popover，系统会自动从按钮形变出来。

## 7. UIKit

```swift
let glass = UIGlassEffect(style: .regular)   // .clear
glass.isInteractive = true
glass.tintColor = .systemBlue.withAlphaComponent(0.5)
let v = UIVisualEffectView(effect: glass)
v.cornerConfiguration = .capsule()           // iOS 26 新的圆角配置（含同心 .containerConcentric）
v.contentView.addSubview(label)              // 内容加到 contentView

// 融合容器
let container = UIVisualEffectView(effect: UIGlassContainerEffect())
(container.effect as? UIGlassContainerEffect)?.spacing = 20
container.contentView.addSubview(v)

// 出现动画：在动画块里把 effect 从 nil 设为 glass → materialize
UIView.animate { v.effect = glass }

// 按钮
var cfg = UIButton.Configuration.glass()      // .prominentGlass()
let b = UIButton(configuration: cfg)
```
Tab Bar 收缩：`tabBarController.tabBarMinimizeBehavior = .onScrollDown`；工具栏间隔：`UIBarButtonItem.fixedSpace()` / `.flexibleSpace()`。

## 8. 无障碍

系统玻璃自动处理。自定义部分读取：
```swift
@Environment(\.accessibilityReduceTransparency) var reduceTransparency
@Environment(\.accessibilityReduceMotion) var reduceMotion
@Environment(\.colorSchemeContrast) var contrast   // .increased
```
`reduceMotion` 时把 `.bouncy` 换成 `.easeInOut(duration: 0.2)` 或直接不动画。

## 9. 降级（iOS 18 及以下）

```swift
extension View {
    @ViewBuilder func lgGlass<S: Shape>(in shape: S) -> some View {
        if #available(iOS 26, *) {
            self.glassEffect(.regular.interactive(), in: shape)
        } else {
            self.background(.ultraThinMaterial, in: shape)
                .overlay(shape.stroke(.white.opacity(0.25), lineWidth: 0.5))
                .shadow(color: .black.opacity(0.12), radius: 12, y: 6)
        }
    }
}
```
旧系统上做不到真折射；如必须 1:1，可用 Metal shader（`layerEffect`）做边缘位移，思路同 web.md 的折射贴图。
