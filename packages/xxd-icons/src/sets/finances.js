// 对标 Phosphor：finances（钱）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
// 这一批是数学符号、数字牌子和几种图表：笔画少、形状大，16px 下也认得出。
import { circle, disc, draw, fmt, frame, path, rect } from "../shapes.js";

// 图表的坐标轴：和 nodes.js 的 ChartLine / ChartBar 同一条
const axes = "M4 3v17h17";
// 演示板：和 nodes.js 的 Presentation 同一块板、同一个三脚架
const board = [rect(3.5, 4, 17, 12), path("M12 16v5m-4 0 4-3 4 3")];
// 投影幕：上面一根卷轴、下面一块幕布、底下一个拉手（和三脚架的演示板分得开）
const screen = [path("M3 4.5h18"), rect(5, 4.5, 14, 11), path("M12 15.5v2.5")];
// 板子和幕布里的三根柱子，同一个位置
const bars = path("M8 13.5V10M12 13.5V8M16 13.5V6");
// 波浪：≈ 和 ~ 本身是弯的，照 Infinity 的办法用曲线。y 是基线，a 是起伏
const wave = (y, a) => `M6 ${y}c1.5-${a} 4.5-${a} 6 0s4.5 ${a} 6 0`;
// 集合符号的底子：∈ 比 ⊂ 多一条中间的横，⊆ / ⊇ 把开口收短、下面加一条横
const memberOf = "M17.5 4.5H6.5v15h11M6.5 12H15";
const subsetProper = "M17.5 4.5H6.5v15h11";
const subset = "M17.5 3.5H6.5v13h11M6.5 19.5h11";
const supersetProper = "M6.5 4.5h11v15h-11";
const superset = "M6.5 3.5h11v13h-11M6.5 19.5h11";
// 「不」的那一撇，四个否定符号共用
const slash = "m8 19.5 8-15";

// 数字：和 shapes.js 的 GLYPHS 同一套笔画字形，重画在 5 × 9 的格子里。
// （牌子里的数字要 9 高——圈的直径一半多一点；GLYPHS 是 6 高，乘 1.5 会把横竖的端点甩到四分之一像素上。）
// 光秃秃的数字放大一倍（10 × 18），圈里、方框里的原样（5 × 9）。
const CHARS = { Zero: "0", One: "1", Two: "2", Three: "3", Four: "4", Five: "5", Six: "6", Seven: "7", Eight: "8", Nine: "9" };
const DIGITS = {
  Zero: "M0 0H5V9H0ZM3.5 3 1.5 6", One: "M0 1.5 1.5 0H2.5V9M0 9H5", Two: "M0 0H5V4.5H0V9H5",
  Three: "M0 0H5V9H0M1.5 4.5H5", Four: "M0 0V5H5M5 0V9", Five: "M5 0H0V4.5H3.5L5 6V7.5L3.5 9H0",
  Six: "M5 0H0V9H5V4.5H0", Seven: "M0 0H5L1.5 9", Eight: "M0 0H5V9H0ZM0 4.5H5", Nine: "M5 4.5H0V0H5V9H0",
};
// 放大整数倍（只有整数倍，横竖的端点才还在半像素上）再摆到正中间
const digit = (d, k) => {
  let cmd = "";
  let i = 0;
  return path(d.replace(/[MLHVZ]|\d*\.?\d+/g, (t) => {
    if (/[A-Z]/.test(t)) {
      cmd = t;
      i = 0;
      return t;
    }
    const isY = cmd === "V" || (cmd !== "H" && i++ % 2 === 1);
    return fmt(Number(t) * k + (isY ? 12 - 4.5 * k : 12 - 2.5 * k));
  }));
};
const numbers = {};
for (const [word, d] of Object.entries(DIGITS)) {
  numbers[`Number${word}`] = [digit(d, 2)];
  numbers[`NumberCircle${word}`] = [disc, digit(d, 1)];
  numbers[`NumberSquare${word}`] = [frame, digit(d, 1)];
}

export const NODES = {
  // 图表
  ChartDonut: [disc, circle(12, 12, 4), path("M12 3.5v4.5M16 12h4.5")],
  ChartPolar: [disc, path("M12 4 18.5 13 13 19 6.5 11ZM12 12h.01")],
  ChartScatter: [path(axes), circle(8, 15.5, 1.75), circle(12, 11, 1.75), circle(15.5, 15, 1.75), circle(18.5, 8, 1.75)],
  ChartLineUp: draw(axes, "m7 16.5 4-4 3 3 5-5", "M15 10.5h4v4"),
  ChartLineDown: draw(axes, "m7 10.5 4 4 3-3 5 5", "M15 16.5h4v-4"),
  PresentationChart: [...board, bars],
  ProjectorScreen: screen,
  ProjectorScreenChart: [...screen, bars],
  // 钱和存钱
  PiggyBank: draw("M6 10h3l1.5-2.5L12 10h2l2 2.5v3l-2 2.5H6l-2.5-2.5v-3Z", rect(16, 12.5, 4, 3), "M7 18v2.5M13 18v2.5", "M8 12.5h4M14 13.5h.01"),
  Acorn: draw("M6.5 8.5h11l2 3h-15Z", "M6.5 11.5v3l5.5 6 5.5-6v-3", "M12 8.5V5.5"),
  // 比大小
  GreaterThan: draw("m8 5 8 7-8 7"),
  LessThan: draw("m16 5-8 7 8 7"),
  GreaterThanOrEqual: draw("m8 4.5 8 6-8 6", "M8 19.5h8"),
  LessThanOrEqual: draw("m16 4.5-8 6 8 6", "M8 19.5h8"),
  NotEquals: draw("M5 9h14M5 15h14", slash),
  ApproximateEquals: draw(wave(8.5, 2.5), wave(15.5, 2.5)),
  Tilde: draw(wave(12, 3.5)),
  // 集合
  Empty: [circle(12, 12, 7), path("m5.5 18.5 13-13")],
  Intersection: draw("M6 20.5V7.5h12v13"),
  Union: draw("M6 3.5v13h12v-13"),
  MemberOf: draw(memberOf),
  NotMemberOf: draw(memberOf, slash),
  SubsetProperOf: draw(subsetProper),
  SubsetOf: draw(subset),
  SupersetProperOf: draw(supersetProper),
  SupersetOf: draw(superset),
  NotSubsetOf: draw(subsetProper, slash),
  NotSupersetOf: draw(superset, slash),
  Pi: draw("M4.5 6.5h15M9 6.5v13M15 6.5v13"),
  // 数字、圈里的数字、方框里的数字
  ...numbers,
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  ChartDonut: ["charts", "环形图 圆环图 占比 donut"],
  ChartPolar: ["charts", "雷达图 极坐标图 能力图 radar polar"],
  ChartScatter: ["charts", "散点图 分布 相关 scatter"],
  ChartLineUp: ["charts", "折线上行 上涨 增长 趋势向上"],
  ChartLineDown: ["charts", "折线下行 下跌 下滑 趋势向下"],
  PresentationChart: ["charts", "演示图表 幻灯片里的图 汇报 presentation"],
  ProjectorScreen: ["media", "投影幕 幕布 放映 投屏 projector"],
  ProjectorScreenChart: ["charts", "投影幕上的图表 放映 汇报"],
  PiggyBank: ["commerce", "存钱罐 储蓄 攒钱 猪 savings"],
  Acorn: ["nature", "橡果 坚果 种子 攒下来 acorn"],
  GreaterThan: ["text", "大于 > 比较"],
  LessThan: ["text", "小于 < 比较"],
  GreaterThanOrEqual: ["text", "大于等于 ≥ 不小于 比较"],
  LessThanOrEqual: ["text", "小于等于 ≤ 不大于 比较"],
  NotEquals: ["text", "不等于 ≠ 不一样"],
  ApproximateEquals: ["text", "约等于 ≈ 大约 近似"],
  Tilde: ["text", "波浪号 ~ 约 到 范围 tilde"],
  Empty: ["text", "空集 ∅ 空 没有 null"],
  Intersection: ["text", "交集 ∩ 两边都有"],
  Union: ["text", "并集 ∪ 合起来"],
  MemberOf: ["text", "属于 ∈ 是其中一个"],
  NotMemberOf: ["text", "不属于 ∉ 不在里面"],
  SubsetProperOf: ["text", "真子集 ⊂ 包含于"],
  SubsetOf: ["text", "子集 ⊆ 包含于或等于"],
  SupersetProperOf: ["text", "真超集 ⊃ 包含"],
  SupersetOf: ["text", "超集 ⊇ 包含或等于"],
  NotSubsetOf: ["text", "不是子集 ⊄ 不包含于"],
  NotSupersetOf: ["text", "不是超集 ⊉ 不包含"],
  Pi: ["text", "圆周率 π 数学 常数"],
};
for (const [word, ch] of Object.entries(CHARS)) {
  META[`Number${word}`] = ["text", `数字 ${ch} 数位 number ${word.toLowerCase()}`];
  META[`NumberCircle${word}`] = ["text", `圈里的数字 ${ch} 第 ${ch} 个 步骤 序号`];
  META[`NumberSquare${word}`] = ["text", `方框里的数字 ${ch} 第 ${ch} 个 序号 键帽`];
}

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "acorn": "Acorn",
  "approximate-equals": "ApproximateEquals",
  "chart-donut": "ChartDonut",
  "chart-line-down": "ChartLineDown",
  "chart-line-up": "ChartLineUp",
  "chart-polar": "ChartPolar",
  "chart-scatter": "ChartScatter",
  "empty": "Empty",
  "greater-than": "GreaterThan",
  "greater-than-or-equal": "GreaterThanOrEqual",
  "intersection": "Intersection",
  "less-than": "LessThan",
  "less-than-or-equal": "LessThanOrEqual",
  "member-of": "MemberOf",
  // 波浪的钞票和我们的 Banknote 是同一张纸币（直线画法里波浪没有意义）
  "money-wavy": "Banknote",
  "not-equals": "NotEquals",
  "not-member-of": "NotMemberOf",
  "not-subset-of": "NotSubsetOf",
  "not-superset-of": "NotSupersetOf",
  "pi": "Pi",
  "piggy-bank": "PiggyBank",
  "presentation-chart": "PresentationChart",
  "projector-screen": "ProjectorScreen",
  "projector-screen-chart": "ProjectorScreenChart",
  "subset-of": "SubsetOf",
  "subset-proper-of": "SubsetProperOf",
  "superset-of": "SupersetOf",
  "superset-proper-of": "SupersetProperOf",
  "tilde": "Tilde",
  "union": "Union",
};
for (const word of Object.keys(CHARS)) {
  const slug = word.toLowerCase();
  PHOSPHOR[`number-${slug}`] = `Number${word}`;
  PHOSPHOR[`number-circle-${slug}`] = `NumberCircle${word}`;
  PHOSPHOR[`number-square-${slug}`] = `NumberSquare${word}`;
}

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：环形图和雷达图的盘、散点、空集的圈、圈里的数字
export const ROUND = ["ChartDonut", "ChartPolar", "ChartScatter", "Empty", ...Object.keys(CHARS).map((w) => `NumberCircle${w}`)];
