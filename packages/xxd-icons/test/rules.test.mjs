// 图标规则门禁：DESIGN-PRINCIPLES §7
import { test } from "node:test";
import assert from "node:assert/strict";
import { ICON_ALIASES, ICON_ATTRIBUTES, ICON_NODES, iconSVG, resolveIcon } from "../src/svg.js";
import { PHOSPHOR_MAP } from "../src/phosphor-map.js";
import * as phosphor from "../src/phosphor.js";
import { SETS } from "../src/sets/index.js";

/** path 的 d 换成绝对坐标的端点：[命令, x, y]（曲线和弧只取终点）。 */
function endpoints(d) {
  const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const count = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
  const out = [];
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0;
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const lc = cmd.toLowerCase();
    const rel = cmd !== cmd.toUpperCase();
    if (lc === "z") {
      [x, y] = [sx, sy];
      out.push(["z", x, y]);
      continue;
    }
    const a = Array.from({ length: count[lc] }, () => Number(toks[i++]));
    if (lc === "h") x = rel ? x + a[0] : a[0];
    else if (lc === "v") y = rel ? y + a[0] : a[0];
    else [x, y] = rel ? [x + a.at(-2), y + a.at(-1)] : [a.at(-2), a.at(-1)];
    out.push([lc, x, y]);
    if (lc === "m") {
      [sx, sy] = [x, y];
      cmd = rel ? "l" : "L";
    }
  }
  return out;
}

/** 每个图标用到的所有点（path 端点、矩形两角、圆的外切框）。 */
function extent(nodes) {
  return nodes.flatMap(([tag, a]) =>
    tag === "path" ? endpoints(a.d).map(([, x, y]) => [x, y])
    : tag === "rect" ? [[a.x, a.y], [a.x + a.width, a.y + a.height]]
    : [[a.cx - a.r, a.cy - a.r], [a.cx + a.r, a.cy + a.r]]);
}

// 东西本身是圆的才允许画圆。
const ROUND_ALLOWED = new Set([
  "Search", "SearchX", "Clock", "Clock3", "History", "CircleCheck", "CircleAlert", "CircleX", "CirclePause", "Info",
  "CircleHelp", "Ban", "Blend", "CircleDashed", "CircleDot", "Contrast", "Globe", "Sun", "Ellipsis", "GripVertical",
  "Grip", "Dot", "Circle", "Image", "Images", "ImagePlus", "ImageUp", "Share2", "User", "UserRound", "UserPlus",
  "UserRoundCheck", "UserRoundX", "Users", "Contact", "Key", "Tag", "Tags", "Eye", "ScanEye", "Radio", "Palette",
  "MailSearch", "UserRoundPen",
  // 2026-10 扩充：镜头、车轮、表盘、脸、头像、节点、指孔、硬币、音符……都是本身圆的东西
  "Scissors", "AtSign", "Percent", "CirclePlus", "CircleMinus", "Award", "Rocket", "Target", "Crosshair", "Cog", "Anchor",
  "Timer", "AlarmClock", "CalendarClock", "BellDot", "Focus", "ZoomIn", "ZoomOut", "FileImage", "FileAudio", "FileSearch",
  "FileClock", "FolderSearch", "Smile", "Frown", "Meh", "CirclePlay", "CircleStop", "Music", "ListMusic", "Disc", "Camera",
  "Webcam", "ShoppingCart", "Banknote", "Coins", "CircleDollarSign", "Truck", "UserMinus", "UserSearch", "CircleUser",
  "SquareUser", "PersonStanding", "MapPin", "Compass", "Locate", "LocateFixed", "Route", "Car", "Bike", "Shapes",
  "EllipsisVertical", "GripHorizontal", "GitBranch", "GitCommit", "GitMerge", "GitPullRequest", "GitFork",
  // 补画的每一批在自己的 sets/*.js 里写 ROUND
  ...Object.values(SETS).flatMap((set) => set.ROUND ?? []),
]);

test("全局属性：1.5 线宽、圆头、斜接角、不填充", () => {
  assert.equal(ICON_ATTRIBUTES["stroke-width"], 1.5);
  assert.equal(ICON_ATTRIBUTES["stroke-linecap"], "round");
  assert.equal(ICON_ATTRIBUTES["stroke-linejoin"], "miter");
  assert.equal(ICON_ATTRIBUTES.fill, "none");
});

test("每个图标的节点不覆盖线宽/端点/转角，矩形无圆角", () => {
  for (const [name, nodes] of Object.entries(ICON_NODES)) {
    assert.ok(nodes.length > 0, `${name} 为空`);
    for (const [tag, attrs] of nodes) {
      assert.ok(["path", "rect", "circle"].includes(tag), `${name}: 不允许 <${tag}>`);
      for (const banned of ["stroke-width", "stroke-linecap", "stroke-linejoin", "rx", "ry"]) {
        assert.ok(!(banned in attrs), `${name}: 不允许 ${banned}`);
      }
    }
  }
});

test("圆只出现在本身是圆的东西上", () => {
  for (const [name, nodes] of Object.entries(ICON_NODES)) {
    if (nodes.some(([tag]) => tag === "circle")) assert.ok(ROUND_ALLOWED.has(name), `${name} 用了 <circle>，若合理请加入白名单`);
  }
});

test("坐标在 24 网格内", () => {
  for (const [name, nodes] of Object.entries(ICON_NODES)) {
    for (const [tag, a] of nodes) {
      if (tag === "rect") assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= 24 && a.y + a.height <= 24, `${name} rect 越界`);
      if (tag === "circle") assert.ok(a.cx - a.r >= 0 && a.cx + a.r <= 24, `${name} circle 越界`);
    }
  }
});

test("别名都指向存在的图标", () => {
  for (const [alias, target] of Object.entries(ICON_ALIASES)) assert.ok(ICON_NODES[target], `${alias} → ${target}`);
  assert.ok(resolveIcon("CaretDown"));
});

test("iconSVG 输出 ui-icon 并处理无障碍", () => {
  const hidden = iconSVG("Check");
  assert.match(hidden, /class="ui-icon"/);
  assert.match(hidden, /aria-hidden="true"/);
  assert.match(iconSVG("Check", { label: "完成" }), /role="img" aria-label="完成"/);
  assert.throws(() => iconSVG("NoSuchIcon"));
});

test("Phosphor 兼容层导出 Kumo 需要的全部名字", () => {
  const needed = ["ArrowRightIcon", "ArrowSquareOutIcon", "ArrowsClockwise", "CaretDoubleLeftIcon", "CaretDoubleRightIcon",
    "CaretDownIcon", "CaretLeftIcon", "CaretRightIcon", "CaretUpDownIcon", "CheckIcon", "CopyIcon", "CopySimpleIcon", "Eye",
    "EyeSlash", "GlobeHemisphereWestIcon", "Info", "MagnifyingGlassIcon", "MinusIcon", "WarningCircleIcon", "X", "XIcon",
    "IconContext"];
  for (const name of needed) assert.ok(phosphor[name], name);
});

// 齿轮的齿按角度算出来、汽车底盘按轮子让位，不在半像素上（ICON-PLAN I6）
const OFF_GRID = new Set(["Cog", "Car"]);

test("横竖的直线落在半像素上（极短的一段是画圆点，不算）", () => {
  const half = (v) => Math.abs(v * 2 - Math.round(v * 2)) < 1e-6;
  for (const [name, nodes] of Object.entries(ICON_NODES)) {
    if (OFF_GRID.has(name)) continue;
    for (const [tag, a] of nodes) {
      if (tag !== "path") continue;
      const pts = endpoints(a.d);
      for (let i = 1; i < pts.length; i++) {
        const [cmd, x, y] = pts[i];
        const [, px, py] = pts[i - 1];
        const axis = Math.abs(x - px) < 1e-9 || Math.abs(y - py) < 1e-9;
        if (!"lhvz".includes(cmd) || !axis || Math.hypot(x - px, y - py) <= 0.1) continue;
        assert.ok(half(x) && half(y) && half(px) && half(py), `${name}: (${px}, ${py}) → (${x}, ${y}) 不在半像素上`);
      }
    }
  }
});

test("图形在 2–22 的安全区里（加上半个线宽，离边至少 1.25）", () => {
  for (const [name, nodes] of Object.entries(ICON_NODES)) {
    for (const [x, y] of extent(nodes)) assert.ok(x >= 2 && x <= 22 && y >= 2 && y <= 22, `${name}: (${x}, ${y}) 出了安全区`);
  }
});

test("别名不遮住画好的图标；用 Phosphor 名字的别名，和对照表指向同一个", () => {
  const kebab = (n) => n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-zA-Z])([0-9])/g, "$1-$2").toLowerCase();
  const bad = [];
  for (const [alias, target] of Object.entries(ICON_ALIASES)) {
    if (ICON_NODES[alias]) bad.push(`${alias} 已经画了，别名永远用不上`);
    const mapped = PHOSPHOR_MAP[kebab(alias)];
    if (mapped && mapped !== "brand" && (ICON_ALIASES[mapped] ?? mapped) !== target) bad.push(`${alias} → ${target}，Phosphor 对照表是 ${mapped}`);
  }
  assert.deepEqual(bad, []);
});
