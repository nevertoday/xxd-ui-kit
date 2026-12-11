// 对标 Phosphor：people（人）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
import { circle, corners, disc, draw, path, rect } from "../shapes.js";

// 一只手心朝上的手：直边的斗形。接、给、捧、付钱这一族共用，上面放箭头 / 硬币 / 心 / 钞票。
const cup = path("M4.5 13.5v3l3 4h9l3-4v-3");
// 钞票：放在手上面（存取钱共用）
const bill = rect(7.5, 3.5, 9, 5.5);
// 指着的手：拳头 + 竖起的食指（点按、左右滑共用）；拳头顶上留出食指的位置
const pointHand = draw("M10.5 12.5V5.5a1.5 1.5 0 0 1 3 0v7", "M13.5 12.5h3v4l-2 4h-5l-2-4v-4h3");
// 圈里的人（user-circle-* 共用）：圆小一号，右下角给修饰符让位
const circleUser = [circle(9.5, 9.5, 7), circle(9.5, 7.5, 2.5), path("M5 14.5a5.5 5.5 0 0 1 9 0")];
// 右下角的小齿轮（设置）：本身是圆的，四根短齿落在半像素上
const settingsDot = [circle(18, 18, 2.5), path("M18 14v1.5M18 20.5v1.5M14 18h1.5M20.5 18h1.5")];
// 人旁边的齿轮（圈外没有圆挡着，可以画大一点）
const settingsGear = [circle(17, 17, 3), path("M17 12.5v1.5M17 20v1.5M12.5 17h1.5M20 17h1.5")];
// 性别符号：圆 + 向下的十字尾 + 右上的箭头；跨性别在它上面再加一条左上的臂
const intersexBase = [circle(12, 13.5, 3.5), path("M12 17v3.5M9.5 20h5"), path("m14.5 11 5-4.5M16 6.5h3.5V10")];

export const NODES = {
  Baby: draw(circle(12, 8, 5.5), "M9.5 7h.01M14.5 7h.01", "M8.5 20.5v-2a3.5 3.5 0 0 1 7 0v2"),
  Detective: [path("M3 11.5h18"), path("M7.5 11.5V8a4.5 4.5 0 0 1 9 0v3.5"), circle(9, 15.5, 2), circle(15, 15.5, 2), path("M11 15.5h2")],
  Eyes: [path("M2.5 12q4-6.5 8 0-4 6.5-8 0ZM13.5 12q4-6.5 8 0-4 6.5-8 0Z"), circle(6.5, 12, 1.75), circle(17.5, 12, 1.75)],
  GenderFemale: draw(circle(12, 8.5, 5), "M12 13.5v7M8.5 17.5h7"),
  GenderMale: draw(circle(11, 13, 5), "m14.5 9.5 6-6M15 3.5h5.5V9"),
  GenderNeuter: draw(circle(12, 9, 5), "M12 14v6.5"),
  GenderNonbinary: draw(circle(12, 15.5, 5), "M12 10.5V3.5M9.5 5.5l5 3.5M14.5 5.5l-5 3.5"),
  GenderIntersex: intersexBase,
  GenderTransgender: [...intersexBase, path("m9.5 11-5-4.5M8 6.5H4.5V10")],
  HandArrowDown: [cup, path("M12 3.5v7m-3-3 3 3 3-3")],
  HandArrowUp: [cup, path("M12 10.5v-7m-3 3 3-3 3 3")],
  HandCoins: [cup, circle(12, 7.5, 3.5), path("M10 7.5h4")],
  HandDeposit: [cup, bill, path("M12 10.5v2.5m-2-2 2 2 2-2")],
  HandWithdraw: [cup, bill, path("M12 13v-2.5m-2 2 2-2 2 2")],
  // 握手：两条袖子从左下、右下斜着伸进来，一条陡一条缓（一样斜就是「人」和帐篷），
  // 袖口各一道线说明那是胳膊；中间两只手上下咬住，顶上伸出一个拇指。
  // 横着的一条带子怎么画都是领结或骨头，不要再往那个方向改
  Handshake: draw("M2.7 18.1 8.2 11.6 11.8 14.4 6.3 20.9Z", "M21.7 16.2 19.3 20.2 12.3 15.5 14.7 11.5Z", "M3.9 16.5 7.5 19.4M20.2 14.6 17.8 18.5", "M8.5 12.5 12 10l3.5 2.5M9 15.5 12 17.5l3-2", "M10.3 11.1 8.5 7.5"),
  HandEye: [cup, path("M7 8q5-5.5 10 0-5 5.5-10 0Z"), path("M12 8h.01")],
  HandHeart: [cup, path("M12 11.5 8.5 8a2.5 2.5 0 0 1 3.5-3.5 2.5 2.5 0 0 1 3.5 3.5Z")],
  HandFist: draw("M7 11.5l1.5-1.5 1.5 1.5 1.5-1.5 1.5 1.5 1.5-1.5 1.5 1.5v5l-1.5 4h-6l-1.5-4Z", "M7 16h5.5"),
  HandPeace: draw("M7 12.5h10v4l-2 4h-6l-2-4Z", "m9.5 12.5-2-8m5 8 2.5-7.5"),
  HandSwipeLeft: [...pointHand, path("M8 5.5H3.5m2-2-2 2 2 2")],
  HandSwipeRight: [...pointHand, path("M16 5.5h4.5m-2-2 2 2-2 2")],
  HandTap: [...pointHand, path("m8.5 6.5-1.5-1.5m8.5 1.5 1.5-1.5")],
  HandsPraying: draw("M10.5 5h3L17 9.5v5l-2 6H9l-2-6v-5Z", "M12 5v15", "m7 14.5-1.5 2.5m11.5-2.5 1.5 2.5"),
  IdBadge: [rect(5, 3.5, 14, 17), path("M10 6.5h4"), circle(12, 11.5, 2), path("M8.5 18.5a3.5 3.5 0 0 1 7 0")],
  IntersectThree: [circle(12, 8.5, 5), circle(9, 14.5, 5), circle(15, 14.5, 5)],
  PersonCircle: [disc, circle(12, 7.5, 1.25), path("M8.5 11h7M12 11v3m-2.5 3 2.5-3 2.5 3")],
  Student: draw("m12 3.5 8 3-8 3-8-3Z", circle(12, 12.5, 2.5), "M6.5 20.5v-1a5.5 5.5 0 0 1 11 0v1"),
  UserCircleCheck: [...circleUser, path("m15.5 18 2 2 4-4.5")],
  UserCircleDashed: [["circle", { cx: 12, cy: 12, r: 8.5, "stroke-dasharray": "3.7 3" }], circle(12, 10, 3), path("M6.5 18.5a6.5 6.5 0 0 1 11 0")],
  UserCircleGear: [...circleUser, ...settingsDot],
  UserCircleMinus: [...circleUser, path("M15.5 18.5h6")],
  UserCirclePlus: [...circleUser, path("M18.5 15.5v6m-3-3h6")],
  UserFocus: [corners, circle(12, 10, 2.5), path("M7.5 17.5a4.5 4.5 0 0 1 9 0")],
  UserGear: [circle(9, 7, 3.5), path("M3.5 20v-3a5.5 5.5 0 0 1 8-5"), ...settingsGear],
  UserList: draw(circle(8, 7.5, 3.5), "M2.5 20v-2.5a5.5 5.5 0 0 1 11 0V20", "M16.5 8h5M16.5 12.5h5M16.5 17h5"),
  UserRectangle: [rect(2.5, 5, 19, 14), circle(12, 10.5, 2.5), path("M7.5 17.5a4.5 4.5 0 0 1 9 0")],
  UserSound: draw(circle(9, 7, 3.5), "M3.5 20v-3a5.5 5.5 0 0 1 8-5", "M15.5 9.5a4 4 0 0 1 0 5", "M18.5 7a8 8 0 0 1 0 10"),
  UserSwitch: draw(circle(12, 7, 3), "M7.5 13.5a4.5 4.5 0 0 1 9 0", "M3.5 18h17m-14-3-3 3 3 3m11-6 3 3-3 3"),
  UsersThree: [circle(12, 6.5, 3), circle(5, 12.5, 2.25), circle(19, 12.5, 2.25),
    path("M7 13.5a5 5 0 0 1 10 0M2.5 19a2.5 2.5 0 0 1 5 0M16.5 19a2.5 2.5 0 0 1 5 0")],
  UsersFour: [circle(8, 13, 2.5), circle(16, 13, 2.5), circle(5, 6.5, 2.25), circle(19, 6.5, 2.25),
    path("M3.5 20.5a4.5 4.5 0 0 1 9 0M11.5 20.5a4.5 4.5 0 0 1 9 0")],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Baby: ["people", "婴儿 宝宝 小孩 幼儿 baby"],
  Detective: ["people", "侦探 隐身 私密 便衣 incognito"],
  Eyes: ["people", "看 瞧一眼 旁观 围观 eyes"],
  GenderFemale: ["people", "女性 女 性别 female"],
  GenderMale: ["people", "男性 男 性别 male"],
  GenderNeuter: ["people", "无性别 中性 性别 neuter"],
  GenderNonbinary: ["people", "非二元 性别 nonbinary"],
  GenderIntersex: ["people", "间性 双性 性别 intersex"],
  GenderTransgender: ["people", "跨性别 性别 transgender"],
  HandArrowDown: ["people", "接住 收到 领取 take receive"],
  HandArrowUp: ["people", "给出 递出 捐出 give"],
  HandCoins: ["commerce", "付钱 打赏 捐款 手里的钱 pay"],
  HandDeposit: ["commerce", "存钱 存入 投入 存款 deposit"],
  HandWithdraw: ["commerce", "取钱 取出 取款 withdraw"],
  Handshake: ["people", "握手 成交 合作 协议 deal handshake"],
  HandEye: ["people", "手心的眼 护眼 守望 hamsa"],
  HandFist: ["people", "拳头 握拳 加油 力量 fist"],
  HandHeart: ["people", "关爱 公益 捐助 献爱心 care"],
  HandPeace: ["people", "胜利 剪刀手 和平 peace"],
  HandSwipeLeft: ["actions", "向左滑 左划 手势 swipe"],
  HandSwipeRight: ["actions", "向右滑 右划 手势 swipe"],
  HandTap: ["actions", "点按 轻点 手指点 触摸 tap"],
  HandsPraying: ["people", "合十 祈祷 拜托 感谢 pray"],
  IdBadge: ["people", "工牌 证件 胸卡 身份 badge"],
  IntersectThree: ["layout", "三者交集 维恩图 重叠 intersect"],
  PersonCircle: ["people", "圈里的人 无障碍 人形 accessibility"],
  Student: ["people", "学生 毕业 学习 上课 student"],
  UserCircleCheck: ["people", "已验证的人 认证账号 审核通过 verified"],
  UserCircleDashed: ["people", "待加入 虚位 没有这个人 pending"],
  UserCircleGear: ["people", "账号设置 个人偏好 settings"],
  UserCircleMinus: ["people", "移出成员 删除账号 remove"],
  UserCirclePlus: ["people", "添加成员 新建账号 邀请 add"],
  UserFocus: ["people", "人脸识别 对准人 取景 识别 recognition"],
  UserGear: ["people", "用户设置 账号管理 偏好 settings"],
  UserList: ["people", "通讯录 成员名单 用户列表 contacts"],
  UserRectangle: ["people", "头像卡 证件照 用户卡 profile"],
  UserSound: ["people", "说话的人 语音 发言 旁白 voice"],
  UserSwitch: ["people", "切换账号 换人 切换用户 switch"],
  UsersThree: ["people", "三个人 小组 团队 群体 group"],
  UsersFour: ["people", "四个人 部门 社群 一群人 community"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "baby": "Baby",
  "detective": "Detective",
  "eyes": "Eyes",
  "gender-female": "GenderFemale",
  "gender-intersex": "GenderIntersex",
  "gender-male": "GenderMale",
  "gender-neuter": "GenderNeuter",
  "gender-nonbinary": "GenderNonbinary",
  "gender-transgender": "GenderTransgender",
  "hand-arrow-down": "HandArrowDown",
  "hand-arrow-up": "HandArrowUp",
  "hand-coins": "HandCoins",
  "hand-deposit": "HandDeposit",
  "hand-eye": "HandEye",
  "hand-fist": "HandFist",
  "hand-heart": "HandHeart",
  "hand-peace": "HandPeace",
  "hand-swipe-left": "HandSwipeLeft",
  "hand-swipe-right": "HandSwipeRight",
  "hand-tap": "HandTap",
  "hand-withdraw": "HandWithdraw",
  "handshake": "Handshake",
  "hands-praying": "HandsPraying",
  "identification-badge": "IdBadge",
  "intersect-three": "IntersectThree",
  "person-simple-circle": "PersonCircle",
  "student": "Student",
  "user-circle-check": "UserCircleCheck",
  "user-circle-dashed": "UserCircleDashed",
  "user-circle-gear": "UserCircleGear",
  "user-circle-minus": "UserCircleMinus",
  "user-circle-plus": "UserCirclePlus",
  "user-focus": "UserFocus",
  "user-gear": "UserGear",
  "user-list": "UserList",
  "user-rectangle": "UserRectangle",
  "user-sound": "UserSound",
  "user-switch": "UserSwitch",
  "users-four": "UsersFour",
  "users-three": "UsersThree",
  "video": "MonitorPlay",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：头、性别符号的圈、硬币、维恩图、小齿轮、墨镜的镜片
export const ROUND = ["Baby","Detective","Eyes","GenderFemale","GenderMale","GenderNeuter","GenderNonbinary","GenderIntersex","GenderTransgender",
  "HandCoins","IdBadge","IntersectThree","PersonCircle","Student","UserCircleCheck","UserCircleDashed","UserCircleGear",
  "UserCircleMinus","UserCirclePlus","UserFocus","UserGear","UserList","UserRectangle","UserSound","UserSwitch","UsersThree","UsersFour"];
