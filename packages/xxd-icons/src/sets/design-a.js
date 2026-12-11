// 对标 Phosphor：design 前一半（设计）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { circle, corners, disc, draw, frame, path, rect } from "../shapes.js";

// 这一批自己的底子（shapes.js 由维护者合并时再收）
// 水滴：和核心的 Droplet 同一份坐标
const drop = path("M12 3 6.5 10.5a6.5 6.5 0 1 0 11 0Z");
// 路径手柄：4 宽的小方块，钉在端点上（line-segment / line-segments / bezier-curve 共用）
const handle = (cx, cy) => rect(cx - 2, cy - 2, 4, 4);
// 两个叠在一起的方块（exclude-square / intersect-square 共用）
const twoSquares = [rect(3.5, 3.5, 13, 13), rect(7.5, 7.5, 13, 13)];
// 两个叠在一起的圆（和核心的 Blend 同一份坐标）
const twoCircles = [circle(9, 12, 6), circle(15, 12, 6)];

export const NODES = {
  // 对齐：一条基准线 + 两根长短不同的条，条贴着线（-simple 画出来一样，两个名字指同一个）
  ObjectAlignTop: draw("M3.5 3.5h17", rect(5.5, 3.5, 5, 14), rect(13.5, 3.5, 5, 9.5)),
  ObjectAlignBottom: draw("M3.5 20.5h17", rect(5.5, 6.5, 5, 14), rect(13.5, 11, 5, 9.5)),
  ObjectAlignLeft: draw("M3.5 3.5v17", rect(3.5, 5.5, 14, 5), rect(3.5, 13.5, 9.5, 5)),
  ObjectAlignRight: draw("M20.5 3.5v17", rect(6.5, 5.5, 14, 5), rect(11, 13.5, 9.5, 5)),
  // 居中的那条是参考线，走到条上就断开（画成一整条会像个「中」字）
  ObjectAlignCenterX: draw("M12 3.5v2M12 10.5v3M12 18.5v2", rect(5, 5.5, 14, 5), rect(7.5, 13.5, 9, 5)),
  ObjectAlignCenterY: draw("M3.5 12h2M10.5 12h3M18.5 12h2", rect(5.5, 5, 5, 14), rect(13.5, 7.5, 5, 9)),
  // 量角：两条边 + 一段弧
  Angle: draw("M3.5 20.5h17", "m3.5 20.5 17-14", "M11.5 20.5A8 8 0 0 0 9.75 15.5"),
  // 光圈：镜头 + 三片直叶片
  Aperture: [disc, path("M5 7h14M4.5 8.5 11 20.5M19.5 8.5 13 20.5")],
  BezierCurve: [path("M5.5 18.5C5.5 10 18.5 14 18.5 5.5"), handle(5.5, 18.5), handle(18.5, 5.5)],
  BoundingBox: draw(corners, rect(8, 8, 8, 8)),
  // 卡片：一张卡 + 后面露出的边
  Cards: draw(rect(3.5, 8.5, 17, 12), "M6 6h12"),
  CardsThree: draw(rect(3.5, 10, 17, 10.5), "M6 7.5h12M8.5 5h7"),
  // 斜着分一半：一条斜直径，深的那半点三个点（不填实心，省墨）
  CircleHalfTilt: [disc, path("m6 18 12-12M11.5 17.5h.01M14.5 14.5h.01M17.5 11.5h.01")],
  CirclesFour: [circle(7.5, 7.5, 3.5), circle(16.5, 7.5, 3.5), circle(7.5, 16.5, 3.5), circle(16.5, 16.5, 3.5)],
  CirclesThree: [circle(12, 7, 4), circle(7, 16.5, 4), circle(17, 16.5, 4)],
  CirclesThreePlus: [circle(12, 7, 4), circle(7, 16.5, 4), path("M17 13v7M13.5 16.5h7")],
  // 左 / 右边插一栏
  ColumnsPlusLeft: draw(rect(3.5, 4, 17, 16), "M13 4v16M8.5 9.5v5M6 12h5"),
  ColumnsPlusRight: draw(rect(3.5, 4, 17, 16), "M11 4v16M15.5 9.5v5M13 12h5"),
  // 圆规：顶上一根握柄和转轴，两条腿从转轴叉开，铅笔那条腿上一道箍，底下是它画出来的弧。
  // 光两条腿就是「人」；握柄、箍、弧这三处记号才让它变回一把工具
  CompassTool: [path("M12 2.5V4M12 7 7.5 17.5M12 7l4.5 10.5"), circle(12, 5.5, 1.5), path("M13 13.7 16.1 12.3"), path("M5 19.5C8.5 21.8 15.5 21.8 19 19.5")],
  // 十字架：描出轮廓（两笔画出来就是「十」），竖的下半截明显长
  Cross: draw("M9.5 3.5H14.5V8H19.5V13H14.5V20.5H9.5V13H4.5V8H9.5Z"),
  // 正方体：六边外形 + 三条内棱；透明的那个用前后两个面加四条棱（看得见背面）
  Cube: draw("m3.5 7 8.5-4 8.5 4v10L12 21l-8.5-4Z", "m3.5 7 8.5 4 8.5-4M12 11v10"),
  CubeTransparent: draw(rect(3.5, 8, 12, 12), rect(8.5, 3.5, 12, 12), "m3.5 8 5-4.5M15.5 8l5-4.5M15.5 20l5-4.5M3.5 20l5-4.5"),
  Cylinder: draw("M4 6.5c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Z", "M4 6.5v11c0 1.7 3.6 3 8 3s8-1.3 8-3v-11"),
  DotsNine: draw("M5.5 5.5h.01M12 5.5h.01M18.5 5.5h.01M5.5 12h.01M12 12h.01M18.5 12h.01M5.5 18.5h.01M12 18.5h.01M18.5 18.5h.01"),
  // 水滴：竖着分一半 / 装了一半 / 划掉
  DropHalf: [drop, path("M12 5v14.5")],
  DropHalfBottom: [drop, path("M5.5 14h13")],
  DropletOff: [drop, path("m3 3 18 18")],
  // 布尔运算：底子是两个叠在一起的方块，交集那块点上点
  ExcludeSquare: twoSquares,
  IntersectSquare: [...twoSquares, path("M10.5 10.5h.01M13.5 10.5h.01M10.5 13.5h.01M13.5 13.5h.01")],
  Intersect: [...twoCircles, path("M12 9h.01M12 12h.01M12 15h.01")],
  // 闭着的眼：一道下垂的眼皮 + 三根睫毛
  EyeClosed: draw("M3.5 11Q12 19 20.5 11", "M7.75 14 6.5 16.5M12 15v3M16.25 14 17.5 16.5"),
  // 镜像：一条轴 + 背对背的两个三角
  FlipHorizontal: draw("M12 3.5v17", "M9.5 7 4 12l5.5 5Z", "m14.5 7 5.5 5-5.5 5Z"),
  FlipVertical: draw("M3.5 12h17", "M7 9.5 12 4l5 5.5Z", "m7 14.5 5 5.5 5-5.5Z"),
  // 渐变：从一条实线淡成三点、两点
  Gradient: draw(frame, "M5.5 18h13", "M7 14h.01M12 14h.01M17 14h.01M9.5 10.5h.01M14.5 10.5h.01"),
  // 圈里的笔：荧光笔短而粗、平口，下面一道划出来的痕；马克笔细长、斜贯整个圈、笔尖是个尖（16px 下靠长短和那道痕分开）
  HighlighterCircle: [disc, path("M15.5 6 18 8.5l-5 5H10v-2.5Z"), path("M7.5 17.5h9")],
  MarkerCircle: [disc, path("m14.5 6 3.5 3.5-7.5 7.5-4 .5.5-4Z")],
  // 套索：一个圈 + 垂下来的绳头
  Lasso: draw("M12 4.5c4.7 0 8.5 2.2 8.5 5s-3.8 5-8.5 5-8.5-2.2-8.5-5 3.8-5 8.5-5Z", "M8 14c-1.5 2.5-1 4.5.5 5 1.5.5 2.5-1.5 1-2.5"),
  // 线段：端点是手柄方块
  LineSegment: [path("m5.5 18.5 13-13"), handle(5.5, 18.5), handle(18.5, 5.5)],
  LineSegments: [path("m5.5 18.5 6.5-13 6.5 13"), handle(5.5, 18.5), handle(12, 5.5), handle(18.5, 18.5)],
  LineVertical: draw("M12 3.5v17"),
  // 排刷：斜着的宽头刷；排笔：正面的宽刷 + 刷毛
  PaintBrushBroad: draw("m20.5 3.5-7 7", "M11.75 8.75 15.25 12.25 9.25 18.25 5.75 14.75Z", "m9.75 10.75 3.5 3.5"),
  // 油漆刷：柄、箍、一整块刷毛（四根竖着的毛就是「示」）
  PaintBrushHousehold: [rect(10, 3, 4, 5), rect(6.5, 8, 11, 3.5), path("M6.5 11.5 5.5 20.5h13l-1-9Z")],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  ObjectAlignTop: ["layout", "顶部对齐 上对齐 对齐 align top"],
  ObjectAlignBottom: ["layout", "底部对齐 下对齐 对齐 align bottom"],
  ObjectAlignLeft: ["layout", "左对齐 对齐 排版 align left"],
  ObjectAlignRight: ["layout", "右对齐 对齐 排版 align right"],
  ObjectAlignCenterX: ["layout", "水平居中 居中对齐 对齐 align center"],
  ObjectAlignCenterY: ["layout", "垂直居中 居中对齐 对齐 align middle"],
  Angle: ["actions", "角度 量角器 几何 度数 angle"],
  Aperture: ["media", "光圈 镜头 摄影 曝光 aperture"],
  BezierCurve: ["layout", "贝塞尔曲线 曲线 路径 矢量 bezier"],
  BoundingBox: ["layout", "外框 选框 包围盒 边界 bounding box"],
  Cards: ["layout", "卡片 两张卡 叠放 幻灯片 cards"],
  CardsThree: ["layout", "多张卡片 卡片堆 叠放 cards"],
  CircleHalfTilt: ["status", "一半 斜分 对比度 明暗 half"],
  CirclesFour: ["layout", "四个圆 圆形 图形 四格 circles"],
  CirclesThree: ["layout", "三个圆 圆形 图形 circles"],
  CirclesThreePlus: ["layout", "再加一个圆 添加 圆形 circles plus"],
  ColumnsPlusLeft: ["layout", "左边插一栏 加列 加一栏 insert column"],
  ColumnsPlusRight: ["layout", "右边插一栏 加列 加一栏 insert column"],
  CompassTool: ["actions", "圆规 画圆 制图 几何 compass"],
  Cross: ["misc", "十字架 教堂 宗教 cross"],
  Cube: ["layout", "正方体 立方体 盒子 三维 cube"],
  CubeTransparent: ["layout", "透明立方体 线框 三维 看得见背面 wireframe"],
  Cylinder: ["layout", "圆柱 柱体 筒 cylinder"],
  DotsNine: ["layout", "九宫格点 应用 全部应用 点阵 apps"],
  DropHalf: ["nature", "半滴 一半 不透明度 湿度 half"],
  DropHalfBottom: ["nature", "半满 水位 一半 不透明度 half"],
  DropletOff: ["nature", "不加水 无湿度 停用 关掉 no water"],
  ExcludeSquare: ["layout", "排除 异或 两块重叠 布尔运算 exclude"],
  IntersectSquare: ["layout", "相交 交集 重叠部分 布尔运算 intersect"],
  Intersect: ["layout", "相交 交集 重叠部分 韦恩图 intersect"],
  EyeClosed: ["actions", "闭眼 隐藏 看不见 hidden"],
  FlipHorizontal: ["arrows", "水平翻转 左右镜像 镜像 flip"],
  FlipVertical: ["arrows", "垂直翻转 上下镜像 镜像 flip"],
  Gradient: ["status", "渐变 淡出 不透明度 过渡 gradient"],
  HighlighterCircle: ["actions", "荧光笔 高亮 标记 圈里的笔 highlighter"],
  MarkerCircle: ["actions", "马克笔 记号笔 书写 圈里的笔 marker"],
  Lasso: ["actions", "套索 圈选 自由选择 lasso"],
  LineSegment: ["layout", "线段 直线 路径 矢量 line"],
  LineSegments: ["layout", "折线 多段线 路径 矢量 polyline"],
  LineVertical: ["layout", "竖线 分隔线 竖杠 divider pipe"],
  PaintBrushBroad: ["actions", "排刷 宽头笔刷 画笔 上色 brush"],
  PaintBrushHousehold: ["actions", "刷墙的刷子 排笔 油漆刷 上色 brush"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "align-bottom": "ObjectAlignBottom",
  "align-bottom-simple": "ObjectAlignBottom",
  "align-center-horizontal": "ObjectAlignCenterX",
  "align-center-horizontal-simple": "ObjectAlignCenterX",
  "align-center-vertical": "ObjectAlignCenterY",
  "align-center-vertical-simple": "ObjectAlignCenterY",
  "align-left": "ObjectAlignLeft",
  "align-left-simple": "ObjectAlignLeft",
  "align-right": "ObjectAlignRight",
  "align-right-simple": "ObjectAlignRight",
  "align-top": "ObjectAlignTop",
  "align-top-simple": "ObjectAlignTop",
  "angle": "Angle",
  "aperture": "Aperture",
  "bezier-curve": "BezierCurve",
  "bounding-box": "BoundingBox",
  "cards": "Cards",
  "cards-three": "CardsThree",
  "circle-half-tilt": "CircleHalfTilt",
  "circles-four": "CirclesFour",
  "circles-three": "CirclesThree",
  "circles-three-plus": "CirclesThreePlus",
  "columns-plus-left": "ColumnsPlusLeft",
  "columns-plus-right": "ColumnsPlusRight",
  "compass-tool": "CompassTool",
  "cross": "Cross",
  "cube": "Cube",
  "cube-transparent": "CubeTransparent",
  "cylinder": "Cylinder",
  "dots-nine": "DotsNine",
  "drop-half": "DropHalf",
  "drop-half-bottom": "DropHalfBottom",
  "drop-slash": "DropletOff",
  // 画出来就是两个叠在一起的圆（异或的边界就是两个整圆），和老图标 Blend 一样
  "exclude": "Blend",
  "exclude-square": "ExcludeSquare",
  "eye-closed": "EyeClosed",
  // 我们的 Pipette 就是吸管；取色样本那一版在 24 格里缩掉了样本块，画出来一样
  "eyedropper-sample": "Pipette",
  "flip-horizontal": "FlipHorizontal",
  "flip-vertical": "FlipVertical",
  "gradient": "Gradient",
  "grid-four": "LayoutGrid",
  "highlighter-circle": "HighlighterCircle",
  "intersect": "Intersect",
  "intersect-square": "IntersectSquare",
  "lasso": "Lasso",
  "line-segment": "LineSegment",
  "line-segments": "LineSegments",
  "line-vertical": "LineVertical",
  "marker-circle": "MarkerCircle",
  "paint-brush-broad": "PaintBrushBroad",
  "paint-brush-household": "PaintBrushHousehold",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：镜头、圆形本身、韦恩图的圆、圈里放符号的按钮
export const ROUND = ["Aperture", "CircleHalfTilt", "CompassTool", "CirclesFour", "CirclesThree", "CirclesThreePlus", "HighlighterCircle", "Intersect", "MarkerCircle"];
