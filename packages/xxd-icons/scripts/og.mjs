// 分享大图：site/og.png（1280×640），演示站的 og:image，也是 GitHub 仓库设置里的 Social preview（那边要手动上传）。
//   node packages/xxd-icons/scripts/og.mjs
// 图标改了以后重跑一次，提交 site/og.png。sharp 借展示站（astro）装好的那份，这个包自己不依赖它。
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_NAMES, iconSVG } from "../src/svg.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const astro = createRequire(join(root, "../xxd-site/package.json")).resolve("astro/package.json");
const sharp = createRequire(astro)("sharp");

const W = 1280;
const H = 640;
const C = { bg: "#ffffff", ink: "#1f1e1c", muted: "#6d6b67" };
const SANS = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, sans-serif";
const MONO = "SF Mono, Menlo, Consolas, monospace";
const PEN = `fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"`;
const inner = (n) => iconSVG(n).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const fmt = (n) => n.toLocaleString("en-US");

// 右边 6×6：一眼认得出、各个分类都有
const WALL = "Search House Bell Mail Calendar Camera Heart Star Cog User ShoppingCart Gift MapPin Plane Bike Moon Cloud Umbrella Leaf Bird Cat Coffee Eye Music Mic Headphones Image Folder Bookmark Lock Key Trash Pencil Scissors Paperclip Code"
  .split(" ")
  .filter((n) => ICON_NAMES.includes(n))
  .slice(0, 36);
const cols = 6;
const cell = 76;
const size = 36;
const wallX = 720;
const wallY = (H - Math.ceil(WALL.length / cols) * cell) / 2;
const wall = WALL.map((n, i) => {
  const x = wallX + (i % cols) * cell + (cell - size) / 2;
  const y = wallY + Math.floor(i / cols) * cell + (cell - size) / 2;
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" ${PEN}>${inner(n)}</g>`;
}).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<g transform="translate(88 150)">
  <g transform="scale(${28 / 24})" ${PEN}>${inner("Shapes")}</g>
  <text x="40" y="21" font-family="${MONO}" font-size="22" fill="${C.ink}">xxd-icons</text>
  <text x="0" y="132" font-family="${SANS}" font-size="76" font-weight="600" fill="${C.ink}" letter-spacing="-1">${ICON_NAMES.length} 个图标，</text>
  <text x="0" y="226" font-family="${SANS}" font-size="76" font-weight="600" fill="${C.ink}" letter-spacing="-1">一种画法。</text>
  <text x="0" y="296" font-family="${SANS}" font-size="26" fill="${C.muted}">24 网格 · 1.5 线宽 · 圆头 · 方角 · 不填充</text>
  <text x="0" y="338" font-family="${MONO}" font-size="20" fill="${C.muted}">${fmt(ICON_NAMES.length)} icons, one way of drawing · MIT</text>
</g>
${wall}
</svg>`;

const out = join(root, "site/og.png");
await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(out);
console.log(`分享大图 → ${out}`);
