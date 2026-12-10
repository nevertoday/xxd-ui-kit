// 对标 Phosphor：communications（沟通）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { bubble, circle, disc, draw, frame, path, phone, rect, smallStar } from "../shapes.js";

// —— 这一批共用的底子（shapes.js 里没有，按同样的坐标在这里画一份，不改 shapes.js）——
// 圆气泡：和核心图标 MessageCircle 同一条路径，变体在它上面加笔画
const roundBubble = "M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z";
// 爱心：和核心图标 Heart 同一条路径
const heart = "M12 20 4.5 12.5a4.8 4.8 0 0 1 6.8-6.8l.7.7.7-.7a4.8 4.8 0 0 1 6.8 6.8Z";
// 听筒缩到左下角（shapes.js 的 phone 按 0.68 缩），右上 13–22 让给修饰符
const handset = "M4.5 9.5H7l1.5 3.5-2 1a7.5 7.5 0 0 0 4 4l1-2 3.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5A11.5 11.5 0 0 1 3 11a1.5 1.5 0 0 1 1.5-1.5Z";
// 通讯簿：书脊在左，封面上一个人
const addressBook = [rect(6.5, 3.5, 13, 17), path("M10 3.5v17"), circle(14.5, 10, 2), path("M11.5 16.5a3 3 0 0 1 6 0")];
// 戏剧面具：上沿是直的，下半是半圆；眼窝两点
const maskFace = ["M4.5 4.5h15v5.5a7.5 7.5 0 0 1-15 0Z", "M9 9.5h.01M15 9.5h.01"];

export const NODES = {
  AddressBook: addressBook,
  AddressBookTabs: [...addressBook, path("M19.5 7h2M19.5 11.5h2M19.5 16h2")],
  Browsers: draw("M18 4H5v13", rect(8.5, 7.5, 12, 13), "M8.5 11.5h12"),
  MessageSquareDots: draw(bubble, "M8 10.5h.01M12 10.5h.01M16 10.5h.01"),
  // 斜线走过的地方把气泡断开（照 CalendarOff），不然整块看着像一面旗
  MessageSquareOff: draw("M6 4h14.5v13h-3", "M15.5 17H9l-5.5 4V5.5", "m3 3 18 18"),
  MessageCircleDots: draw(roundBubble, "M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"),
  MessageCircleText: draw(roundBubble, "M8 9.5h8M8 13.5h5"),
  MessageCircleOff: draw(roundBubble, "m3 3 18 18"),
  // 两个圆气泡：后面那个在左上角画全，前面那个只画露出来的一段（尾巴朝右下）
  MessagesCircle: draw("M9 3.5a5.5 5.5 0 0 0-4.8 8.2L3.5 15l3-.7A5.5 5.5 0 1 0 9 3.5Z", "M14.5 9.5A5.5 5.5 0 0 1 19.8 17.7L20.5 20.5 17.7 19.8A5.5 5.5 0 0 1 9.5 14.5"),
  HashStraight: draw("M4 9h16M4 15h16M9.5 3.5v17M14.5 3.5v17"),
  HeartCrack: draw(heart, "m12 6.5-2 3.5 3 1.5-2 4"),
  // 半颗：整颗心从中间分开（只画左半片会看成一片叶子）
  HeartHalf: draw(heart, "M12 6.5v13.5"),
  // 顶是圆拱的信箱；方盒子加柱子会和 Monitor 撞脸
  Mailbox: draw("M3.5 16.5V12a6.5 6.5 0 0 1 13 0v4.5Z", "M18.5 16.5V9.5h2.5V12h-2.5", "M6 13h5", "M10 16.5v4M7.5 20.5h5"),
  MaskHappy: draw(...maskFace, "M9 13q3 2 6 0"),
  MaskSad: draw(...maskFace, "M9 15q3-2 6 0"),
  // 球头上横一道缝才看得出是话筒，不然像钥匙
  MicStage: [circle(15.5, 8.3, 4.4), path("m12.4 5.2 6.2 6.2"), path("M13.7 12.3 8.1 18 5.8 15.7 11.5 10.1")],
  Numpad: draw(frame, "M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"),
  Peace: [disc, path("M12 3.5v17M6.5 17.5 12 12l5.5 5.5")],
  PhoneIncoming: draw(handset, "m20.5 3.5-5 5m0-4.5v4.5H20"),
  PhoneOutgoing: draw(handset, "m15.5 8.5 5-5m-4.5 0H20.5V8"),
  PhoneX: draw(handset, "m16 4 5 5m0-5-5 5"),
  PhonePlus: draw(handset, "M18.5 3.5V8.5M16 6h5"),
  PhonePause: draw(handset, "M17 3.5v5M20.5 3.5v5"),
  PhoneTransfer: draw(handset, "M15 4.5h6m-2-2 2 2-2 2M21 9h-6m2-2-2 2 2 2"),
  PhoneList: draw(handset, "M15 4h6M15 7h6M15 10h3.5"),
  // 挂断：听筒的身子本来就是左上到右下的斜带，斜线只能走另一条对角线才看得清
  PhoneOff: draw(phone, "m21 3-18 18"),
  RadioReceiver: [rect(3.5, 8.5, 17, 12), path("m7.5 8.5 8.5-4"), path("M6.5 12.5h5M6.5 16.5h5"), circle(16.5, 14.5, 2.5)],
  Signature: draw("M4.5 16.5c1.5 0 2.5-1.5 3.5-4.5s2-6 3-6 1 2.5.5 5-1.5 5.5-.5 6.5 3.5-1 5-2.5 4 .5 4.5 1", "M3.5 20.5h17"),
  SimCard: draw("M9 3.5h10.5v17h-15V8Z", rect(8.5, 11, 7, 6), "M8.5 14h7"),
  SmileyAngry: draw(disc, "M9 11.5h.01M15 11.5h.01M7.5 8l3 1.5M16.5 8l-3 1.5", "M8 16.5q4-4 8 0"),
  SmileyBlank: draw(disc, "M9 9.5h.01M15 9.5h.01"),
  // 融化：脸只剩上面的大半圈，下沿淌成一道波浪
  SmileyMelting: draw("M4.5 16.5A8.5 8.5 0 1 1 19.5 16.5", "M4.5 16.5c1 0 1.5 2 3 2s2-1.5 3.5-1.5 2 2.5 3.5 2.5 2.5-3 5-3", "M9 10.5h.01M15 10.5h.01", "M10 14.5h4"),
  SmileyNervous: draw(disc, "M9 9.5h.01M15 9.5h.01", "M8 15c1.3-1.1 2.7-1.1 4 0s2.7 1.1 4 0"),
  SmileyWink: draw(disc, "M15 9.5h.01M7.5 10q1.5-1.5 3 0", "M8 14q4 4 8 0"),
  SmileyXEyes: draw(disc, "m8 9 2.5 2.5m0-2.5L8 11.5M13.5 9l2.5 2.5m0-2.5L13.5 11.5", "M9.5 15.5h5"),
  // 螺旋：五段半圆，半径一段比一段大，转向始终一样
  Spiral: draw("M14.5 13.2A1.4 1.4 0 0 0 11.7 13.2A2.1 2.1 0 0 0 15.9 13.2A3.15 3.15 0 0 0 9.6 13.2A4.725 4.725 0 0 0 19.05 13.2A7.09 7.09 0 0 0 4.87 13.2"),
  StarAndCrescent: draw("M14.8 5.9A7.5 7.5 0 1 0 14.8 18.1A6.15 6.15 0 1 1 14.8 5.9Z", smallStar(18, 11, 0.38)),
  StarHalf: draw("M12 3 9.2 8.8 2.8 9.7 7.4 14.2 6.3 20.5 12 17.5Z"),
  StarOfDavid: draw("m12 2.5 8 14H4Z", "M4 7.5h16l-8 14Z"),
  WebcamOff: [circle(12, 10, 7), path("M12 17v4M8 21h8"), path("m3 3 18 18")],
  YinYang: [disc, path("M12 3.5a4.25 4.25 0 0 1 0 8.5 4.25 4.25 0 0 0 0 8.5"), path("M12 7.75h.01M12 16.25h.01")],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  AddressBook: ["communication", "通讯录 联系人 名册 address book"],
  AddressBookTabs: ["communication", "通讯录 分页索引 联系人目录 directory"],
  Browsers: ["layout", "多个浏览器窗口 网页 跨浏览器 browsers"],
  MessageSquareDots: ["communication", "正在输入 消息 省略 聊天 typing"],
  MessageSquareOff: ["communication", "关闭消息 禁止评论 免打扰 no chat"],
  MessageCircleDots: ["communication", "正在输入 圆气泡 聊天 typing"],
  MessageCircleText: ["communication", "留言 圆气泡 评论 comment"],
  MessageCircleOff: ["communication", "关闭消息 禁止评论 圆气泡 no chat"],
  MessagesCircle: ["communication", "群聊 讨论 多条消息 圆气泡 chats"],
  HashStraight: ["text", "井号 话题 标签 编号 hashtag"],
  HeartCrack: ["actions", "心碎 取消喜欢 分手 broken heart"],
  HeartHalf: ["actions", "半颗心 一半喜欢 评分 half heart"],
  Mailbox: ["communication", "邮箱 信箱 收信 投递 mailbox"],
  MaskHappy: ["misc", "面具 戏剧 喜剧 表演 mask"],
  MaskSad: ["misc", "面具 戏剧 悲剧 表演 mask"],
  MicStage: ["communication", "手持话筒 舞台 演唱 采访 microphone"],
  Numpad: ["communication", "拨号盘 数字键盘 小键盘 密码 dialpad"],
  Peace: ["misc", "和平 反战 符号 peace"],
  PhoneIncoming: ["communication", "来电 接入 呼入 incoming call"],
  PhoneOutgoing: ["communication", "去电 呼出 外呼 outgoing call"],
  PhoneX: ["communication", "未接 通话失败 错误 missed call"],
  PhonePlus: ["communication", "添加号码 加人通话 新建通话 add call"],
  PhonePause: ["communication", "通话保持 等待 暂停 hold"],
  PhoneTransfer: ["communication", "转接 呼叫转移 转人工 transfer"],
  PhoneList: ["communication", "通话记录 号码列表 呼叫中心 call log"],
  PhoneOff: ["communication", "挂断 停用电话 断开 hang up"],
  RadioReceiver: ["media", "收音机 电台 调频 广播 radio"],
  Signature: ["text", "签名 手写签字 签署 autograph"],
  SimCard: ["devices", "SIM 卡 手机卡 流量卡 运营商"],
  SmileyAngry: ["status", "生气 愤怒 表情 angry"],
  SmileyBlank: ["status", "无表情 面无表情 空 表情 blank"],
  SmileyMelting: ["status", "融化 尴尬 热化了 表情 melting"],
  SmileyNervous: ["status", "紧张 不安 难受 表情 nervous"],
  SmileyWink: ["status", "眨眼 调皮 俏皮 表情 wink"],
  SmileyXEyes: ["status", "晕 不省人事 表情 dead"],
  Spiral: ["misc", "螺旋 打转 眩晕 旋涡 spiral"],
  StarAndCrescent: ["misc", "星月 伊斯兰 宗教 符号 crescent"],
  StarHalf: ["actions", "半颗星 评分 半星 half star"],
  StarOfDavid: ["misc", "六芒星 犹太 宗教 符号 hexagram"],
  WebcamOff: ["media", "关闭摄像头 停用网络摄像头 webcam off"],
  YinYang: ["misc", "阴阳 太极 道 符号 yin yang"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "address-book": "AddressBook",
  "address-book-tabs": "AddressBookTabs",
  "anchor-simple": "Anchor",
  "asterisk-simple": "Asterisk",
  "browsers": "Browsers",
  // 气泡的尾巴在左下还是正下方，是装饰差别：方气泡一套、圆（水滴）气泡一套
  "chat-centered": "MessageSquare",
  "chat-centered-dots": "MessageSquareDots",
  "chat-centered-slash": "MessageSquareOff",
  "chat-centered-text": "MessageSquareText",
  "chat-circle-dots": "MessageCircleDots",
  "chat-circle-slash": "MessageCircleOff",
  "chat-circle-text": "MessageCircleText",
  "chat-dots": "MessageSquareDots",
  "chat-slash": "MessageSquareOff",
  "chat-teardrop": "MessageCircle",
  "chat-teardrop-dots": "MessageCircleDots",
  "chat-teardrop-slash": "MessageCircleOff",
  "chat-teardrop-text": "MessageCircleText",
  "chats-circle": "MessagesCircle",
  "chats-teardrop": "MessagesCircle",
  "envelope-simple-open": "MailOpen",
  "hash-straight": "HashStraight",
  "heart-break": "HeartCrack",
  "heart-half": "HeartHalf",
  "heart-straight": "Heart",
  "heart-straight-break": "HeartCrack",
  "link-simple": "Link",
  "link-simple-break": "Unlink",
  "mailbox": "Mailbox",
  "mask-happy": "MaskHappy",
  "mask-sad": "MaskSad",
  "megaphone-simple": "Megaphone",
  "microphone-stage": "MicStage",
  "numpad": "Numpad",
  "paper-plane": "Send",
  "paper-plane-tilt": "Send",
  "paperclip-horizontal": "Paperclip",
  "peace": "Peace",
  "phone-disconnect": "PhoneOff",
  "phone-incoming": "PhoneIncoming",
  "phone-list": "PhoneList",
  "phone-outgoing": "PhoneOutgoing",
  "phone-pause": "PhonePause",
  "phone-plus": "PhonePlus",
  "phone-slash": "PhoneOff",
  "phone-transfer": "PhoneTransfer",
  "phone-x": "PhoneX",
  "radio": "RadioReceiver",
  "signature": "Signature",
  "sim-card": "SimCard",
  "smiley-angry": "SmileyAngry",
  "smiley-blank": "SmileyBlank",
  "smiley-melting": "SmileyMelting",
  "smiley-nervous": "SmileyNervous",
  "smiley-sticker": "Smile",
  "smiley-wink": "SmileyWink",
  "smiley-x-eyes": "SmileyXEyes",
  "spiral": "Spiral",
  "star-and-crescent": "StarAndCrescent",
  "star-half": "StarHalf",
  "star-of-david": "StarOfDavid",
  "sticker": "StickyNote",
  "webcam-slash": "WebcamOff",
  "yin-yang": "YinYang",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：头、话筒的球头、旋钮、脸、镜头，
// 还有本身画在圆里的符号（和平、阴阳）
export const ROUND = ["AddressBook", "AddressBookTabs", "MicStage", "Peace", "RadioReceiver", "SmileyAngry", "SmileyBlank", "SmileyNervous", "SmileyWink", "SmileyXEyes", "WebcamOff", "YinYang"];
