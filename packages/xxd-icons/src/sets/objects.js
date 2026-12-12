// 对标 Phosphor：objects（物件）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { circle, draw, frame, page, path, rect, shield, slash, smallStar } from "../shapes.js";

// 同一种东西共用底子：锁身和开着的锁梁（和核心图标 Lock / LockOpen 一样的坐标）
const lockBody = rect(5, 10, 14, 10.5);
const shackleOpen = path("M8 10V7a4 4 0 0 1 7.5-2");
const laminate = path("M5 13.5h14M5 17h14");
// 手机和平板（和核心图标 Smartphone / Tablet 一样的坐标）
const mobile = rect(6, 3, 12, 18);
const mobileHome = path("M10 18.5h4");
const tablet = rect(4.5, 3, 15, 18);
const tabletHome = path("M11 17.5h2");

export const NODES = {
  // 家具：靠背 + 坐面 + 腿，一把尺子量出来的同一张椅子。
  // 椅子和办公椅改成侧面：正面的「口字靠背 + 长坐面 + 两条腿」看成「开」「关」
  Chair: draw("m5 4 3 8.5h11", "M8 12.5v8M19 12.5v8"),
  Armchair: draw("M7 16.5V4.5h10v12", "M3.5 16.5v-6h3.5M20.5 16.5v-6h-3.5", "M3.5 16.5h17", "M6 16.5v4M18 16.5v4"),
  Couch: draw("M5 11.5V6h14v5.5", "M3.5 11.5h17v5h-17Z", "M12 11.5v5", "M6 16.5v3.5M18 16.5v3.5"),
  Stool: draw("M4.5 9.5h15", "m7 9.5-2.5 11M17 9.5l2.5 11", "M5.5 15.5h13"),
  OfficeChair: draw("m6.5 4 2.5 8.5h8.5", "M9.5 9h6v3.5", "M13 12.5v4", "m8.5 19.5 4.5-3 4.5 3"),
  Rug: [rect(4.5, 7, 15, 10), path("M7 4.5V7M12 4.5V7M17 4.5V7M7 17v2.5M12 17v2.5M17 17v2.5"), path("M7.5 12h9")],
  Lamp: draw("M6 12.5 9.5 5h5L18 12.5Z", "M12 12.5V20", "M8.5 20h7"),
  Lectern: draw("M5 8.5 19 5.5v3l-14 3Z", "M12 10v10.5", "M8 20.5h8"),
  // 家里的其他物件
  Bathtub: draw("M3.5 11.5v4l1.5 4h14l1.5-4v-4Z", "M17.5 11.5V7h-3.5", "M6.5 19.5v1M17.5 19.5v1"),
  Shower: draw("M6.5 9.5 8.5 6h7l2 3.5Z", "M12 6V3.5", "M8.5 12.5v3M12 12.5v5.5M15.5 12.5v3"),
  Broom: draw("M12 3v9.5", "M7.5 12.5h9l1.5 8h-12Z", "M7 16.5h10M10 16.5v4M14 16.5v4"),
  SprayBottle: [rect(7, 10, 8, 10.5), path("M9 10V6.5h4.5V10M9 8.5H6.5"), path("M13.5 7.5h3"), path("m17.5 5 1.5-1M17.5 7.5h2m-2 2.5 1.5 1")],
  CookingPot: draw("M2.5 10.5h19", "M5 10.5v5.5l1.5 2.5h11l1.5-2.5v-5.5", "M9.5 7.5V5.5M14.5 7.5V5.5"),
  Cake: [rect(4.5, 12.5, 15, 8), path("M4.5 16.5h15"), path("M12 12.5V8"), path("m12 5 1.25 1.5L12 8l-1.25-1.5Z")],
  // 梯子：靠在墙角上。地面加墙的那一道 L 是「斜靠」的参照，没有它，两根斜杆加横档就是个「井」；
  // 两只脚踩在地上、顶端抵着墙，横档只留 3 根（4 根起就糊成一片）
  Ladder: draw("M7 20.5 16.5 4.5M11 20.5 20.5 4.5", "M9.5 16.5h4M11.5 12.5h4M14 8.5h4", "M3.5 20.5h17V4"),
  TShirt: draw("M9 3.5 4 6.5l2 4 2-1v10h8V9.5l2 1 2-4-5-3Z", "M9 3.5a3 3 0 0 0 6 0"),
  Needle: [path("M12 21 11 8h2Z"), circle(12, 6, 2)],
  Parachute: draw("M3.5 11.5a8.5 8.5 0 0 1 17 0Z", "M8.5 11.5 12 20.5l3.5-9", "M12 11.5v9"),
  Metronome: draw("M9 5.5h6l4.5 15H4.5Z", "m10.5 15 5.5-11.5", "m12.5 8 2.5 1.2"),
  // 门、墙、电梯
  Door: [rect(5.5, 3.5, 13, 17), path("M15.5 12h.01"), path("M3.5 20.5h17")],
  DoorOpen: draw("M3 20.5h18", "M6.5 20.5V6l10-2.5v17H6.5", "M8.5 13.5h.01"),
  Elevator: [frame, path("M8 15.5V9m-2 2 2-2 2 2"), path("M16 8.5V15m-2-2 2 2 2-2")],
  Wall: [frame, path("M3.5 9.5h17M3.5 15h17"), path("M12 3.5v6M8 9.5V15M16 9.5V15M12 15v5.5")],
  // 工具与器材
  Toolbox: [rect(3.5, 11.5, 17, 8), path("M6 11.5V8h12v3.5"), path("M10 8V6h4v2")],
  // 螺母：平顶的六角（扳手卡的是上下两条平边），中间螺孔
  Nut: [path("M7.5 4h9l4.5 8-4.5 8h-9L3 12Z"), circle(12, 12, 3.5)],
  FireExtinguisher: [rect(7.5, 9, 8, 11.5), path("M10 9V5.5h3.5V9"), path("M13.5 7h3v5.5"), path("M8.5 13h6")],
  Siren: draw("M5 18v-4h2a5 5 0 0 1 10 0h2v4Z", "M12 7V5M6 9.5 4.5 8M18 9.5 19.5 8"),
  // 旗与奖章
  FlagBannerFold: draw("M3.5 7.5h17l-3 4.5 3 4.5h-17l3-4.5Z"),
  FlagPennant: draw("M5 20.5V3.5", "M5 4.5 19.5 8.5 5 12.5Z"),
  MedalMilitary: [rect(8.5, 3.5, 7, 4.5), path("M11 3.5v4.5M13 3.5v4.5"), circle(12, 13.5, 5.5)],
  // 纸：证书、考卷
  Certificate: [rect(3.5, 3.5, 17, 13), path("M6.5 7.5h7M6.5 11h4.5"), circle(15.5, 13.5, 2.5), path("m14 16-.5 4 2-1.2 2 1.2-.5-4")],
  Exam: [page, circle(8.5, 11.5, 1.5), circle(8.5, 16, 1.5), path("M11.5 11.5h4.5M11.5 16h4.5")],
  // 锁与安全
  Keyhole: [circle(12, 9.5, 3), path("M10.25 12 9 19.5h6l-1.25-7.5")],
  LockKeyholeOpen: [lockBody, shackleOpen, path("M12 14v3")],
  LockLaminated: [lockBody, path("M8 10V7a4 4 0 0 1 8 0v3"), laminate],
  LockLaminatedOpen: [lockBody, shackleOpen, laminate],
  ShieldStar: [shield, smallStar(12, 11, 0.42)],
  Vault: [frame, circle(11.5, 12, 4.5), path("m11.5 12 3.2-3.2"), path("M17.5 12h2")],
  SecurityCamera: [rect(3.5, 8, 12, 7), circle(7, 11.5, 2), path("M12.5 8V5M9.5 5h6")],
  // 设备
  SmartphoneCamera: [mobile, path("M12 5.5h.01"), mobileHome],
  SmartphoneSpeaker: [mobile, path("M10.5 5.5h3"), mobileHome],
  SmartphoneOff: [mobile, slash],
  TabletCamera: [tablet, path("M12 6h.01"), tabletHome],
  TabletSpeaker: [tablet, path("M10.5 6h3"), tabletHome],
  DeviceRotate: [rect(3.5, 3.5, 8, 13), path("M21.5 16.5a4 4 0 1 0-2 3.5"), path("M21.5 12.5v4h-4")],
  Devices: [rect(2.5, 4, 13, 9.5), path("M9 13.5v4M6.5 17.5h5"), rect(16.5, 8.5, 5, 12)],
  Usb: [path("M12 20.5V4.5M12 15 8 11M12 12.5 16.1 8.4"), path("m9 7.5 3-3 3 3"), rect(4.5, 7.5, 3.5, 3.5), circle(17.5, 7, 2)],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Chair: ["misc", "椅子 座位 家具 chair seat"],
  Armchair: ["misc", "扶手椅 单人沙发 座位 家具 armchair"],
  Couch: ["misc", "沙发 长沙发 客厅 家具 couch sofa"],
  Stool: ["misc", "凳子 圆凳 座位 家具 stool"],
  OfficeChair: ["misc", "办公椅 转椅 工位 家具 office chair"],
  Rug: ["misc", "地毯 毯子 挂毯 家居 rug carpet"],
  Lamp: ["misc", "台灯 灯具 照明 家电 lamp light"],
  Lectern: ["misc", "讲台 演讲台 发言 主题演讲 lectern podium"],
  Bathtub: ["misc", "浴缸 洗澡 卫生间 bathtub bath"],
  Shower: ["misc", "淋浴 花洒 洗澡 卫生间 shower"],
  Broom: ["misc", "扫把 扫地 打扫 清理 broom sweep"],
  SprayBottle: ["misc", "喷壶 喷雾 清洁剂 打扫 spray bottle"],
  CookingPot: ["misc", "锅 炖锅 做饭 厨房 餐饮 cooking pot"],
  Cake: ["misc", "蛋糕 生日 庆祝 甜点 cake"],
  Ladder: ["misc", "梯子 爬梯 台阶 ladder"],
  TShirt: ["commerce", "T恤 衣服 服装 上衣 t-shirt clothes"],
  Needle: ["misc", "针 缝纫 穿线 裁缝 needle sewing"],
  Parachute: ["misc", "降落伞 跳伞 兜底 保底 parachute"],
  Metronome: ["media", "节拍器 速度 节奏 BPM metronome tempo"],
  Door: ["places", "门 入口 出口 door"],
  DoorOpen: ["places", "开着的门 进入 离开 出口 door open"],
  Elevator: ["places", "电梯 升降 楼层 elevator lift"],
  Wall: ["places", "墙 砖墙 防火墙 阻挡 wall bricks"],
  Toolbox: ["dev", "工具箱 工具 维修 施工 toolbox tools"],
  Nut: ["dev", "螺母 螺丝 六角 机械 零件 nut bolt"],
  FireExtinguisher: ["misc", "灭火器 消防 应急 危险 fire extinguisher"],
  Siren: ["status", "警笛 警报 警灯 紧急 siren alarm"],
  FlagBannerFold: ["misc", "横幅 旗帜 吊旗 banner flag"],
  FlagPennant: ["misc", "三角旗 彩旗 比赛 队旗 pennant flag"],
  MedalMilitary: ["status", "勋章 奖章 荣誉 军功 medal"],
  Certificate: ["files", "证书 奖状 结业 文凭 certificate diploma"],
  Exam: ["files", "考卷 考试 答题卡 成绩 exam test"],
  Keyhole: ["security", "锁孔 钥匙孔 上锁 私密 keyhole"],
  LockKeyholeOpen: ["security", "已解锁 开锁 带锁孔 公开 unlocked"],
  LockLaminated: ["security", "锁 加密 层压锁 上锁 locked"],
  LockLaminatedOpen: ["security", "解锁 打开 层压锁 unlocked"],
  ShieldStar: ["security", "安全徽章 可信 收藏保护 守卫 shield star"],
  Vault: ["security", "保险柜 金库 银行 密码 vault safe"],
  SecurityCamera: ["devices", "监控 摄像头 安防 录像 security camera cctv"],
  SmartphoneCamera: ["devices", "手机 前置摄像头 自拍 phone camera"],
  SmartphoneSpeaker: ["devices", "手机 听筒 扬声器 phone speaker"],
  SmartphoneOff: ["devices", "手机不可用 关机 禁用手机 no phone"],
  TabletCamera: ["devices", "平板 前置摄像头 iPad tablet camera"],
  TabletSpeaker: ["devices", "平板 扬声器 iPad tablet speaker"],
  DeviceRotate: ["devices", "转屏 旋转屏幕 横竖屏 rotate device"],
  Devices: ["devices", "多端 设备 响应式 电脑和手机 devices responsive"],
  Usb: ["devices", "USB 接口 外设 插头 usb port"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "armchair": "Armchair",
  "bathtub": "Bathtub",
  "broom": "Broom",
  "cake": "Cake",
  "certificate": "Certificate",
  "chair": "Chair",
  "cooking-pot": "CookingPot",
  "couch": "Couch",
  "device-mobile-camera": "SmartphoneCamera",
  "device-mobile-slash": "SmartphoneOff",
  "device-mobile-speaker": "SmartphoneSpeaker",
  "device-rotate": "DeviceRotate",
  "device-tablet-camera": "TabletCamera",
  "device-tablet-speaker": "TabletSpeaker",
  "devices": "Devices",
  "door": "Door",
  "door-open": "DoorOpen",
  "elevator": "Elevator",
  "exam": "Exam",
  "fire-extinguisher": "FireExtinguisher",
  // 我们的 Flag 本来就是燕尾旗（右边一个缺口），和 flag-banner 是同一个东西
  "flag-banner": "Flag",
  "flag-banner-fold": "FlagBannerFold",
  "flag-pennant": "FlagPennant",
  "keyhole": "Keyhole",
  "ladder": "Ladder",
  "ladder-simple": "Ladder",
  "lamp": "Lamp",
  "lectern": "Lectern",
  "lock-key-open": "LockKeyholeOpen",
  "lock-laminated": "LockLaminated",
  "lock-laminated-open": "LockLaminatedOpen",
  "medal-military": "MedalMilitary",
  "metronome": "Metronome",
  "needle": "Needle",
  "nut": "Nut",
  "office-chair": "OfficeChair",
  "parachute": "Parachute",
  "rug": "Rug",
  "security-camera": "SecurityCamera",
  "shield-star": "ShieldStar",
  "shower": "Shower",
  "siren": "Siren",
  "spray-bottle": "SprayBottle",
  "stool": "Stool",
  "t-shirt": "TShirt",
  "toolbox": "Toolbox",
  "usb": "Usb",
  "vault": "Vault",
  "wall": "Wall",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：锁孔、螺母的孔、答题卡的圆圈、印章、奖章、针眼、转盘、USB 的圆头、摄像头
export const ROUND = ["Keyhole", "Nut", "Exam", "Certificate", "MedalMilitary", "Needle", "Vault", "Usb", "SecurityCamera"];
