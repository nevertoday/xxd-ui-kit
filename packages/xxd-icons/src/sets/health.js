// 对标 Phosphor：health & wellness（健康）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { circle, draw, fileType, path, rect } from "../shapes.js";

// 轮椅的大轮子：两个变体共用
const chairWheel = circle(11, 15.5, 5.5);
// 救护车 / 消防车共用的车身：方头箱体 + 前脸，底边给轮子留口
const vanBody = "M5.5 16.5H3.5V6.5h11v3h3l3 3.5v3.5h-2";
const vanAxle = "M9.5 16.5h5";
const vanWheels = [circle(7.5, 16.5, 2), circle(16.5, 16.5, 2)];

export const NODES = {
  Ambulance: [path(vanBody), path(vanAxle), ...vanWheels, path("M7 10v4M5 12h4")],
  FireTruck: [path(vanBody), path(vanAxle), ...vanWheels, path("m3.5 6.5 10-3.5M6.7 4.3 7.3 6.2M10.2 3.1 10.8 5")],
  Asclepius: draw("M12 3.5v17", "M14.5 4.5 10 7c6.5 1.5 6.5 4 0 5.5s-6.5 4 0 5.5"),
  Bandage: draw("M3.88 15.88 8.12 20.12 20.12 8.12 15.88 3.88Z", "M8.11 11.65 12.35 15.89M11.65 8.11 15.89 12.35"),
  Barbell: draw("M6.5 12h11", "M6.5 7.5v9M3.5 9.5v5M17.5 7.5v9M20.5 9.5v5"),
  Bed: draw("M3.5 20.5V6.5", "M3.5 11.5h17v9", "M3.5 16.5h17", "M6.5 11.5V9h4v2.5"),
  Biohazard: [circle(12, 8.5, 4.5), circle(8, 14.5, 4.5), circle(16, 14.5, 4.5)],
  Brain: draw("M12 4.5c-1.5-.5-3 0-3.5 1.5-2-.5-3.5 1-3 2.5-1.5 1-1 3 .5 3.5-1.5 1.5-.5 4 1.5 4 0 2 2 3.5 4.5 3V4.5Z", "M12 4.5c1.5-.5 3 0 3.5 1.5 2-.5 3.5 1 3 2.5 1.5 1 1 3-.5 3.5 1.5 1.5.5 4-1.5 4 0 2-2 3.5-4.5 3", "M9 9c1.5.5 2 1.5 2 3M15 9c-1.5.5-2 1.5-2 3"),
  Dna: draw("M7.5 3.5c0 4.5 9 4.5 9 8.5s-9 4-9 8.5", "M16.5 3.5c0 4.5-9 4.5-9 8.5s9 4 9 8.5", "M9 6.5h6M9 17.5h6"),
  Eyeglasses: [rect(2.5, 9, 8, 7), rect(13.5, 9, 8, 7), path("M10.5 12.5h3")],
  FaceMask: draw("M6 8.5h12l-1 5a5 5 0 0 1-10 0Z", "M7 11.5h10", "m6 9.5-3.5-2m15.5 2 3.5-2"),
  FalloutShelter: draw("M2.5 20.5h19", "M5 20.5v-4a7 7 0 0 1 14 0v4", "M10 20.5v-5h4v5"),
  // 急救：红十字的比例，五个一样大的方块拼成
  FirstAid: draw("M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5Z"),
  FirstAidKit: [rect(3.5, 7, 17, 13.5), path("M9.5 7V4.5h5V7"), path("M12 10.5v7M8.5 14h7")],
  Footprints: draw("M7.5 4.5c2.2 0 3.5 1.5 3.5 3.2 0 1.3-.8 2-.8 3.3 0 1.4.8 2 .8 3 0 1.2-1.3 2-2.5 2s-2.5-.8-2.5-2c0-1 .8-1.6.8-3 0-1.3-.8-2-.8-3.3 0-1.7 1.3-3.2 3.5-3.2Z", "M16.5 7.5c2.2 0 3.5 1.5 3.5 3.2 0 1.3-.8 2-.8 3.3 0 1.4.8 2 .8 3 0 1.2-1.3 2-2.5 2s-2.5-.8-2.5-2c0-1 .8-1.6.8-3 0-1.3-.8-2-.8-3.3 0-1.7 1.3-3.2 3.5-3.2Z"),
  Goggles: [circle(7, 12.5, 3.5), circle(17, 12.5, 3.5), path("M10.5 12.5h3"), path("M3.5 12.5H2.5M20.5 12.5h1")],
  HandSoap: [rect(6.5, 10.5, 11, 10), path("M12 10.5v-4h-3.5v1.5"), path("M9.5 15.5h5")],
  // 救生圈：四条色带各画两道边（2.5 宽），夹在内外两个圈之间
  Lifebuoy: [circle(12, 12, 8.5), circle(12, 12, 4), path("M13.8 15.57 17.06 18.83M15.57 13.8 18.83 17.06M15.57 10.2 18.83 6.94M13.8 8.43 17.06 5.17M8.43 13.8 5.17 17.06M10.2 15.57 6.94 18.83M10.2 8.43 6.94 5.17M8.43 10.2 5.17 6.94")],
  PersonTaiChi: [circle(12, 4.5, 2), path("M12 6.5v5.5"), path("M7 13c0-3 2-4.5 5-4.5s5 1.5 5 4.5"), path("m12 12-3.5 3.5v5m3.5-8.5 3.5 3.5v5")],
  Pill: draw("M6.7 12.36 12.36 6.7a3.5 3.5 0 0 1 4.94 4.94L11.64 17.3a3.5 3.5 0 0 1-4.94-4.94Z", "m9.53 9.53 4.94 4.94"),
  Prescription: fileType("RX"),
  Stethoscope: [path("M6.5 3.5h3M14.5 3.5h3M8 3.5v5a4 4 0 0 0 8 0v-5"), path("M12 12.5v2a3.5 3.5 0 0 0 3.5 3.5"), circle(18, 18, 2.5)],
  Sunglasses: draw("M3.5 8.5h17", "M4.5 8.5h7l-1 6.5H6Z", "M19.5 8.5h-7l1 6.5h4.5Z"),
  SwimmingPool: draw("M3.5 10.5v10h17v-10", "M5.5 15.5c2.1-1.8 4.2-1.8 6.3 0s4.2 1.8 6.2 0", "M8 10.5V6.5h4v4M8 8.5h4"),
  Syringe: draw("M7.23 13.23 10.77 16.77 17.77 9.77 14.23 6.23ZM11 10l3 3", "m9 15-4.5 4.5", "m16 8 3-3m-1.5-1.5 3 3"),
  Toilet: [rect(3.5, 3.5, 5, 6.5), path("M8.5 10v5a2.5 2.5 0 0 0 2.5 2.5h3c3 0 5.5-3 5.5-7.5Z"), path("M11 17.5V19l-1.5 1.5h7L15 19v-1.5")],
  ToiletPaper: [circle(11, 9, 6), circle(11, 9, 2), path("M17 9v10.5h-4.5v-5")],
  Tooth: draw("M12 3.5c-4 0-6.5 2.5-6.5 5.5 0 2.5 1 4 1.5 7.5.5 3 1 4 2 4 1.5 0 1.5-2 2-5.5l1-3 1 3c.5 3.5.5 5.5 2 5.5 1 0 1.5-1 2-4 .5-3.5 1.5-5 1.5-7.5 0-3-2.5-5.5-6.5-5.5Z"),
  Virus: [circle(12, 12, 6.5), path("M18.5 12h2.5M5.5 12H3M15.25 17.63 16.5 19.79M8.75 17.63 7.5 19.79M8.75 6.37 7.5 4.21M15.25 6.37 16.5 4.21"), path("M10 11h.01M13.5 13.5h.01")],
  Wheelchair: [circle(9.5, 4.5, 2), path("M9.5 7v4.5h5.5l2 4.5h2"), chairWheel],
  WheelchairMotion: [circle(12.5, 4.5, 2), path("m12.5 7-2 4h5l1.5 4h2"), chairWheel, path("M3 12h2M3 16.5h2")],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Ambulance: ["places", "救护车 急救 急诊 医疗 ambulance"],
  FireTruck: ["places", "消防车 消防 火警 救援 fire truck"],
  Asclepius: ["health", "医神杖 蛇杖 医疗 医学 药房 asclepius caduceus"],
  Bandage: ["health", "创可贴 绷带 包扎 受伤 bandage"],
  Barbell: ["health", "杠铃 健身 力量 举重 运动 gym barbell"],
  Bed: ["places", "床 住宿 酒店 病床 休息 bed"],
  Biohazard: ["status", "生物危害 传染 有毒 危险 警告 biohazard"],
  Brain: ["nature", "大脑 脑 心智 思考 brain mind"],
  Dna: ["nature", "DNA 基因 双螺旋 遗传 gene"],
  Eyeglasses: ["health", "眼镜 视力 近视 阅读 glasses"],
  FaceMask: ["health", "口罩 防护 防疫 感冒 mask"],
  FalloutShelter: ["places", "避难所 掩体 防辐射 核 bunker shelter"],
  FirstAid: ["health", "急救 医疗 医院 十字 救护 first aid"],
  FirstAidKit: ["health", "急救箱 医药箱 药箱 急救包 first aid kit"],
  Footprints: ["nature", "脚印 足迹 步行 路线 footprints"],
  Goggles: ["health", "泳镜 护目镜 游泳 防护眼镜 goggles"],
  HandSoap: ["health", "洗手液 皂液器 消毒 清洁 soap"],
  Lifebuoy: ["status", "救生圈 求助 支持 帮助 救援 lifebuoy support"],
  PersonTaiChi: ["people", "太极 养生 冥想 瑜伽 锻炼 tai chi"],
  Pill: ["health", "药 胶囊 药片 服药 pill medicine"],
  Prescription: ["health", "处方 药方 开药 RX prescription"],
  Stethoscope: ["health", "听诊器 体检 医生 诊断 stethoscope"],
  Sunglasses: ["health", "墨镜 太阳镜 遮阳 sunglasses"],
  SwimmingPool: ["places", "游泳池 泳池 游泳 水上 pool"],
  Syringe: ["health", "注射器 打针 疫苗 针管 syringe vaccine"],
  Toilet: ["places", "马桶 厕所 卫生间 洗手间 toilet"],
  ToiletPaper: ["health", "卷纸 厕纸 纸巾 卫生纸 toilet paper"],
  Tooth: ["health", "牙齿 牙 口腔 牙科 tooth dental"],
  Virus: ["health", "病毒 细菌 传染 疾病 virus germ"],
  Wheelchair: ["people", "轮椅 无障碍 残障 辅助 wheelchair accessible"],
  WheelchairMotion: ["people", "轮椅前进 无障碍通道 辅助出行 wheelchair motion"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "ambulance": "Ambulance",
  "asclepius": "Asclepius",
  "bandaids": "Bandage",
  "barbell": "Barbell",
  "bed": "Bed",
  "biohazard": "Biohazard",
  "brain": "Brain",
  "dna": "Dna",
  "eyeglasses": "Eyeglasses",
  "face-mask": "FaceMask",
  "fallout-shelter": "FalloutShelter",
  "fire-truck": "FireTruck",
  "first-aid": "FirstAid",
  "first-aid-kit": "FirstAidKit",
  "footprints": "Footprints",
  "goggles": "Goggles",
  "hand-soap": "HandSoap",
  // 心率线我们早就有了（Activity，§7 同一种东西不画第二份）
  "heartbeat": "Activity",
  "lifebuoy": "Lifebuoy",
  "person-simple-tai-chi": "PersonTaiChi",
  "pill": "Pill",
  "prescription": "Prescription",
  "stethoscope": "Stethoscope",
  "sunglasses": "Sunglasses",
  "swimming-pool": "SwimmingPool",
  "syringe": "Syringe",
  "toilet": "Toilet",
  "toilet-paper": "ToiletPaper",
  "tooth": "Tooth",
  "virus": "Virus",
  "wheelchair": "Wheelchair",
  "wheelchair-motion": "WheelchairMotion",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：车轮、泳镜的镜片、头、听诊器的听头、卷纸、救生圈、病毒体、生物危害的三个圈
export const ROUND = ["Ambulance", "FireTruck", "Biohazard", "Goggles", "Lifebuoy", "PersonTaiChi", "Stethoscope", "ToiletPaper", "Virus", "Wheelchair", "WheelchairMotion"];
