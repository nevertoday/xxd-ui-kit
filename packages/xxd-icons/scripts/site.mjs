// 演示站：生成 _site/（index.html 中文、en/index.html 英文，样式和脚本在 site/），部署到 icons.xiaoxiaodong.ai（Cloudflare，见 wrangler.jsonc）。
//   node scripts/site.mjs            → _site/
// 网格在构建时就画好（不靠脚本也看得到全部图标）；搜索、详情、复制在 site/app.js。
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_ALIASES, ICON_NAMES, ICON_NODES } from "../src/svg.js";
import { ICON_SETS } from "../src/nodes.js";
import { ICON_GROUPS } from "../src/meta.js";
import { PHOSPHOR_BRANDS, PHOSPHOR_MAP } from "../src/phosphor-map.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "_site");
const REPO = "https://github.com/nevertoday/xxd-icons";
const SITE_URL = "https://icons.xiaoxiaodong.ai/";
const KIT = "https://github.com/nevertoday/xxd-ui-kit";
const phosphor = JSON.parse(readFileSync(join(root, "data/phosphor-2.1.1.json"), "utf8")).icons;

const total = ICON_NAMES.length;
const extra = new Set(Object.values(ICON_SETS).flat());
const core = ICON_NAMES.filter((n) => !extra.has(n)).length;
const brands = new Set(PHOSPHOR_BRANDS);
const covered = phosphor.filter((i) => !brands.has(i.name) && PHOSPHOR_MAP[i.name]).length;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inner = (name) => ICON_NODES[name].map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(" ")}/>`).join("");
const svg = (name, extraAttrs = "") => `<svg viewBox="0 0 24 24" aria-hidden="true"${extraAttrs}>${inner(name)}</svg>`;
// 复制按钮的两张脸叠在一起，宽度按长的那张算；复制成功换成勾那张 1 秒（DESIGN-PRINCIPLES §8 D86）
const copyFace = (t) => `<span class="swap"><span>${svg("Copy")}<span>${t.copy}</span></span><span aria-hidden="true">${svg("Check")}<span>${t.copied}</span></span></span>`;

// 每个图标：分类、中文关键词、别的叫法（别名）、Phosphor 名字、在不在 icons.js 里
const aliasesOf = {};
for (const [alias, target] of Object.entries(ICON_ALIASES)) (aliasesOf[target] ||= []).push(alias);
const phosphorOf = {};
for (const [p, ours] of Object.entries(PHOSPHOR_MAP)) if (ours !== "brand") (phosphorOf[ICON_ALIASES[ours] ?? ours] ||= []).push(p);
const icons = {};
for (const g of ICON_GROUPS)
  for (const [name, kw] of Object.entries(g.icons))
    icons[name] = [g.id, kw, (aliasesOf[name] ?? []).join(" "), (phosphorOf[name] ?? []).sort().join(" "), extra.has(name) ? 0 : 1];
const missing = ICON_NAMES.filter((n) => !icons[n]);
if (missing.length) throw new Error(`这些图标没有分类：${missing.join(", ")}`);

const fmt = (lang, n) => (lang === "en" ? n.toLocaleString("en-US") : String(n));

const T = {
  zh: {
    lang: "zh-CN",
    title: `xxd-icons · ${total} 个图标，一种画法`,
    desc: `${total} 个开源图标：24 网格、1.5 线宽、圆头、方角。按中文搜，Phosphor 的每一种都有对应。MIT，商用免费。`,
    other: ["English", "en/"],
    h1: [`${total} 个图标，`, "一种画法。"],
    lead: "24 网格、1.5 线宽、圆头、方角，不填充；只有本来是圆的东西才画圆。每个都在 16px 下看过，不会被当成汉字。按中文就能找到，Phosphor 的每一种都有对应。",
    stats: [
      [fmt("zh", total), "个图标"],
      [fmt("zh", core), "个常用的，打成一个脚本 gzip 不到 16 KB"],
      [`${covered} / ${phosphor.length}`, "个 Phosphor 名字有对应（品牌标志不画）"],
      ["MIT", "商用也免费"],
    ],
    install: "装上",
    installTabs: ["网页", "npm", "React"],
    search: `搜 ${total} 个图标：删除、购物车、arrow-right、gear…`,
    searchLabel: "搜索图标",
    size: "尺寸",
    group: "分类",
    allGroups: "全部分类",
    count: "{n} 个",
    emptyTitle: "没找到「{q}」",
    emptyTry: "试试",
    tryWords: ["删除", "设置", "箭头", "文件"],
    emptyLink: "提一个 issue 请我们画",
    issueTitle: "请画一个图标：{q}",
    results: "搜索结果",
    phosphorHint: "Phosphor 的 {p} 在这里叫 {n}",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败：浏览器没让写剪贴板，请手动选中代码复制",
    installCopied: ["网页的写法", "npm 的写法", "React 的写法"],
    keys: ["双击格子直接复制", "方向键挑选", "搜索"],
    download: "下载 SVG",
    source: "源文件",
    keywords: "关键词",
    alsoKnown: "也叫",
    phosphorName: "Phosphor",
    inCore: "icons.js 和 icons-all.js 里都有",
    inAll: "只在 icons-all.js 里",
    close: "关闭",
    theme: "换亮暗",
    snippet: ["SVG", "HTML", "React", "名字"],
    specCaption: "24 网格 · 虚线是 2–22 的安全区 · 浅色是 1.5 的线宽",
    replay: "点一下再描一遍",
    annot: [["grid", "网格"], ["live", "安全区"], ["stroke", "线宽"], ["caps", "圆头"], ["corners", "方角"]],
    annotSay: {
      grid: "24 × 24 网格，坐标落在整数和半格上",
      live: "图形不出 2–22 的安全区，四边各留 2",
      stroke: "每条线都是 1.5，没有粗细几档",
      caps: ["这个图标没有线头，每条线都是闭合的", "1 个线头，是圆的", "{n} 个线头，都是圆的"],
      corners: ["这个图标没有转角", "1 个转角，是方的", "{n} 个转角，都是方的"],
    },
    rulesTitle: "画法",
    rules: [
      ["24 网格", "坐标落在整数和半格上，横竖线在 1x 屏上也是实的。图形不出 2–22 的安全区。"],
      ["1.5 线宽", "所有图标同一个线宽，没有粗细几档，放在一起不打架。"],
      ["圆头、方角", "线头是圆的，转角是方的（miter）。只有本来是圆的东西才画圆：钟、硬币、单选。"],
      ["16px 下检查", "缩到 16px，不像汉字，也不像单个字母。中文界面里，像「三」「目」的图标会被当成字读。"],
    ],
    useTitle: "怎么用",
    useRows: [
      ["SVG", "直接拿 dist/svg/<名字>.svg，颜色是 currentColor。设计工具里缩放时关掉「缩放描边」。"],
      ["网页", "加载 icons-all.iife.js（全部）或 icons.iife.js（常用），写 <i data-xxd-icon=\"Search\">，调用 XxdIcons.hydrateIcons()。"],
      ["ES 模块", "iconSVG(\"Search\", { size: 20 })；@xxd/icons/each 一个图标一个导出，只打包用到的。"],
      ["React", "<Icon name=\"Search\" size={20} />"],
      ["雪碧图", "dist/sprite.svg，<svg><use href=\"sprite.svg#xxd-Search\"/></svg>"],
    ],
    license: ["MIT 许可。图标是", "小小东 UI Kit", "的一部分。Phosphor 的名字只拿来当清单和对照表，没有用它的图形。"],
    nojs: "开着脚本才能搜索和复制；下面的图标都在。",
  },
  en: {
    lang: "en",
    title: `xxd-icons · ${fmt("en", total)} icons, one way of drawing`,
    desc: `${fmt("en", total)} open-source icons: 24 grid, 1.5 stroke, round caps, square corners. Searchable in Chinese, with a counterpart for every Phosphor icon. MIT.`,
    other: ["中文", "../"],
    h1: [`${fmt("en", total)} icons.`, "One way of drawing."],
    lead: "24 grid, 1.5 stroke, round caps, square corners, no fill; only things that are round get drawn round. Each one checked at 16px. Search in English, in Chinese, or by Phosphor name: every Phosphor icon has a counterpart here.",
    stats: [
      [fmt("en", total), "icons"],
      [fmt("en", core), "everyday ones in one script, under 16 KB gzip"],
      [`${fmt("en", covered)} / ${fmt("en", phosphor.length)}`, "Phosphor names covered (brand logos aside)"],
      ["MIT", "free for commercial use"],
    ],
    install: "Install",
    installTabs: ["Web page", "npm", "React"],
    search: `Search ${fmt("en", total)} icons: trash, cart, arrow-right, gear…`,
    searchLabel: "Search icons",
    size: "Size",
    group: "Category",
    allGroups: "All categories",
    count: "{n} icons",
    emptyTitle: "Nothing matches “{q}”",
    emptyTry: "Try",
    tryWords: ["trash", "settings", "arrow", "file"],
    emptyLink: "Open an issue asking for it",
    issueTitle: "Icon request: {q}",
    results: "Search results",
    phosphorHint: "Phosphor's {p} is {n} here",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed: the browser blocked the clipboard. Select the code and copy it by hand.",
    installCopied: ["the web page snippet", "the npm snippet", "the React snippet"],
    keys: ["Double-click a cell to copy", "Arrow keys to browse", "to search"],
    download: "Download SVG",
    source: "Source",
    keywords: "Keywords",
    alsoKnown: "Also known as",
    phosphorName: "Phosphor",
    inCore: "In icons.js and icons-all.js",
    inAll: "Only in icons-all.js",
    close: "Close",
    theme: "Toggle light / dark",
    snippet: ["SVG", "HTML", "React", "Name"],
    specCaption: "24 grid · dashed: 2–22 live area · tint: the 1.5 stroke",
    replay: "Click to trace it again",
    annot: [["grid", "Grid"], ["live", "Live area"], ["stroke", "Stroke"], ["caps", "Round caps"], ["corners", "Square corners"]],
    annotSay: {
      grid: "A 24 × 24 grid. Points sit on whole and half units.",
      live: "Everything stays inside the 2–22 live area.",
      stroke: "Every line is 1.5 wide. There are no other weights.",
      caps: ["This icon has no line ends: every line is closed.", "1 line end, and it's round.", "{n} line ends, all round."],
      corners: ["This icon has no corners.", "1 corner, and it's square.", "{n} corners, all square."],
    },
    rulesTitle: "How they're drawn",
    rules: [
      ["24 grid", "Points sit on whole and half units, so straight lines stay crisp at 1x. Nothing leaves the 2–22 live area."],
      ["1.5 stroke", "One stroke width for every icon. No weights to mix up."],
      ["Round caps, square corners", "Line ends are round, joins are mitered. Only round things are drawn round: clocks, coins, radio buttons."],
      ["Checked at 16px", "Shrunk to 16px, none of them reads as a Chinese character or a single letter."],
    ],
    useTitle: "Usage",
    useRows: [
      ["SVG", "Take dist/svg/<Name>.svg; it's colored with currentColor. Turn off “scale strokes” when resizing in design tools."],
      ["Web page", "Load icons-all.iife.js (all) or icons.iife.js (everyday), write <i data-xxd-icon=\"Search\">, call XxdIcons.hydrateIcons()."],
      ["ES modules", "iconSVG(\"Search\", { size: 20 }); @xxd/icons/each has one export per icon, so only what you use is bundled."],
      ["React", "<Icon name=\"Search\" size={20} />"],
      ["Sprite", "dist/sprite.svg, used as <svg><use href=\"sprite.svg#xxd-Search\"/></svg>"],
    ],
    license: ["MIT licensed. The icons are part of", "XXD UI Kit", ". Phosphor's names are used only as a checklist and lookup table; none of its drawings are."],
    nojs: "Search and copy need JavaScript; every icon is still shown below.",
  },
};

const CDN = "https://cdn.jsdelivr.net/gh/nevertoday/xxd-icons@main/dist";
const installCode = (lang) => [
  `<i data-xxd-icon="Search" data-size="20"></i>\n<script src="${CDN}/icons-all.iife.js"></script>\n<script>XxdIcons.hydrateIcons()</script>`,
  `npm i github:nevertoday/xxd-icons\n\nimport { iconSVG } from "@xxd/icons";\nel.innerHTML = iconSVG("Search", { size: 20${lang === "en" ? ', label: "Search"' : ', label: "搜索"'} });`,
  `import { Icon } from "@xxd/icons/react";\n\n<Icon name="Search" size={20} />`,
];

function page(lang) {
  const t = T[lang];
  const up = lang === "en" ? "../" : "";
  const groups = ICON_GROUPS.map(
    (g) => `<section class="group" id="g-${g.id}" data-g="${g.id}">
<h2 class="group__title">${esc(lang === "en" ? g.en : g.zh)}<span>${Object.keys(g.icons).length}</span></h2>
<div class="cells" role="group" aria-label="${esc(lang === "en" ? g.en : g.zh)}">${Object.keys(g.icons)
      .map((n) => `<button type="button" class="cell" data-n="${n}" title="${n}">${svg(n)}<span>${n}</span></button>`)
      .join("")}</div>
</section>`,
  );
  const data = {
    s: {
      count: t.count, phosphorHint: t.phosphorHint, copied: t.copied, copyFailed: t.copyFailed,
      formats: Object.fromEntries(t.snippet.map((x, i) => [["svg", "html", "react", "name"][i], x])),
      inCore: t.inCore, inAll: t.inAll,
      specCaption: t.specCaption, annot: t.annotSay,
      emptyTitle: t.emptyTitle, tryWords: t.tryWords, issue: `${REPO}/issues/new?title=`, issueTitle: t.issueTitle,
      groups: Object.fromEntries(ICON_GROUPS.map((g) => [g.id, lang === "en" ? g.en : g.zh])),
      groupWords: Object.fromEntries(ICON_GROUPS.map((g) => [g.id, `${g.zh} ${g.en}`.toLowerCase()])),
    },
    i: icons,
  };
  const install = installCode(lang);
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.desc)}">
<meta property="og:url" content="${SITE_URL}${lang === "en" ? "en/" : ""}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE_URL}og.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="${esc(t.title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="zh-CN" href="${SITE_URL}">
<link rel="alternate" hreflang="en" href="${SITE_URL}en/">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}style.css">
<script>try{var t=localStorage.getItem("xxd-icons-theme");document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}</script>
</head>
<body>
<a class="skip" href="#q">${lang === "en" ? "Skip to search" : "跳到搜索"}</a>
<header class="top">
  <a class="brand" href="./">${svg("Shapes")}<span>xxd-icons</span></a>
  <nav class="top__nav">
    <a href="${REPO}">GitHub</a>
    <a href="${t.other[1]}" hreflang="${lang === "en" ? "zh-CN" : "en"}" data-keep-hash>${t.other[0]}</a>
    <button type="button" class="iconbtn" id="theme" aria-label="${t.theme}" title="${t.theme}"><span class="i-sun">${svg("Sun")}</span><span class="i-moon">${svg("Moon")}</span></button>
  </nav>
</header>

<main>
<section class="hero">
  <div class="hero__text">
    <h1>${esc(t.h1[0])}<br>${esc(t.h1[1])}</h1>
    <p class="lead">${esc(t.lead)}</p>
  </div>
  <dl class="stats">${t.stats.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
  <div class="hero__install">
    <div class="tabs" role="tablist" aria-label="${t.install}">${t.installTabs
      .map((x, i) => `<button type="button" role="tab" id="it-${i}" aria-controls="ip-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(x)}</button>`)
      .join("")}</div>
    ${install
      .map(
        (code, i) =>
          `<div class="code" role="tabpanel" id="ip-${i}" aria-labelledby="it-${i}"${i === 0 ? "" : " hidden"}><pre><code>${esc(code)}</code></pre><button type="button" class="copybtn" data-copy-pre data-label="${esc(t.installCopied[i])}">${copyFace(t)}</button></div>`,
      )
      .join("")}
  </div>
</section>

<div class="bar" role="search">
  <div class="bar__in">
    <label class="search">${svg("Search")}<input id="q" type="search" placeholder="${esc(t.search)}" aria-label="${t.searchLabel}" autocomplete="off" spellcheck="false"><kbd>/</kbd></label>
    <div class="bar__opts">
      <label class="select"><span>${t.group}</span><select id="group"><option value="">${t.allGroups}</option>${ICON_GROUPS.map((g) => `<option value="${g.id}">${esc(lang === "en" ? g.en : g.zh)}</option>`).join("")}</select></label>
      <div class="seg" role="radiogroup" aria-label="${t.size}" id="size"><span aria-hidden="true">${t.size}</span>${[16, 20, 24, 32]
        .map((s) => `<button type="button" role="radio" data-v="${s}" aria-checked="${s === 24}" tabindex="${s === 24 ? 0 : -1}">${s}</button>`)
        .join("")}</div>
      <p class="count" id="count" aria-live="polite">${t.count.replace("{n}", fmt(lang, total))}</p>
    </div>
  </div>
</div>
<noscript><p class="note">${t.nojs}</p></noscript>

<div class="layout">
  <div class="browse">
    <p class="hint" id="hint" hidden></p>
    <div class="cells cells--results" id="results" role="group" aria-label="${t.results}" hidden></div>
    <div class="empty" id="empty" hidden>
      <p class="empty__title" id="empty-title"></p>
      <p class="empty__try" id="empty-try"><span>${t.emptyTry}</span><span class="empty__words" id="empty-words"></span></p>
      <p><a id="empty-issue" href="${REPO}/issues/new">${t.emptyLink}</a></p>
    </div>
    <div id="groups">${groups.join("\n")}</div>
  </div>

  <aside class="panel" id="panel" aria-labelledby="p-name" tabindex="-1">
    <div class="panel__head">
      <h2 id="p-name">Search</h2>
      <button type="button" class="iconbtn panel__close" id="p-close" aria-label="${t.close}">${svg("X")}</button>
    </div>
    <p class="panel__meta" id="p-meta"><span id="p-group"></span> · <span id="p-core"></span></p>
    <figure class="spec">
      <div class="spec__stage" id="p-stage" title="${t.replay}">
        <svg class="spec__grid" viewBox="0 0 24 24" aria-hidden="true">${Array.from({ length: 23 }, (_, i) => `<path d="M${i + 1} 0V24M0 ${i + 1}H24"/>`).join("")}<path class="spec__band" fill-rule="evenodd" d="M0 0H24V24H0ZM2 2V22H22V2Z"/><rect x="2" y="2" width="20" height="20" class="spec__live"/></svg>
        <svg class="spec__icon" id="p-spec" viewBox="0 0 24 24" aria-hidden="true">${inner("Search")}</svg>
        <svg class="spec__path" id="p-path" viewBox="0 0 24 24" aria-hidden="true">${inner("Search")}</svg>
        <svg class="spec__annot" id="p-annot" viewBox="0 0 24 24" aria-hidden="true"></svg>
      </div>
      <div class="spec__rules" id="p-rules" role="group" aria-label="${t.rulesTitle}">${t.annot
        .map(([k, x]) => `<button type="button" class="rulechip" data-a="${k}" aria-pressed="false">${esc(x)}</button>`)
        .join("")}</div>
      <figcaption id="p-cap" aria-live="polite">${t.specCaption}</figcaption>
    </figure>
    <div class="sizes" id="p-sizes">${[16, 20, 24, 32, 48].map((s) => `<div><svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${inner("Search")}</svg><span>${s}</span></div>`).join("")}</div>
    <div class="tabs tabs--small" role="tablist" aria-label="${t.copy}" id="p-tabs">${t.snippet
      .map((x, i) => `<button type="button" role="tab" data-f="${["svg", "html", "react", "name"][i]}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(x)}</button>`)
      .join("")}</div>
    <div class="code code--panel"><pre><code id="p-code"></code></pre></div>
    <div class="panel__actions">
      <button type="button" class="btn btn--primary" id="p-copy">${copyFace(t)}</button>
      <button type="button" class="btn" id="p-download">${svg("Download")}<span>${t.download}</span></button>
      <a class="btn btn--quiet" id="p-source" href="${REPO}/blob/main/dist/svg/Search.svg">${svg("ExternalLink")}<span>${t.source}</span></a>
    </div>
    <p class="keys"><span class="keys__dbl">${t.keys[0]}</span><span class="keys__kb">${t.keys[1]}</span><span class="keys__kb"><kbd>/</kbd> ${t.keys[2]}</span></p>
    <dl class="facts">
      <div id="p-kw-row"><dt>${t.keywords}</dt><dd id="p-kw"></dd></div>
      <div id="p-alias-row"><dt>${t.alsoKnown}</dt><dd id="p-alias"></dd></div>
      <div id="p-ph-row"><dt>${t.phosphorName}</dt><dd id="p-ph"></dd></div>
    </dl>
  </aside>
</div>

<section class="about">
  <div class="about__in">
    <div class="about__col">
      <h2>${t.rulesTitle}</h2>
      <dl class="rules">${t.rules.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    </div>
    <div class="about__col">
      <h2>${t.useTitle}</h2>
      <dl class="rules">${t.useRows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    </div>
  </div>
</section>
</main>

<footer class="foot">
  <div class="foot__in">
    <p>${esc(t.license[0])} <a href="${KIT}">${esc(t.license[1])}</a>${lang === "en" ? "" : " "}${esc(t.license[2])}</p>
    <p><a href="${REPO}">github.com/nevertoday/xxd-icons</a> · <a href="${REPO}/blob/main/PHOSPHOR.md">${lang === "en" ? "Phosphor lookup table" : "Phosphor 对照表"}</a> · <a href="${REPO}/blob/main/LICENSE">MIT</a></p>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script src="${up}app.js" defer></script>
</body>
</html>
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "en"), { recursive: true });
writeFileSync(join(out, "index.html"), page("zh"));
writeFileSync(join(out, "en/index.html"), page("en"));
for (const f of ["style.css", "app.js", "og.png"]) cpSync(join(root, "site", f), join(out, f));
writeFileSync(
  join(out, "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"><style>@media (prefers-color-scheme: dark){*{stroke:#f3f0ea}}</style>${inner("Shapes")}</svg>\n`,
);
writeFileSync(join(out, ".nojekyll"), "");
console.log(`演示站 → ${out}（${total} 个图标，中英两页）`);
