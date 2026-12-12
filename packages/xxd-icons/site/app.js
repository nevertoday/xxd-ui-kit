// xxd-icons 演示站：搜索、选中看详情、复制。网格已经在页面里（scripts/site.mjs 生成），这里只管交互。
(() => {
  const $ = (id) => document.getElementById(id);
  const D = JSON.parse($("data").textContent);
  const S = D.s;
  const en = document.documentElement.lang === "en";
  const NS = "http://www.w3.org/2000/svg";
  const ATTRS = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"';
  const cells = new Map([...document.querySelectorAll("#groups .cell")].map((b) => [b.dataset.n, b]));
  const names = [...cells.keys()];
  // 每个图标原本的样子：格子里的图标复制后会临时换成勾，别的地方都从这里拿
  const shapes = new Map(names.map((n) => [n, cells.get(n).querySelector("svg").innerHTML]));
  const fmtN = (n) => (en ? n.toLocaleString("en-US") : String(n));
  const norm = (s) => s.toLowerCase().replace(/[-_\s]/g, "");
  const wordsOf = (v) => v.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 1023px)");

  // ── 搜索：每个词都要命中。一个词在名字、关键词、别名、Phosphor 名里取最好的一处：
  //    完全相同 > 开头相同 > 包含；同一档里名字 > 别名 / Phosphor 名 > 中文关键词；都不中再看分类
  const SCORE = { name: [100, 70, 40], alias: [90, 60, 30], phosphor: [90, 60, 30], keyword: [80, 50, 30] };
  const index = names.map((n, order) => {
    const [g, kw, al, ph] = D.i[n];
    const terms = (s, via) => s.split(" ").filter(Boolean).map((t, k) => ({ t, k, via, n: norm(t) }));
    return {
      n, order, g,
      terms: [...terms(n, "name"), ...terms(kw.toLowerCase(), "keyword"), ...terms(al, "alias"), ...terms(ph, "phosphor")],
      group: S.groupWords[g],
    };
  });
  function match(e, w) {
    const nw = norm(w);
    if (!nw) return null;
    let best = null;
    for (const x of e.terms) {
      const q = [x.n === nw, x.n.startsWith(nw), x.n.includes(nw)].indexOf(true);
      if (q < 0) continue;
      // 关键词排在前面的更像这个图标本来的意思：「删除」先出 Trash，再出 X（关闭 取消 删除）
      const score = SCORE[x.via][q] - (q === 0 && x.via === "keyword" ? Math.min(x.k, 8) : 0);
      if (!best || score > best.score) best = { score, via: x.via, term: x.t };
    }
    if (!best && e.group.includes(w)) best = { score: 10, via: "group", term: S.groups[e.g] };
    return best;
  }
  function search(words, g) {
    const hits = [];
    for (const e of index) {
      if (g && e.g !== g) continue;
      const m = words.map((w) => match(e, w));
      if (!m.every(Boolean)) continue;
      hits.push({ e, score: m.reduce((sum, x) => sum + x.score, 0), why: m.find((x) => x.via !== "name"), word: words[m.findIndex((x) => x.via !== "name")] });
    }
    return hits.sort((a, b) => b.score - a.score || a.e.order - b.e.order);
  }

  const q = $("q");
  const groupSel = $("group");
  const results = $("results");
  const groupsEl = $("groups");
  const count = $("count");
  const empty = $("empty");
  const hint = $("hint");
  const sections = [...document.querySelectorAll(".group")];

  // 不是按名字找到的，格子里多一行写命中的那个词，命中的那几个字加重
  function whyLine(term, word) {
    const line = document.createElement("span");
    line.className = "cell__why";
    const chars = [...term];
    const kept = chars.flatMap((ch, i) => (/[-_\s]/.test(ch) ? [] : [i]));
    const at = kept.map((i) => chars[i].toLowerCase()).join("").indexOf(norm(word));
    if (at < 0) {
      line.textContent = term;
      return line;
    }
    const from = kept[at];
    const to = kept[at + [...norm(word)].length - 1] + 1;
    const b = document.createElement("b");
    b.textContent = chars.slice(from, to).join("");
    line.append(chars.slice(0, from).join(""), b, chars.slice(to).join(""));
    return line;
  }
  function cellFor({ e, why, word }) {
    const c = cells.get(e.n).cloneNode(true);
    c.tabIndex = -1;
    c.removeAttribute("data-done");
    if (why) c.append(whyLine(why.term, word));
    return c;
  }

  function filter() {
    const v = q.value.trim();
    const words = wordsOf(v);
    const g = groupSel.value;
    hint.hidden = true;
    empty.hidden = true;
    if (!words.length) {
      results.hidden = true;
      results.replaceChildren();
      groupsEl.hidden = false;
      let shown = 0;
      for (const s of sections) {
        s.hidden = Boolean(g) && s.dataset.g !== g;
        if (!s.hidden) shown += s.querySelectorAll(".cell").length;
      }
      count.textContent = S.count.replace("{n}", fmtN(shown));
      roam();
      return;
    }
    const hits = search(words, g);
    results.replaceChildren(...hits.map(cellFor));
    markCurrent();
    groupsEl.hidden = true;
    results.hidden = hits.length === 0;
    count.textContent = S.count.replace("{n}", fmtN(hits.length));
    roam();
    if (!hits.length) {
      showEmpty(v);
      return;
    }
    // 按 Phosphor 的名字找过来的：说一句在这里叫什么
    if (words.length === 1 && words[0].includes("-")) {
      const e = hits[0].e;
      const p = D.i[e.n][3].split(" ").find((x) => x === words[0]);
      if (p && p !== e.n.toLowerCase()) {
        hint.innerHTML = S.phosphorHint.replace("{p}", `<b>${p}</b>`).replace("{n}", `<b>${e.n}</b>`);
        hint.hidden = false;
      }
    }
  }
  // 什么都没找到：说找的是什么，给几个能点的词，再给一个请我们画的 issue
  function showEmpty(v) {
    $("empty-title").textContent = S.emptyTitle.replace("{q}", v);
    const tries = [...new Set([nearMiss(v), ...S.tryWords])].filter((w) => w && w !== v.toLowerCase());
    chips($("empty-words"), $("empty-try"), tries.slice(0, 4), "", true);
    $("empty-issue").href = S.issue + encodeURIComponent(S.issueTitle.replace("{q}", v));
    empty.hidden = false;
  }
  // 打错的词：去掉结尾几个字后能找到的话，推荐那时命中的最短的词（「删出」→「删除」），按名字命中的就推荐那半截
  function nearMiss(v) {
    const chars = [...v.toLowerCase()];
    for (let n = chars.length - 1; n > 0; n--) {
      const p = chars.slice(0, n).join("").trim();
      if (p.length < (/^[ -~]*$/.test(p) ? 2 : 1)) break;
      const hits = search(wordsOf(p), "");
      if (!hits.length) continue;
      const terms = hits.map((h) => h.why?.term.toLowerCase() ?? p);
      return terms.reduce((a, b) => (b.length < a.length ? b : a));
    }
    return null;
  }
  let timer;
  q.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { filter(); syncURL(); }, 60);
  });
  groupSel.addEventListener("change", () => { filter(); syncURL(); });

  // ── 尺寸：格子里的图标盒子固定 32，只改缩放，换尺寸时格子里别的东西不动
  let size = 24;
  radios($("size"), (v) => {
    size = Number(v);
    document.documentElement.style.setProperty("--cell-scale", String(size / 32));
    renderCode();
  });

  // ── 选中一个图标
  let current = null;
  let format = "svg";
  const panel = $("panel");
  const stage = $("p-stage");
  const spec = $("p-spec");
  const path = $("p-path");
  const annotEl = $("p-annot");
  const cap = $("p-cap");
  const rulesEl = $("p-rules");

  function svgOf(name, px) {
    const inner = shapes.get(name).replace(/><\/(path|circle|rect|line|polyline|polygon|ellipse)>/g, "/>");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" ${ATTRS}>${inner}</svg>`;
  }
  function snippet() {
    const n = current;
    if (format === "svg") return svgOf(n, size);
    if (format === "html") return `<i data-xxd-icon="${n}"${size === 16 ? "" : ` data-size="${size}"`}></i>`;
    if (format === "react") return `<Icon name="${n}"${size === 16 ? "" : ` size={${size}}`} />`;
    return n;
  }
  const snippetLabel = () => [current, S.formats[format], format === "name" ? "" : `${size}px`].filter(Boolean).join(" · ");
  function renderCode() { $("p-code").textContent = snippet(); }
  function chips(el, row, words, cls, clickable) {
    el.replaceChildren(
      ...words.map((w) => {
        const c = document.createElement(clickable ? "button" : "span");
        if (clickable) { c.type = "button"; c.dataset.q = w; }
        c.className = `chip${cls}`;
        c.textContent = w;
        return c;
      }),
    );
    row.hidden = words.length === 0;
  }
  function markCurrent() {
    for (const b of document.querySelectorAll(".cell[aria-current]")) b.removeAttribute("aria-current");
    for (const b of document.querySelectorAll(`.cell[data-n="${current}"]`)) b.setAttribute("aria-current", "true");
  }
  function render() {
    const name = current;
    const [g, kw, al, ph, core] = D.i[name];
    const shape = shapes.get(name);
    $("p-name").textContent = name;
    $("p-group").textContent = S.groups[g];
    $("p-core").textContent = core ? S.inCore : S.inAll;
    spec.innerHTML = shape;
    path.innerHTML = shape;
    for (const s of $("p-sizes").querySelectorAll("svg")) s.innerHTML = shape;
    $("p-source").href = $("p-source").href.replace(/[^/]+\.svg$/, `${name}.svg`);
    chips($("p-kw"), $("p-kw-row"), kw.split(" ").filter(Boolean), "", true);
    chips($("p-alias"), $("p-alias-row"), al.split(" ").filter(Boolean), " chip--mono", false);
    chips($("p-ph"), $("p-ph-row"), ph.split(" ").filter(Boolean), " chip--mono", false);
    renderCode();
    markCurrent();
    annotate();
  }
  // quiet：按住方向键连着走、页面刚打开时，不放动画
  function select(name, { from = null, quiet = false, delay = 0 } = {}) {
    if (!cells.has(name) || name === current) return;
    current = name;
    render();
    syncURL();
    if (!quiet) play(steps.filter((s) => s !== "fly" || canFly(from)), { from, delay, fresh: true });
  }
  function openSheet() {
    panel.setAttribute("data-open", "");
    panel.focus({ preventScroll: true });
  }
  function closePanel() {
    if (!panel.hasAttribute("data-open")) return;
    panel.removeAttribute("data-open");
    const back = document.querySelector(`#${groupsEl.hidden ? "results" : "groups"} .cell[data-n="${current}"]`);
    back?.focus({ preventScroll: true });
  }
  $("p-close").addEventListener("click", closePanel);

  // ── 选中时的动效。三种做法先都留着比一比（?motion=a|b|c），定了以后只留一种：
  //    a 格子里的图标飞到大图上；b 不飞，浅色的线自己画出来，再描中心线；c 飞过去，落下后描中心线
  //    描线（stroke-dashoffset）是「只动 opacity / transform」的唯一例外：它在讲这个图标是一笔一笔怎么走的，只画一次
  const STEPS = { a: ["fly"], b: ["draw", "trace"], c: ["fly", "trace"] };
  const steps = STEPS[new URLSearchParams(location.search).get("motion")] ?? STEPS.c;
  const replay = steps.includes("draw") ? ["draw", "trace"] : ["trace"];
  const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
  const PEN = "cubic-bezier(0.65, 0, 0.35, 1)";
  let playing = [];
  function run(el, keyframes, options) {
    const a = el.animate(keyframes, options);
    playing.push(a);
    return a;
  }
  function canFly(from) {
    if (!from || narrow.matches) return false;
    const r = spec.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const y = (r.top + r.bottom) / 2;
    return y > Math.max(0, p.top) && y < Math.min(innerHeight, p.bottom);
  }
  // 一条线从头画到尾：虚线只有一段，长度等于整条线，把它从后面推出来。本来就是虚线的不描。
  // 中心线是 non-scaling-stroke，虚线长度按屏幕上的像素算，所以要乘上放大的倍数；Chrome 量圆的长度是近似的，多留 5%
  function drawLines(svg, at, ms) {
    const unit = svg === path ? svg.clientWidth / 24 : 1;
    for (const el of svg.children) {
      if (el.hasAttribute("stroke-dasharray")) continue;
      const len = el.getTotalLength() * unit * 1.05 + 2;
      run(el, [{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }], { duration: ms, delay: at, easing: PEN, fill: "backwards" });
    }
  }
  const STEP = {
    fly: {
      ms: 220,
      start(at, ms, from) {
        const a = from.querySelector("svg").getBoundingClientRect();
        const to = spec.getBoundingClientRect();
        const ghost = document.createElementNS(NS, "svg");
        ghost.setAttribute("viewBox", "0 0 24 24");
        ghost.setAttribute("class", "ghost");
        ghost.setAttribute("aria-hidden", "true");
        ghost.innerHTML = shapes.get(current);
        Object.assign(ghost.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
        document.body.append(ghost);
        const away = `translate(${a.left - to.left}px, ${a.top - to.top}px) scale(${a.width / to.width})`;
        run(ghost, [{ transform: away }, { transform: "none" }], { duration: ms, delay: at, easing: EXPO, fill: "backwards" });
        const gone = () => ghost.remove();
        run(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, delay: at + ms, fill: "both" }).finished.then(gone, gone);
        for (const el of [spec, path, annotEl]) run(el, [{ opacity: 0 }, { opacity: 0 }], { duration: at + ms });
      },
    },
    draw: { ms: 320, start: (at, ms) => drawLines(spec, at, ms) },
    trace: { ms: 360, start: (at, ms) => drawLines(path, at, ms) },
  };
  // fresh：换了图标，名字和分类原地淡入；只是重放描线时不用
  function play(names, { from = null, delay = 0, fresh = false } = {}) {
    for (const a of playing) a.cancel();
    playing = [];
    if (still.matches) return;
    if (fresh) for (const el of [$("p-name"), $("p-meta")]) run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
    let at = delay;
    for (const s of names) {
      STEP[s].start(at, STEP[s].ms, from);
      at += STEP[s].ms;
    }
  }
  stage.addEventListener("click", () => play(replay));
  if (still.matches) stage.removeAttribute("title");

  // ── 画法标注：网格、安全区、线宽、圆头、方角。悬停 / 键盘聚焦时先看一眼，点了就一直开着（同时只开一个）
  let pinned = null;
  let peek = null;
  const anatomy = new Map();
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const near = (list, p) => list.some((x) => dist(x, p) < 0.3);
  // 一个元素拆成一笔一笔：沿线每 0.05 取一个点 [x, y, 沿线长度]，相邻两点突然跳开的地方是另起的一笔
  function strokesOf(el) {
    const total = el.getTotalLength();
    const n = Math.max(1, Math.ceil(total / 0.05));
    const h = total / n;
    const at = (l) => { const p = el.getPointAtLength(l); return [p.x, p.y, l]; };
    const runs = [[at(0)]];
    for (let i = 1; i <= n; i++) {
      const p = at(i * h);
      const last = runs.at(-1).at(-1);
      if (dist(last, p) > h * 1.5 + 0.01) {
        // 二分找出前一笔真正的终点和后一笔的起点
        let lo = last[2];
        let hi = p[2];
        for (let k = 0; k < 16; k++) {
          const mid = (lo + hi) / 2;
          if (dist(at(lo), at(mid)) <= mid - lo + 1e-6) lo = mid;
          else hi = mid;
        }
        runs.at(-1).push(at(lo));
        runs.push([at(hi)]);
      }
      runs.at(-1).push(p);
    }
    return runs.map((pts) => ({ el, pts, closed: dist(pts[0], pts.at(-1)) < 0.01 }));
  }
  // 线头和转角从页面上真的 SVG 量出来：首尾不相接的一笔两头是线头（压在别的线下面、看不见的不算）；
  // 方向一下拐过 35° 的地方是转角，取进来和出去两条线的交点
  function measure(els) {
    const strokes = els.flatMap(strokesOf);
    const buried = (p, mine) => strokes.some((s) => !mine(s) && s.pts.some((q) => dist(p, q) < 0.75));
    const ends = [];
    const corners = [];
    const addEnd = (p, mine) => { if (!near(ends, p) && !buried(p, mine)) ends.push(p.slice(0, 2)); };
    for (const s of strokes) {
      const dash = s.el.getAttribute("stroke-dasharray")?.split(/[\s,]+/).map(Number);
      const inDash = (l) => !dash || l % (dash[0] + dash[1]) < dash[0];
      if (!s.closed && !dash) for (const p of [s.pts[0], s.pts.at(-1)]) addEnd(p, (x) => x === s);
      const pts = (s.closed ? s.pts.slice(0, -1) : s.pts).filter((p, i, all) => i === 0 || dist(p, all[i - 1]) > 1e-3);
      const m = pts.length;
      const g = (i) => pts[(i + m) % m];
      for (let i = s.closed ? 0 : 2; i < (s.closed ? m : m - 2); i++) {
        const [a1, a2, b1, b2] = [g(i - 2), g(i - 1), g(i + 1), g(i + 2)];
        const ain = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]);
        const aout = Math.atan2(b2[1] - b1[1], b2[0] - b1[0]);
        const turn = Math.abs(((aout - ain + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
        if (turn < (35 * Math.PI) / 180 || !inDash(g(i)[2])) continue;
        const d = Math.cos(ain) * Math.sin(aout) - Math.sin(ain) * Math.cos(aout);
        const t = Math.abs(d) < 1e-6 ? 0 : ((b1[0] - a2[0]) * Math.sin(aout) - (b1[1] - a2[1]) * Math.cos(aout)) / d;
        const c = [a2[0] + t * Math.cos(ain), a2[1] + t * Math.sin(ain), (ain * 180) / Math.PI, turn];
        // 同一个转角会被相邻几个点各量到一次，拐得最急的那次两边都是直线，最准
        const j = corners.findIndex((x) => dist(x, c) < 0.3);
        if (j < 0) corners.push(c);
        else if (turn > corners[j][3]) corners[j] = c;
      }
      // 虚线：每一段的两头都是圆头
      for (let l = 0, k = 0; dash && l < s.el.getTotalLength(); l += dash[k % 2], k++) {
        if (k % 2) continue;
        for (const e of [l, Math.min(l + dash[0], s.el.getTotalLength())]) {
          const p = s.el.getPointAtLength(e);
          addEnd([p.x, p.y], (x) => x.el === s.el);
        }
      }
    }
    return { ends, corners };
  }
  function anatomyOf(name) {
    if (!anatomy.has(name)) anatomy.set(name, measure([...path.children]));
    return anatomy.get(name);
  }
  // 线宽：在最长那条线上找一段直的，横着量出 1.5
  function strokeMark() {
    const el = [...path.children].sort((a, b) => b.getTotalLength() - a.getTotalLength())[0];
    const total = el.getTotalLength();
    for (const f of [0.5, 0.35, 0.65, 0.2, 0.8]) {
      const [a, p, b] = [-0.3, 0, 0.3].map((d) => el.getPointAtLength(total * f + d));
      const steps = [Math.hypot(p.x - a.x, p.y - a.y), Math.hypot(b.x - p.x, b.y - p.y)];
      const turn = Math.abs(Math.atan2((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x), (p.x - a.x) * (b.x - p.x) + (p.y - a.y) * (b.y - p.y)));
      // 前后两步都正常（没跨到另一笔）、方向几乎不变，才算直的
      if (steps.some((d) => d < 0.15 || d > 0.45) || turn > 0.2) continue;
      const ux = (b.x - a.x) / Math.hypot(b.x - a.x, b.y - a.y);
      const uy = (b.y - a.y) / Math.hypot(b.x - a.x, b.y - a.y);
      let [nx, ny] = [-uy, ux];
      if (nx * (p.x - 12) + ny * (p.y - 12) < 0) [nx, ny] = [-nx, -ny];
      const label = [p.x + nx * 2.4, p.y + ny * 2.4];
      if (label.some((v) => v < 1.5 || v > 22.5)) [nx, ny] = [-nx, -ny];
      const pt = (d, s = 0) => `${(p.x + nx * d + ux * s).toFixed(2)} ${(p.y + ny * d + uy * s).toFixed(2)}`;
      return `<path d="M${pt(-0.75)}L${pt(1.4)}M${pt(-0.75, -0.4)}L${pt(-0.75, 0.4)}M${pt(0.75, -0.4)}L${pt(0.75, 0.4)}"/>` +
        `<text x="${(p.x + nx * 2.4).toFixed(2)}" y="${(p.y + ny * 2.4).toFixed(2)}" text-anchor="middle" dominant-baseline="central">1.5</text>`;
    }
    return "";
  }
  const MARKS = {
    stroke: strokeMark,
    caps: () => anatomyOf(current).ends.map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="0.75"/>`).join(""),
    corners: () => anatomyOf(current).corners
      .map(([x, y, a]) => `<rect x="-0.75" y="-0.75" width="1.5" height="1.5" transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(1)})"/>`)
      .join(""),
  };
  function annotSay(kind) {
    const say = S.annot[kind];
    if (!Array.isArray(say)) return say ?? S.specCaption;
    const n = anatomyOf(current)[kind === "caps" ? "ends" : "corners"].length;
    return say[Math.min(n, 2)].replace("{n}", fmtN(n));
  }
  function annotate() {
    const kind = peek ?? pinned;
    if (kind) stage.dataset.annot = kind;
    else delete stage.dataset.annot;
    for (const b of rulesEl.children) b.setAttribute("aria-pressed", String(b.dataset.a === pinned));
    annotEl.innerHTML = MARKS[kind]?.() ?? "";
    cap.textContent = annotSay(kind);
  }
  const chipOf = (ev) => ev.target.closest?.(".rulechip");
  rulesEl.addEventListener("click", (ev) => {
    const b = chipOf(ev);
    if (!b) return;
    pinned = pinned === b.dataset.a ? null : b.dataset.a;
    annotate();
  });
  rulesEl.addEventListener("pointerover", (ev) => {
    const b = chipOf(ev);
    if (b && ev.pointerType === "mouse" && peek !== b.dataset.a) { peek = b.dataset.a; annotate(); }
  });
  rulesEl.addEventListener("pointerleave", () => { peek = null; annotate(); });
  rulesEl.addEventListener("focusin", (ev) => {
    const b = chipOf(ev);
    if (b?.matches(":focus-visible")) { peek = b.dataset.a; annotate(); }
  });
  rulesEl.addEventListener("focusout", () => { peek = null; annotate(); });

  // ── 键盘挑图标：网格里只有一个格子能 Tab 到（rover），方向键在看得见的格子里走，走到哪个就选中哪个，回车复制
  let rover = null;
  function boxes() {
    if (!results.hidden) return [results];
    if (groupsEl.hidden) return [];
    return [...groupsEl.querySelectorAll(".group:not([hidden]) .cells")];
  }
  function roam(cell) {
    const all = boxes();
    const next = cell ?? all.map((b) => b.querySelector(`.cell[data-n="${current}"]`)).find(Boolean) ?? all[0]?.querySelector(".cell") ?? null;
    if (rover && rover !== next) rover.tabIndex = -1;
    rover = next;
    if (rover) rover.tabIndex = 0;
  }
  // 上下按真实的列数走；分组之间按列对齐，最后一行不满时落到最后一个
  const MOVES = {
    ArrowLeft: ({ flat, k }) => flat[k - 1],
    ArrowRight: ({ flat, k }) => flat[k + 1],
    Home: ({ flat }) => flat[0],
    End: ({ flat }) => flat.at(-1),
    ArrowDown: ({ all, b, list, i, cols }) => {
      if (i + cols < list.length) return list[i + cols];
      if (Math.floor(i / cols) < Math.floor((list.length - 1) / cols)) return list.at(-1);
      const next = all[b + 1]?.children;
      return next?.[Math.min(i % cols, next.length - 1)];
    },
    ArrowUp: ({ all, b, list, i, cols }) => {
      if (i >= cols) return list[i - cols];
      const prev = all[b - 1]?.children;
      return prev?.[Math.min(Math.floor((prev.length - 1) / cols) * cols + (i % cols), prev.length - 1)];
    },
  };
  const browse = document.querySelector(".browse");
  browse.addEventListener("keydown", (ev) => {
    const cell = ev.target.closest(".cell");
    if (!cell || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === "Enter") {
      ev.preventDefault();
      select(cell.dataset.n);
      copyCell(cell);
      return;
    }
    const move = MOVES[ev.key];
    if (!move) return;
    ev.preventDefault();
    const all = boxes();
    const b = all.findIndex((x) => x === cell.parentElement);
    const list = [...all[b].children];
    const flat = all.flatMap((x) => [...x.children]);
    const cols = getComputedStyle(all[b]).gridTemplateColumns.split(" ").length;
    const next = move({ all, b, list, i: list.indexOf(cell), flat, k: flat.indexOf(cell), cols });
    if (!next) return;
    roam(next);
    select(next.dataset.n, { quiet: ev.repeat });
    next.focus();
  });
  // Tab 进网格也算挑中（鼠标点的走 click，那边有飞过去的动画）
  browse.addEventListener("focusin", (ev) => {
    const cell = ev.target.closest(".cell");
    if (cell?.matches(":focus-visible")) { roam(cell); select(cell.dataset.n); }
  });

  document.addEventListener("click", (ev) => {
    const cell = ev.target.closest(".cell");
    if (cell) {
      const rising = narrow.matches && !panel.hasAttribute("data-open");
      roam(cell);
      select(cell.dataset.n, { from: cell, delay: rising ? 200 : 0 });
      if (narrow.matches) openSheet();
      return;
    }
    const chip = ev.target.closest("button.chip[data-q]");
    if (chip) {
      q.value = chip.dataset.q;
      groupSel.value = "";
      filter();
      syncURL();
      closePanel();
      q.scrollIntoView({ block: "nearest" });
    }
  });
  // 双击直接复制（第一下已经选中了它）
  document.addEventListener("dblclick", (ev) => {
    const cell = ev.target.closest(".cell");
    if (cell) copyCell(cell);
  });

  tabs($("p-tabs"), (b) => { format = b.dataset.f; renderCode(); });

  // ── 复制、下载。成功：按钮 / 格子换成勾 1 秒，提示写清复制了什么；失败：说复制失败，不说成功
  const toast = $("toast");
  let toastTimer;
  function say(text, error = false) {
    toast.setAttribute("role", error ? "alert" : "status");
    toast.setAttribute("aria-live", error ? "assertive" : "polite");
    toast.textContent = text;
    toast.setAttribute("data-on", "");
    clearTimeout(toastTimer);
    // 只是告知 2.6 秒起、每个字加 0.1 秒、最多 8 秒；出错至少 6 秒（DESIGN-PRINCIPLES §8 D87）
    const ms = Math.min(8000, Math.max(error ? 6000 : 0, 2600 + 100 * [...text].length));
    toastTimer = setTimeout(() => toast.removeAttribute("data-on"), ms);
  }
  function copyByHand(text) {
    const back = document.activeElement;
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.append(t);
    t.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      t.remove();
      back?.focus({ preventScroll: true });
    }
  }
  async function copy(text, label) {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = copyByHand(text);
    }
    say(ok ? `${S.copied} ${label}` : S.copyFailed, !ok);
    return ok;
  }
  const doneTimers = new WeakMap();
  function done(el) {
    clearTimeout(doneTimers.get(el));
    el.setAttribute("data-done", "");
    doneTimers.set(el, setTimeout(() => el.removeAttribute("data-done"), 1000));
  }
  async function copyCell(cell) {
    if (await copy(snippet(), snippetLabel())) done(cell);
  }
  const copyBtn = $("p-copy");
  copyBtn.addEventListener("click", async () => {
    if (await copy(snippet(), snippetLabel())) done(copyBtn);
  });
  $("p-download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([svgOf(current, 24) + "\n"], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${current}.svg` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  for (const b of document.querySelectorAll("[data-copy-pre]")) {
    b.addEventListener("click", async () => {
      if (await copy(b.parentElement.querySelector("code").textContent, b.dataset.label)) done(b);
    });
  }

  // ── 开头的安装代码切换
  const installTabs = document.querySelector(".hero__install .tabs");
  tabs(installTabs, (b) => {
    for (const p of document.querySelectorAll(".hero__install [role=tabpanel]")) p.hidden = p.id !== b.getAttribute("aria-controls");
  });

  // ── 亮暗
  $("theme").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("xxd-icons-theme", next); } catch {}
  });

  // ── 键盘：/ 去搜索，Esc 先关详情再清搜索
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) {
      ev.preventDefault();
      q.focus();
      q.select();
    } else if (ev.key === "Escape") {
      if (panel.hasAttribute("data-open")) closePanel();
      else if (document.activeElement === q && q.value) { q.value = ""; filter(); syncURL(); }
    }
  });

  // ── 地址：?q=搜索词&g=分类#图标名，可以分享
  function syncURL() {
    const u = new URL(location.href);
    const v = q.value.trim();
    if (v) u.searchParams.set("q", v);
    else u.searchParams.delete("q");
    if (groupSel.value) u.searchParams.set("g", groupSel.value);
    else u.searchParams.delete("g");
    u.hash = current === "Search" ? "" : current;
    history.replaceState(null, "", u);
    const other = document.querySelector("[data-keep-hash]");
    if (other) other.href = other.getAttribute("href").replace(/[?#].*$/, "") + u.search + u.hash;
  }
  for (const c of cells.values()) c.tabIndex = -1;
  const params = new URLSearchParams(location.search);
  if (params.get("q")) q.value = params.get("q");
  if (params.get("g") && S.groups[params.get("g")]) groupSel.value = params.get("g");
  filter();
  const fromHash = decodeURIComponent(location.hash.slice(1));
  select(cells.has(fromHash) ? fromHash : "Search", { quiet: true });
  roam();
  if (cells.has(fromHash) && !q.value) cells.get(fromHash).scrollIntoView({ block: "center" });

  // ── 小工具：单选组、标签页（方向键切换，焦点跟着走）
  function radios(group, onChange) {
    const items = [...group.querySelectorAll("[role=radio]")];
    const pick = (b, focus) => {
      for (const x of items) {
        x.setAttribute("aria-checked", String(x === b));
        x.tabIndex = x === b ? 0 : -1;
      }
      if (focus) b.focus();
      onChange(b.dataset.v);
    };
    group.addEventListener("click", (e) => { const b = e.target.closest("[role=radio]"); if (b) pick(b); });
    group.addEventListener("keydown", (e) => arrows(e, items, (b) => pick(b, true)));
  }
  function tabs(list, onChange) {
    const items = [...list.querySelectorAll("[role=tab]")];
    const pick = (b, focus) => {
      for (const x of items) {
        x.setAttribute("aria-selected", String(x === b));
        x.tabIndex = x === b ? 0 : -1;
      }
      if (focus) b.focus();
      onChange(b);
    };
    list.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) pick(b); });
    list.addEventListener("keydown", (e) => arrows(e, items, (b) => pick(b, true)));
  }
  function arrows(e, items, go) {
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); go(items[(i + d + items.length) % items.length]); }
    else if (e.key === "Home") { e.preventDefault(); go(items[0]); }
    else if (e.key === "End") { e.preventDefault(); go(items[items.length - 1]); }
  }
})();
