// 对标 Phosphor 补画的每一批（ICON-PLAN P4）：一批一个文件，各自导出
//   NODES     名字 → 画法（用 ../shapes.js 里的零件）
//   META      名字 → [分类 id, 中文关键词]（并进 meta.js）
//   PHOSPHOR  Phosphor 名字 → 我们的图标（并进 phosphor-map.js）
//   ROUND     允许画 <circle> 的名字（东西本身是圆的）
// 这些图标不进经典脚本 icons.js（体积预算），在 icons-all.js、ESM、React 里都有。新的一批在这里加三处（import、SETS、SET_NODES）。
import * as office from "./office.js";
import * as arrows from "./arrows.js";
import * as system from "./system.js";
import * as maps from "./maps.js";
import * as communications from "./communications.js";
import * as media from "./media.js";
import * as finances from "./finances.js";
import * as games from "./games.js";
import * as objects from "./objects.js";
import * as people from "./people.js";
import * as health from "./health.js";
import * as nature from "./nature.js";
import * as tech from "./tech.js";
import * as commerceA from "./commerce-a.js";
import * as commerceB from "./commerce-b.js";
import * as designA from "./design-a.js";
import * as designB from "./design-b.js";

export const SETS = { office, arrows, system, maps, communications, media, finances, games, objects, people, health, nature, tech, "commerce-a": commerceA, "commerce-b": commerceB, "design-a": designA, "design-b": designB };
// 图标包只要画法：nodes.js 只引这个，关键词和对照就不会被打进 icons-all.js
export const SET_NODES = { office: office.NODES, arrows: arrows.NODES, system: system.NODES, maps: maps.NODES, communications: communications.NODES, media: media.NODES, finances: finances.NODES, games: games.NODES, objects: objects.NODES, people: people.NODES, health: health.NODES, nature: nature.NODES, tech: tech.NODES, "commerce-a": commerceA.NODES, "commerce-b": commerceB.NODES, "design-a": designA.NODES, "design-b": designB.NODES };
