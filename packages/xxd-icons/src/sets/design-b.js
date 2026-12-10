// 对标 Phosphor：design 后一半（设计）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { GLYPHS, circle, disc, draw, frame, octagon, path, rect, shift } from "../shapes.js";

// 这一批的共用零件（shapes.js 没有的，照原样在这里画一份；几批同时在画，不改 shapes.js）
// 虚线的框和圆：照核心 CircleDashed，用 stroke-dasharray（SquareDashed 那种手工断开的写法画不了三角形和小方块）
const dashRect = (x, y, w, h, dash = "3.5 3") => ["rect", { x, y, width: w, height: h, "stroke-dasharray": dash }];
const dashCircle = (cx, cy, r, dash = "3.5 3") => ["circle", { cx, cy, r, "stroke-dasharray": dash }];
const dashPath = (d, dash = "2.5 2") => path(d, { "stroke-dasharray": dash });
// 选区里叠起来的两张纸：后面那张只露出两条边（照核心 Copy），谁是虚线谁就是选中的那一层
const backCard = "M15.5 3.5h-12v12";
// 标题的 H：核心 Heading1–3 的两竖一横，数字画在右边 15–21.5
const headingH = "M4 5v14M12 5v14M4 12h8";
// 布尔运算：左右两个一样大的圆（圆心 9 / 15，r 6），交点在 x 12、y 6.8 和 17.2
// 合并 = 外圈一笔画完，中间那条缝画虚线；相减 = 剩下的月牙是实线，被减掉的那个圆画虚线
const uniteOutline = "M12 6.8a6 6 0 1 0 0 10.4 6 6 0 1 0 0-10.4Z";
const lensSeam = "M12 6.8a6 6 0 0 1 0 10.4 6 6 0 0 1 0-10.4Z";
const crescent = "M12 6.8a6 6 0 1 0 0 10.4 6 6 0 0 1 0-10.4Z";
// 一行行的表格：外框 + 两条横线，新加的那一行里放记号
const rowsFrame = (a, b) => [frame, path(`M3.5 ${a}h17M3.5 ${b}h17`)];

export const NODES = {
  PaintBucket: draw("M4.5 8.5h15l-2 12h-11Z", "M7.5 8.5a4.5 4.5 0 0 1 9 0", "M7 13.5h10"),
  PaintRoller: draw(rect(3.5, 3.5, 17, 6), "M16 9.5v3H12v2.5", rect(10.5, 15, 3, 5.5)),
  // 笔尖：方的笔舌、圆的出气孔、尖头。斜的是手里握着的样子，直的是竖着的
  PenNib: [path("M21.2 9.2 14.8 2.8 9.5 8.1 6 18 15.9 14.5Z"), circle(14.8, 9.2, 1.5)],
  PenNibStraight: draw("M7.5 3.5h9v7.5l-4.5 9.5-4.5-9.5Z", circle(12, 7.5, 1.5), "M12 13v4"),
  PencilCircle: [disc, path("m8.5 15.5 5.5-5.5 2 2-5.5 5.5-2.5.5Z"), path("m13 11 2 2")],
  PencilRuler: draw("M4 3.5h5v12l-2.5 5-2.5-5Z", "M4 7.5h5", rect(14, 3.5, 6, 17), "M14 8h3M14 12h3M14 16h3"),
  PencilOff: draw("m4 16 12-12 4 4-12 12-5 1Z", "m3 3 18 18"),
  Pentagon: draw("M12 4.1 20.1 10 17 19.5H7L3.9 10Z"),
  Polygon: draw("m4 7.5 7-4 9 5-2 9.5-10 2.5Z"),
  Rectangle: [rect(3.5, 7, 17, 10)],
  RectangleDashed: [dashRect(3.5, 7, 17, 10)],
  TriangleDashed: [path("m12 3.5 9 16.5H3Z", { "stroke-dasharray": "3.5 3" })],
  Perspective: draw("M2.5 7.5h19", "m3.5 19.5 4-8h9l4 8Z"),
  Placeholder: draw(frame, "m3.5 20.5 17-17"),
  Resize: draw("M3.5 10.5v-7h7", "M20.5 13.5v7h-7", "m9 9 6 6"),
  RowsPlusTop: [...rowsFrame(10, 15.5), path("M12 5.5v3M10.5 7h3")],
  RowsPlusBottom: [...rowsFrame(8.5, 14), path("M12 15.5v3M10.5 17h3")],
  Scribble: draw("M3.5 18.5c1.5-9 5-9 6.5 0s5.5-11 7-4.5 2 4 3.5 2.5"),
  ScribbleLoop: draw("M3 16c3.5 0 4.5-1.5 5.5-3.5A3.5 3.5 0 1 1 12.5 15c-1.5 2.5-.5 3.5 2 3.5 2.5 0 4-1 6.5-2.5"),
  OctagonQuestion: draw(octagon, "M9.5 9.5a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1-1.5 2m0 3.5h.01"),
  SelectionAll: [dashRect(3.5, 3.5, 17, 17), rect(8, 8, 8, 8)],
  SelectionInverse: [frame, dashRect(8, 8, 8, 8, "2.5 2")],
  SelectionForeground: [path(backCard), dashRect(9, 9, 11.5, 11.5)],
  SelectionBackground: [dashPath(backCard, "3.5 3"), rect(9, 9, 11.5, 11.5)],
  SelectionPlus: [dashRect(3.5, 3.5, 17, 17), path("M12 7v10M7 12h10")],
  SelectionOff: [dashRect(3.5, 3.5, 17, 17), path("m6.5 6.5 11 11")],
  Sphere: [disc, path("M3.5 12a8.5 3.5 0 1 0 17 0 8.5 3.5 0 1 0-17 0")],
  StackPlus: draw("m10.5 3.5 7 3.5-7 3.5-7-3.5Z", "m3.5 11 7 3.5 7-3.5", "M18 14.5v7m-3.5-3.5h7"),
  StackMinus: draw("m10.5 3.5 7 3.5-7 3.5-7-3.5Z", "m3.5 11 7 3.5 7-3.5", "M14.5 18h7"),
  Stamp: draw("M9 3.5h6v6l2.5 4.5v2.5h-11V14L9 9.5Z", "M4.5 20h15"),
  Subtract: [path(crescent), dashCircle(15, 12, 6)],
  Unite: [path(uniteOutline), dashPath(lensSeam)],
  // 方版的布尔运算：左上和右下两个 11 的方块，结果形状一笔画完，被减掉 / 合进去的那块画虚线
  SubtractSquare: [path("M4.5 4.5h11v5h-6v6h-5Z"), dashRect(9.5, 9.5, 11, 11)],
  UniteSquare: [path("M4.5 4.5h11v5h5v11h-11v-5h-5Z"), dashRect(9.5, 9.5, 6, 6, "2.5 2")],
  // 色卡：前面一张卡上三个色点，后面还压着一张（照核心 Copy 的叠法）
  Swatches: draw(rect(7.5, 7.5, 13, 13), "M16.5 4.5H4.5v12", "M10.5 14h.01M14 14h.01M17.5 14h.01"),
  Vignette: draw(frame, "M4 12a8 5.5 0 1 0 16 0 8 5.5 0 1 0-16 0"),
  TextAUnderline: draw("m5 16.5 7-13 7 13", "M8 12h8", "M5 20.5h14"),
  TextColumns: draw("M3.5 7h7M3.5 12h7M3.5 17h5", "M13.5 7h7M13.5 12h7M13.5 17h5"),
  Heading4: draw(headingH, "M19.5 9.5 15 16h6M19.5 9.5v9"),
  Heading5: draw(headingH, "M20.5 9.5h-5v3.5h2.5a2.75 2.75 0 0 1 0 5.5h-2.5"),
  Heading6: draw(headingH, "M20.5 9.5A6.5 6.5 0 0 0 15.5 15.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0"),
  TextSubscript: draw("m4 6.5 8.5 9M12.5 6.5 4 15.5", shift(GLYPHS["2"][1], 15.5, 13.5)),
  TextSuperscript: draw("m4 8.5 8.5 9M12.5 8.5 4 17.5", shift(GLYPHS["2"][1], 15.5, 4.5)),
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  PaintBucket: ["actions", "油漆桶 填充 上色 倒色 fill"],
  PaintRoller: ["actions", "滚筒 刷色 换主题 批量上色 roller"],
  PenNib: ["actions", "钢笔 笔尖 签名 墨水 pen nib"],
  PenNibStraight: ["actions", "笔尖 竖的钢笔 签名 墨水"],
  PencilCircle: ["actions", "编辑 圆形编辑按钮 修改 edit"],
  PencilRuler: ["actions", "绘图 制图 设计工具 作图 drafting"],
  PencilOff: ["actions", "不能编辑 只读 禁止修改 read-only"],
  Pentagon: ["layout", "五边形 正五边形 形状 pentagon"],
  Polygon: ["layout", "多边形 不规则形状 折线形 polygon"],
  Rectangle: ["layout", "长方形 矩形 方块 形状 rectangle"],
  RectangleDashed: ["layout", "虚线矩形 占位 空的区域 dashed"],
  TriangleDashed: ["layout", "虚线三角形 占位 缺失 dashed"],
  Perspective: ["layout", "透视 变形 梯形 立体 perspective"],
  Placeholder: ["layout", "占位 缺字 空白 没有内容 placeholder"],
  Resize: ["layout", "改大小 缩放 拉伸 调整尺寸 resize"],
  RowsPlusTop: ["layout", "上面插一行 新增行 表格 insert row"],
  RowsPlusBottom: ["layout", "下面插一行 新增行 表格 append row"],
  Scribble: ["actions", "涂鸦 随手画 手写 乱画 scribble"],
  ScribbleLoop: ["actions", "涂鸦 绕圈 签名 手写 doodle"],
  OctagonQuestion: ["status", "待核实 未验证 存疑 unverified"],
  SelectionAll: ["layout", "全选 选中全部 选区 select all"],
  SelectionInverse: ["layout", "反选 反向选择 选区 invert"],
  SelectionForeground: ["layout", "选前景 上面那层 选区 foreground"],
  SelectionBackground: ["layout", "选背景 下面那层 选区 background"],
  SelectionPlus: ["layout", "加选 添加到选区 选区 add"],
  SelectionOff: ["layout", "取消选择 不选 清空选区 deselect"],
  Sphere: ["layout", "球 球体 三维 立体 sphere"],
  StackPlus: ["files", "添加图层 新增一层 加一张 add layer"],
  StackMinus: ["files", "删除图层 去掉一层 remove layer"],
  Stamp: ["actions", "印章 盖章 图章 克隆 stamp"],
  Subtract: ["layout", "相减 挖掉 布尔运算 差集 subtract"],
  SubtractSquare: ["layout", "相减 挖掉 布尔运算 方形 subtract"],
  Unite: ["layout", "合并 并集 布尔运算 合形 unite"],
  UniteSquare: ["layout", "合并 并集 布尔运算 方形 unite"],
  Swatches: ["media", "色卡 样本 配色 取色 swatches"],
  Vignette: ["media", "暗角 四周压暗 照片效果 vignette"],
  TextAUnderline: ["text", "文字下划线 强调 字体 underline"],
  TextColumns: ["text", "分栏 两栏正文 排版 columns"],
  Heading4: ["text", "四级标题 H4"],
  Heading5: ["text", "五级标题 H5"],
  Heading6: ["text", "六级标题 H6"],
  TextSubscript: ["text", "下标 角标 公式 subscript"],
  TextSuperscript: ["text", "上标 幂 次方 公式 superscript"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "paint-bucket": "PaintBucket",
  "paint-roller": "PaintRoller",
  "pen-nib": "PenNib",
  "pen-nib-straight": "PenNibStraight",
  "pencil-circle": "PencilCircle",
  "pencil-ruler": "PencilRuler",
  "pencil-simple-slash": "PencilOff",
  "pencil-slash": "PencilOff",
  "pentagon": "Pentagon",
  "perspective": "Perspective",
  "placeholder": "Placeholder",
  "polygon": "Polygon",
  "rectangle": "Rectangle",
  "rectangle-dashed": "RectangleDashed",
  "resize": "Resize",
  "rows-plus-bottom": "RowsPlusBottom",
  "rows-plus-top": "RowsPlusTop",
  "scribble": "Scribble",
  "scribble-loop": "ScribbleLoop",
  // 八边形的徽章在这套画法里就是我们的 Octagon 一家：seal-check 早先也对的 BadgeCheck
  "seal": "Octagon",
  "seal-question": "OctagonQuestion",
  "seal-warning": "OctagonAlert",
  "selection-all": "SelectionAll",
  "selection-background": "SelectionBackground",
  "selection-foreground": "SelectionForeground",
  "selection-inverse": "SelectionInverse",
  "selection-plus": "SelectionPlus",
  "selection-slash": "SelectionOff",
  "sphere": "Sphere",
  // 半边填实的方块，在只有描边的画法里就是对半分开的方块
  "square-half": "Columns2",
  "square-half-bottom": "Rows2",
  "stack-minus": "StackMinus",
  "stack-plus": "StackPlus",
  "stack-simple": "Layers",
  "stamp": "Stamp",
  "subtract": "Subtract",
  "subtract-square": "SubtractSquare",
  "swap": "ArrowLeftRight",
  "swatches": "Swatches",
  "text-a-underline": "TextAUnderline",
  "text-columns": "TextColumns",
  "text-h-four": "Heading4",
  "text-h-five": "Heading5",
  "text-h-six": "Heading6",
  "text-subscript": "TextSubscript",
  "text-superscript": "TextSuperscript",
  "triangle-dashed": "TriangleDashed",
  "unite": "Unite",
  "unite-square": "UniteSquare",
  "vignette": "Vignette",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：笔尖的出气孔、圆形编辑按钮、球、布尔运算的圆
export const ROUND = ["PenNib", "PenNibStraight", "PencilCircle", "Sphere", "Subtract"];
