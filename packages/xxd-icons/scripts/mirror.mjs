// 生成独立仓库 nevertoday/xxd-icons 的内容（ICON-PLAN / LICENSE-PLAN D204）：README 中英和配图、Phosphor 对照表、CI、
// 演示站（site/ + scripts/site.mjs，那边推到 main 后由 pages.yml 发到 GitHub Pages）。源头在这里，那边是镜像：
//   node packages/xxd-icons/scripts/mirror.mjs <独立仓库的目录>
// 先构建，再把目标目录里除 .git 以外的东西全部换成这次生成的；提交、推送由维护者做。
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = process.argv[2] && resolve(process.argv[2]);
if (!target) {
  console.error("用法：node scripts/mirror.mjs <独立仓库的目录>");
  process.exit(1);
}

execFileSync(process.execPath, [join(root, "scripts/build.mjs")], { stdio: "inherit" });

const { ICON_NAMES, ICON_NODES, iconSVG } = await import("../src/svg.js");
const { ICON_SETS } = await import("../src/nodes.js");
const { ICON_GROUPS } = await import("../src/meta.js");
const { PHOSPHOR_MAP, PHOSPHOR_BRANDS } = await import("../src/phosphor-map.js");
const phosphor = JSON.parse(readFileSync(join(root, "data/phosphor-2.1.1.json"), "utf8")).icons;

const REPO = "nevertoday/xxd-icons";
const SITE = "https://ui.xiaoxiaodong.ai";
const DEMO = "https://nevertoday.github.io/xxd-icons/";
const KIT = "https://github.com/nevertoday/xxd-ui-kit";
const total = ICON_NAMES.length;
const extra = new Set(Object.values(ICON_SETS).flat());
const core = ICON_NAMES.filter((n) => !extra.has(n)).length;
const brands = new Set(PHOSPHOR_BRANDS);
const covered = phosphor.filter((i) => !brands.has(i.name) && PHOSPHOR_MAP[i.name]).length;
const brandCount = phosphor.filter((i) => brands.has(i.name)).length;
const missing = phosphor.length - covered - brandCount;
if (missing) throw new Error(`还有 ${missing} 个 Phosphor 名字没有对应，先补上再同步`);

mkdirSync(target, { recursive: true });
for (const f of readdirSync(target)) if (f !== ".git") rmSync(join(target, f), { recursive: true, force: true });

for (const dir of ["src", "test", "data", "dist", "site"]) cpSync(join(root, dir), join(target, dir), { recursive: true });
mkdirSync(join(target, "scripts"));
for (const f of ["build.mjs", "generate.mjs", "coverage.mjs", "site.mjs"]) cpSync(join(root, "scripts", f), join(target, "scripts", f));
cpSync(join(root, "LICENSE"), join(target, "LICENSE"));
cpSync(join(root, "LICENSE-LUCIDE"), join(target, "LICENSE-LUCIDE"));

// package.json：同一个包，指向独立仓库；catalog: 换成具体版本（那边不是 pnpm 工作区）
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const catalog = Object.fromEntries(
  [...readFileSync(join(root, "../../pnpm-workspace.yaml"), "utf8").matchAll(/^\s+"?(@?[\w./-]+)"?:\s*"?([\d.^~][^"\s]*)"?\s*$/gm)].map((m) => [m[1], m[2]]),
);
for (const [k, v] of Object.entries(pkg.devDependencies ?? {})) if (v === "catalog:") pkg.devDependencies[k] = catalog[k] ?? "*";
pkg.homepage = DEMO;
pkg.repository = { type: "git", url: `git+https://github.com/${REPO}.git` };
pkg.bugs = { url: `https://github.com/${REPO}/issues` };
pkg.scripts = { build: "node scripts/build.mjs", test: "node --test 'test/*.test.mjs'", coverage: "node scripts/coverage.mjs", site: "node scripts/site.mjs" };
writeFileSync(join(target, "package.json"), JSON.stringify(pkg, null, 2) + "\n");

writeFileSync(join(target, ".gitignore"), "node_modules/\n_site/\n.DS_Store\n");
mkdirSync(join(target, ".github/workflows"), { recursive: true });
writeFileSync(
  join(target, ".github/workflows/test.yml"),
  `name: test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm install --no-package-lock --no-audit --no-fund
      - run: npm test
      # dist/ 和 src/ 里生成的文件都提交在仓库里，构建一遍应当没有变化
      - run: npm run build && git diff --exit-code
`,
);
// 演示站：main 上每次推送都用 scripts/site.mjs 生成 _site/，发到 GitHub Pages（仓库设置里 Pages 的来源选 GitHub Actions）
writeFileSync(
  join(target, ".github/workflows/pages.yml"),
  `name: pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm run site
      - uses: actions/upload-pages-artifact@v3
        with:
          path: _site
      - id: deployment
        uses: actions/deploy-pages@v4
`,
);

// 预览图：全部图标按分类排开，亮 / 暗两张（README 用 <picture> 跟随 GitHub 的主题）
const ordered = [...new Set([...ICON_GROUPS.flatMap((g) => Object.keys(g.icons)), ...ICON_NAMES])].filter((n) => ICON_NODES[n]);
function preview({ bg, ink }) {
  const cols = 40;
  const cell = 32;
  const pad = 24;
  const rows = Math.ceil(ordered.length / cols);
  const w = cols * cell + pad * 2;
  const h = rows * cell + pad * 2;
  const cells = ordered.map((name, i) => {
    const inner = iconSVG(name).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return `<g transform="translate(${pad + (i % cols) * cell + 4} ${pad + Math.floor(i / cols) * cell + 4})">${inner}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><g fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter">${cells.join("")}</g></svg>\n`;
}
mkdirSync(join(target, "assets"));
writeFileSync(join(target, "assets/preview-light.svg"), preview({ bg: "#ffffff", ink: "#1f1e1c" }));
writeFileSync(join(target, "assets/preview-dark.svg"), preview({ bg: "#1c1b19", ink: "#ecebe8" }));

// Phosphor 对照表：按它的分类列出每个名字对应的我们的图标
const byCat = new Map();
for (const i of phosphor) {
  const cat = i.categories?.[0] ?? "other";
  if (!byCat.has(cat)) byCat.set(cat, []);
  byCat.get(cat).push(i.name);
}
const pascal = (n) => n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const table = [...byCat.entries()]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([cat, names]) => {
    const rows = names.sort().map((n) => {
      if (brands.has(n)) return `| \`${n}\` | — | 品牌标志，不画 / brand logo, not drawn |`;
      const ours = PHOSPHOR_MAP[n];
      return `| \`${n}\` | [\`${ours}\`](dist/svg/${ours}.svg) | ${pascal(n) === ours ? "" : "名字不同 / renamed"} |`;
    });
    return `## ${cat}\n\n| Phosphor | xxd-icons | |\n| --- | --- | --- |\n${rows.join("\n")}\n`;
  });
writeFileSync(
  join(target, "PHOSPHOR.md"),
  `# 从 Phosphor 换过来 / Coming from Phosphor\n\nPhosphor ${phosphor.length} 个名字：${covered} 个有对应的图标，${brandCount} 个品牌标志不画。点我们的名字看 SVG。\nOf Phosphor's ${phosphor.length} names, ${covered} map to an icon here; the ${brandCount} brand logos are not drawn. Click a name to see the SVG.\n\n程序里查：\`import { PHOSPHOR_MAP } from "@xxd/icons/phosphor-map"\`，例如 \`PHOSPHOR_MAP["magnifying-glass"]\` → \`"Search"\`。\nIn code: \`PHOSPHOR_MAP["magnifying-glass"]\` → \`"Search"\`.\n\n${table.join("\n")}`,
);

// 开头那张：挑 60 个一眼认得出的，48px 排开（README 第一屏看的是「画得怎么样」，不是「有多少」）
const HERO = "Search House Bell Mail Calendar Camera Heart Star Cog User Users ShoppingCart CreditCard Wallet Gift MapPin Plane Car Bike Train Sun Moon Cloud Umbrella Leaf Flower Bird Cat Fish Coffee Eye Music Play Mic Headphones Image Video Folder Download Share2 Bookmark Lock Shield Key Trash Pencil Scissors Paperclip Code Terminal Bug Database Wifi Battery Phone MessageSquare Clock Hourglass Trophy Rocket Lightbulb Flame Book Globe Compass Anchor Tent Mountain Pill Stethoscope"
  .split(" ")
  .filter((n) => ICON_NODES[n])
  .slice(0, 60);
const innerOf = (name) => iconSVG(name).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
function hero({ bg, ink }) {
  const cols = 12;
  const cell = 88;
  const icon = 40;
  const rows = Math.ceil(HERO.length / cols);
  const w = cols * cell;
  const h = rows * cell;
  const k = icon / 24;
  const cells = HERO.map((name, i) => {
    const x = (i % cols) * cell + (cell - icon) / 2;
    const y = Math.floor(i / cols) * cell + (cell - icon) / 2;
    return `<g transform="translate(${x} ${y}) scale(${k})">${innerOf(name)}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><g fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter">${cells.join("")}</g></svg>\n`;
}
// 画法那张：四个图标放大 8 倍，画出 24 网格、2–22 安全区、1.5 线宽（浅色）和中心线（墨色）
const SPEC = ["Bell", "Camera", "Cog", "Clock"];
function spec({ bg, ink, grid, live, tint }) {
  const box = 192;
  const gap = 24;
  const w = SPEC.length * box + (SPEC.length - 1) * gap;
  const k = box / 24;
  const lines = Array.from({ length: 23 }, (_, i) => `M${(i + 1) * k} 0V${box}M0 ${(i + 1) * k}H${box}`).join("");
  const cells = SPEC.map((name, i) => {
    const inner = innerOf(name);
    return `<g transform="translate(${i * (box + gap)} 0)"><rect width="${box}" height="${box}" fill="${bg}" stroke="${grid}"/><path d="${lines}" stroke="${grid}" stroke-width="1"/><rect x="${2 * k}" y="${2 * k}" width="${20 * k}" height="${20 * k}" fill="none" stroke="${live}" stroke-dasharray="4 3"/><g transform="scale(${k})" fill="none" stroke="${tint}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter">${inner}</g><g transform="scale(${k})" fill="none" stroke="${ink}" stroke-width="${1.25 / k}" stroke-linecap="round" stroke-linejoin="miter">${inner}</g></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${box}" viewBox="0 0 ${w} ${box}">${cells.join("")}</svg>\n`;
}
const LIGHT = { bg: "#ffffff", ink: "#1f1e1c", grid: "#efedea", live: "#b9b5af", tint: "#dcd9d4" };
const DARK = { bg: "#1c1b19", ink: "#ecebe8", grid: "#2b2925", live: "#5d5a53", tint: "#3d3a34" };
writeFileSync(join(target, "assets/hero-light.svg"), hero(LIGHT));
writeFileSync(join(target, "assets/hero-dark.svg"), hero(DARK));
writeFileSync(join(target, "assets/spec-light.svg"), spec(LIGHT));
writeFileSync(join(target, "assets/spec-dark.svg"), spec(DARK));

const picture = (name, alt) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg">
  <img alt="${alt}" src="assets/${name}-light.svg" width="100%">
</picture>`;
const cdn = `https://cdn.jsdelivr.net/gh/${REPO}@main/dist`;
const gz = (file) => (gzipSync(readFileSync(join(root, "dist", file))).length / 1024).toFixed(1);
const coreKB = gz("icons.iife.js");
const allKB = gz("icons-all.iife.js");
const badge = (label, value) => `https://img.shields.io/badge/${encodeURIComponent(label)}-${encodeURIComponent(value.replace(/-/g, "--"))}-1f1e1c?style=flat-square`;
const badges = [
  `[![test](https://github.com/${REPO}/actions/workflows/test.yml/badge.svg)](https://github.com/${REPO}/actions/workflows/test.yml)`,
  `![icons](${badge("icons", String(total))})`,
  `![Phosphor](${badge("Phosphor", `${covered}/${phosphor.length}`)})`,
  `![gzip](${badge("icons.js gzip", `${coreKB} KB`)})`,
  `[![MIT](${badge("license", "MIT")})](LICENSE)`,
].join(" ");

writeFileSync(
  join(target, "README.md"),
  `<div align="center">

# xxd-icons

**${total} 个图标，一种画法。**<br>
24 网格 · 1.5 线宽 · 圆头 · 方角 · 不填充 · MIT

[**在线浏览和复制 →**](${DEMO}) &nbsp;·&nbsp; [English](README.en.md) &nbsp;·&nbsp; [从 Phosphor 换过来](PHOSPHOR.md)

${badges}

</div>

${picture("hero", "xxd-icons 里的 60 个图标")}

## 为什么用它

- **放在一起不打架。** ${total} 个按同一套规矩画：一种线宽，没有粗细几档；转角一律方的，只有本来是圆的东西（钟、硬币、单选）才画圆。
- **16px 下认得出。** 每个都缩到 16px 看过：不像汉字，也不像单个字母。中文界面里，一个像「三」「目」「开」的图标会被当成字读。
- **按中文找。** 每个图标都有分类和中文关键词，搜「删除」「垃圾桶」「回收站」都能找到 \`Trash\`；英文名、常见别名（\`AlertTriangle\`、\`CheckCircle\`）、Phosphor 的名字（\`magnifying-glass\`）也都认。
- **够全。** Phosphor 2.1.1 的 ${phosphor.length} 个名字，${covered} 个在这里都有对应的图标，${brandCount} 个品牌标志按规矩不画。[对照表](PHOSPHOR.md)
- **小。** 常用的 ${core} 个打成一个经典脚本，gzip ${coreKB} KB；全部 ${total} 个 ${allKB} KB。ES 模块和 React 只打包用到的。
- **MIT。** 个人、公司、商用都免费。

## 画法

${picture("spec", "四个图标放大 8 倍：24 网格、2–22 安全区、1.5 线宽和中心线")}

| 规矩 | 具体怎么画 |
| --- | --- |
| **24 网格** | 坐标落在整数和半格上，横竖线在 1x 屏上也是实的，不发虚。图形不出 2–22 的安全区（上图虚线）。 |
| **1.5 线宽** | 所有图标同一个线宽（上图浅色是线宽，深色是中心线）。 |
| **圆头、方角** | 线头 \`round\`，转角 \`miter\`。圆角矩形不出现：要圆就是真的圆。 |
| **不填充** | 只用线。「更多」的三个点也是三个描边的小圆。 |

\`npm test\` 会逐个检查这些：线落在半像素上、不出安全区、只有圆的东西画圆、每个图标都有分类和关键词、Phosphor 对照表完整。

## 用起来

最快的办法是打开[演示站](${DEMO})：搜到想要的，点一下，复制 SVG、HTML 或 React 代码，或者下载 SVG。

**直接用 SVG**：\`dist/svg/<名字>.svg\`，颜色是 \`currentColor\`，跟着文字颜色走。在 Figma / Sketch 里放大缩小时关掉「缩放描边」，线宽保持 1.5。

**网页，不用构建工具**

\`\`\`html
<i data-xxd-icon="Search" data-size="20" aria-label="搜索"></i>
<script src="${cdn}/icons-all.iife.js"></script>
<script>XxdIcons.hydrateIcons()</script>
\`\`\`

\`icons.iife.js\` 只带常用的 ${core} 个（${coreKB} KB），\`icons-all.iife.js\` 是全部 ${total} 个（${allKB} KB），二选一。上线时把 \`@main\` 换成一个提交号，免得跟着变。

**ES 模块**（从 GitHub 装：\`npm i github:${REPO}\`）

\`\`\`js
import { iconSVG } from "@xxd/icons";
import { Search } from "@xxd/icons/each"; // 每个图标一个导出，只打包用到的

el.innerHTML = iconSVG("Search", { size: 20, label: "搜索" }); // 有 label 读屏会读，没有就 aria-hidden
el.innerHTML = iconSVG(Search);
\`\`\`

**React**

\`\`\`jsx
import { Icon } from "@xxd/icons/react";

<Icon name="Search" size={20} />
\`\`\`

**SVG 雪碧图**：\`dist/sprite.svg\`，用 \`<svg><use href="sprite.svg#xxd-Search"/></svg>\`。

**按关键词查、从 Phosphor 换**

\`\`\`js
import { ICON_GROUPS, ICON_KEYWORDS } from "@xxd/icons/meta";
import { PHOSPHOR_MAP } from "@xxd/icons/phosphor-map";

ICON_KEYWORDS.Trash;              // "删除 垃圾桶 回收站 delete"
PHOSPHOR_MAP["magnifying-glass"]; // "Search"
\`\`\`

## 全部 ${total} 个

按分类排开（${ICON_GROUPS.length} 类）。要按名字找，去[演示站](${DEMO})。

${picture("preview", `全部 ${total} 个图标`)}

## 常见问题

**为什么只有一种粗细，没有填充版？**
一种线宽是这套图标的规矩：界面上同时出现的图标粗细一样才整齐。需要强调时换颜色或加底，不换粗细。

**缺一个图标怎么办？**
[提一个 issue](https://github.com/${REPO}/issues/new)，写清楚用在哪里、想表达什么。品牌标志（GitHub、微信这类）不画，请用各家官方的标志。

**名字和 Lucide / Phosphor 一样吗？**
名字大多和 Lucide 一样（\`ArrowRight\`、\`Trash2\`）；常见的旧名字和别的库的叫法当别名收着。Phosphor 的名字用[对照表](PHOSPHOR.md)或 \`PHOSPHOR_MAP\` 换。

## 和 xxd-ui-kit 的关系

这些图标是[小小东 UI Kit](${KIT}) 的一部分（[展示站](${SITE})），源头在那边的 \`packages/xxd-icons\`，这个仓库由它同步生成。
欢迎在这里提 issue 和 PR，改动会搬回 xxd-ui-kit 再同步过来。画新图标的规矩见 [ICON-DRAWING.md](${KIT}/blob/main/docs/maintainers/ICON-DRAWING.md)。

## 许可

[MIT](LICENSE)。一部分图标（多是最早画的那批，比如 \`Command\`、\`Pilcrow\`、\`Heading\`、\`Bluetooth\`）沿用了 [Lucide](https://lucide.dev) 的几何形状，再按这里的规矩重画；Lucide 是 ISC 许可，其中一部分来自 Feather（MIT），它们的声明在 [LICENSE-LUCIDE](LICENSE-LUCIDE)，对这些图标同样适用。\`data/phosphor-2.1.1.json\` 里是 Phosphor Icons 2.1.1 的名字、分类和标签，只拿来当清单和对照表，没有用它的图形；它的 MIT 声明在 [data/PHOSPHOR-LICENSE](data/PHOSPHOR-LICENSE)。
`,
);

writeFileSync(
  join(target, "README.en.md"),
  `<div align="center">

# xxd-icons

**${total.toLocaleString("en-US")} icons. One way of drawing.**<br>
24 grid · 1.5 stroke · round caps · square corners · no fill · MIT

[**Browse and copy →**](${DEMO}en/) &nbsp;·&nbsp; [中文](README.md) &nbsp;·&nbsp; [Coming from Phosphor](PHOSPHOR.md)

${badges}

</div>

${picture("hero", "60 of the icons in xxd-icons")}

## Why

- **They sit together.** All ${total.toLocaleString("en-US")} follow one set of rules: one stroke width, no weights; square corners everywhere, and only things that are round (clocks, coins, radio buttons) are drawn round.
- **Readable at 16px.** Every icon was checked at 16px so that none reads as a Chinese character or a single letter.
- **Findable.** Search by English name, by a common alias (\`AlertTriangle\`, \`CheckCircle\`), by Phosphor name (\`magnifying-glass\`), or by Chinese keyword.
- **Complete.** ${covered.toLocaleString("en-US")} of Phosphor 2.1.1's ${phosphor.length.toLocaleString("en-US")} names map to an icon here; the ${brandCount} brand logos are not drawn. [Lookup table](PHOSPHOR.md)
- **Small.** The ${core} everyday icons fit in one classic script at ${coreKB} KB gzip; all ${total.toLocaleString("en-US")} are ${allKB} KB. ES modules and React bundle only what you use.
- **MIT.** Free for personal and commercial use.

## How they're drawn

${picture("spec", "Four icons at 8x: the 24 grid, the 2–22 live area, the 1.5 stroke and its center line")}

| Rule | What it means |
| --- | --- |
| **24 grid** | Points sit on whole and half units, so straight lines stay crisp at 1x. Nothing leaves the 2–22 live area (dashed above). |
| **1.5 stroke** | One stroke width for every icon (tint above is the stroke, the dark line its center). |
| **Round caps, square corners** | \`round\` caps, \`miter\` joins. No rounded rectangles: round means a real circle. |
| **No fill** | Lines only. Even the dots in "more" are three tiny stroked circles. |

\`npm test\` checks all of this for every icon: half-pixel lines, the live area, only round things round, a category and keywords for each icon, a complete Phosphor table.

## Usage

The fastest way is the [demo site](${DEMO}en/): search, click, copy the SVG, HTML or React code, or download the SVG.

**Plain SVG**: \`dist/svg/<Name>.svg\`, colored with \`currentColor\`. Turn off "scale strokes" when resizing in Figma or Sketch so the stroke stays 1.5.

**Web page, no build step**

\`\`\`html
<i data-xxd-icon="Search" data-size="20" aria-label="Search"></i>
<script src="${cdn}/icons-all.iife.js"></script>
<script>XxdIcons.hydrateIcons()</script>
\`\`\`

\`icons.iife.js\` has the ${core} everyday icons (${coreKB} KB), \`icons-all.iife.js\` all ${total.toLocaleString("en-US")} (${allKB} KB); load one of them. In production, pin \`@main\` to a commit.

**ES modules** (install from GitHub: \`npm i github:${REPO}\`)

\`\`\`js
import { iconSVG } from "@xxd/icons";
import { Search } from "@xxd/icons/each"; // one export per icon, tree-shakable

el.innerHTML = iconSVG("Search", { size: 20, label: "Search" }); // with a label it's announced; without, aria-hidden
el.innerHTML = iconSVG(Search);
\`\`\`

**React**

\`\`\`jsx
import { Icon } from "@xxd/icons/react";

<Icon name="Search" size={20} />
\`\`\`

**SVG sprite**: \`dist/sprite.svg\`, used as \`<svg><use href="sprite.svg#xxd-Search"/></svg>\`.

**Keywords and Phosphor names in code**

\`\`\`js
import { ICON_GROUPS, ICON_KEYWORDS } from "@xxd/icons/meta";
import { PHOSPHOR_MAP } from "@xxd/icons/phosphor-map";

PHOSPHOR_MAP["magnifying-glass"]; // "Search"
\`\`\`

## All ${total.toLocaleString("en-US")}

Grouped by category (${ICON_GROUPS.length} of them). To find one by name, use the [demo site](${DEMO}en/).

${picture("preview", `All ${total.toLocaleString("en-US")} icons`)}

## FAQ

**Why one weight and no filled set?**
One stroke width is the rule: icons shown together line up when they weigh the same. For emphasis, change the color or add a background, not the weight.

**An icon is missing.**
[Open an issue](https://github.com/${REPO}/issues/new) saying where you'd use it and what it should say. Brand logos are not drawn; use each brand's official mark.

**Are the names the same as Lucide / Phosphor?**
Most names match Lucide (\`ArrowRight\`, \`Trash2\`); older names and other libraries' names are kept as aliases. For Phosphor names, use the [lookup table](PHOSPHOR.md) or \`PHOSPHOR_MAP\`.

## Relation to xxd-ui-kit

These icons are part of [XXD UI Kit](${KIT}) ([site](${SITE}/en/)). The source lives in its \`packages/xxd-icons\`; this repo is generated from it.
Issues and PRs are welcome here; changes are ported back to xxd-ui-kit and synced over. Drawing rules: [ICON-DRAWING.md](${KIT}/blob/main/docs/maintainers/ICON-DRAWING.md).

## License

[MIT](LICENSE). Some icons, mostly early ones (\`Command\`, \`Pilcrow\`, \`Heading\`, \`Bluetooth\`…), follow the geometry of [Lucide](https://lucide.dev) icons, redrawn to these rules; Lucide is ISC-licensed, partly derived from Feather (MIT), and their notices in [LICENSE-LUCIDE](LICENSE-LUCIDE) apply to those icons. \`data/phosphor-2.1.1.json\` holds the names, categories and tags of Phosphor Icons 2.1.1, used only as a checklist and lookup table; none of its drawings are used. Its MIT notice is in [data/PHOSPHOR-LICENSE](data/PHOSPHOR-LICENSE).
`,
);

console.log(`xxd-icons → ${target}：${total} 个图标（常用 ${core}），Phosphor ${covered} / ${phosphor.length}，品牌 ${brandCount}`);
if (!existsSync(join(target, ".git"))) console.log("（目标目录还不是 git 仓库：git init 后再提交）");
