# iOS 27 可直接复制模板（Copy-Paste Templates）

本文件提供 6 个难通过文字描述 100% 还原的核心组件/动效模板。实现对应界面时，**直接复制 HTML 结构、CSS 类与 JS 接线**，不要从零重猜。

---

## 模板 1：零闪烁单水滴原地形变 `UIMenu` / `DatePicker`

> 要点：`.lg-glass` **直接挂在外层 `trigger` 上**（禁止套在内层 `<span>`，否则触发 Backdrop Root 闪跳）；`open`（逻辑开关）与 `mounted`（DOM 挂载）双标志分离；`.lg-popover` 固定 GPU `fallback`。

```html
<div id="sortWrap" class="lg-glass" style="display:inline-flex; height:44px; padding:4px; align-items:center; --lg-radius:9999px;">
  <button id="sortTrigger" type="button" aria-haspopup="menu" aria-expanded="false" style="height:36px; padding:0 14px;">
    排序
  </button>
</div>

<!-- 浮层挂到 body（fixed），避免被父容器 overflow-hidden 裁切阴影 -->
<div id="sortMenu" hidden class="lg-glass lg-popover lg-squircle" role="menu"
     style="position:fixed; z-index:75; min-width:216px; --lg-radius:26px; overflow:hidden;">
  <div id="sortMenuInner" style="padding-bottom:4px;">
    <div class="lg-menu-quick">
      <button type="button" class="lg-menu-quick-btn" data-dir="desc" aria-pressed="true">降序</button>
      <button type="button" class="lg-menu-quick-btn" data-dir="asc" aria-pressed="false">升序</button>
    </div>
    <div class="lg-menu-divider"></div>
    <div class="lg-menu-section">排序方式</div>
    <div style="padding:0 6px;">
      <button type="button" class="lg-menu-item" role="menuitemradio" aria-checked="true">
        <span class="lg-menu-check">✓</span>
        <span style="flex:1; text-align:left; font-weight:600;">涨跌幅</span>
      </button>
      <button type="button" class="lg-menu-item" role="menuitemradio" aria-checked="false">
        <span class="lg-menu-check"></span>
        <span style="flex:1; text-align:left;">最新价</span>
      </button>
    </div>
  </div>
</div>

<script>
const wrap = document.getElementById('sortWrap');
const trigger = document.getElementById('sortTrigger');
const menu = document.getElementById('sortMenu');
const inner = document.getElementById('sortMenuInner');

let open = false;
let mounted = false;
let morph = null;

function positionMenu() {
  const r = wrap.getBoundingClientRect();
  const w = 216, h = 240;
  const left = Math.max(12, Math.min(r.right - w, window.innerWidth - w - 12));
  const top = Math.max(12, Math.min(r.top, window.innerHeight - h - 12));
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
}

function show() {
  if (open) return;
  open = true;
  mounted = true;
  trigger.setAttribute('aria-expanded', 'true');
  positionMenu();
  menu.hidden = false;              // Vue/React 中用 v-if="mounted" + await nextTick()
  morph?.stop();
  morph = LiquidGlass.createMorph(menu, { content: inner, trigger: wrap });
  morph.open(LiquidGlass.menuFrame(wrap));
}

function hide({ restoreFocus = false } = {}) {
  if (!open) return;
  open = false;
  trigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger.focus();
  if (morph) {
    morph.close(() => {
      mounted = false;
      menu.hidden = true;
    });
    return;
  }
  mounted = false;
  menu.hidden = true;
}

trigger.addEventListener('click', () => (open ? hide() : show()));
document.addEventListener('pointerdown', (e) => {
  if (open && !menu.contains(e.target) && !wrap.contains(e.target)) hide();
}, true);
document.addEventListener('keydown', (e) => {
  if (open && e.key === 'Escape') { e.preventDefault(); hide({ restoreFocus: true }); }
}, true);
</script>
```

---

## 模板 2：侧栏收起 ↔ 顶部居中 `44px` 合并玻璃 Tab 胶囊

> 要点：侧栏收起时 `visibility: hidden` 必须延迟到 `0.36s` 滑出结束后生效；顶栏正中无缝呈现 `[显示边栏] | Tab 1 | Tab 2 ...`（`height: 44px`），内部使用 `LiquidGlass.createPillTrack`。

```html
<!-- 浮动侧栏：收起整块滑出，visibility 延迟到动画结束 -->
<aside id="sidebar" class="lg-glass lg-squircle"
       style="position:fixed; top:8px; bottom:8px; left:8px; width:260px; z-index:30; --lg-radius:22px;
              transition: transform .36s cubic-bezier(.22, 1, .36, 1), visibility 0s;">
  <button id="collapseBtn" type="button" aria-label="隐藏边栏">隐藏</button>
</aside>

<!-- 桌面 3 槽顶栏：左标题 + 中居中浮动胶囊（仅侧栏收起时显示） + 右工具按钮组（同高 44px） -->
<header style="display:flex; align-items:center; height:60px; padding:8px 24px 0; gap:12px;">
  <div style="flex:1; min-width:0;"><h1>实盘信号</h1></div>

  <nav id="topCapsule" hidden aria-label="快速导航" class="lg-glass"
       style="height:44px; padding:4px; display:inline-flex; align-items:center; --lg-radius:9999px;">
    <button id="expandBtn" type="button" aria-label="显示边栏" style="width:36px; height:36px; border-radius:9999px;">☰</button>
    <span aria-hidden="true" style="width:1px; height:16px; margin:0 4px; background:rgba(60,60,67,.22);"></span>
    <div id="topTabTrack" style="position:relative; display:inline-flex; align-items:center;">
      <div id="topTabPill" class="lg-pill-indicator" aria-hidden="true"></div>
      <button type="button" data-path="/" style="position:relative; z-index:1; height:36px; padding:0 12px;">总览</button>
      <button type="button" data-path="/strategy" style="position:relative; z-index:1; height:36px; padding:0 12px;">实盘信号</button>
      <button type="button" data-path="/browser" style="position:relative; z-index:1; height:36px; padding:0 12px;">数据浏览</button>
    </div>
  </nav>

  <div id="rightActions" style="flex:1; min-width:0; display:flex; justify-content:flex-end; gap:10px;">
    <!-- 同排玻璃胶囊严格 h-11 (44px) -->
  </div>
</header>

<script>
const sidebar = document.getElementById('sidebar');
const topCapsule = document.getElementById('topCapsule');
const topTrack = document.getElementById('topTabTrack');
const topPill = document.getElementById('topTabPill');
const pillCtrl = LiquidGlass.createPillTrack(topTrack, topPill, { activeIndex: 1, draggable: false });

function setCollapsed(collapsed) {
  sidebar.style.transition = collapsed
    ? 'transform .36s cubic-bezier(.22,1,.36,1), visibility 0s linear .36s'
    : 'transform .36s cubic-bezier(.22,1,.36,1), visibility 0s';
  sidebar.style.transform = collapsed ? 'translateX(calc(-100% - 16px))' : '';
  sidebar.style.visibility = collapsed ? 'hidden' : 'visible';
  topCapsule.hidden = !collapsed;
  if (collapsed) requestAnimationFrame(() => pillCtrl.measure());
}

document.getElementById('collapseBtn').onclick = () => setCollapsed(true);
document.getElementById('expandBtn').onclick = () => setCollapsed(false);
topTrack.querySelectorAll('button').forEach((btn, idx) => {
  btn.onclick = () => pillCtrl.setActive(idx);
});
</script>
```

---

## 模板 3：4 弹簧可拖拽分段控件 (`SegmentedControl`)

> 要点：轨道为纯平浅灰底（绝不与玻璃胶囊叠玻璃），指示块仅在移动/拖动中通过 `--lg-lens` 升为玻璃透镜，松手按速度 `project()` 吸附最近选项。

```html
<div id="segTrack" style="position:relative; display:inline-flex; padding:2px; border-radius:9999px; background:rgba(118,118,128,.12);">
  <div id="segPill" class="lg-pill-indicator" style="top:2px; bottom:2px;" aria-hidden="true"></div>
  <button type="button" style="position:relative; z-index:1; min-height:32px; padding:0 14px;">股票</button>
  <button type="button" style="position:relative; z-index:1; min-height:32px; padding:0 14px;">ETF</button>
  <button type="button" style="position:relative; z-index:1; min-height:32px; padding:0 14px;">自选</button>
</div>

<script>
const segCtrl = LiquidGlass.createPillTrack(
  document.getElementById('segTrack'),
  document.getElementById('segPill'),
  {
    activeIndex: 0,
    draggable: true,
    onSelect: (idx, btn) => console.log('selected:', idx, btn.textContent),
  }
);
document.querySelectorAll('#segTrack button').forEach((btn, idx) => {
  btn.addEventListener('click', () => segCtrl.setActive(idx));
});
</script>
```

---

## 模板 4：可拖拽 `Sheet` / 桌面居中 `Modal`

> 要点：`open` + `mounted` 双标志；单一像素轴 `Spring`（入场 `0.5/0.08`、退场 `0.36/0`、吸附 `0.46/0.1`）；移动端底部浮起（`8px` 边距、`38px` squircle）+ `#app` 景深缩小 `scale(.92)`；桌面端用 `sm:hidden` 隐藏 grabber；`inert`/滚动锁必须用 `matchMedia('(max-width: 1023px)')` 绑定窄屏断点。

```js
// 核心控制器伪代码（可直接贴入 Vue composable / React hook）
const PRESENT = { duration: 0.5, bounce: 0.08 };
const DISMISS = { duration: 0.36, bounce: 0 };
const SNAP = { duration: 0.46, bounce: 0.1 };

const height = window.innerHeight;
const sheetS = LiquidGlass.spring({ value: height }, PRESENT); // 0 = 展开，height = 收起在屏底
const tracker = LiquidGlass.velocityTracker();

sheetS.on((y) => {
  panelEl.style.transform = `translate3d(0, ${Math.max(0, y).toFixed(1)}px, 0)`;
  const p = 1 - Math.min(1, Math.max(0, y / height));
  scrimEl.style.opacity = (0.45 * p).toFixed(3);
  if (appRoot && window.matchMedia('(max-width: 639px)').matches) {
    const s = 1 - 0.08 * p;
    appRoot.style.transform = p > 0.001 ? `scale(${s.toFixed(4)})` : '';
    appRoot.style.borderRadius = p > 0.001 ? `${(22 * p).toFixed(1)}px` : '';
  }
});

function openSheet() {
  mounted = true;
  sheetS.to(0, PRESENT);
}
function closeSheet(velocity = 0) {
  sheetS.to(height, {
    ...DISMISS,
    velocity,
    onDone: () => {
      mounted = false;
      if (appRoot) { appRoot.style.transform = ''; appRoot.style.borderRadius = ''; }
    },
  });
}
function onDragMove(dy) {
  tracker.add(dy);
  const y = dy < 0 ? LiquidGlass.rubberband(dy, height, 0.25) : dy;
  sheetS.stop();
  sheetS.x = y;
  sheetS._emit();
}
function onDragEnd() {
  const v = tracker.velocity();
  const projected = LiquidGlass.project(sheetS.x, v, 0.992);
  if (projected > height * 0.35 || v > 700) closeSheet(v);
  else sheetS.to(0, { ...SNAP, velocity: v });
}
```

---

## 模板 5：玻璃透镜开关 (`Switch`) & `60%` 刻度透明度滑块 (`Slider`)

> 要点：开关拇指 `39×24`（轨道 `63×28`），按下放大 `1.35×` 变成透明玻璃透镜透出轨道颜色，拖过中点变色、松手按 `project()` 吸附；滑块在 `60%` 处放中线刻度，拖出端点用 `rubberband` 轻拉伸。

```js
// Switch 指针交互骨架（track: 63x28, thumb: 39x24, travel = 20px）
const TRAVEL = 20;
const thumbX = LiquidGlass.spring({ value: checked ? TRAVEL : 0 }, { duration: 0.35, bounce: 0.2 });
const lensS = LiquidGlass.spring({ value: 0 }, { duration: 0.25, bounce: 0.2 });
const tracker = LiquidGlass.velocityTracker();

function renderSwitch() {
  const scale = 1 + 0.35 * lensS.x;
  thumbEl.style.transform = `translate3d(${thumbX.x.toFixed(2)}px, 0, 0) scale(${scale.toFixed(3)})`;
  // lensS > 0.15 时 thumb 切半透明白 + 1px 高光，静止回实心白
  thumbEl.style.background = `rgba(255,255,255,${(1 - 0.62 * lensS.x).toFixed(2)})`;
  trackEl.style.backgroundColor = thumbX.x > TRAVEL / 2 ? '#34C759' : 'rgba(120,120,128,.32)';
}
thumbX.on(renderSwitch);
lensS.on(renderSwitch);

// Slider 60% 刻度：在轨道内绝对定位 left: 60% 1px x 8px 半透明竖线；
// pointermove 超出 [0, trackWidth] 时用 LiquidGlass.rubberband(overflow, trackWidth, 0.25) 轻拉轨道本身。
```

---

## 模板 6：宽屏 `sticky` 设置页骨架 + 无外框输入行 + 双向折叠区 (`Accordion`)

```html
<div style="display:grid; grid-template-columns:220px minmax(0, 720px); gap:24px; justify-content:center; padding:24px;">
  <!-- 左栏 sticky 锚定 -->
  <aside style="position:sticky; top:24px; align-self:start;">
    <!-- 分类胶囊按钮：bg-black/[0.08] rounded-full -->
  </aside>

  <!-- 右栏：摘要头卡 + 分组列表输入行 + 双向折叠区 -->
  <main style="display:flex; flex-direction:column; gap:20px;">
    <section class="lg-squircle" style="display:flex; align-items:center; gap:16px; padding:20px; border-radius:26px; background:#fff;">
      <div style="width:56px; height:56px; border-radius:14px; background:#007AFF; color:#fff; display:grid; place-items:center;">⚙</div>
      <div>
        <h2 style="font-size:22px; font-weight:700; margin:0;">外观与玻璃</h2>
        <p style="margin:4px 0 0; opacity:.68; font-size:15px;">调节全局液态玻璃透明度与主题模式</p>
      </div>
    </section>

    <!-- 无外框输入行：字号 >= 16px 防 iOS Safari 缩放，聚焦只加深底色、不改 border-width -->
    <label style="display:flex; align-items:center; justify-content:space-between; min-height:44px; padding:8px 16px; border-radius:26px; background:#fff;">
      <span>可用现金 (元)</span>
      <input type="text" inputmode="decimal" value="27234.63"
             style="width:160px; min-height:36px; padding:0 12px; border:0; outline:none; border-radius:10px;
                    font-size:16px; text-align:right; font-variant-numeric:tabular-nums;
                    background:rgba(118,118,128,.12); box-shadow:inset 0 0 0 1px rgba(0,0,0,.04);" />
    </label>

    <!-- 双向展开/收回折叠区 -->
    <div class="lg-accordion" data-open="false" style="border-radius:26px; background:#fff; padding:12px 16px;">
      <button type="button" onclick="this.parentElement.dataset.open = this.parentElement.dataset.open === 'true' ? 'false' : 'true'"
              style="width:100%; display:flex; justify-content:space-between; align-items:center; min-height:44px; border:0; background:none; cursor:pointer;">
        <span>高级参数</span><span>⌄</span>
      </button>
      <div class="lg-accordion-body">
        <div>
          <p style="margin:8px 0;">折叠内容：展开与收起均由 grid-template-rows 0fr ↔ 1fr 平滑过渡。</p>
        </div>
      </div>
    </div>
  </main>
</div>
```
