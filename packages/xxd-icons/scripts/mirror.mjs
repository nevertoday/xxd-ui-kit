// 生成独立仓库 nevertoday/xxd-icons 的内容（ICON-PLAN / LICENSE-PLAN D204）。源头在这里，那边是镜像：
//   node packages/xxd-icons/scripts/mirror.mjs <独立仓库的目录>
// 先构建，再把目标目录里除 .git 以外的东西全部换成这次生成的；提交、推送由维护者做。
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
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

for (const dir of ["src", "test", "data", "dist"]) cpSync(join(root, dir), join(target, dir), { recursive: true });
mkdirSync(join(target, "scripts"));
for (const f of ["build.mjs", "generate.mjs", "coverage.mjs"]) cpSync(join(root, "scripts", f), join(target, "scripts", f));
cpSync(join(root, "LICENSE"), join(target, "LICENSE"));

// package.json：同一个包，指向独立仓库；catalog: 换成具体版本（那边不是 pnpm 工作区）
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const catalog = Object.fromEntries(
  [...readFileSync(join(root, "../../pnpm-workspace.yaml"), "utf8").matchAll(/^\s+"?(@?[\w./-]+)"?:\s*"?([\d.^~][^"\s]*)"?\s*$/gm)].map((m) => [m[1], m[2]]),
);
for (const [k, v] of Object.entries(pkg.devDependencies ?? {})) if (v === "catalog:") pkg.devDependencies[k] = catalog[k] ?? "*";
pkg.homepage = `${SITE}/foundations/icons/`;
pkg.repository = { type: "git", url: `git+https://github.com/${REPO}.git` };
pkg.bugs = { url: `https://github.com/${REPO}/issues` };
pkg.scripts = { build: "node scripts/build.mjs", test: "node --test 'test/*.test.mjs'", coverage: "node scripts/coverage.mjs" };
writeFileSync(join(target, "package.json"), JSON.stringify(pkg, null, 2) + "\n");

writeFileSync(join(target, ".gitignore"), "node_modules/\n.DS_Store\n");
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

const pictureTag = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.svg">
  <img alt="" src="assets/preview-light.svg" width="100%">
</picture>`;
const cdn = `https://cdn.jsdelivr.net/gh/${REPO}@main/dist`;

writeFileSync(
  join(target, "README.md"),
  `# xxd-icons

**中文** · [English](README.en.md)

${total} 个图标，同一种画法：24 网格、1.5 线宽、圆头、方角、不填充。按中文关键词能搜到，Phosphor 的每一种（品牌标志除外）都有一个对应的。MIT，商用也免费。

${pictureTag}

在线浏览、搜索、复制：[ui.xiaoxiaodong.ai/foundations/icons](${SITE}/foundations/icons/) · 从 Phosphor 换过来：[对照表](PHOSPHOR.md)

## 为什么用它

- **一种画法到底。** 线宽 1.5，转角是方的（miter），线头是圆的；横竖线落在半像素上，16px 下也清楚。只有本来就是圆的东西才画圆。
- **小尺寸下不认错。** 每个图标都在 16px 下检查过：不像汉字，也不像单个字母。中文界面里，一个像「三」「开」「目」的图标会被当成字读。
- **按中文找。** 每个图标都有分类和中文关键词，「删除」「垃圾桶」「回收站」都能找到 \`Trash\`。
- **够全。** Phosphor 2.1.1 的 ${phosphor.length} 个名字，${covered} 个都有对应（不画 ${brandCount} 个品牌标志），一个不缺。
- **小。** 常用的 ${core} 个打成一个经典脚本，gzip 不到 16 KB；ES 模块和 React 只打包用到的。

## 用法

**直接拿 SVG**：\`dist/svg/<名字>.svg\`，颜色是 \`currentColor\`。放大缩小时线宽保持 1.5（设计工具里关掉「缩放描边」）。

**网页，不用构建工具**

\`\`\`html
<i data-xxd-icon="Search" data-size="20" aria-label="搜索"></i>
<script src="${cdn}/icons-all.iife.js"></script>
<script>XxdIcons.hydrateIcons()</script>
\`\`\`

\`icons.iife.js\` 只带常用的 ${core} 个，\`icons-all.iife.js\` 是全部 ${total} 个，二选一。上线时把 \`@main\` 换成一个提交号，免得跟着变。

**ES 模块**（从 GitHub 装：\`npm i github:${REPO}\`）

\`\`\`js
import { iconSVG } from "@xxd/icons";
import { Search } from "@xxd/icons/each"; // 每个图标一个导出，只打包用到的

el.innerHTML = iconSVG("Search", { size: 20, label: "搜索" });
el.innerHTML = iconSVG(Search);
\`\`\`

**React**

\`\`\`jsx
import { Icon } from "@xxd/icons/react";

<Icon name="Search" size={20} />
\`\`\`

**SVG 雪碧图**：\`dist/sprite.svg\`，用 \`<svg><use href="sprite.svg#xxd-Search"/></svg>\`。

**按关键词查**：\`import { ICON_GROUPS, ICON_KEYWORDS } from "@xxd/icons/meta"\`。

## 和 xxd-ui-kit 的关系

这些图标是 [小小东 UI Kit](${KIT}) 的一部分，源头在那边的 \`packages/xxd-icons\`，这个仓库由它同步生成。
欢迎在这里提 issue 和 PR，改动会搬回 xxd-ui-kit 再同步过来。画新图标的规矩见 [ICON-DRAWING.md](${KIT}/blob/main/docs/maintainers/ICON-DRAWING.md)。

\`npm test\` 会查：线落在半像素上、不出 2–22 的安全区、只有圆的东西画圆、每个图标都有分类和关键词、Phosphor 对照表完整。

## 许可

[MIT](LICENSE)。\`data/phosphor-2.1.1.json\` 里是 Phosphor Icons 2.1.1 的名字、分类和标签，只拿来当清单和对照表，没有用它的图形；它的 MIT 声明在 [data/PHOSPHOR-LICENSE](data/PHOSPHOR-LICENSE)。
`,
);

writeFileSync(
  join(target, "README.en.md"),
  `# xxd-icons

[中文](README.md) · **English**

${total} icons in one style: 24 grid, 1.5 stroke, round caps, square corners, no fill. Searchable by Chinese keyword, with a counterpart for every Phosphor icon except brand logos. MIT, free for commercial use.

${pictureTag}

Browse, search and copy: [ui.xiaoxiaodong.ai/en/foundations/icons](${SITE}/en/foundations/icons/) · Coming from Phosphor: [lookup table](PHOSPHOR.md)

## Why

- **One style throughout.** 1.5 stroke, miter corners, round caps; straight lines sit on half pixels, so they stay crisp at 16px. Only things that are round are drawn round.
- **Readable when small.** Every icon was checked at 16px so that none reads as a Chinese character or a single letter, which matters in a Chinese UI.
- **Findable in Chinese.** Every icon has a category and Chinese keywords.
- **Complete.** ${covered} of Phosphor 2.1.1's ${phosphor.length} names map to an icon here; the ${brandCount} brand logos are not drawn. None missing.
- **Small.** The ${core} everyday icons fit in one classic script under 16 KB gzip; ES modules and React bundle only what you use.

## Usage

**Plain SVG**: \`dist/svg/<Name>.svg\`, colored with \`currentColor\`. Keep the stroke at 1.5 when scaling (turn off "scale strokes" in design tools).

**Web page, no build step**

\`\`\`html
<i data-xxd-icon="Search" data-size="20" aria-label="Search"></i>
<script src="${cdn}/icons-all.iife.js"></script>
<script>XxdIcons.hydrateIcons()</script>
\`\`\`

\`icons.iife.js\` has the ${core} everyday icons, \`icons-all.iife.js\` all ${total}; load one of them. In production, pin \`@main\` to a commit.

**ES modules** (install from GitHub: \`npm i github:${REPO}\`)

\`\`\`js
import { iconSVG } from "@xxd/icons";
import { Search } from "@xxd/icons/each"; // one export per icon, tree-shakable

el.innerHTML = iconSVG("Search", { size: 20, label: "Search" });
el.innerHTML = iconSVG(Search);
\`\`\`

**React**

\`\`\`jsx
import { Icon } from "@xxd/icons/react";

<Icon name="Search" size={20} />
\`\`\`

**SVG sprite**: \`dist/sprite.svg\`, used as \`<svg><use href="sprite.svg#xxd-Search"/></svg>\`.

## Relation to xxd-ui-kit

These icons are part of [XXD UI Kit](${KIT}). The source lives in its \`packages/xxd-icons\`; this repo is generated from it.
Issues and PRs are welcome here; changes are ported back to xxd-ui-kit and synced over. Drawing rules: [ICON-DRAWING.md](${KIT}/blob/main/docs/maintainers/ICON-DRAWING.md).

## License

[MIT](LICENSE). \`data/phosphor-2.1.1.json\` holds the names, categories and tags of Phosphor Icons 2.1.1, used only as a checklist and lookup table; none of its drawings are used. Its MIT notice is in [data/PHOSPHOR-LICENSE](data/PHOSPHOR-LICENSE).
`,
);

console.log(`xxd-icons → ${target}：${total} 个图标（常用 ${core}），Phosphor ${covered} / ${phosphor.length}，品牌 ${brandCount}`);
if (!existsSync(join(target, ".git"))) console.log("（目标目录还不是 git 仓库：git init 后再提交）");
