// 图标的量和对照图（ICON-PLAN I6）。
//   measureIcons(browser, names)：每个图标在 48px 下画一遍，量墨量（不透明像素占多少）和外形指纹。
//   iconFindings(measured)：和同类比墨量偏差太大的（看起来一大一小、一重一轻），画出来一模一样却不是别名的。
//   命令行：node scripts/icon-sheet.mjs [分类 id、图标名或 set:<批名>，逗号分隔] [--out=图片路径]
//     把这些图标在 16 / 20 / 24 三种大小、亮暗两种底色下排成一张图，提交前人看一遍；同时打印上面两类问题。
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const pkgs = join(dirname(fileURLToPath(import.meta.url)), "../..");
const icons = await import(pathToFileURL(join(pkgs, "xxd-icons/src/svg.js")).href);
const { ICON_GROUPS } = await import(pathToFileURL(join(pkgs, "xxd-icons/src/meta.js")).href);

export const GROUP_OF = Object.fromEntries(ICON_GROUPS.flatMap((g) => Object.keys(g.icons).map((n) => [n, g.id])));

/** 别名之外，故意画成一样的（同一个东西的两个常见名字，都是正式图标）。 */
const SAME_ON_PURPOSE = [["Settings", "Settings2", "SlidersHorizontal"], ["Trash", "Trash2"], ["Puzzle", "Blocks"], ["User", "UserRound"], ["Clock", "Clock3"], ["Pen", "Pencil"]];
/** 本来就有一块实心的（半边填满的对比度） */
// 本来就有一半是「深色」的：Contrast 的实心半圆、Checkerboard 画斜线的深色格（2026-12-12，每格已减到两道）
const HEAVY_ON_PURPOSE = new Set(["Contrast", "Checkerboard"]);

export async function measureIcons(browser, names = icons.ICON_NAMES) {
  const tab = await browser.newPage();
  const svgs = names.map((n) => [n, icons.iconSVG(n, { size: 48 })]);
  const out = await tab.evaluate(async (list) => {
    const c = Object.assign(document.createElement("canvas"), { width: 48, height: 48 });
    const g = c.getContext("2d", { willReadFrequently: true });
    const res = {};
    for (const [name, svg] of list) {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("currentColor", "#000").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
      await img.decode();
      g.clearRect(0, 0, 48, 48);
      g.drawImage(img, 0, 0);
      const a = g.getImageData(0, 0, 48, 48).data;
      let ink = 0;
      let print = "";
      for (let i = 3; i < a.length; i += 4) {
        ink += a[i] / 255;
        print += a[i] > 127 ? "1" : "0";
      }
      res[name] = { ink: ink / (48 * 48), print };
    }
    return res;
  }, svgs);
  await tab.close();
  return out;
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

/** 墨量：比同类的中位数重 1.8 倍以上的报出来（线挤在一起，看起来比别的粗）。同类都是细细两笔的（箭头）时，
 *  拿全部图标的中位数当底：框里放个箭头和 SquarePlus 一样重，不算重。只有一两笔的（勾、减号、箭头尖）本来就轻，不查轻的。一样的外形：不是别名、也不在 SAME_ON_PURPOSE 里。 */
export function iconFindings(measured) {
  const findings = [];
  const byGroup = {};
  for (const [name, m] of Object.entries(measured)) (byGroup[GROUP_OF[name] ?? "?"] ??= []).push([name, m.ink]);
  const all = median(Object.values(measured).map((m) => m.ink));
  for (const [group, list] of Object.entries(byGroup)) {
    const mid = Math.max(median(list.map(([, ink]) => ink)), all);
    for (const [name, ink] of list) {
      if (ink > mid * 1.8 && !HEAVY_ON_PURPOSE.has(name)) findings.push(`${name} 比同类（${group}）重：墨量 ${(ink * 100).toFixed(1)}%，同类中位数 ${(mid * 100).toFixed(1)}%`);
    }
  }
  const purposeful = new Map(SAME_ON_PURPOSE.flatMap((set) => set.map((n) => [n, set[0]])));
  const seen = new Map();
  for (const [name, m] of Object.entries(measured)) {
    const other = seen.get(m.print);
    const onPurpose = other && purposeful.has(name) && purposeful.get(name) === purposeful.get(other);
    if (other && !onPurpose) findings.push(`${name} 和 ${other} 画出来一模一样（该做别名，或者画出区别）`);
    else seen.set(m.print, name);
  }
  return findings;
}

/** 对照图：每个图标一格，16 / 20 / 24 各一份，亮底和暗底各一排。 */
export function sheetHTML(names) {
  const cell = (n) => `<figure><div class="row">${[16, 20, 24].map((s) => icons.iconSVG(n, { size: s })).join("")}</div><figcaption>${n}</figcaption></figure>`;
  const grid = (theme) => `<section class="${theme}">${names.map(cell).join("")}</section>`;
  return `<!doctype html><meta charset="utf-8"><style>
body{margin:0;font:11px/16px -apple-system,"PingFang SC",sans-serif}
section{display:grid;grid-template-columns:repeat(8,1fr);gap:1px;padding:1px}
section.light{background:#e6e3dc;color:#1d1b17}section.dark{background:#2a2824;color:#ece8df}
figure{margin:0;padding:12px 8px 8px;display:grid;gap:8px;justify-items:center}
.light figure{background:#faf8f4}.dark figure{background:#1b1a17}
.row{display:flex;align-items:end;gap:14px}figcaption{opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
</style>${grid("light")}${grid("dark")}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const require = createRequire(import.meta.url);
  const { chromium } = require("playwright");
  const pick = process.argv.slice(2).find((a) => !a.startsWith("--"));
  const out = process.argv.find((a) => a.startsWith("--out="))?.slice(6) ?? join(process.env.TMPDIR ?? "/tmp", "icon-sheet.png");
  // 名字、分类 id，或者 set:<批名>（src/sets/<批名>.js 里的全部），逗号分开
  const { ICON_SETS } = await import(pathToFileURL(join(pkgs, "xxd-icons/src/nodes.js")).href);
  const wanted = pick ? pick.split(",").flatMap((w) => (w.startsWith("set:") ? ICON_SETS[w.slice(4)] ?? [] : [w])) : null;
  const names = wanted ? icons.ICON_NAMES.filter((n) => wanted.includes(n) || wanted.includes(GROUP_OF[n])) : icons.ICON_NAMES;
  const browser = await chromium.launch(process.env.CHROME_EXE ? { executablePath: process.env.CHROME_EXE } : {});
  const findings = iconFindings(await measureIcons(browser, icons.ICON_NAMES)).filter((f) => !wanted || names.some((n) => f.startsWith(n + " ")));
  const tab = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
  await tab.setContent(sheetHTML(names));
  await tab.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log(`${names.length} 个图标 → ${out}`);
  for (const f of findings) console.log("  " + f);
}
