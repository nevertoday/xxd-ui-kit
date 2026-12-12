// 对标 Phosphor：tech（技术开发 + 编辑器）。2026-12-10。画法见 docs/maintainers/ICON-DRAWING.md。
import { circle, disc, draw, frame, lettering, path, rect, smallStar } from "../shapes.js";

// 列表的底子：两条整行 + 一条短行，右下角留给记号（加号、星、心、放大镜）
const listRows = "M3.5 5.5h17M3.5 11h17M3.5 16.5h7";
// 甲虫的身子（俯视的椭圆）：头线和中线另算
const beetle = "M6 12a6 6 0 0 1 12 0c0 5-2.7 8.5-6 8.5S6 17 6 12Z";

export const NODES = {
  // 原子：两条斜 ±45 度的椭圆轨道（半长轴 8.5、半短轴 4）十字交叉，中间一个核。
  // 轨道收窄、夹角拉到 90 度，交点才分得开；60 度加 5.5 的短轴在 16px 下糊成一团
  Atom: [
    circle(12, 12, 1.25),
    path("M18 18A8.5 3 45 0 1 6 6A8.5 3 45 0 1 18 18Z"),
    path("M18 6A8.5 3 -45 0 0 6 18A8.5 3 -45 0 0 18 6Z"),
  ],
  Binary: [lettering("101", 4.5), lettering("010", 13.5)],
  BracketsAngle: draw("m10 4.5-6 7.5 6 7.5", "m14 4.5 6 7.5-6 7.5"),
  BracketsRound: draw("M9.5 3.5a9 9 0 0 0 0 17", "M14.5 3.5a9 9 0 0 1 0 17"),
  BugBeetle: draw(beetle, "M12 6v14.5M7.5 10.5h9", "M6.5 9 3.5 7M6.5 15H3M17.5 9l3-2M17.5 15H21"),
  Circuitry: [frame, path("M3.5 8.5h5v7h5"), path("M20.5 15.5h-5v-7h-5")],
  ComputerTower: [rect(6.5, 3, 11, 18), path("M10 6.5h4M10 9h4"), path("M12 12.5h.01")],
  DesktopTower: [rect(2.5, 5, 12, 9), path("M8.5 14v3.5M5.5 17.5h6"), rect(16.5, 5, 5, 14), path("M18 8h2M18 10h2")],
  MathFunction: [rect(7, 7, 10, 10), path("M2.5 12H6M4 10l2 2-2 2"), path("M18 12h3.5M19.5 10l2 2-2 2")],
  // 差异：加号在左上、减号在右下，中间一道斜线（+/−）
  GitDiff: draw("M4.5 8h5M7 5.5v5", "M14.5 16h5", "m15 4.5-6 15"),
  GraphicsCard: [rect(2.5, 5.5, 19, 11), circle(15.5, 11, 3.5), path("M5.5 8.5v5M8 8.5v5M10.5 8.5v5"), path("M7 16.5v3M15 16.5v3")],
  HeadCircuit: draw("M9.5 20.5V18a6.5 6.5 0 1 1 5 0v2.5", "M12 16.5V9M12 12h2.5M12 14H9.5"),
  MathOperations: draw("M3.5 7.5h7M7 4v7", "M13.5 7.5h7", "m3.5 13 7 7m0-7-7 7", "M13.5 16.5h7M17 13.5h.01M17 19.5h.01"),
  Memory: [rect(2.5, 5.5, 19, 10), rect(6, 9, 12, 3), path("M6.5 15.5v3M12 15.5v3M17.5 15.5v3")],
  PlusMinus: draw("M6 9h12M12 3.5v11", "M6 18.5h12"),
  Radical: draw("M3 12.5H6l3.5 7.5L16.5 4H21"),
  TestTube: draw("M8 3.5v13a4 4 0 0 0 8 0v-13", "M6.5 3.5h11", "M8 12.5h8"),
  TreeStructure: [rect(2.5, 9, 6, 6), rect(15.5, 3, 6, 6), rect(15.5, 15, 6, 6), path("M8.5 12H12M12 6v12M12 6h3.5M12 18h3.5")],
  Visor: draw("M2.5 8.5H21.5V13L18.5 16H15L14 14H10L9 16H5.5L2.5 13Z"),
  CursorText: draw("M8.5 3.5h7M12 3.5v17M8.5 20.5h7"),
  // 圈里的字母：shapes.js 的 GLYPHS H/P/V 放大 1.5 倍（字高 6 → 9），不然 16px 下看不出是哪个字母
  LetterCircleH: [disc, path("M9.5 7.5V16.5M14 7.5V16.5M9.5 12H14")],
  LetterCircleP: [disc, path("M9.5 16.5V7.5H14V12H9.5")],
  LetterCircleV: [disc, path("m9.75 7.5 2.25 9 2.25-9")],
  ListDashes: draw("M3.5 6h3M3.5 12h3M3.5 18h3", "M9.5 6h11M9.5 12h11M9.5 18h11"),
  ListHeart: draw(listRows, "M17.5 20.3l-2.8-2.8a1.75 1.75 0 0 1 2.45-2.45l.35.35.35-.35a1.75 1.75 0 0 1 2.45 2.45Z"),
  ListMagnifyingGlass: [path(listRows), circle(17, 16.5, 3), path("m19.2 18.7 2.3 2.3")],
  ListPlus: draw(listRows, "M14.5 17h6M17.5 14v6"),
  ListStar: [path(listRows), smallStar(17.5, 17, 0.42)],
  Parallelogram: draw("M8 4.5H21L16 19.5H3Z"),
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Atom: ["dev", "原子 科学 物理 核 反应堆 atom react"],
  Binary: ["dev", "二进制 0 1 机器码 编码 binary"],
  BracketsAngle: ["dev", "尖括号 标签 代码 <> angle brackets"],
  BracketsRound: ["dev", "圆括号 小括号 参数 () parentheses"],
  BugBeetle: ["dev", "虫子 甲虫 缺陷 调试 瓢虫 beetle"],
  Circuitry: ["devices", "电路 线路板 主板 芯片 circuit"],
  ComputerTower: ["devices", "主机 机箱 台式机 电脑 desktop"],
  DesktopTower: ["devices", "台式电脑 显示器加主机 工作站 workstation"],
  MathFunction: ["dev", "函数 方法 映射 输入输出 function"],
  GitDiff: ["dev", "差异 对比 改动 增删 diff"],
  GraphicsCard: ["devices", "显卡 图形卡 GPU 风扇"],
  HeadCircuit: ["dev", "人工智能 AI 智能 大脑 机器学习"],
  MathOperations: ["text", "四则运算 加减乘除 数学 计算 math"],
  Memory: ["devices", "内存 内存条 RAM 存储"],
  PlusMinus: ["text", "正负 加减 公差 ± plus minus"],
  Radical: ["text", "根号 平方根 开方 √ root"],
  TestTube: ["charts", "试管 实验 化学 测试 experiment"],
  TreeStructure: ["layout", "树状结构 层级 分类 族谱 hierarchy"],
  Visor: ["devices", "头显 护目镜 VR 眼罩 goggles"],
  CursorText: ["text", "文本光标 输入 插入点 I 形 cursor"],
  LetterCircleH: ["text", "字母 H 医院 圆圈字母 letter"],
  LetterCircleP: ["text", "字母 P 停车场 圆圈字母 parking"],
  LetterCircleV: ["text", "字母 V 素食 圆圈字母 vegan"],
  ListDashes: ["text", "列表 无序列表 短横线 条目 list"],
  ListHeart: ["text", "喜欢的列表 心愿单 收藏列表 wishlist"],
  ListMagnifyingGlass: ["text", "在列表里搜索 查找条目 筛选 search"],
  ListPlus: ["text", "添加到列表 新增条目 加一项 add"],
  ListStar: ["text", "星标列表 收藏列表 常用 favorite"],
  Parallelogram: ["layout", "平行四边形 形状 斜方形 shape"],
};

// Phosphor 名字 → 我们的图标（按画出来的样子对）
export const PHOSPHOR = {
  "atom": "Atom",
  "binary": "Binary",
  "brackets-angle": "BracketsAngle",
  "brackets-round": "BracketsRound",
  "bug-beetle": "BugBeetle",
  "bug-droid": "Bot",
  "circuitry": "Circuitry",
  "code-simple": "BracketsAngle",
  "computer-tower": "ComputerTower",
  "cursor-text": "CursorText",
  "desktop-tower": "DesktopTower",
  "function": "MathFunction",
  "funnel-simple-x": "FilterX",
  "git-diff": "GitDiff",
  "graphics-card": "GraphicsCard",
  "head-circuit": "HeadCircuit",
  "letter-circle-h": "LetterCircleH",
  "letter-circle-p": "LetterCircleP",
  "letter-circle-v": "LetterCircleV",
  "list-dashes": "ListDashes",
  "list-heart": "ListHeart",
  "list-magnifying-glass": "ListMagnifyingGlass",
  "list-plus": "ListPlus",
  "list-star": "ListStar",
  "math-operations": "MathOperations",
  "memory": "Memory",
  "parallelogram": "Parallelogram",
  "plus-minus": "PlusMinus",
  "radical": "Radical",
  "rocket-launch": "Rocket",
  "speedometer": "Gauge",
  "test-tube": "TestTube",
  "tree-structure": "TreeStructure",
  "visor": "Visor",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：原子核、显卡风扇、圈里放字母的牌子、放大镜的镜片
export const ROUND = ["Atom", "GraphicsCard", "LetterCircleH", "LetterCircleP", "LetterCircleV", "ListMagnifyingGlass"];
