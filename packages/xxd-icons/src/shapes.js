// 画图标用的零件和共用形状。核心图标（nodes.js）和补画的每一批（sets/*.js）都从这里取，
// 同一个形状只画一次：文件的纸、文件夹、日历、人、笔画字母……新的共用形状加在最后。
export const STAR_PATH = "m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z";

export const path = (d, attrs = {}) => ["path", { d, ...attrs }];
export const rect = (x, y, width, height) => ["rect", { x, y, width, height }];
export const circle = (cx, cy, r) => ["circle", { cx, cy, r }];
export const draw = (...parts) => parts.map(part => typeof part === "string" ? path(part) : part);
// 文件：右上角一个方角的折角（不是光秃秃的方块，和 Square、Tablet 分得开）
export const page = path("M5 3.5h9.5L19 8v12.5H5ZM14.5 3.5V8H19");
export const frame = rect(3.5, 3.5, 17, 17);
export const folder = path("M3.5 19.5v-15h6L12 7h8.5v12.5Z");
export const folderBack = path("M3.5 9.5v-5h6l2.5 2.5h8.5v2.5");
export const photo = [frame, circle(16.5, 7.5, 1.5), path("m3.5 16.5 6-6 11 10")];
export const modules = [rect(4.5, 4.5, 6, 6), rect(13.5, 4.5, 6, 6), rect(4.5, 13.5, 6, 6), path("M16.5 13.5v6m-3-3h6")];
export const sliders = draw("M4 7h8m4 0h4M4 17h3m4 0h9", "M12 4v6m-5 4v6");
export const person = [circle(12, 7.5, 3.5), path("M5 20v-3a7 7 0 0 1 14 0v3")];
export const envelope = [rect(3.5, 5, 17, 14), path("m3.5 5 8.5 7 8.5-7")];
export const shield = path("M12 3 4.5 6v6c0 4 3 7 7.5 9 4.5-2 7.5-5 7.5-9V6Z");
export const check = path("m6 12 4 4 8-8");
export const clock = [circle(12, 12, 8.5), path("M12 7v5l3.5 2")];
export const book = draw("M12 5.5C9 3.5 6 3.5 3.5 4v15c3-.5 5.5-.5 8.5 1.5 3-2 5.5-2 8.5-1.5V4c-2.5-.5-5.5-.5-8.5 1.5Z", "M12 5.5v15");
export const plus = path("M12 5v14M5 12h14");
export const spark = path("m12 3 1.75 7.25L21 12l-7.25 1.75L12 21l-1.75-7.25L3 12l7.25-1.75Z");
export const star = path(STAR_PATH);
export const trash = draw("M4 6.5h16M9 6.5V3.5h6v3", "M6 6.5v14h12v-14", "M10 10v7m4-7v7");
export const fileText = draw(page, "M8.5 8.5h7M8.5 12h7M8.5 15.5H13");

// 扩充用的共用形状（2026-10）
export const bubble = path("M3.5 4h17v13H9l-5.5 4Z");
export const octagon = path("m8.5 3.5-5 5v7l5 5h7l5-5v-7l-5-5Z");
export const cal = draw(rect(3.5, 5, 17, 15.5), "M3.5 10h17M8 3v4m8-4v4");
export const cloud = path("M6 17.5a3.5 3.5 0 0 1-1-7 7 7 0 0 1 13.5-2 4.5 4.5 0 0 1-.5 9Z");
export const cloudHigh = path("M6 15a3.5 3.5 0 0 1-1-7 7 7 0 0 1 13.5-2 4.5 4.5 0 0 1-.5 9Z");
export const disc = circle(12, 12, 8.5);
export const battery = draw(rect(2.5, 7, 17, 10), "M22 10.5v3");
export const speaker = path("M3.5 9H7l5-5v16l-5-5H3.5Z");
export const corners = path("M8 3.5H3.5V8M16 3.5h4.5V8M3.5 16v4.5H8M16 20.5h4.5V16");
export const userSmall = draw(circle(9, 7, 3.5), "M3.5 20v-3a5.5 5.5 0 0 1 11 0v3");
export const thumb = (up) => up ? draw("M7 10v10.5H3.5V10Z", "M7 10 11 3.5h1.5V9h7l-2 11.5H7") : draw("M7 14V3.5H3.5V14Z", "M7 14l4 6.5h1.5V15h7l-2-11.5H7");
export const phone = path("M5 3.5h4l2 5-2.5 1.5a11 11 0 0 0 5.5 5.5l1.5-2.5 5 2v4a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2Z");
export const monitor = draw(rect(3, 4, 18, 12.5), "M12 16.5v4M8 20.5h8");
export const mic = draw("M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0Z", "M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v3.5M8.5 20.5h7");
// Wi-Fi：三道同心的弧，圆心就是下面那个点（电波从点上发出去），间距 4、左右各 50°
export const wifi = draw("M2.81 10.79A12 12 0 0 1 21.19 10.79", "M5.87 13.36A8 8 0 0 1 18.13 13.36", "M8.94 15.93A4 4 0 0 1 15.06 15.93", "M12 18.5h.01");
export const fmt = (n) => String(Math.round(n * 100) / 100);
// 齿轮：直边齿，8 个；数值在模块载入时算好
export const gear = (() => {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const c = (i / 8) * Math.PI * 2;
    for (const [r, d] of [[6.6, -0.3], [9, -0.17], [9, 0.17], [6.6, 0.3]]) pts.push(`${fmt(12 + r * Math.cos(c + d))} ${fmt(12 + r * Math.sin(c + d))}`);
  }
  return path(`M${pts.join("L")}Z`);
})();

// 2026-12 对标 Phosphor 时加的（office 起）
// 描边字：大写字母、数字和 # +。字高 6（字顶 0、中线 3、字底 6），一般宽 3；只用绝对坐标的 M L H V Z，横竖的端点都在半像素上。
// 斜接角遇到锐角会冒尖：M、W、1 在尖角处留一小段平的；S 切了角，免得和 5 一样。
export const GLYPHS = {
  A: [3, "M0 6 1.5 0 3 6M.5 4H2.5"], B: [3, "M0 0H2L3 1V2L2 3 3 4V5L2 6H0ZM0 3H2"], C: [3, "M3 0H0V6H3"],
  D: [3, "M0 0H2L3 1V5L2 6H0Z"], E: [3, "M3 0H0V6H3M0 3H2.5"], F: [3, "M3 0H0V6M0 3H2.5"], G: [3, "M3 0H0V6H3V3H1.5"],
  H: [3, "M0 0V6M3 0V6M0 3H3"], I: [2, "M0 0H2M1 0V6M0 6H2"], J: [3, "M3 0V6H0V4"], K: [3, "M0 0V6M3 0 0 3 3 6"],
  L: [2.5, "M0 0V6H2.5"], M: [4, "M0 6V0H.5L2 3 3.5 0H4V6"], N: [3, "M0 6V0L3 6V0"], O: [3, "M0 0H3V6H0Z"], P: [3, "M0 6V0H3V3H0"],
  Q: [3, "M0 0H3V6H0ZM1.5 4.5 3 6"], R: [3, "M0 6V0H3V3H0M1.5 3 3 6"], S: [3, "M3 0H1L0 1V2L1 3H2L3 4V5L2 6H0"], T: [3, "M0 0H3M1.5 0V6"],
  U: [3, "M0 0V6H3V0"], V: [3, "M0 0 1.5 6 3 0"], W: [4, "M0 0V6H.5L2 3 3.5 6H4V0"], X: [3, "M0 0 3 6M3 0 0 6"],
  Y: [3, "M0 0 1.5 3 3 0M1.5 3V6"], Z: [3, "M0 0H3L0 6H3"],
  0: [3, "M0 0H3V6H0ZM3 0 0 6"], 1: [3, "M0 1 1 0H1.5V6M0 6H3"], 2: [3, "M0 0H3V3H0V6H3"], 3: [3, "M0 0H3V6H0M1 3H3"],
  4: [3, "M0 0V3.5H3M3 0V6"], 5: [3, "M3 0H0V3H2L3 4V5L2 6H0"], 6: [3, "M3 0H0V6H3V3H0"], 7: [3, "M0 0H3L1 6"],
  8: [3, "M0 0H3V6H0ZM0 3H3"], 9: [3, "M3 3H0V0H3V6H0"],
  "#": [4.5, "M1.5 0 1 6M4 0 3.5 6M0 1.5H4.5M0 4.5H4.5"], "+": [3, "M0 3H3M1.5 1.5V4.5"],
};
export const LETTER_GAP = 2.5;
// 把只用绝对坐标的字形平移到 (dx, dy)
export const shift = (d, dx, dy) => {
  let cmd = "";
  let i = 0;
  return d.replace(/[MLHVZ]|\d*\.?\d+/g, (t) => {
    if (/[A-Z]/.test(t)) {
      cmd = t;
      i = 0;
      return t;
    }
    const isY = cmd === "V" || (cmd !== "H" && i++ % 2 === 1);
    return fmt(Number(t) + (isY ? dy : dx));
  });
};
// 一行字，水平居中在 12，字顶在 top
export const lettering = (text, top) => {
  const glyphs = [...text].map((c) => GLYPHS[c]);
  const width = glyphs.reduce((sum, [w]) => sum + w, 0) + LETTER_GAP * (glyphs.length - 1);
  let x = Math.round((12 - width / 2) * 2) / 2;
  return path(glyphs.map(([w, d]) => {
    const placed = shift(d, x, top);
    x += w + LETTER_GAP;
    return placed;
  }).join(""));
};
// 一行字，自己定字距：字多了就收紧，免得挤出纸面或框外
export const letteringGap = (text, top, gap) => {
  const glyphs = [...text].map((c) => GLYPHS[c]);
  const width = glyphs.reduce((sum, [w]) => sum + w, 0) + gap * (glyphs.length - 1);
  let x = Math.round((12 - width / 2) * 2) / 2;
  return path(glyphs.map(([w, d]) => {
    const placed = shift(d, x, top);
    x += w + gap;
    return placed;
  }).join(""));
};
// 带格式名的文件：纸的上半截（折角照旧），下面一行字（14.5–20.5）
export const pageTop = path("M5 11V3.5h9.5L19 8v3M14.5 3.5V8H19");
export const fileType = (text) => [pageTop, lettering(text, 14.5)];
// 小星星：STAR_PATH 按比例缩到 (cx, cy)
export const STAR_POINTS = [[12, 3], [14.8, 8.8], [21.2, 9.7], [16.6, 14.2], [17.7, 20.5], [12, 17.5], [6.3, 20.5], [7.4, 14.2], [2.8, 9.7], [9.2, 8.8]];
export const smallStar = (cx, cy, k) => path(`M${STAR_POINTS.map(([x, y]) => `${fmt(cx + (x - 12) * k)} ${fmt(cy + (y - 12.2) * k)}`).join("L")}Z`);
export const pin = draw("M8 3.5h8v6l3 3v2H5v-2l3-3Z", "M12 14.5v6");
export const archiveBox = [rect(3, 3.5, 18, 5), rect(5, 8.5, 14, 12)];
export const traySlot = path("M3.5 13H8l1.5 2.5h5L16 13h4.5");
export const tray = draw("M5 8.5 3.5 13v7.5h17V13L19 8.5", traySlot);
export const briefcase = draw("M8.5 7V3.5h7V7", rect(3.5, 7, 17, 13.5), "M3.5 11.5h17");
export const trolley = draw("M3.5 4h3v12.5h14", circle(9.5, 19, 2), circle(17.5, 19, 2));

// 2026-12 返工时收进来的零件：至少两批各自画过一份，收完各批从这里取（只往下加，不改上面的，别的批还在用旧的）
// 停用：划掉的那一道（MicOff / WifiOff 起）
export const slash = path("m3 3 18 18");
// 另一条对角线的斜线：图形自己的笔画顺着左上到右下时用这一条（PhoneOff / PinOff）
export const slashBack = path("m21 3-18 18");
// 右下角的小叉：修饰符统一画在 14–22 的范围里（MailX / PackageX 起）
export const crossAt = (x, y, k = 5) => path(`m${x} ${y} ${k} ${k}m0-${k}-${k} ${k}`);
export const hexagon = path("m12 2.5 8.5 5v9l-8.5 5-8.5-5v-9Z");
// 圆（水滴）气泡：尾巴在左下，变体在它上面加笔画
// 圆的对话气泡：尾巴照方气泡 bubble 的画法，外沿是一条竖线（从圆的左下往下），里沿 45° 斜着回到圆上
export const roundBubble = path("M4.5 16v4.5l2.01-2.01A8.5 8.5 0 1 0 4.5 16Z");
// 听筒缩到左下角（phone 按 0.68 缩），右上 13–22 让给修饰符
export const handset = path("M4.5 9.5H7l1.5 3.5-2 1a7.5 7.5 0 0 0 4 4l1-2 3.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5A11.5 11.5 0 0 1 3 11a1.5 1.5 0 0 1 1.5-1.5Z");
// 牌子里的数字：和 GLYPHS 同一套笔画，重画在 5 × 9 的格子里（圈的直径一半多一点；GLYPHS 是 6 高，
// 乘 1.5 会把横竖的端点甩到四分之一像素上）。
// 3 的右边收口带斜角（照 S 的切角），4 用开口的斜笔：直角的 3 像「彐」，闭口的 4 像注音「ㄣ」。
export const DIGITS9 = {
  Zero: "M0 0H5V9H0ZM3.5 3 1.5 6", One: "M0 1.5 1.5 0H2.5V9M0 9H5", Two: "M0 0H5V4.5H0V9H5",
  Three: "M0 0H3.5L5 1.5V3.5L3.5 4.5H1.5M3.5 4.5L5 6V7.5L3.5 9H0", Four: "M3.5 0 0 6H5M3.5 0V9",
  Five: "M5 0H0V4.5H3.5L5 6V7.5L3.5 9H0", Six: "M5 0H0V9H5V4.5H0", Seven: "M0 0H5L1.5 9",
  Eight: "M0 0H5V9H0ZM0 4.5H5", Nine: "M5 4.5H0V0H5V9H0",
};
// 放大整数倍（只有整数倍，横竖的端点才还在半像素上）再摆到正中间
export const digit9 = (d, k) => {
  let cmd = "";
  let i = 0;
  return path(d.replace(/[MLHVZ]|\d*\.?\d+/g, (t) => {
    if (/[A-Z]/.test(t)) {
      cmd = t;
      i = 0;
      return t;
    }
    const isY = cmd === "V" || (cmd !== "H" && i++ % 2 === 1);
    return fmt(Number(t) * k + (isY ? 12 - 4.5 * k : 12 - 2.5 * k));
  }));
};

// 2026-12-12 重画成自己的画法时收进来的零件（nodes.js 和各批共用）
// 标题的 H：照描边字母的 H（窄、高），右边放 DIGITS9 的数字，字底和 H 的底对齐
export const headingH = "M3.5 3.5v17M11.5 3.5v17M3.5 12h8";
export const headingDigit = (name) => shift(DIGITS9[name], 15.5, 11.5);
// 蓝牙：符文窄一些（8 宽、16 高），两条交叉线和上下两个尖都是斜接的直角
export const bluetooth = path("M8 8.5l8 7-4 4.5V4l4 4.5-8 7");
// 温度计：方头的管子（4 宽），只有下面的玻璃泡是圆的；cx 是管子的中线
export const thermo = (cx) => path(`M${fmt(cx - 2)} 14.5v-11h4v11a3.606 3.606 0 1 1-4 0Z`);
// 全屏的四角：放大是贴着四角的直角（尖在 4、腿长 5），缩小是它的镜像（尖在 9、腿伸到 4）；
// ArrowsOut / ArrowsIn 在这两个上加四根斜杆（4 到 9，两个共用，只是箭头在哪一头不同）
export const cornersOut = "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5";
export const cornersIn = "M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5";
export const cornerShafts = "M4 4l5 5M20 4l-5 5M20 20l-5-5M4 20l5-5";
