// 对标 Phosphor：nature + weather（自然、天气）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { circle, draw, fmt, path, rect, smallStar, thermo } from "../shapes.js";

// 花瓣环：n 个花瓣围着 (cx, cy)，腰在半径 rw 上、每片花瓣是半径 rp 的一段大弧（往外鼓）。
// 三叶草（4 片，没有花心）和花（5 片，有花心）共用这一个底子，不复制路径。
const petalRing = (n, cx, cy, rw, rp, startDeg) => {
  const pt = (deg) => {
    const a = (deg * Math.PI) / 180;
    return `${fmt(cx + rw * Math.cos(a))} ${fmt(cy + rw * Math.sin(a))}`;
  };
  let d = `M${pt(startDeg)}`;
  for (let i = 1; i <= n; i += 1) d += `A${rp} ${rp} 0 1 1 ${pt(startDeg + (i * 360) / n)}`;
  return path(`${d}Z`);
};
// 扇形：三叶标志的一个叶片（内半径 ri、外半径 ro、张角 2*half，中线朝 deg）
const fan = (deg, ri, ro, half) => {
  const pt = (r, d) => {
    const a = (d * Math.PI) / 180;
    return `${fmt(12 + r * Math.cos(a))} ${fmt(12 + r * Math.sin(a))}`;
  };
  const [a1, a2] = [deg - half, deg + half];
  return `M${pt(ri, a1)}L${pt(ro, a1)}A${ro} ${ro} 0 0 1 ${pt(ro, a2)}L${pt(ri, a2)}A${ri} ${ri} 0 0 0 ${pt(ri, a1)}Z`;
};
// 小一号的云（照 shapes.js 的 cloud 缩到 0.75），挪到左下角，给右上角的太阳 / 月亮腾地方
const cloudSmall = "M6.5 20.5a2.75 2.75 0 0 1-.75-5.25 5.25 5.25 0 0 1 10.125-1.5 3.5 3.5 0 0 1-.375 6.75Z";
// 更小一号的云（0.6），挪到左上角，右下角留给彩虹
const cloudTiny = "M4.5 12a2.25 2.25 0 0 1-.6-4.2 4.25 4.25 0 0 1 8.1-1.2 2.75 2.75 0 0 1-.5 5.4Z";
// 温度计（shapes.js 的 thermo，挪到右边），冷和热在左边各加自己的记号，代替核心 Thermometer 的刻度
const therm = thermo(16.5);

export const NODES = {
  Binoculars: [rect(3.5, 10, 6, 10.5), rect(14.5, 10, 6, 10.5), path("M9.5 14h5M5 10V7.5h3V10M16 10V7.5h3V10")],
  // 鸟：小小的嘴在左前方、头顶鼓起来、尾巴是右边一个岔口（嘴和尾一样长会两头尖、认不出哪头是头）
  Bird: draw("M4 9 7 7.5c1.5-2.5 5-2.5 6.5 0 1.5 2 2.5 3.5 2.5 5.5l4.5 2.5-4.5 1.5c-1 2-3 3-5 3-3.5 0-6.5-3-6.5-6.5 0-1.5.5-3 1.5-4Z", "M8.5 10h.01", "M8.5 14c2 1.8 4.5 2.2 6.5 1"),
  Bone: draw("M9 9.5a3 3 0 1 0-3 3 3 3 0 1 0 3 3h6a3 3 0 1 0 3-3 3 3 0 1 0-3-3Z"),
  Butterfly: draw("M12 7.5v11M12 7.5C11 5.5 10 4.5 9 4M12 7.5c1-2 2-3 3-3.5", "M11.5 8C8.5 4.5 3 5 3 9.5c0 2.5 1.8 4 4 4.3C4.8 15.3 4.3 17.5 5.5 19c1.5 1.8 4.8 1 6-1.2", "M12.5 8C15.5 4.5 21 5 21 9.5c0 2.5-1.8 4-4 4.3C19.2 15.3 19.7 17.5 18.5 19c-1.5 1.8-4.8 1-6-1.2"),
  // 仙人掌：主干高过两条胳膊，胳膊一高一低、一长一短（左右对称、胳膊顶到头就是「出」「十」或者卍）
  Cactus: draw("M10 20.5V17.5H5.5V10.5H8.5V14.5H10V3.5H14V12H15.5V8.5H18.5V15.5H14V20.5Z"),
  Campfire: draw("M12 4c2.5 4 4 5.5 4 8a4 4 0 0 1-8 0c0-1 .4-2 1-2.8.3.8.8 1.3 1.6 1.5C10.3 8.5 10.8 6 12 4Z", "m3.5 20 17-3.5M3.5 16.5l17 3.5"),
  Cat: draw("M4.5 11 6 4l4 3.5h4L18 4l1.5 7a7.5 7.5 0 0 1-15 0Z", "M9.5 12h.01M14.5 12h.01", "m10.5 15 1.5 1.5 1.5-1.5"),
  Cherries: [circle(7.5, 16.5, 3.5), circle(16.5, 16.5, 3.5), path("M7.5 13C8 9 9.5 6.5 12.5 5M16.5 13c-.5-3-1.5-5.5-4-8"), path("M12.5 5c2-1.5 4.5-1.5 6.5 0-1 2-3 3-5.5 2.5")],
  Clover: [petalRing(4, 12, 12, 4, 4, -90), path("M12 16v4.5")],
  Dog: draw("M8 6.5C5.5 6 3.5 7.5 3.5 10.5c0 2.5 1.5 4.5 3.5 5M16 6.5c2.5-.5 4.5 1 4.5 4 0 2.5-1.5 4.5-3.5 5", "M7 7c0-2.5 2.2-3.5 5-3.5s5 1 5 3.5v6.5a5 5 0 0 1-10 0Z", "M10 11h.01M14 11h.01M12 14v1.5M10.5 17.5h3"),
  Feather: draw("M20.5 3.5C11 4 7.5 9.5 7.5 14.5v3h3c5 0 10-4.5 10-14Z", "M18.5 5.5 4.5 19.5", "M16.5 11.5h-7"),
  Fish: draw("M6.5 12c1-3.5 4-6 7-6s6 2.5 7 6c-1 3.5-4 6-7 6s-6-2.5-7-6Z", "M6.5 12 2.5 8.5v7Z", "M17 10h.01"),
  Flower: [petalRing(5, 12, 10.5, 2.5, 3, -54), circle(12, 10.5, 2.5), path("M12 13v7.5")],
  FlowerLotus: draw("M12 6.5c2.5 3 2.5 7.5 0 10.5-2.5-3-2.5-7.5 0-10.5Z", "M12 17c-4.5 0-8-3-8.5-7 4-.5 7.5 2.5 8.5 7Z", "M12 17c4.5 0 8-3 8.5-7-4-.5-7.5 2.5-8.5 7Z"),
  FlowerTulip: draw("M8 8l2 2.5 2-3 2 3 2-2.5v3.5a4 4 0 0 1-8 0Z", "M12 15.5v5", "M12 17.5c-2-1.5-4.5-1.5-6.5 0 1.5 2 4 2.5 6.5 1M12 17.5c2-1.5 4.5-1.5 6.5 0-1.5 2-4 2.5-6.5 1"),
  // 锯开的树桩：顶上是切面和一圈年轮，底下两条外翻的根
  TreeLog: draw("M6 8a6 2.75 0 1 0 12 0 6 2.75 0 1 0-12 0Z", "M9.5 8a2.5 1.15 0 1 0 5 0 2.5 1.15 0 1 0-5 0Z", "M6 8v8c0 1.5 2.7 2.5 6 2.5s6-1 6-2.5V8", "M3.5 20.5 6.5 17.5M20.5 20.5 17.5 17.5"),
  Microscope: [rect(7.5, 5, 4, 7), path("M9.5 5 7.5 2.5M9.5 12v2.5"), path("M4 15h11"), path("M11.5 7h3.5v10.5"), path("M5.5 20.5h13l-2-3h-9Z")],
  PawPrint: [circle(6, 10.5, 2), circle(9.5, 7, 2), circle(14.5, 7, 2), circle(18, 10.5, 2), path("M12 12.5c3.5 0 6.5 2.5 6.5 5.5 0 1.5-1 2.5-3 2.5h-7c-2 0-3-1-3-2.5 0-3 3-5.5 6.5-5.5Z")],
  PersonHike: [circle(10, 4.5, 2), path("M10 6.5 8.5 12.5 6 20.5M8.5 12.5 12 15.5 13.5 20.5M10.5 9.5 6.5 12M10.5 9.5 16.5 7.5"), path("M17.5 6.5v14")],
  Planet: [circle(12, 12, 6), path("M3.07 15.25A9.5 3 -20 1 0 20.93 8.75 9.5 3 -20 1 0 3.07 15.25Z")],
  Rabbit: [circle(12, 15, 5), path("M10.5 11C8 8.5 7.5 5 8.5 3.5c2 .5 3.5 4 3 7.5Z"), path("M13.5 11C16 8.5 16.5 5 15.5 3.5c-2 .5-3.5 4-3 7.5Z"), path("M10 14.5h.01M14 14.5h.01M11 17.5l1 .75 1-.75")],
  Radioactive: [path(`${fan(90, 4, 8.5, 30)}${fan(210, 4, 8.5, 30)}${fan(330, 4, 8.5, 30)}`), circle(12, 12, 2)],
  ShootingStar: [smallStar(16.5, 8, 0.45), path("M11 13 4 20M12.5 17.5 10 20M6.5 11.5 4 14")],
  // 弱光：和 Sun 一样八道光，只是又短又贴着日面（只剩四道斜的就是个 X）
  // 调暗：和核心 Sun 同一个小太阳，光线只剩一小截
  SunDim: [circle(12, 12, 3.5), path("M12 4.5V6M12 18v1.5M4.5 12H6M18 12h1.5"), path("M6.7 6.7 7.76 7.76M17.3 6.7l-1.06 1.06M6.7 17.3l1.06-1.06M17.3 17.3l-1.06-1.06")],
  SunHorizon: draw("M2.5 18.5h19M7 21h10", "M7 18.5a5 5 0 0 1 10 0", "M12 7.5v3M6 10 8 12M18 10 16 12"),
  Tipi: draw("M4.5 20.5 12 4.5l7.5 16Z", "M10 8.5 14.5 2.5M14 8.5 9.5 2.5", "M10 20.5v-3.5h4v3.5"),
  Tree: draw("M12 15.5c-4.5 0-8-2.5-8-6 0-1.8 1-3.3 2.5-4.2C7.3 3.4 9.4 2.5 12 2.5s4.7.9 5.5 2.8C19 6.2 20 7.7 20 9.5c0 3.5-3.5 6-8 6Z", "M12 15.5v5M9.5 16 12 18.5l2.5-2.5"),
  TreePalm: draw("M10.5 20.5c0-5 .5-8.5 2-11", "M12.5 9.5C10 7 6.5 7 4.5 9.5M12.5 9.5c2.5-2.5 6-2.5 8 0M12.5 9.5C11.5 6 12.5 3 15 2.5M12.5 9.5c-.5-3.5-3-5.5-6-5.5"),
  CloudFog: draw("M6 15a3.5 3.5 0 0 1-1-7 7 7 0 0 1 13.5-2 4.5 4.5 0 0 1-.5 9Z", "M5 18h6M13.5 18h5.5M5 20.5h8.5M16 20.5h3"),
  CloudMoon: draw(cloudSmall, "M20.5 9A4 4 0 0 1 15.5 4a4 4 0 1 0 5 5Z"),
  CloudSun: [path(cloudSmall), circle(17.5, 6, 3), path("M17.5 2v1.5M21.5 6H20M20.3 3.2l-1.1 1.1M20.3 8.8l-1.1-1.1M14.7 3.2l1.1 1.1")],
  // 台风：从风眼卷出去两整圈的螺旋（对称的两片是螺旋桨，只卷一圈是个 G）
  Hurricane: draw("M12 11a2 2 0 0 1 4 0 4 4 0 0 1-8 0 6 6 0 0 1 12 0 8 8 0 0 1-16 0"),
  Meteor: [circle(16.5, 7.5, 3.5), path("M12.5 11.5 5 19M14.5 15.5 11 19M8.5 9.5 5 13")],
  RainbowCloud: draw(cloudTiny, "M10 20.5a10.5 10.5 0 0 1 10.5-10.5M13.5 20.5a7 7 0 0 1 7-7M17 20.5a3.5 3.5 0 0 1 3.5-3.5"),
  ThermometerCold: draw(therm, "M6.5 6.5v7M3.5 8.5l6 3M9.5 8.5l-6 3"),
  ThermometerHot: draw(therm, "M4 8.5c1-1.2 2.3-1.2 3.3 0 1 1.2 2.3 1.2 3.3 0M4 13c1-1.2 2.3-1.2 3.3 0 1 1.2 2.3 1.2 3.3 0"),
  Tornado: draw("M3.5 6c1.5 3 14.5 3 16.5 0M6.5 11c1.2 2.5 9.3 2.5 10.5 0M9.5 16c1 2 3.5 2 4.5 0", "M10 16.5c.2 2-.3 3.5-1.5 4.5"),
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Binoculars: ["misc", "望远镜 观察 找 远看 探索 binoculars"],
  Bird: ["nature", "鸟 小鸟 飞禽 动物 bird"],
  Bone: ["nature", "骨头 狗骨头 宠物 磨牙 bone"],
  Butterfly: ["nature", "蝴蝶 昆虫 虫 蛾 butterfly"],
  Cactus: ["nature", "仙人掌 沙漠 多肉 植物 cactus"],
  Campfire: ["nature", "营火 篝火 露营 野外 campfire bonfire"],
  Cat: ["nature", "猫 猫咪 宠物 动物 cat"],
  Cherries: ["nature", "樱桃 水果 车厘子 生鲜 cherry fruit"],
  Clover: ["nature", "四叶草 三叶草 幸运 好运 clover luck"],
  Dog: ["nature", "狗 狗狗 宠物 动物 dog puppy"],
  Feather: ["nature", "羽毛 轻 翎 鸟 feather"],
  Fish: ["nature", "鱼 海鲜 水产 动物 fish seafood"],
  Flower: ["nature", "花 花朵 开花 植物 flower bloom"],
  FlowerLotus: ["nature", "莲花 荷花 禅 冥想 lotus"],
  FlowerTulip: ["nature", "郁金香 花 春天 植物 tulip"],
  TreeLog: ["nature", "木头 原木 树桩 木柴 年轮 log"],
  Microscope: ["misc", "显微镜 科学 实验 生物 观察 microscope"],
  PawPrint: ["nature", "爪印 脚印 宠物 猫狗 paw print"],
  PersonHike: ["people", "徒步 爬山 登山 远足 hiking"],
  Planet: ["nature", "行星 土星 星球 天文 宇宙 planet"],
  Rabbit: ["nature", "兔子 兔 宠物 动物 快 rabbit"],
  Radioactive: ["status", "辐射 核 危险 放射性 radioactive"],
  ShootingStar: ["nature", "流星 许愿 星星 夜空 shooting star"],
  SunDim: ["nature", "调暗 亮度低 弱光 太阳 dim brightness"],
  SunHorizon: ["nature", "日出 日落 地平线 黄昏 清晨 sunrise sunset"],
  Tipi: ["nature", "印第安帐篷 尖顶帐篷 露营 野营 tipi teepee"],
  Tree: ["nature", "树 大树 阔叶树 绿化 环保 tree"],
  TreePalm: ["nature", "椰子树 棕榈树 海边 热带 度假 palm"],
  CloudFog: ["nature", "雾 大雾 霾 能见度低 fog mist"],
  CloudMoon: ["nature", "夜间多云 晴间多云 夜晚 cloudy night"],
  CloudSun: ["nature", "多云转晴 晴间多云 白天 partly cloudy"],
  Hurricane: ["nature", "台风 飓风 气旋 风暴 hurricane cyclone"],
  Meteor: ["nature", "流星 陨石 火球 天文 meteor"],
  RainbowCloud: ["nature", "彩虹 雨后 云 天气 rainbow"],
  ThermometerCold: ["nature", "低温 冷 降温 气温低 cold"],
  ThermometerHot: ["nature", "高温 热 升温 气温高 hot"],
  Tornado: ["nature", "龙卷风 旋风 大风 灾害 tornado twister"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "binoculars": "Binoculars",
  "bird": "Bird",
  "bone": "Bone",
  "butterfly": "Butterfly",
  "cactus": "Cactus",
  "campfire": "Campfire",
  "cat": "Cat",
  "cherries": "Cherries",
  "clover": "Clover",
  "cloud-fog": "CloudFog",
  "cloud-moon": "CloudMoon",
  "cloud-sun": "CloudSun",
  "dog": "Dog",
  "feather": "Feather",
  "fire-simple": "Flame",
  "fish": "Fish",
  "fish-simple": "Fish",
  "flower": "Flower",
  "flower-lotus": "FlowerLotus",
  "flower-tulip": "FlowerTulip",
  "hurricane": "Hurricane",
  "log": "TreeLog",
  "meteor": "Meteor",
  "microscope": "Microscope",
  "paw-print": "PawPrint",
  "person-simple-hike": "PersonHike",
  "planet": "Planet",
  "rabbit": "Rabbit",
  "radioactive": "Radioactive",
  "rainbow-cloud": "RainbowCloud",
  "shooting-star": "ShootingStar",
  "sun-dim": "SunDim",
  "sun-horizon": "SunHorizon",
  "thermometer-cold": "ThermometerCold",
  "thermometer-hot": "ThermometerHot",
  "tipi": "Tipi",
  "tornado": "Tornado",
  "tree": "Tree",
  "tree-palm": "TreePalm",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：樱桃、太阳、花心、陨石、脚垫的趾、头、星球、三叶标志的中心
export const ROUND = ["Cherries", "CloudSun", "Flower", "Meteor", "PawPrint", "PersonHike", "Planet", "Rabbit", "Radioactive", "SunDim"];
