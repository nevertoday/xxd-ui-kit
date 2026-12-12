// 对标 Phosphor：arrows（箭头）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { disc, draw, fmt, frame, path, rect } from "../shapes.js";

// —— 这一批的零件（shapes.js 里没有，照画法说明在本文件里画一份）——
// 箭头都是「一根杆 + 一个头」。头的两条臂斜着往回，和核心的 ArrowLeft、Reply、ChevronDown 同一个样子：
// 杆是横竖的时候臂是斜的，杆是斜的时候臂就落成横竖两段（核心 ArrowUpRight、RotateCcw 的方头）。
const q = (n) => Math.round(n * 2) / 2;                        // 端点落在半像素上
const P = (p) => `${fmt(q(p[0]))} ${fmt(q(p[1]))}`;
const mv = ([x, y], [dx, dy], k = 1) => [x + dx * k, y + dy * k];
const turn = ([x, y]) => [-y, x];                              // 方向顺时针转 90°
const rot = (k) => (p) => {                                    // 点绕 (12,12) 顺时针转 k 个 90°
  let out = p;
  for (let i = ((k % 4) + 4) % 4; i > 0; i -= 1) out = [24 - out[1], out[0]];
  return out;
};
const turns = (v, k) => {
  let out = v;
  for (let i = ((k % 4) + 4) % 4; i > 0; i -= 1) out = turn(out);
  return out;
};
const spin = (deg) => (p) => {                                 // 点绕 (12,12) 转任意角（回收标志的三条边）
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = p[0] - 12, dy = p[1] - 12;
  return [12 + dx * c - dy * s, 12 + dx * s + dy * c];
};
const unit = ([x, y]) => { const d = Math.hypot(x, y); return [x / d, y / d]; };
const dir = (a, b) => unit([b[0] - a[0], b[1] - a[1]]);
const poly = (...pts) => `M${pts.map(P).join("L")}`;
const shut = (...pts) => `${poly(...pts)}Z`;
const arcTo = (b, r, sweep) => `A${fmt(r)} ${fmt(r)} 0 0 ${sweep} ${P(b)}`;
// 头：尖在 p、指向 v（单位向量），k 是两条臂的投影长
const head = (p, v, k = 5) => poly(mv(mv(p, v, -k), turn(v), k), p, mv(mv(p, v, -k), turn(v), -k));
const arrow = (a, b, k = 5) => poly(a, b) + head(b, dir(a, b), k);
const arrow2 = (a, b, k = 5) => arrow(a, b, k) + head(a, dir(b, a), k);

const UP = [0, -1], DOWN = [0, 1], LEFT = [-1, 0], RIGHT = [1, 0];
const R2 = Math.SQRT1_2;
const UPLEFT = [-R2, -R2], UPRIGHT = [R2, -R2], DOWNLEFT = [-R2, R2], DOWNRIGHT = [R2, R2];

// 弯折箭头（照核心 Reply / Forward）：沿 u 走一段，45° 切一个 4 的斜角转向 v，再走长的一段收头。
// 起点和终点还在原来半径 6 的圆角弯折的位置上
const bend = (c, u, v, long = 10, tail = 1, r = 6, s = 4) => {
  const a = mv(c, u, -s), b = mv(c, v, s), p = mv(b, v, long + r - s);
  return [poly(mv(a, u, -(tail + r - s)), a, b, p), p];
};
const bendArrow = (c, u, v) => { const [d, p] = bend(c, u, v); return draw(d, head(p, v)); };
// 直角肘形箭头（照核心 CornerDownLeft）：先走短的一段，方角转弯，再走长的一段
const elbow = (t, c, p) => draw(poly(t, c, p), head(p, dir(c, p), 4));
// U 形箭头（照核心 Undo / Redo）：走一段，两个 45° 的斜角（3.5）往 w 边折回，再反向走长的一段收头。
// 起点和终点还在原来半径 5 的半圆的位置上，折回的那一侧和半圆一样宽
const uturn = (t, u, w, long = 11, tail = 3, r = 5, s = 3.5) => {
  const a = mv(t, u, tail + r - s), c1 = mv(mv(a, u, s), w, s), c2 = mv(c1, w, 2 * r - 2 * s), b = mv(a, w, 2 * r), p = mv(b, u, -(long + r - s));
  return draw(poly(t, a, c1, c2, b, p), head(p, mv([0, 0], u, -1)));
};
// 圈里 / 框里的小箭头：缩到 10 宽，尖和尾对中心对称
const inside = (v) => arrow(mv([12, 12], v, -4.25), mv([12, 12], v, 4.25), 3.5);
// 空心粗箭头（-fat）：一条闭合轮廓；朝上画一份，转 90° 得到其余三个方向。-line / -lines 的箭头短一截，下面让出横线
const FAT = [[12, 3.5], [3.5, 12], [8.5, 12], [8.5, 20.5], [15.5, 20.5], [15.5, 12], [20.5, 12]];
const FAT_1 = [[12, 3.5], [3.5, 12], [8.5, 12], [8.5, 17], [15.5, 17], [15.5, 12], [20.5, 12]];
const FAT_2 = [[12, 3.5], [3.5, 12], [8.5, 12], [8.5, 15], [15.5, 15], [15.5, 12], [20.5, 12]];
const BAR_1 = [[[8.5, 20.5], [15.5, 20.5]]];
const BAR_2 = [[[8.5, 18], [15.5, 18]], [[8.5, 20.5], [15.5, 20.5]]];
const fat = (k, pts = FAT, bars = []) => draw(
  shut(...pts.map(rot(k))),
  ...(bars.length ? [bars.map((b) => poly(...b.map(rot(k)))).join("")] : []),
);
// 斜箭头顶着一条斜线（-line 的斜向版）：朝左上画一份，转 90° 得到其余三个方向
const diagLine = (k) => {
  const r = rot(k), p = r([8.5, 8.5]);
  return draw(poly(r([19.5, 19.5]), p) + head(p, turns(UPLEFT, k), 3.9), poly(r([3.5, 9.5]), r([9.5, 3.5])));
};
// 中线和两个箭头（对齐到中线 / 从中线分开）：箭头长、头大，朝里时尖离中线只差 2
const lineArrows = (k, out) => {
  const r = rot(k);
  const from = out ? [10, 12] : [2.5, 12], to = out ? [2.5, 12] : [10, 12];   // 朝外是从中线往外，朝里反过来
  return draw(poly(r([12, 3.5]), r([12, 20.5])),
    arrow(r(from), r(to), 4) + arrow(r([24 - from[0], 12]), r([24 - to[0], 12]), 4));
};
// 四个斜箭头围着中间一个小方块（被放大 / 缩小的那个东西）：朝外从方块的角出发到四角，朝里停在方块外面。
// 核心 Maximize2 / Minimize2 是同一个画法只取右上、左下两个
const box = rect(9.5, 9.5, 5, 5);
const corners4 = (out) => draw(box, ...[0, 1, 2, 3].map((k) => {
  const r = rot(k);
  return out ? arrow(r([9.5, 9.5]), r([4, 4]), 3.5) : arrow(r([3.5, 3.5]), r([7.5, 7.5]), 3);
}));
// 回收标志：一条边转 120° 复制三份
const RECYCLE_SIDE = [[13.7, 6.4], [19.2, 15.8]];

export const NODES = {
  // 弧形箭头：半圆的弧斜着摆，末端一个方头（头的两条臂落成横竖，和核心 ArrowUpRight 一样）
  ArrowArcLeft: draw(`M${P([17.5, 17.5])}${arcTo([7.5, 7.5], 7.07, 0)}`, head([7.5, 7.5], DOWNLEFT, 3.5)),
  ArrowArcRight: draw(`M${P([6.5, 17.5])}${arcTo([16.5, 7.5], 7.07, 1)}`, head([16.5, 7.5], DOWNRIGHT, 3.5)),
  ArrowBendDoubleUpRight: (() => {
    const [d, p] = bend([4, 12], UP, RIGHT, 8);
    return draw(d, head(p, RIGHT) + head(mv(p, RIGHT, 4), RIGHT));
  })(),
  ArrowBendDownLeft: bendArrow([20, 12], DOWN, LEFT),
  ArrowBendDownRight: bendArrow([4, 12], DOWN, RIGHT),
  ArrowBendLeftDown: bendArrow([12, 4], LEFT, DOWN),
  ArrowBendLeftUp: bendArrow([12, 20], LEFT, UP),
  ArrowBendRightDown: bendArrow([12, 4], RIGHT, DOWN),
  ArrowBendRightUp: bendArrow([12, 20], RIGHT, UP),
  ArrowCircleUp: [disc, path(inside(UP))],
  ArrowCircleDown: [disc, path(inside(DOWN))],
  ArrowCircleLeft: [disc, path(inside(LEFT))],
  ArrowCircleRight: [disc, path(inside(RIGHT))],
  ArrowCircleUpLeft: [disc, path(inside(UPLEFT))],
  ArrowCircleUpRight: [disc, path(inside(UPRIGHT))],
  ArrowCircleDownLeft: [disc, path(inside(DOWNLEFT))],
  ArrowCircleDownRight: [disc, path(inside(DOWNRIGHT))],
  ArrowElbowLeftDown: elbow([20, 4], [12, 4], [12, 19]),
  ArrowElbowLeftUp: elbow([20, 20], [12, 20], [12, 5]),
  ArrowElbowRightDown: elbow([4, 4], [12, 4], [12, 19]),
  ArrowElbowRightUp: elbow([4, 20], [12, 20], [12, 5]),
  ArrowFatUp: fat(0),
  ArrowFatRight: fat(1),
  ArrowFatDown: fat(2),
  ArrowFatLeft: fat(3),
  ArrowFatLineUp: fat(0, FAT_1, BAR_1),
  ArrowFatLineRight: fat(1, FAT_1, BAR_1),
  ArrowFatLineDown: fat(2, FAT_1, BAR_1),
  ArrowFatLineLeft: fat(3, FAT_1, BAR_1),
  ArrowFatLinesUp: fat(0, FAT_2, BAR_2),
  ArrowFatLinesRight: fat(1, FAT_2, BAR_2),
  ArrowFatLinesDown: fat(2, FAT_2, BAR_2),
  ArrowFatLinesLeft: fat(3, FAT_2, BAR_2),
  ArrowLineUpLeft: diagLine(0),
  ArrowLineUpRight: diagLine(1),
  ArrowLineDownRight: diagLine(2),
  ArrowLineDownLeft: diagLine(3),
  ArrowSquareUp: [frame, path(inside(UP))],
  ArrowSquareDown: [frame, path(inside(DOWN))],
  ArrowSquareLeft: [frame, path(inside(LEFT))],
  ArrowSquareRight: [frame, path(inside(RIGHT))],
  ArrowSquareUpLeft: [frame, path(inside(UPLEFT))],
  ArrowSquareUpRight: [frame, path(inside(UPRIGHT))],
  ArrowSquareDownLeft: [frame, path(inside(DOWNLEFT))],
  ArrowSquareDownRight: [frame, path(inside(DOWNRIGHT))],
  ArrowSquareIn: draw(poly([12, 3.5], [3.5, 3.5], [3.5, 20.5], [20.5, 20.5], [20.5, 12]),
    arrow([20.5, 3.5], [12.5, 11.5], 3.9)),
  ArrowUDownLeft: uturn([12, 5], RIGHT, DOWN),
  ArrowUDownRight: uturn([12, 5], LEFT, DOWN),
  ArrowULeftDown: uturn([19, 12], UP, LEFT),
  ArrowULeftUp: uturn([19, 12], DOWN, LEFT),
  ArrowURightDown: uturn([5, 12], UP, RIGHT),
  ArrowURightUp: uturn([5, 12], DOWN, RIGHT),
  // 两段弧、两个方头（核心 RefreshCw 的镜像）
  ArrowsCounterClockwise: draw(
    `M${P([4, 10])}${arcTo([19, 7], 8.5, 1)}${poly([4, 4], [4, 10], [10, 10])}`,
    `M${P([20, 14])}${arcTo([5, 17], 8.5, 1)}${poly([20, 20], [20, 14], [14, 14])}`,
  ),
  ArrowsHorizontal: draw(arrow2([3.5, 12], [20.5, 12])),
  ArrowsVertical: draw(arrow2([12, 3.5], [12, 20.5])),
  ArrowsIn: corners4(false),
  ArrowsOut: corners4(true),
  // 四个方向的箭头收到中间：尖离中心 4，中间留出空，16px 下不糊成一团
  ArrowsInCardinal: draw(...[0, 1, 2, 3].map((k) => arrow(rot(k)([12, 3]), rot(k)([12, 8]), 2.5))),
  ArrowsInLineHorizontal: lineArrows(0, false),
  ArrowsInLineVertical: lineArrows(1, false),
  ArrowsOutLineHorizontal: lineArrows(0, true),
  ArrowsOutLineVertical: lineArrows(1, true),
  ArrowsMerge: draw(poly([5, 20.5], [12, 13.5], [19, 20.5]) + poly([12, 13.5], [12, 4.5]), head([12, 4.5], UP, 4)),
  ArrowsSplit: draw(poly([5.5, 7], [12, 13.5], [18.5, 7]) + poly([12, 13.5], [12, 20.5]),
    head([5.5, 7], UPLEFT, 3.2) + head([18.5, 7], UPRIGHT, 3.2)),
  CaretCircleUp: [disc, path(head([12, 10], UP, 3.5))],
  CaretCircleDown: [disc, path(head([12, 14], DOWN, 3.5))],
  CaretCircleLeft: [disc, path(head([10, 12], LEFT, 3.5))],
  CaretCircleRight: [disc, path(head([14, 12], RIGHT, 3.5))],
  CaretCircleDoubleUp: [disc, path(head([12, 13.5], UP, 3) + head([12, 8.5], UP, 3))],
  CaretCircleDoubleDown: [disc, path(head([12, 10.5], DOWN, 3) + head([12, 15.5], DOWN, 3))],
  CaretCircleDoubleLeft: [disc, path(head([13.5, 12], LEFT, 3) + head([8.5, 12], LEFT, 3))],
  CaretCircleDoubleRight: [disc, path(head([10.5, 12], RIGHT, 3) + head([15.5, 12], RIGHT, 3))],
  CaretCircleUpDown: [disc, path(head([12, 7.5], UP, 3) + head([12, 16.5], DOWN, 3))],
  CaretLineUp: draw(head(rot(2)([12, 16]), turns(DOWN, 2), 6), poly(rot(2)([4, 20]), rot(2)([20, 20]))),
  CaretLineDown: draw(head([12, 16], DOWN, 6), poly([4, 20], [20, 20])),
  CaretLineLeft: draw(head(rot(1)([12, 16]), turns(DOWN, 1), 6), poly(rot(1)([4, 20]), rot(1)([20, 20]))),
  CaretLineRight: draw(head(rot(3)([12, 16]), turns(DOWN, 3), 6), poly(rot(3)([4, 20]), rot(3)([20, 20]))),
  FlowArrow: draw(poly([3.5, 5], [12, 5], [12, 16], [19, 16]), head([19, 16], RIGHT, 3.5)),
  Recycle: draw(...[0, 120, 240].map((deg) => {
    const [a, b] = RECYCLE_SIDE.map(spin(deg));
    return arrow(a, b, 3);
  })),
  ShareFat: [path(shut([20.5, 12], [11, 4.5], [11, 9], [3.5, 9], [6.5, 12], [3.5, 15], [11, 15], [11, 19.5]))],
  SplitHorizontal: [rect(3.5, 4.5, 7, 15), rect(13.5, 4.5, 7, 15)],
  SplitVertical: [rect(4.5, 3.5, 15, 7), rect(4.5, 13.5, 15, 7)],
  VectorTwo: draw(poly([5, 4], [5, 19], [20, 19]), head([5, 4], UP, 2.5) + head([20, 19], RIGHT, 2.5)),
  VectorThree: draw(
    arrow([12, 13], [12, 4.5], 2.5),
    arrow([12, 13], [20, 17.5], 2.5),
    arrow([12, 13], [4, 17.5], 2.5),
  ),
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  ArrowArcLeft: ["arrows", "弧形向左 绕回去 后退一点 arc"],
  ArrowArcRight: ["arrows", "弧形向右 绕过去 前进一点 arc"],
  ArrowBendDoubleUpRight: ["arrows", "全部转发 多个转发 forward all"],
  ArrowBendDownLeft: ["arrows", "从上面下来折向左 绕到左边 bend"],
  ArrowBendDownRight: ["arrows", "从上面下来折向右 绕到右边 bend"],
  ArrowBendLeftDown: ["arrows", "向左折下来 转到下面 bend"],
  ArrowBendLeftUp: ["arrows", "向左折上去 转到上面 bend"],
  ArrowBendRightDown: ["arrows", "向右折下来 转到下面 bend"],
  ArrowBendRightUp: ["arrows", "向右折上去 转到上面 bend"],
  ArrowCircleUp: ["arrows", "圆形向上 上移 上一个"],
  ArrowCircleDown: ["arrows", "圆形向下 下移 下载"],
  ArrowCircleLeft: ["arrows", "圆形向左 返回 上一个 back"],
  ArrowCircleRight: ["arrows", "圆形向右 前进 下一个 next"],
  ArrowCircleUpLeft: ["arrows", "圆形左上 回到左上"],
  ArrowCircleUpRight: ["arrows", "圆形右上 跳转 打开"],
  ArrowCircleDownLeft: ["arrows", "圆形左下"],
  ArrowCircleDownRight: ["arrows", "圆形右下"],
  ArrowElbowLeftDown: ["arrows", "向左再向下 肘形 elbow"],
  ArrowElbowLeftUp: ["arrows", "向左再向上 肘形 elbow"],
  ArrowElbowRightDown: ["arrows", "向右再向下 肘形 elbow"],
  ArrowElbowRightUp: ["arrows", "向右再向上 肘形 elbow"],
  ArrowFatUp: ["arrows", "粗箭头向上 上档 shift"],
  ArrowFatRight: ["arrows", "粗箭头向右 继续"],
  ArrowFatDown: ["arrows", "粗箭头向下"],
  ArrowFatLeft: ["arrows", "粗箭头向左"],
  ArrowFatLineUp: ["arrows", "粗箭头顶线向上 大写锁定 caps lock"],
  ArrowFatLineRight: ["arrows", "粗箭头顶线向右 到最右"],
  ArrowFatLineDown: ["arrows", "粗箭头顶线向下 到最底"],
  ArrowFatLineLeft: ["arrows", "粗箭头顶线向左 到最左"],
  ArrowFatLinesUp: ["arrows", "粗箭头两条线向上 一直到顶"],
  ArrowFatLinesRight: ["arrows", "粗箭头两条线向右 一直到右"],
  ArrowFatLinesDown: ["arrows", "粗箭头两条线向下 一直到底"],
  ArrowFatLinesLeft: ["arrows", "粗箭头两条线向左 一直到左"],
  ArrowLineUpLeft: ["arrows", "顶到左上角 斜向到边"],
  ArrowLineUpRight: ["arrows", "顶到右上角 斜向到边"],
  ArrowLineDownRight: ["arrows", "顶到右下角 斜向到边"],
  ArrowLineDownLeft: ["arrows", "顶到左下角 斜向到边"],
  ArrowSquareUp: ["arrows", "方形向上 上移"],
  ArrowSquareDown: ["arrows", "方形向下 下移"],
  ArrowSquareLeft: ["arrows", "方形向左 返回"],
  ArrowSquareRight: ["arrows", "方形向右 前进"],
  ArrowSquareUpLeft: ["arrows", "方形左上"],
  ArrowSquareUpRight: ["arrows", "方形右上 跳转"],
  ArrowSquareDownLeft: ["arrows", "方形左下"],
  ArrowSquareDownRight: ["arrows", "方形右下"],
  ArrowSquareIn: ["arrows", "收进来 导入 进入框里 import"],
  ArrowUDownLeft: ["arrows", "绕下来向左 U 形 掉头"],
  ArrowUDownRight: ["arrows", "绕下来向右 U 形 掉头"],
  ArrowULeftDown: ["arrows", "绕向左再向下 U 形 掉头"],
  ArrowULeftUp: ["arrows", "绕向左再向上 U 形 掉头"],
  ArrowURightDown: ["arrows", "绕向右再向下 U 形 掉头"],
  ArrowURightUp: ["arrows", "绕向右再向上 U 形 掉头"],
  ArrowsCounterClockwise: ["arrows", "逆时针 转回去 重来 撤销循环"],
  ArrowsHorizontal: ["arrows", "左右 横向拉伸 调宽 resize"],
  ArrowsVertical: ["arrows", "上下 纵向拉伸 调高 resize"],
  ArrowsIn: ["arrows", "四角收起 缩小 退出全屏 collapse"],
  ArrowsOut: ["arrows", "四角展开 放大 全屏 expand"],
  ArrowsInCardinal: ["arrows", "四向收到中间 聚到一起 collapse"],
  ArrowsInLineHorizontal: ["arrows", "左右对齐到中线 水平居中"],
  ArrowsInLineVertical: ["arrows", "上下对齐到中线 垂直居中"],
  ArrowsOutLineHorizontal: ["arrows", "从中线左右分开 横向分割"],
  ArrowsOutLineVertical: ["arrows", "从中线上下分开 纵向分割"],
  ArrowsMerge: ["arrows", "合并 汇到一起 merge"],
  ArrowsSplit: ["arrows", "分开 分流 分支 split"],
  CaretCircleUp: ["arrows", "圆形收起 向上 三角"],
  CaretCircleDown: ["arrows", "圆形展开 向下 三角 下拉"],
  CaretCircleLeft: ["arrows", "圆形上一个 向左 三角"],
  CaretCircleRight: ["arrows", "圆形下一个 向右 三角"],
  CaretCircleDoubleUp: ["arrows", "圆形全部收起 双上"],
  CaretCircleDoubleDown: ["arrows", "圆形全部展开 双下"],
  CaretCircleDoubleLeft: ["arrows", "圆形回到第一个 双左"],
  CaretCircleDoubleRight: ["arrows", "圆形到最后一个 双右"],
  CaretCircleUpDown: ["arrows", "圆形上下 选择 排序 切换"],
  CaretLineUp: ["arrows", "收到顶 到开头 向上顶线"],
  CaretLineDown: ["arrows", "收到底 到结尾 向下顶线"],
  CaretLineLeft: ["arrows", "收到最左 到开头 向左顶线"],
  CaretLineRight: ["arrows", "收到最右 到结尾 向右顶线"],
  FlowArrow: ["arrows", "流程箭头 连线 走向 flow"],
  Recycle: ["nature", "回收 环保 可循环 recycle"],
  ShareFat: ["actions", "分享 发送给 导出 share"],
  SplitHorizontal: ["layout", "左右分栏 两栏 调列宽 split"],
  SplitVertical: ["layout", "上下分栏 两行 调行高 split"],
  VectorTwo: ["charts", "二维坐标 平面 xy 坐标轴"],
  VectorThree: ["charts", "三维坐标 空间 xyz 坐标轴"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "arrow-arc-left": "ArrowArcLeft",
  "arrow-arc-right": "ArrowArcRight",
  "arrow-bend-double-up-right": "ArrowBendDoubleUpRight",
  "arrow-bend-down-left": "ArrowBendDownLeft",
  "arrow-bend-down-right": "ArrowBendDownRight",
  "arrow-bend-left-down": "ArrowBendLeftDown",
  "arrow-bend-left-up": "ArrowBendLeftUp",
  "arrow-bend-right-down": "ArrowBendRightDown",
  "arrow-bend-right-up": "ArrowBendRightUp",
  "arrow-circle-down": "ArrowCircleDown",
  "arrow-circle-down-left": "ArrowCircleDownLeft",
  "arrow-circle-down-right": "ArrowCircleDownRight",
  "arrow-circle-left": "ArrowCircleLeft",
  "arrow-circle-right": "ArrowCircleRight",
  "arrow-circle-up": "ArrowCircleUp",
  "arrow-circle-up-left": "ArrowCircleUpLeft",
  "arrow-circle-up-right": "ArrowCircleUpRight",
  // 一个词的肘形箭头（回车那种）和 arrow-elbow-down-left / -down-right 画出来是同一个，指向老图标
  "arrow-elbow-left": "CornerDownLeft",
  "arrow-elbow-right": "CornerDownRight",
  "arrow-elbow-left-down": "ArrowElbowLeftDown",
  "arrow-elbow-left-up": "ArrowElbowLeftUp",
  "arrow-elbow-right-down": "ArrowElbowRightDown",
  "arrow-elbow-right-up": "ArrowElbowRightUp",
  "arrow-fat-down": "ArrowFatDown",
  "arrow-fat-left": "ArrowFatLeft",
  "arrow-fat-line-down": "ArrowFatLineDown",
  "arrow-fat-line-left": "ArrowFatLineLeft",
  "arrow-fat-line-right": "ArrowFatLineRight",
  "arrow-fat-line-up": "ArrowFatLineUp",
  "arrow-fat-lines-down": "ArrowFatLinesDown",
  "arrow-fat-lines-left": "ArrowFatLinesLeft",
  "arrow-fat-lines-right": "ArrowFatLinesRight",
  "arrow-fat-lines-up": "ArrowFatLinesUp",
  "arrow-fat-right": "ArrowFatRight",
  "arrow-fat-up": "ArrowFatUp",
  "arrow-line-down-left": "ArrowLineDownLeft",
  "arrow-line-down-right": "ArrowLineDownRight",
  "arrow-line-up-left": "ArrowLineUpLeft",
  "arrow-line-up-right": "ArrowLineUpRight",
  "arrow-square-down": "ArrowSquareDown",
  "arrow-square-down-left": "ArrowSquareDownLeft",
  "arrow-square-down-right": "ArrowSquareDownRight",
  "arrow-square-in": "ArrowSquareIn",
  "arrow-square-left": "ArrowSquareLeft",
  "arrow-square-right": "ArrowSquareRight",
  "arrow-square-up": "ArrowSquareUp",
  "arrow-square-up-left": "ArrowSquareUpLeft",
  "arrow-square-up-right": "ArrowSquareUpRight",
  "arrow-u-down-left": "ArrowUDownLeft",
  "arrow-u-down-right": "ArrowUDownRight",
  "arrow-u-left-down": "ArrowULeftDown",
  "arrow-u-left-up": "ArrowULeftUp",
  "arrow-u-right-down": "ArrowURightDown",
  "arrow-u-right-up": "ArrowURightUp",
  "arrows-counter-clockwise": "ArrowsCounterClockwise",
  "arrows-horizontal": "ArrowsHorizontal",
  "arrows-in": "ArrowsIn",
  "arrows-in-cardinal": "ArrowsInCardinal",
  "arrows-in-line-horizontal": "ArrowsInLineHorizontal",
  "arrows-in-line-vertical": "ArrowsInLineVertical",
  "arrows-merge": "ArrowsMerge",
  "arrows-out": "ArrowsOut",
  "arrows-out-line-horizontal": "ArrowsOutLineHorizontal",
  "arrows-out-line-vertical": "ArrowsOutLineVertical",
  "arrows-split": "ArrowsSplit",
  "arrows-vertical": "ArrowsVertical",
  "caret-circle-double-down": "CaretCircleDoubleDown",
  "caret-circle-double-left": "CaretCircleDoubleLeft",
  "caret-circle-double-right": "CaretCircleDoubleRight",
  "caret-circle-double-up": "CaretCircleDoubleUp",
  "caret-circle-down": "CaretCircleDown",
  "caret-circle-left": "CaretCircleLeft",
  "caret-circle-right": "CaretCircleRight",
  "caret-circle-up": "CaretCircleUp",
  "caret-circle-up-down": "CaretCircleUpDown",
  "caret-line-down": "CaretLineDown",
  "caret-line-left": "CaretLineLeft",
  "caret-line-right": "CaretLineRight",
  "caret-line-up": "CaretLineUp",
  "flow-arrow": "FlowArrow",
  "recycle": "Recycle",
  "share-fat": "ShareFat",
  "split-horizontal": "SplitHorizontal",
  "split-vertical": "SplitVertical",
  "vector-three": "VectorThree",
  "vector-two": "VectorTwo",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：圈里放符号的按钮
export const ROUND = [
  "ArrowCircleUp", "ArrowCircleDown", "ArrowCircleLeft", "ArrowCircleRight",
  "ArrowCircleUpLeft", "ArrowCircleUpRight", "ArrowCircleDownLeft", "ArrowCircleDownRight",
  "CaretCircleUp", "CaretCircleDown", "CaretCircleLeft", "CaretCircleRight",
  "CaretCircleDoubleUp", "CaretCircleDoubleDown", "CaretCircleDoubleLeft", "CaretCircleDoubleRight",
  "CaretCircleUpDown",
];
