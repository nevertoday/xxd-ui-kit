// 覆盖率（ICON-PLAN I4）：Phosphor 的每个名字在 src/phosphor-map.js 里对上了我们的哪个图标。
//   node scripts/coverage.mjs                 每类：有了 / 品牌不画 / 还缺
//   node scripts/coverage.mjs office          这一类还缺的名字（带 Phosphor 的标签，画的时候参考意思，不看它的图）
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ICON_ALIASES, ICON_NODES } from "../src/svg.js";
import { PHOSPHOR_MAP } from "../src/phosphor-map.js";

const { icons } = JSON.parse(readFileSync(join(import.meta.dirname, "../data/phosphor-2.1.1.json"), "utf8"));

/** 每个 Phosphor 图标的状态：我们的名字 / "brand" / null（还没画）。 */
export function coverage() {
  return icons.map((i) => {
    const ours = PHOSPHOR_MAP[i.name] ?? null;
    if (ours && ours !== "brand" && !ICON_NODES[ours] && !ICON_ALIASES[ours]) throw new Error(`phosphor-map: ${i.name} → ${ours}，没有这个图标`);
    return { ...i, category: i.categories[0], ours };
  });
}

if (process.argv[1] === import.meta.filename) {
  const rows = coverage();
  const want = process.argv[2];
  if (want) {
    for (const r of rows.filter((r) => r.category === want && !r.ours)) console.log(`${r.name}\t${r.tags.join(" ")}`);
  } else {
    const by = {};
    for (const r of rows) {
      const c = (by[r.category] ??= { 有了: 0, 品牌: 0, 还缺: 0 });
      c[r.ours === "brand" ? "品牌" : r.ours ? "有了" : "还缺"] += 1;
    }
    console.table(by);
    const done = rows.filter((r) => r.ours && r.ours !== "brand").length;
    const brand = rows.filter((r) => r.ours === "brand").length;
    console.log(`Phosphor ${rows.length} 个：有了 ${done}，品牌不画 ${brand}，还缺 ${rows.length - done - brand}。我们一共 ${Object.keys(ICON_NODES).length} 个图标。`);
  }
}
