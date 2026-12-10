// 构建：dist/icons.iife.js（无构建插件用，window.XxdIcons；常用的那一套）、dist/icons-all.iife.js（全部）、dist/sprite.svg、dist/svg/*.svg
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICON_NAMES, ICON_NODES, iconSVG } from "../src/svg.js";
import { ICON_SETS } from "../src/nodes.js";
import { generated } from "./generate.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });

// 生成到 src/（随包发布，不手改；改 nodes.js 后重新构建，测试会检查是不是最新的）
for (const [file, text] of Object.entries(generated())) {
  const path = join(root, "src", file);
  let old = "";
  try {
    old = readFileSync(path, "utf8");
  } catch {}
  if (old !== text) writeFileSync(path, text);
}
mkdirSync(join(dist, "svg"), { recursive: true });

// 经典脚本两份（ICON-PLAN I7）：icons.iife.js 是常用的那一套（每个插件页面都加载，守体积预算），
// icons-all.iife.js 是全部（加上对标 Phosphor 补画的几批）。两份的 window.XxdIcons 用法一样。
// 常用的那一套：照样打包 nodes.js，只把补画的每一批（const OFFICE = {…}）换成空对象，压缩时整块删掉；共用形状照旧复用
const nodesFile = join(root, "src/nodes.js");
const onlyCore = {
  name: "core-nodes",
  setup(b) {
    b.onLoad({ filter: /[\\/]nodes\.js$/ }, () => {
      let code = readFileSync(nodesFile, "utf8");
      for (const set of Object.keys(ICON_SETS)) {
        const decl = `const ${set.toUpperCase()} = {`;
        if (code.split(decl).length !== 2) throw new Error(`nodes.js 里要有且只有一处 ${decl}（ICON_SETS.${set}）`);
        code = code.replace(decl, `const ${set.toUpperCase()} = true ? {} : {`);
      }
      return { contents: code, loader: "js" };
    });
  },
};
const iife = {
  entryPoints: [join(root, "src/svg.js")],
  bundle: true,
  format: "iife",
  globalName: "XxdIcons",
  target: "es2020",
  minify: true,
  legalComments: "none",
  banner: { js: "/* @xxd/icons — 小小东图标。(c) 2026 小小东. PolyForm Noncommercial; ui.xiaoxiaodong.ai/license */" },
};
await build({ ...iife, outfile: join(dist, "icons.iife.js"), plugins: [onlyCore] });
await build({ ...iife, outfile: join(dist, "icons-all.iife.js") });

for (const name of ICON_NAMES) writeFileSync(join(dist, "svg", `${name}.svg`), iconSVG(name, { size: 24 }) + "\n");

const symbols = ICON_NAMES.map((name) => {
  const inner = iconSVG(name).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  return `<symbol id="xxd-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter">${inner}</symbol>`;
});
writeFileSync(join(dist, "sprite.svg"), `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols.join("")}</svg>\n`);
console.log(`@xxd/icons: ${Object.keys(ICON_NODES).length} icons → dist/（icons.iife.js 里 ${Object.keys(ICON_NODES).length - Object.values(ICON_SETS).flat().length} 个常用的）`);
