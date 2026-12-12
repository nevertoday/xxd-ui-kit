// 构建：dist/icons.iife.js（无构建插件用，window.XxdIcons；常用的那一套）、dist/icons-all.iife.js（全部）、dist/nodes.js（图标数据单文件，给 sync）、dist/sprite.svg、dist/svg/*.svg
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
// 常用的那一套：照样打包 nodes.js，只把补画的那几批（sets/index.js）换成空的；共用形状照旧复用
const onlyCore = {
  name: "core-nodes",
  setup(b) {
    b.onLoad({ filter: /[\\/]sets[\\/]index\.js$/ }, () => ({ contents: "export const SETS = {}; export const SET_NODES = {};", loader: "js" }));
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
  banner: { js: "/* @xxd/icons — 小小东图标。(c) 2026 小小东. MIT. 部分图形改自 Lucide (ISC) / Feather (MIT)，见 LICENSE-LUCIDE */" },
};
await build({ ...iife, outfile: join(dist, "icons.iife.js"), plugins: [onlyCore] });
await build({ ...iife, outfile: join(dist, "icons-all.iife.js") });
// 图标数据打成一个文件，xxd-ui sync 把它写进别的项目（iconNodesTargets）；源码分了好几个文件，不能原样复制
await build({
  entryPoints: [join(root, "src/nodes.js")],
  absWorkingDir: root, // 文件里的路径注释按包目录写，从哪里运行都一样（独立仓库的 CI 会比对）
  bundle: true,
  format: "esm",
  target: "es2020",
  legalComments: "none",
  outfile: join(dist, "nodes.js"),
  banner: { js: "/* @xxd/icons 图标数据（由 src/nodes.js 打包）。(c) 2026 小小东. MIT */" },
});

for (const name of ICON_NAMES) writeFileSync(join(dist, "svg", `${name}.svg`), iconSVG(name, { size: 24 }) + "\n");

const symbols = ICON_NAMES.map((name) => {
  const inner = iconSVG(name).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  return `<symbol id="xxd-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter">${inner}</symbol>`;
});
writeFileSync(join(dist, "sprite.svg"), `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">${symbols.join("")}</svg>\n`);
console.log(`@xxd/icons: ${Object.keys(ICON_NODES).length} icons → dist/（icons.iife.js 里 ${Object.keys(ICON_NODES).length - Object.values(ICON_SETS).flat().length} 个常用的）`);
