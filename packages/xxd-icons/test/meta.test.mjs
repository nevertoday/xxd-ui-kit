// 分类与关键词：每个图标恰好在一个分类里、都有关键词
import { test } from "node:test";
import assert from "node:assert/strict";
import { ICON_GROUPS, ICON_KEYWORDS, ICON_GROUP_OF } from "../src/meta.js";
import { ICON_NAMES } from "../src/svg.js";

test("每个图标恰好在一个分类里", () => {
  const count = {};
  for (const g of ICON_GROUPS) for (const n of Object.keys(g.icons)) count[n] = (count[n] || 0) + 1;
  for (const n of ICON_NAMES) assert.equal(count[n], 1, `${n} 出现在 ${count[n] || 0} 个分类里`);
  for (const n of Object.keys(count)) assert.ok(ICON_NAMES.includes(n), `分类里的 ${n} 不是图标`);
  assert.equal(Object.keys(ICON_GROUP_OF).length, ICON_NAMES.length);
});

test("每个图标都有中文关键词", () => {
  for (const n of ICON_NAMES) assert.match(ICON_KEYWORDS[n] || "", /[一-鿿]/, `${n} 没有中文关键词`);
});

test("分类有中英文名", () => {
  for (const g of ICON_GROUPS) assert.ok(g.id && g.zh && g.en && Object.keys(g.icons).length, g.id);
});

test("Phosphor 对照表（ICON-PLAN I4）：名字都是 Phosphor 的、指向的图标都存在", async () => {
  const { readFileSync } = await import("node:fs");
  const { PHOSPHOR_MAP } = await import("../src/phosphor-map.js");
  const { ICON_NODES, ICON_ALIASES } = await import("../src/svg.js");
  const names = new Set(JSON.parse(readFileSync(new URL("../data/phosphor-2.1.1.json", import.meta.url), "utf8")).icons.map((i) => i.name));
  for (const [ph, ours] of Object.entries(PHOSPHOR_MAP)) {
    assert.ok(names.has(ph), `${ph} 不是 Phosphor 2.1.1 的名字`);
    assert.ok(ours === "brand" || ICON_NODES[ours] || ICON_ALIASES[ours], `${ph} → ${ours}，没有这个图标`);
  }
});
