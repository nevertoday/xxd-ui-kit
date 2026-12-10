// 对标 Phosphor：commerce 前一半（商业）。ICON-PLAN P4。画法见 docs/maintainers/ICON-DRAWING.md，格式照 office.js。
// 这一批是货币符号、吃喝、穿戴、工地和几样家什：笔画少、形状大，16px 下也认得出。
import { circle, disc, draw, frame, path, rect } from "../shapes.js";

// 碗：一条口沿加半个圆的碗肚。bowl-food / bowl-steam 共用
const bowl = "M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z";
// 蛋：上尖下圆的蛋形。egg / egg-crack 共用
const egg = "M12 3.5c-3.5 0-6.5 5-6.5 9.5a6.5 6.5 0 0 0 13 0c0-4.5-3-9.5-6.5-9.5Z";
// 香烟：一根横着的烟身加滤嘴那道线。cigarette / cigarette-slash 共用
const cig = ["M2.5 13.5h16v4h-16Z", "M6.5 13.5v4"];
// 货币符号的两道横杠：字母靠它们才读成钱，不是单个英文字母（ICON-DRAWING「16px 下不能像单个字母」）
const bars = (y1, y2, x = 6.5, w = 11) => `M${x} ${y1}h${w}M${x} ${y2}h${w}`;

export const NODES = {
  // 吃的喝的
  Avocado: [path("M12 3.5c-3 0-4.5 3-4.5 5.5 0 2-2 3-2 5.5a6.5 6.5 0 0 0 13 0c0-2.5-2-3.5-2-5.5 0-2.5-1.5-5.5-4.5-5.5Z"), circle(12, 14.5, 3.5)],
  Carrot: draw("M13 6 17.5 10.5 3.5 20.5Z", "M14 6.5 15.5 3M16.5 8.5 20.5 6.5"),
  CoffeeBean: draw("M12 4.5c4 0 7 3.5 7 7.5s-3 7.5-7 7.5-7-3.5-7-7.5 3-7.5 7-7.5Z", "M12 4.5c-2 3.5-2 4 0 7.5s2 4 0 7.5"),
  Egg: draw(egg),
  EggCrack: draw(egg, "M5.8 12.5 8 11l2 2.5 2-2.5 2 2.5 2.2-1.5"),
  Bread: draw("M4 12.5a8 8 0 0 1 16 0v7H4Z", "m9 9.5 1.5 2.5M13.5 9l1.5 2.5"),
  Cheese: draw("M3.5 11 12.5 7l8 4v6h-17Z", "M7 14h.01M12 13.5h.01M16.5 14.5h.01"),
  BowlFood: draw(bowl, "M6 11.5a6 6 0 0 1 12 0"),
  BowlSteam: draw(bowl, "M9.5 8.5c1-1.5-1-2.5 0-4M14.5 8.5c1-1.5-1-2.5 0-4"),
  BeerBottle: draw("M10 3.5h4v4l2 3v10H8V10.5l2-3Z", "M8 13.5h8M8 17h8"),
  BeerStein: draw("M5.5 8.5h9v12h-9Z", "M14.5 11.5h3a2.5 2.5 0 0 1 0 5h-3", "M5.5 12h9"),
  Brandy: draw("M8.5 4.5h7c1.5 2.5 2 4 2 6a5.5 5.5 0 0 1-11 0c0-2 .5-3.5 2-6Z", "M12 16v2.5M8.5 18.5h7"),
  Cheers: draw("M2.5 6.5 9 8.5 7.5 14ZM7.5 14 9.5 19.5M7 20.5 11.5 18.5", "M21.5 6.5 15 8.5l1.5 5.5ZM16.5 14 14.5 19.5M17 20.5 12.5 18.5"),
  // 牛：头 + 两只耳朵 + 两只角 + 眼睛和鼻孔（没有角就只是个带耳朵的桶）
  Cow: draw("M6.5 8.5h11v4.5a5.5 5.5 0 0 1-11 0Z", "M6.5 10 3 8.5v4ZM17.5 10 21 8.5v4Z", "M8.5 8.5V7a2.5 2.5 0 0 0-2.5-2.5M15.5 8.5V7a2.5 2.5 0 0 1 2.5-2.5", "M9.5 11h.01M14.5 11h.01", "M10.5 15.5h3"),
  // 穿的戴的
  Backpack: [path("M5.5 20.5v-8a6.5 6.5 0 0 1 13 0v8Z"), path("M5.5 14.5h13"), rect(9, 16.5, 6, 4)],
  BaseballCap: draw("M6.5 15.5a5.5 5.5 0 0 1 11 0", "M6.5 15.5h11l3.5 2.5H6.5Z"),
  Beanie: [path("M6 15.5a6 6 0 0 1 12 0"), rect(6, 15.5, 12, 3), path("M12 8h.01")],
  CowboyHat: draw("M7.5 16.5V8.5a4.5 4.5 0 0 1 9 0v8", "M2.5 14c2.5 2.5 5 3.5 9.5 3.5s7-1 9.5-3.5"),
  ChefHat: [path("M7 14a4 4 0 0 1 1-7.5 4.5 4.5 0 0 1 8 0 4 4 0 0 1 1 7.5Z"), rect(7, 14, 10, 4.5)],
  Belt: [path("M2.5 9h19v6h-19Z"), rect(9, 7.5, 5, 9), path("M17.5 12h.01M19.5 12h.01")],
  Boot: draw("M8 3.5h4.5v8l5.5 2.5v4.5H8Z", "M8 16.5h10M8 6.5h4.5"),
  Dress: draw("M9.5 5.5 5 20.5h14L14.5 5.5 12 8.5Z", "M7.5 13h9"),
  CoatHanger: draw("M12 8V5.5a2 2 0 0 1 2 2", "M12 8 3.5 15.5h17Z"),
  // 买和付
  Basket: draw("M4 10.5h16l-2 10H6Z", "M8 10.5a4 4 0 0 1 8 0", "M9.5 13.5v4.5M14.5 13.5v4.5"),
  // 收银机：抬起来的屏 + 机身 + 下面弹出的钱箱（带把手）
  CashRegister: [rect(6, 4, 8.5, 5.5), path("M10 9.5v2"), rect(3.5, 11.5, 17, 9), path("M3.5 16h17M9.5 18.5h5")],
  // 钱：铜钱（圆钱方孔），和立起来的那一枚共用方孔的样子
  Coin: [circle(12, 12, 8.5), rect(9.5, 9.5, 5, 5)],
  CoinVertical: [path("M12 3.5c2.5 0 4.5 3.8 4.5 8.5s-2 8.5-4.5 8.5-4.5-3.8-4.5-8.5 2-8.5 4.5-8.5Z"), rect(10.5, 10.5, 3, 3)],
  ContactlessPayment: draw("M7 4.5a9 9 0 0 1 0 15", "M11.5 7a6 6 0 0 1 0 10", "M16 9.5a3 3 0 0 1 0 5"),
  // 货币符号：字母的笔画照 shapes.js 的描边字（直线方角、切角代替圆弧），放大到 13 高
  CurrencyBtc: draw("M9.5 18.5V5.5h4l2 2v2l-2 2h-4", "M9.5 11.5h4.5l2 2v2.5l-2 2.5H9.5", "M11.5 3.5v2M13.5 3.5v2M11.5 18.5v2M13.5 18.5v2"),
  CurrencyYen: draw("M7.5 5.5 12 11.5 16.5 5.5M12 11.5V19.5", bars(13.5, 16.5, 7.5, 9)),
  CurrencyDollar: draw("M16 7.5H10.5a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 1 0 5H8", "M12 4.5v15"),
  // 以太坊：裸着的 Ξ 是「三」，斜过来写是「彡」，所以和坚戈一样放进一枚硬币里，中间一横短一截（菱形是品牌，不画）
  CurrencyEth: [disc, path("M8 7h8M9.5 12h5M8 17h8")],
  CurrencyEur: draw("M16.5 7.5a6 6 0 1 0 0 9", bars(10.5, 14, 6.5, 8.5)),
  CurrencyGbp: draw("M16.5 7.5a3.75 3.75 0 0 0-6.5 2.5v8.5h7", "M7.5 13.5h7"),
  CurrencyInr: draw("M8 6h8M8 9.5h8", "M8 13h2.5a3.5 3.5 0 0 0 0-7M8 13l6.5 6"),
  CurrencyKrw: draw("M7 5.5 9.5 18.5h.5L12 10l2 8.5h.5L17 5.5", bars(11, 14)),
  // 坚戈：裸着的 ₸ 就是「〒」「干」，同样放进硬币里
  CurrencyKzt: [disc, path("M8.5 8.5h7M8.5 11.5h7M12 11.5v5")],
  CurrencyNgn: draw("M9 19V5.5l6 13.5V5.5", bars(10.5, 14)),
  CurrencyRub: draw("M10 19.5V5.5h3.5a3.5 3.5 0 0 1 0 7H10", "M7 15.5h7"),
  // 工地和机器
  Barn: draw("M3.5 20.5v-7l2-3 6.5-3.5 6.5 3.5 2 3v7Z", "M9.5 20.5v-6h5v6"),
  Bulldozer: [path("M2.5 11h3v9.5h-3Z"), path("M5.5 16h2.5v-4.5h4V8h4.5l2 3.5V16"), rect(8, 16, 12.5, 4.5)],
  Crane: draw("M6.5 20.5V4.5h11", "M17.5 4.5v5m-1.5 0h3", "M3.5 20.5h6", "m6.5 9.5 5-5"),
  CraneTower: draw("M12 20.5V7.5M8.5 20.5h7", "M3.5 7.5h17", "m5 7.5 7-3.5 7 3.5", "M16.5 7.5v4.5m-1.5 0h3"),
  CarBattery: [rect(3.5, 8, 17, 10.5), path("M6.5 8V6h3v2M14.5 8V6h3v2"), path("M6 13h4m-2-2v4M14 13h4")],
  Fan: [circle(12, 9.5, 6.5), path("M12 9.5V4a5.5 5.5 0 0 1 5.5 5.5ZM12 9.5V15a5.5 5.5 0 0 1-5.5-5.5Z"), path("M12 16v3M8.5 20.5h7")],
  Axe: draw("M11.5 3.5a7 7 0 0 1 9 9l-3 3-9-9Z", "m13 11-9 9"),
  // 家什
  // 书桌：斜着看的桌面（平着画是一条横线加两竖，16px 下读成「耳」「TE」）+ 左前腿、右后腿、右边一组抽屉
  Desk: [path("M2.5 11 7 7.5H21.5L17 11Z"), path("M2.5 11v9.5M21.5 7.5v9.5"), rect(11, 11, 6, 9.5), path("M11 15.5h6")],
  // 抽屉柜：两个抽屉加四条腿（三条隔板的柜子是「目」）
  Dresser: [rect(4, 4.5, 16, 13), path("M4 11h16"), path("M12 8h.01M12 14h.01"), path("M7 17.5v3M17 17.5v3")],
  Blueprint: [frame, path("M3.5 9.5h6V3.5"), path("M14.5 20.5v-6h6")],
  // 其他
  Balloon: [circle(12, 9.5, 6.5), path("M12 16v1.5c-1.5 1-1.5 3 0 3.5")],
  BabyCarriage: [path("M5 11.5h14a7 7 0 0 1-14 0Z"), path("M12 11.5V4.5a7 7 0 0 1 7 7"), path("m5 11.5-2-4.5"), circle(8.5, 20.5, 1.5), circle(15.5, 20.5, 1.5)],
  Cigarette: draw(...cig, "M19 11c2-1.5-1-3 1-4.5"),
  CigaretteOff: draw(...cig, "m3 3 18 18"),
  Copyright: [circle(12, 12, 8.5), path("M16 8.5H8.5V15.5H16")],
  Copyleft: [circle(12, 12, 8.5), path("M8.5 8.5H16V15.5H8.5")],
};

// 分类（meta.js 里 ICON_GROUPS 的 id）和中文关键词
export const META = {
  Avocado: ["nature", "牛油果 鳄梨 水果 食物 avocado"],
  Carrot: ["nature", "胡萝卜 蔬菜 菜 食物 carrot"],
  CoffeeBean: ["nature", "咖啡豆 豆子 烘焙 coffee bean"],
  Egg: ["nature", "蛋 鸡蛋 食材 egg"],
  EggCrack: ["nature", "破壳 裂开的蛋 孵化 crack hatch"],
  Bread: ["commerce", "面包 烘焙 主食 bakery bread"],
  Cheese: ["commerce", "奶酪 芝士 乳制品 cheese"],
  BowlFood: ["commerce", "一碗饭 盖饭 吃饭 餐厅 bowl food"],
  BowlSteam: ["commerce", "热汤 冒热气的碗 现做 热食 steam"],
  BeerBottle: ["commerce", "啤酒瓶 酒水 饮料 beer bottle"],
  BeerStein: ["commerce", "啤酒杯 扎啤 酒吧 beer mug"],
  Brandy: ["commerce", "白兰地 洋酒 高脚杯 brandy whiskey"],
  Cheers: ["commerce", "干杯 碰杯 庆祝 聚会 cheers toast"],
  Cow: ["nature", "牛 奶牛 牲畜 牧场 cow cattle"],
  Backpack: ["commerce", "背包 书包 双肩包 backpack"],
  BaseballCap: ["commerce", "棒球帽 鸭舌帽 帽子 cap"],
  Beanie: ["commerce", "毛线帽 针织帽 冬天 帽子 beanie"],
  CowboyHat: ["commerce", "牛仔帽 宽檐帽 帽子 cowboy hat"],
  ChefHat: ["commerce", "厨师帽 厨房 下厨 菜谱 chef"],
  Belt: ["commerce", "腰带 皮带 扣子 belt"],
  Boot: ["commerce", "靴子 登山鞋 鞋 boot"],
  Dress: ["commerce", "连衣裙 裙子 女装 衣服 dress"],
  CoatHanger: ["commerce", "衣架 挂衣服 衣柜 hanger"],
  Basket: ["commerce", "购物篮 菜篮 提篮 basket"],
  CashRegister: ["commerce", "收银机 收银台 结账 门店 pos"],
  Coin: ["commerce", "硬币 铜钱 一枚钱 零钱 coin"],
  CoinVertical: ["commerce", "立着的硬币 一枚 钱币 coin"],
  ContactlessPayment: ["commerce", "刷卡 碰一下 近场支付 nfc 闪付"],
  CurrencyBtc: ["commerce", "比特币 加密货币 BTC bitcoin"],
  CurrencyYen: ["commerce", "人民币 日元 元 ¥ 钱 yuan yen"],
  CurrencyDollar: ["commerce", "美元 美金 $ 钱 dollar usd"],
  CurrencyEth: ["commerce", "以太币 加密货币 ETH ether"],
  CurrencyEur: ["commerce", "欧元 € 钱 euro"],
  CurrencyGbp: ["commerce", "英镑 £ 钱 pound sterling"],
  CurrencyInr: ["commerce", "印度卢比 ₹ 钱 rupee"],
  CurrencyKrw: ["commerce", "韩元 ₩ 钱 won"],
  CurrencyKzt: ["commerce", "坚戈 哈萨克斯坦 ₸ 钱 tenge"],
  CurrencyNgn: ["commerce", "奈拉 尼日利亚 ₦ 钱 naira"],
  CurrencyRub: ["commerce", "卢布 俄罗斯 ₽ 钱 ruble"],
  Barn: ["places", "谷仓 农场 牲口棚 农业 barn farm"],
  Bulldozer: ["places", "推土机 工程车 施工 工地 bulldozer"],
  Crane: ["places", "吊车 起重机 吊钩 施工 crane"],
  CraneTower: ["places", "塔吊 塔式起重机 工地 建设 tower crane"],
  CarBattery: ["devices", "汽车电瓶 蓄电池 正负极 充电 car battery"],
  Fan: ["devices", "风扇 电扇 吹风 降温 fan"],
  Axe: ["dev", "斧头 砍 伐木 工具 axe"],
  Desk: ["misc", "书桌 办公桌 工位 家具 desk"],
  Dresser: ["misc", "抽屉柜 衣柜 收纳 家具 dresser"],
  Blueprint: ["layout", "图纸 平面图 户型图 施工图 blueprint"],
  Balloon: ["misc", "气球 生日 派对 庆祝 balloon"],
  BabyCarriage: ["misc", "婴儿车 推车 宝宝 母婴 stroller"],
  Cigarette: ["misc", "香烟 吸烟 烟 cigarette smoking"],
  CigaretteOff: ["misc", "禁止吸烟 无烟 戒烟 no smoking"],
  Copyright: ["media", "版权 著作权 © copyright"],
  Copyleft: ["media", "copyleft 反版权 自由授权 🄯"],
};

// Phosphor 名字 → 我们的图标（ICON-PLAN I4，按画出来的样子对）
export const PHOSPHOR = {
  "avocado": "Avocado",
  "axe": "Axe",
  "baby-carriage": "BabyCarriage",
  "backpack": "Backpack",
  // 带提手的购物袋，我们的 ShoppingBag 就是这个样子
  "bag": "ShoppingBag",
  "bag-simple": "ShoppingBag",
  "balloon": "Balloon",
  "barn": "Barn",
  "baseball-cap": "BaseballCap",
  "basket": "Basket",
  "beanie": "Beanie",
  "beer-bottle": "BeerBottle",
  "beer-stein": "BeerStein",
  "belt": "Belt",
  "blueprint": "Blueprint",
  "boot": "Boot",
  "bowl-food": "BowlFood",
  "bowl-steam": "BowlSteam",
  "brandy": "Brandy",
  "bread": "Bread",
  // 一栋带窗户和门的楼、一组写字楼：核心图标 Building / Building2 画的就是这两样
  "building-apartment": "Building",
  "building-office": "Building2",
  "bulldozer": "Bulldozer",
  "car-battery": "CarBattery",
  "carrot": "Carrot",
  "cash-register": "CashRegister",
  "cheers": "Cheers",
  "cheese": "Cheese",
  "chef-hat": "ChefHat",
  "cigarette": "Cigarette",
  "cigarette-slash": "CigaretteOff",
  "coat-hanger": "CoatHanger",
  "coffee-bean": "CoffeeBean",
  "coin": "Coin",
  "coin-vertical": "CoinVertical",
  "contactless-payment": "ContactlessPayment",
  "copyleft": "Copyleft",
  "copyright": "Copyright",
  "cow": "Cow",
  "cowboy-hat": "CowboyHat",
  "crane": "Crane",
  "crane-tower": "CraneTower",
  "currency-btc": "CurrencyBtc",
  // 人民币和日元是同一个 ¥
  "currency-cny": "CurrencyYen",
  "currency-jpy": "CurrencyYen",
  "currency-dollar": "CurrencyDollar",
  "currency-dollar-simple": "CurrencyDollar",
  "currency-eth": "CurrencyEth",
  "currency-eur": "CurrencyEur",
  "currency-gbp": "CurrencyGbp",
  "currency-inr": "CurrencyInr",
  "currency-krw": "CurrencyKrw",
  "currency-kzt": "CurrencyKzt",
  "currency-ngn": "CurrencyNgn",
  "currency-rub": "CurrencyRub",
  "desk": "Desk",
  "dress": "Dress",
  "dresser": "Dresser",
  "egg": "Egg",
  "egg-crack": "EggCrack",
  "fan": "Fan",
};

// 东西本身是圆的，允许画 <circle>（test/rules.test.mjs）：牛油果核、气球、婴儿车的轮子、铜钱（坚戈和以太币的符号也放在一枚硬币里）、风扇的网罩、版权的圈
export const ROUND = ["Avocado", "Balloon", "BabyCarriage", "Coin", "CurrencyEth", "CurrencyKzt", "Fan", "Copyright", "Copyleft"];
