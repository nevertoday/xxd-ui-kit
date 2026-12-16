# xxd-icons 演示站栅格系统检查报告（GRID-AUDIT）

> 检查基线：`icons-grid` 分支（切自 `main` `56567751`）
> 检查对象：`packages/xxd-icons/site/style.css`、`packages/xxd-icons/site/app.js`、`packages/xxd-icons/scripts/site.mjs`（构建产物 `_site/index.html` 与 `_site/en/index.html`）
> 理论与设计依据：Josef Müller-Brockmann《Grid Systems in Graphic Design》（页框、页边、栏、栏间距、模块、基线网格、对齐线）、`docs/DESIGN-PRINCIPLES.md`（§2 颜色、§3 圆角、§4 线、§6 字体与间距/对齐、§7 图标、§8 动效、§12 响应式与触屏）、`AGENTS.md` 硬规则。
> 实测环境：无头 Google Chrome（Playwright，2x DPR），`file://` 直接加载中英两页，实测 5 个视口宽度（`360 / 768 / 1024 / 1280 / 1440`）× 亮暗两套主题，并打开窄屏底部详情抽屉实测。以下明确区分 **【实测】** 与 **【推断】**。

---

## 一、本站点版面网格定义

按照 Müller-Brockmann 的版面网格理论，将 `icons.xiaoxiaodong.ai` 定义为一套由 CSS 变量驱动的响应式 **12 / 8 / 4 栏网格 + 4px 基线与间距刻度 + 图标模块格网**：

### 1.1 页面网格参数（全部写入 `:root` CSS 变量，版面由此推导）

| 断点区间（命中测试宽度） | 版面最大宽度 `--page` | 栏数 `--cols` | 页边 `--margin` | 栏间距 `--gutter` | 内容区宽度（实算） | 单栏宽 `--col`（实算） |
|---|---:|---:|---:|---:|---:|---:|
| 桌面 `>= 1024px`（`1440`） | `1280px`（居中，外余 `80px × 2`） | `12` | `24px` | `24px` | `1232px`（`x = 104..1336`） | `80.67px`（3 栏 `290` / 6 栏 `604` / 9 栏 `918`） |
| 桌面 `>= 1024px`（`1280`） | `1280px` | `12` | `24px` | `24px` | `1232px`（`x = 24..1256`） | `80.67px`（3 栏 `290` / 6 栏 `604` / 9 栏 `918`） |
| 桌面 `>= 1024px`（`1024`） | `1280px` | `12` | `24px` | `24px` | `976px`（`x = 24..1000`） | `59.33px`（3 栏 `226` / 6 栏 `476` / 9 栏 `726`） |
| 平板 `641–1023px`（`768`） | `1280px` | `8` | `24px` | `16px` | `720px`（`x = 24..744`） | `76.00px`（全整像素） |
| 手机 `<= 640px`（`360`） | `1280px` | `4` | `16px` | `16px` | `328px`（`x = 16..344`） | `70.00px`（全整像素） |

> 注：断点严格对齐 `DESIGN-PRINCIPLES.md §12`（`640` / `1024`）。全宽横带（`.bar`、`.about`、`.foot`）的外框负责 100% 视口宽度的底色与 1px 发丝线，内部 `.bar__in` / `.about__in` / `.foot__in` 与 `.top` / `.hero` / `.layout` 共享完全相同的 `--page`、`--margin`、`--cols`、`--gutter`。

### 1.2 基线网格与间距刻度

- **基线网格 `--baseline: 4px`**：所有文字行高落在 4px 网格上，字号与行高严格按 `DESIGN-PRINCIPLES.md §6` 成对使用（`11/16`、`12/16`、`12/20`、`13/20`、`14/20`、`14/24`、`16/24`、`16/28`、`20/28`、`32/40`、`44/52`；固定高度单行控件写 `line-height: 1` 由控件高度垂直居中）。
- **间距刻度**：只用 4px 刻度（`4 / 8 / 12 / 16 / 20 / 24 / 32 / 48 / 56 / 64`）与用途令牌（`--inset-sm: 12`、`--inset-md: 16`、`--inset-lg: 20`，文字开头容器纵向小一档 `--inset-*-y: 8/12/16`；关系间隔 `--gap-tight: 4` < `--gap-items: 8` < `--gap-block: 16` < `--gap-group: 32`）。
- **合法光学半档例外（仅两类，均有原则依据）**：
  1. `6px`（`--space-1-5`）：按钮内图标与文字之间的光学间隔（`§6` 明确允许「6px：图标和字之间」）。
  2. `-6px`（桌面 32px 按钮时 `calc((var(--icon-btn) - 20px) / -2)`）：顶栏 `#theme` 与抽屉 `.panel__close` 等角上幽灵图标按钮的右外扩，使 20px 图标图形的右边缘严格贴齐右页边线（`§6 D58`）。手机 44px 按钮时该表达式自动算出 `-12px`，亦在 4px 网格上。

### 1.3 主对齐轴与栏跨度（每个主要元素都能报出落在哪条栏线上）

| 区块 | 桌面 `>= 1024px`（12 栏） | 平板 `641–1023px`（8 栏） | 手机 `<= 640px`（4 栏） |
|---|---|---|---|
| **顶栏 `.top`** | `.brand` 占 `1–4` 栏（左起第 1 线）；`.top__nav` 占 `5–12` 栏右对齐（`#theme` 图标右沿贴第 13 线） | `.brand` `1–4` 栏；`.top__nav` `5–8` 栏右对齐 | `.brand` `1–2` 栏；`.top__nav` `3–4` 栏右对齐 |
| **开头 `.hero`** | 第 1 行：`.hero__text` 占 `1–6` 栏，`.hero__install` 占 `7–12` 栏（左起 **第 7 线**）；<br>第 2 行：`.stats` 跨 `1–12` 栏（`subgrid`），4 项各占 3 栏，分别起于 **第 1 / 4 / 7 / 10 线** | 纵向堆叠均跨 `1–8` 栏；`.stats` 4 项各占 2 栏（起于第 1 / 3 / 5 / 7 线） | 纵向堆叠均跨 `1–4` 栏；`.stats` 2×2 排列，每项占 2 栏（起于第 1 / 3 线） |
| **搜索条 `.bar__in`** | `.search` 占 `1–6` 栏（左起第 1 线）；`.bar__opts` 占 `7–12` 栏（左起 **第 7 线**，`.count` 右贴第 13 线） | `.search` 跨 `1–8` 栏；`.bar__opts` 跨 `1–8` 栏（`.count` 右贴第 9 线） | `.search` 跨 `1–4` 栏；`.select` 占 `1–2` 栏、`.seg` 占 `3–4` 栏；`.count` 跨 `1–4` 栏（左起第 1 线） |
| **主工作区 `.layout`** | `.browse` 占 `1–8` 栏（左起第 1 线）；`.panel` 占 `9–12` 栏（左起 **第 9 线**，右贴第 13 线） | `.browse` 跨 `1–8` 栏；`.panel` 为全宽底部抽屉（左右内边距 = `--margin` 对齐页边） | `.browse` 跨 `1–4` 栏；`.panel` 为全宽底部抽屉（左右内边距 = `--margin` 对齐页边） |
| **画法与用法 `.about__in`** | 左栏（画法）占 `1–6` 栏；右栏（怎么用）占 `7–12` 栏（左起 **第 7 线**） | 纵向堆叠均跨 `1–8` 栏 | 纵向堆叠均跨 `1–4` 栏 |
| **页脚 `.foot__in`** | 跨 `1–12` 栏（正文起于第 1 线） | 跨 `1–8` 栏（起于第 1 线） | 跨 `1–4` 栏（起于第 1 线） |

整页在桌面端只存在两条内部纵向主轴：**第 7 线（6+6 中轴）** 串联起 `.hero__install`、`.stats` 第 3 项、`.bar__opts`、`.about` 右栏；**第 9 线（8+4 工作区轴）** 切分 `.browse` 与 `.panel`；再加外框的 **第 1 线（左页边）** 与 **第 13 线（右页边）**。

### 1.4 图标模块格网（Grid Fields）与控件尺子

- **图标模块 `.cells`**：`--cell-min: 96px`（= 24px 图标网格 × 4），`--cell-h: 104px`（手机 `<= 640px` 为 `96px`，均为 8px/4px 整数倍）。
  - 1440 / 1280 宽下（`.browse` 8 栏 = `813.33px`）：恰好排成 **8 列**（与 8 个版面栏 1:1 对应），每格约 `101.7 × 104px`（接近 1:1 正方形模块）。
  - 1024 宽下（`.browse` 8 栏 = `642.67px`）：排成 **6 列**，每格约 `107.1 × 104px`（接近 1:1 正方形模块）。
  - 768 宽下（`.browse` 8 栏 = `720px`）：排成 **7 列**，每格约 `102.9 × 104px`（接近 1:1 正方形模块）。
  - 360 宽下（`.browse` 4 栏 = `328px`）：排成 **3 列**，每格约 `109.3 × 96px`（标签不挤断，触控区远大于 `44 × 44px`）。
- **控件高度尺子（`§12 / COMPONENT-JURY J1`）**：
  - 桌面端：`--control-h: 40px`（搜索条同行全部控件统一 40px）、`--control-h-sm: 32px`（面板次级操作、小标签页、代码复制）、`--control-h-xs: 24px`（画法标注 chip、只读标签）、`--icon-btn: 32px`。
  - 手机 `<= 640px` 与粗指针 `pointer: coarse`：`--control-h: 44px`、`--control-h-sm: 44px`、`--icon-btn: 44px`，所有交互控件不小于 `44px` 高。

---

## 二、改前逐项偏离清单（共 18 处）

以下每一条均标明【实测】数据（取自改前无头浏览器 `measurements.json` 与截图）或【推断】（代码/规则判断）。

### A. 栏网、对齐线与溢出碰撞（6 处）

| # | 元素 | 改前实测 / 源码现状 | 应该是什么 | 依据原则 |
|---|---|---|---|---|
| 1 | `.hero` / `.bar` / `.layout` / `.about` 跨区块栏线与栏间距 | **【实测】** 1280px 中文下四块右侧左沿分别落在 `x=709.02`（hero，gap `56`）、`x=834`（bar，gap `24`，英文漂移到 `782.11`）、`x=920`（panel，gap `32`）、`x=668`（about，gap `56`）；1024px 中文下分别为 `572.08`、`578`、`664`、`540`。出现小数像素（`629.02 / 709.02`）和 3 种不同栏间距。 | 全部纳入统一 12 栏网（`--gutter: 24px`）：hero 右、bar 选项、about 右同落第 7 线（1280 下 `x=652`，1024 下 `x=524`）；panel 落第 9 线（1280 下 `x=861.33`，1024 下 `x=690.67`）。 | Müller-Brockmann 共享栏线与统一栏间距原则；`§6` 对齐线 |
| 2 | `.stats` 统计数字条（严重重叠） | **【实测】** 源码写 `auto auto minmax(0, 1.3fr) auto; gap: 0 28px`，`dt` 不折行。导致第 3 列在中文 1024px 被压到 `w=77.33px`（`1432 / 1512` 压到 `MIT` 上）、英文 1024px 被压到 **`w=0px`**、英文 1280/1440px 仅 `w=127.06px`（`1,432 / 1,512` 撞上 `MIT`）。`28px` 栏距也非标准间距。 | 提升为 `.hero` 第 2 行全宽 `subgrid`：桌面 4 项各占 3 栏（1024 下每项 `226px`、1280 下 `290px`），平板 4×2 栏（`168px`），手机 2×2（每项 2 栏 `156px`，且 `dt` 缩为 `16/24` 防英文贴边）。 | Müller-Brockmann 模块对齐；`§6 D91` 数字永不截断或碰撞 |
| 3 | `.bar__opts` 英文 360px 横向溢出（严重） | **【实测】** 英文 360px 下 `documentElement.scrollWidth = 379px`（视口 `360px`，横向溢出 **19px**）；`.bar__opts` 宽 `363.23px`（`right=379.23`），因 `<=640px` 强写 `flex-wrap: nowrap; gap: 12px`。 | 360px 下 `.bar__opts` 改为 2+2 栏网格（`.select` 占 1–2 栏 `156px`，`.seg` 占 3–4 栏 `156px` 内四等分），`.count` 跨 1–4 栏左对齐第 1 线，`scrollWidth === 360`。 | `§12` 响应式无横向滚动；4 栏网格对齐 |
| 4 | `#theme` 与 `.panel__close` 幽灵图标按钮右沿 | **【实测】** 1280px 下 `#theme`（`32×32`，内图标 `20×20`）盒右沿在 `x=1256`，导致 20px 图标图形右沿停在 `x=1250`，内缩 6px；360px 抽屉内 `#p-close` 同理。 | 右侧外让 `margin-right: calc((var(--icon-btn) - 20px) / -2)`（桌面 `-6px`、手机 `-12px`），让图标图形右沿严格落在右页边线上。 | `§6 D58`「角上的幽灵图标按钮按图标对齐，往外让出（按钮 − 图标）/ 2」 |
| 5 | 窄屏 `.panel` 底部抽屉左右页边 + `.about`/`.foot` 顶线外探 | **【实测】** 360px 下页面页边 `16px`，但打开的抽屉 `padding` 仍写死 `20px`（文字起于 `x=20` 而非 `16`）；768px 下页面页边将统一为 `24px`，抽屉仍 `20px`。另 1440px 下 `.about` / `.foot` 顶线宽 `1280px`（`x=80..1360`），在内容 `104..1336` 外多出 24px 悬空短尾；`.bar` 内部靠重复声明的 `calc((100% - var(--page))/2 + ...)` 凑居中。 | 抽屉左右内边距改用 `var(--margin)`，与底层页面对齐；`.bar` / `.about` / `.foot` 统一为全宽外带（画 100% 发丝线）+ 内部居中栅格容器 `__in`。 | Müller-Brockmann 页边连续性；`§6 D57` 外线对齐 |
| 6 | `.tabs` 首标签与下方 `.code` 正文内线未对齐 & `.layout` 顶部起线错位 | **【实测】** `.hero__install .tabs button` 左内边距 `12px`，下方 `.code pre` 左内边距 `20px`，差 `8px`；`.code--panel pre` 左内边距 `14px`、上方 `#p-tabs button` `10px`，差 `4px`。`.layout` 顶部 `padding-top: 8px` + `.group` `padding-top: 32px` + `.panel` `margin-top: 32px` 拼凑出 `40px` 顶距且 `.panel` 顶部写死 `top: 96px`（比 `.bar` 底边多出 `26px` 非 4px 刻度）。 | `.hero__install .tabs button` 与 `.hero .code pre` 同用 `16px` 左内边距，`#p-tabs button` 与 `.code--panel pre` 同用 `12px`，文字落在同一条内线。`.layout` 统一 `padding-top: 32px`，首个可见 `.group` 与 `.panel` 顶部齐平且 `top` 由 `calc(var(--bar-h) + var(--gap-block))` 算出。 | `§6 D57`「对齐只有两条线：外线与内线，不许差 1–3px」；去硬编码 |

### B. 图标模块格网与同行控件高度（2 处）

| # | 元素 | 改前实测 / 源码现状 | 应该是什么 | 依据原则 |
|---|---|---|---|---|
| 7 | `.cells` / `.cell` 图标格网模块与非 4px 内边距 | **【实测】** 1024px 下 5 列每格 `121.39 × 104px`（偏扁）；1280px 下 8 列 `107.88 × 104px`；`.cell` `padding: 16px 6px 10px`（`10px` 不在 4px 刻度上，`6px` 非图标文字间半档）；手机端又额外把 `--cell-gap` 改成 `6px`、给 `.cells--results .cell` 写 `padding-block: 8px` 打补丁。 | `--cell-min: 96px`（= 24×4），`--cell-h: 104px`（`<=640` 为 `96px`），`--cell-gap: 8px` 全端统一，`.cell` `padding: 12px 8px`。1280/1440 为 8 列（与 8 栏 1:1），1024 为 6 列（`107×104` 近正方形），768 为 7 列（`103×104`），360 为 3 列（`109×96`）。 | Müller-Brockmann 模块网格；`§6` 4px 间距刻度 |
| 8 | `.bar` 同行控件高度不一致 | **【实测】** 1024/1280/1440 桌面端同一行内：`.search` 高 **`44px`**，`.select select` 高 **`32px`**，`.seg button` 高 **`32px`**，高低错开 12px。 | 桌面端统一 `--control-h: 40px`，`.search`、`.select select`、`.seg button` 同行同高 `40px`；360px 及粗指针统一 `44px`。 | `§12`「同一行的东西一样高、在一条线上」；`COMPONENT-JURY J1` |

### C. 4px 基线网格与字号/行高配对（5 处）

| # | 元素 | 改前实测 / 源码现状 | 应该是什么 | 依据原则 |
|---|---|---|---|---|
| 9 | `body` 基准行高（污染 50+ 元素） | **【实测】** `body` 写 `font: 14px / 22px`，**`22px` 不在 4px 网格上**，且直接继承给 `.top__nav`（13/22）、`.copybtn`（12/22）、`.select`（12/22）、`.select select`（13/22）、`.seg`（12/22）、`.count`（12/22）、`.btn`（13/22）、`.search input`（16/22）、`.rules`（14/22）等 54 处元素。 | `body` 改为 `14px / 20px`；`.rules` 说明段落用 `14px / 24px`；所有改字号的规则显式声明配对行高（`.top__nav` `13/20`、`.select`/`.seg`/`.count` `12/16`、`.hint` `13/20`、固定高度单行控件写 `line-height: 1`）。 | `§6` 行高落在 4px 网格上；改字号必须同时写配对行高（`D162–D165`） |
| 10 | `kbd` 与 `.code--panel pre` 行高不在 4px 网格 | **【实测】** `kbd` 为 `12px / 18px`（`18` 非 4 的倍数）；`.code--panel pre` 为 `11px / 18px`（`18` 非 4 的倍数，且多行代码用 `11px` 小于 12px 下限）。 | `kbd` 改为 `11px / 16px`（键帽盒高 `20px` 居中，`.keys kbd` 高 `16px`）；`.code--panel pre` 改为 `12px / 20px`（与 `.hero .code pre` 统一，`max-height: 144px` 完整容纳 6 行）。 | `§6` 表（角标/快捷键 `11/16`、折行说明/代码 `12/20`、`D69` 等宽字不小于 12px） |
| 11 | `.brand` / `.empty__title` / `.panel h2` 偏离字号阶梯 | **【实测】** `.brand` `15px / 24px`、`.empty__title` `15px / 24px`（`15px` 已从设计宪法阶梯移除）、`.panel h2` `18px / 28px`（`18px` 不在阶梯上）。 | `.brand` 改为 `14px / 20px`（等宽字小一档）；`.empty__title` 改为 `16px / 24px`（块级标题）；`.panel h2` 改为 `20px / 28px`（字重保持 `500`）。 | `§6` 字号阶梯 `11 · 12 · 13 · 14 · 16 · 20 · 24 · 28`（`D20 / D66 / D67`） |
| 12 | 中文 `h1` 误设负字距 & 英文衬线回退缺黑体 | **【实测】** `h1` 全局写了 `letter-spacing: -0.01em`（影响中文）；`:lang(en)` 字体栈 `ui-serif, "New York", Georgia, ... serif` 未在 `serif` 前放中文字体（**【推断】** 英文页若夹入中文会回退到宋体）；`<b>` 未显式限制在 `600`。 | 用 `--font-title` / `--weight-title` / `--tracking-title` 令牌，仅 `:lang(en)` 设 `-0.01em` 和带中文黑体回退的系统衬线；`:where(b, strong, th) { font-weight: 600; }`。 | `§6 D183–D186` 中文不改字距、英文标题 `-0.01em`、不用宋体、字重仅 400/500/600 |
| 13 | `.tabs` / `.tabs--small` 按钮高度不在 4px 网格 | **【实测】** `.hero .tabs button` 高 `38px`（`padding: 8px 12px` + 2px 线）；`#p-tabs button` 高 `34px`（`padding: 6px 10px` + 2px 线，`10px` 非 4px 刻度）。 | 显式使用控件高度尺子：`.tabs button` 高 `var(--control-h)`（`40px` / 手机 `44px`），`.tabs--small button` 高 `var(--control-h-sm)`（`32px` / 手机 `44px`），`line-height: 1`。 | `§6` / `J1` 控件高度与 4px 刻度 |

### D. 4px 间距刻度与用途令牌偏离（3 处）

| # | 元素 | 改前实测 / 源码现状 | 应该是什么 | 依据原则 |
|---|---|---|---|---|
| 14 | 非 4px 刻度的硬编码内边距与间距（10 处散落值） | **【实测】** `.copybtn` `top: 10px; right: 10px; height: 28px; padding: 0 10px`；`.search` `gap: 10px`；`input#q` 浏览器默认 `padding: 1px 2px`；`.select select` `padding-left: 10px`（背景箭头 `right 6px`）；`.code--panel pre` `padding: 12px 14px`；`.toast` `padding: 8px 14px`；`.chip` `padding: 0 6px`；`kbd` `padding: 0 6px`；`.hero .code pre` `padding-right: 88px`（魔数）。 | 全部归整至 4px 刻度与用途令牌：`.copybtn` `top/right: 12px; height: var(--control-h-sm); padding: 0 12px`；`.search` `gap: 8px`；`input#q` `padding: 0`；`.select select` `padding: 0 28px 0 12px`（箭头 `right 8px`）；`.code--panel pre` `padding: 12px`；`.toast` `padding: 8px 16px`；`.chip` `height: 24px; padding: 0 8px`；`kbd` `padding: 0 4px`；`.hero .code pre` `padding: 16px 104px 16px 16px`。 | `§6 D54–D56` 间距只用 4px 刻度与用途令牌 |
| 15 | `.panel` 顶部内边距光学不均 + `.keys` 负外边距补丁 + 零散 `2px` 间距 | **【实测】** `.panel` 四边等写 `20px`（以 `h2` 文字开头，加上半行距显得顶边距大于左右）；`.keys` 写 `margin: -8px 0 20px` 抵消 `.panel__actions` 的 `margin-bottom: 20px`；`.panel__meta` `margin-top: 2px`、`.facts dd` `margin-top: 2px`、小屏 `.rules div` `gap: 2px`（均非托盘/角标场景）。 | `.panel` 改用 `padding: var(--inset-lg-y) var(--inset-lg) var(--inset-lg)`（`16px 20px 20px`）；`.panel__actions` `margin: 12px 0` + `.keys` `margin: 0 0 20px` 去掉负外边距；三处 `2px` 统一改为 `--gap-tight`（`4px`）。 | `§6 D55`「看起来四边一样」；`§6` 半档 `2px` 仅给托盘内缩、标签和角标 |
| 16 | `.about` 窄屏列间 `40px` & `.foot p` 末尾多余下边距 | **【实测】** `<=1023px` `.about` `gap: 40px`（未复用 `--gap-group: 32px`）；`.foot p` 写 `margin: 0 0 4px` 导致最后一段底下多出 4px 尾距；`.sizes div` `gap: 6px`（可归入 `--gap-tight: 4px`）；`.keys > span + span::before` `margin: 0 6px`（可归入 `4px`）。 | `.about` 窄屏 `row-gap: var(--gap-group)`（`32px`）；`.foot p { margin: 0; } .foot p + p { margin-top: 4px; }`；`.sizes div` `gap: 4px`；`.keys` 分隔点 `margin: 0 4px`。 | `§6 D54` 用途令牌统一，减少不必要的半档例外 |

### E. 360px 移动端触控控件高度与无障碍细节（2 处）

| # | 元素 | 改前实测 / 源码现状 | 应该是什么 | 依据原则 |
|---|---|---|---|---|
| 17 | 360px 下 12 类交互控件高度小于 44px | **【实测】** 360px 下高度均不足 44px：`#theme`（`32`）、`.top__nav a`（`22`）、`.hero .tabs button`（`38`）、`.copybtn`（`28`）、`.select select`（`32`）、`.seg button`（`32`）、`.panel__close`（`32`）、`.rulechip`（`24`，粗指针下也仅 `32`）、`#p-tabs button`（`34`）、`#p-copy` / `#p-download` / `#p-source`（`32`）、`#p-kw button.chip`（`22`）。 | `@media (max-width: 640px)` 与 `@media (pointer: coarse)` 统一设 `--control-h: 44px; --control-h-sm: 44px; --icon-btn: 44px;`，覆盖顶栏链接、所有按钮/标签页/下拉/分段/画法 chip/可点击关键词 chip，全部 `>= 44px` 高（段落内行内文本链接与只读 `span.chip` 保持文本行高，不撑裂正文）。 | `§12 D115` / `§13` 手机与粗指针控件不小于 44 高 |
| 18 | 浮层暗色抬起层、安全区与焦点框细节 | **【实测/源码】** 窄屏底部抽屉 `.panel` 暗色模式仍用 `--paper`（`#201f1a`）未抬起一档；`.toast` 未留 `env(safe-area-inset-bottom)`；`.select select` 聚焦走默认外扩黑框（黑框套灰框）；`.btn` / `.iconbtn` 等 `:hover` 未包进 `@media (hover: hover)`（**【推断】** 触屏点击后可能残留悬停态）。 | 补齐 `--paper-raised`（暗色 `#292720`）给窄屏抽屉；`.toast` 底部避让安全区；`<select>` 聚焦改用 2px 内贴框线（与 `.search` 一致）；悬停态收进 `@media (hover: hover)`；链接下划线改用 `--line-control`（≥3:1）。 | `§2` 浮层抬起与链接下划线 `D79`、`§4` 一个框只有一个框、`§12 D119–D120` |

---

## 三、明确保持不变的部分与理由

1. **图标源码与生成文件（`src/` 全部不动）**：任务约定，且 `24 网格 / 1.5 线宽 / 圆头 / 方角` 已有独立门禁测试。
2. **中心线描绘动画与图标飞入大图（`app.js`）**：按要求完整保留，且 `app.js` 的 `fly()`、`trace()`、方向键 `cols` 计算均实时读取 DOM 几何，无需改动即可无缝适配新栅格。
3. **窄屏抽屉 `.spec__stage` 保持 `max-width: 240px`**：`240px = 10 × 24px`（图标 24 网格的 10 倍整数模块），在 78vh 底部抽屉里能保证打开后首屏同时看到大图、标注规则与 5 档尺寸对照，左沿严格贴齐 `--margin`（第 1 线）。
4. **段落内行内文本链接（`.foot a`、`.empty a`）与只读标签（`span.chip`）**：属于正文内嵌链接或非交互标签，不拉高到 44px，避免撑裂行高破坏基线网格。
5. **`.bar` 半透明背景 `color-mix()`**：与主站 `packages/xxd-site/public/site.css` 顶栏写法一致，保持吸顶滚动时的通透层次；演示站属独立 MIT 包，不依赖 `@xxd/css`。

---

## 四、改后验证结果与截图路径

### 4.1 改后实测数据（中英两页 × 5 宽度全量通过）

| 视口宽 | `scrollWidth`（中/英） | 第 1 线（左沿） | 第 7 线（hero 右 / stats#3 / bar 选项 / about 右） | 第 9 线（panel 左沿） | 右页边线（`#theme` 图标右沿） | 图标模块列 × 格尺寸 | 行高偏离 | 间距偏离（合法半档数） | 360px 最小控件高 |
|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|
| `360` | `360 / 360` | `16` | 单栏 `16`（`.stats` #2/#4、`.seg` 落第 3 线 `188`） | 底部抽屉（内沿 `16`） | `344` | `3 列 × (109 × 96px)` | `0` | `0`（`2`：按钮图标字距 `6px`） | `44px`（主页面与抽屉均 `>= 44`） |
| `768` | `768 / 768` | `24` | 单栏 `24`（`.stats` 4 项落 `24 / 208 / 392 / 576`） | 底部抽屉（内沿 `24`） | `744` | `7 列 × (102.7 × 104px)` | `0` | `0`（`3`：`6px` + `-6px`） | — |
| `1024` | `1024 / 1024` | `24` | `524`（四处严丝合缝） | `690.66` | `1000` | `6 列 × (106.9 × 104px)` | `0` | `0`（`6`：`6px` + `-6px`） | — |
| `1280` | `1280 / 1280` | `24` | `652`（四处严丝合缝） | `861.33` | `1256` | `8 列 × (101.5 × 104px)` | `0` | `0`（`6`：`6px` + `-6px`） | — |
| `1440` | `1440 / 1440` | `104` | `732`（四处严丝合缝） | `941.33` | `1336` | `8 列 × (101.5 × 104px)` | `0` | `0`（`6`：`6px` + `-6px`） | — |

> 注：所有合法半档均为前述两类：① 按钮及 `.swap` 内图标与文字间 `gap: 6px`（`--space-1-5`）；② 桌面/平板 `#theme` 与抽屉 `#p-close` 的 `margin-right: -6px`（D58 幽灵图标按钮按 20px 图标对齐页边，360px 下自动算成 `-12px` 落 4px 网格）。

### 4.2 自动化断言结果

无头浏览器脚本在中英两页 × 5 宽度下全部断言通过（0 失败，0 页面报错）：

- **栏线对齐**：主要块左沿全部落在计算的栏线上（误差 `<= 0.75px`）；桌面端 `.hero__install`、`.stats` 第 3 项、`.bar__opts`、`.about` 右栏同落第 7 线；`.panel` 落第 9 线；`#theme` 与抽屉 `#p-close` 20px 图标右沿严贴右页边线；`.hero__install` 与 `.panel` 的首标签文字与下方代码正文落在同一条内线上。
- **统计条零碰撞**：`.stats` 全部 4 项 `dt` 实测文字右沿均严格小于所在栏宽（中英 1024 / 1280 / 1440 均无重叠）。
- **间距与基线**：所有可见元素非例外间距偏离 `0` 处；所有可见文字行高偏离 `0` 处；桌面 `.bar` 同行控件 `.search` / `.select select` / `.seg button` 统一 `40px` 高且单行不折行；`.browse` 与 `.panel` 顶部起线对齐（按分类筛选后首个可见分组依然齐平）。
- **无横向溢出 & 360px 触控**：5 个宽度 × 中英两页 `scrollWidth === clientWidth`；360px 下主页面、底部抽屉、空状态推荐词所有交互控件高度均 `>= 44px`。
- **硬规则门禁**：全页可见元素字重仅含 `400 / 500 / 600`、圆角全为 `0px`、卡片/行/按钮无投影。

### 4.3 逐项交互验证（实测全通）

1. **飞到大图**：桌面点击 `ArrowUp`，`.ghost` 飞入节点生成，`#p-name` 切至 `ArrowUp`，`aria-current="true"` 同步转移。
2. **画法标注**：依次点击 `网格 / 安全区 / 线宽 / 圆头 / 方角`，`data-annot`、`aria-pressed`、`#p-cap` 与 `#p-annot` SVG 标注均正常切换，再次点击取消钉住。
3. **就地复制**：双击 `ArrowDown` 格子，toast 显示 `已复制 ArrowDown · SVG · 24px` 并亮起 `[data-on]`。
4. **方向键**：聚焦 `ArrowUp` 后按 `ArrowRight` 移至 `ArrowDown`，按 `ArrowDown` 按当前列数精准下移至 `ArrowUpDown`。
5. **搜索命中词 & Phosphor 提示**：搜 `删除` 命中 14 个且 `.cell__why` 高亮 `<b>删除</b>`；搜 `magnifying-glass` 显示 `Phosphor 的 magnifying-glass 在这里叫 Search`。
6. **空状态**：搜 `zzzzzz999` 展示 `#empty` 及 4 个可点推荐词（360px 下按钮高 `44px`），点击推荐词自动回填搜索并出结果。
7. **尺寸切换**：点击 `32` 后 `--cell-scale` 变为 `1`，右侧代码片段更新为 `width="32" height="32"`。
8. **减少动效 & 窄屏抽屉**：`prefers-reduced-motion: reduce` 下点击格子切换图标不创建 `.ghost`、无过渡且移除 `#p-stage` 的 `title`；360 / 768 宽点击格子滑出底部抽屉，按 `Esc` 正常关闭。

### 4.4 构建与测试命令结果

- `node packages/xxd-icons/scripts/site.mjs`：通过（生成 `_site/`，1355 个图标，中英两页）。
- `cd packages/xxd-icons && node --test 'test/*.test.mjs'`：通过（`22/22 pass, 0 fail`）。
- `pnpm --filter @xxd/site test`：本 worktree 环境未跑通（原因：worktree 根目录 `node_modules` 为指向主仓库的符号链接，pnpm 报 `ERR_PNPM_UNSAFE_TASK_RUN_STATE_PATH`；直接 `cd packages/xxd-site && node --test 'test/*.test.mjs'` 则因 worktree 未构建 `@xxd/css` 产物报 `@xxd/css 还没构建：先跑 pnpm xxd:build`）。本次改动仅限 `packages/xxd-icons/site/` 与 `packages/xxd-icons/scripts/site.mjs`，不涉及 `@xxd/site` 或 `@xxd/css`。

### 4.5 改前 / 改后截图路径（位于 `$TMPDIR/xxd-icons-grid-shots/`，未提交进仓库）

**改前（`/Volumes/Base512/tmp/xxd-icons-grid-shots/before/`）**：
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-360-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-360-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-360-light-bottom.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-360-light-sheet.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-768-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-768-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1024-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1024-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1280-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1280-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1280-light-bottom.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1440-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/zh-1440-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/en-360-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/before/en-1280-light.png`

**改后（`/Volumes/Base512/tmp/xxd-icons-grid-shots/after/`）**：
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-360-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-360-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-360-light-bottom.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-360-light-sheet.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-768-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-768-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1024-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1024-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1280-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1280-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1280-light-bottom.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1440-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/zh-1440-dark.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/en-360-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/en-1024-light.png`
- `/Volumes/Base512/tmp/xxd-icons-grid-shots/after/en-1280-light.png`
