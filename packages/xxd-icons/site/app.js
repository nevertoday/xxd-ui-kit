// xxd-icons 演示站：搜索、选中看详情、复制。网格已经在页面里（scripts/site.mjs 生成），这里只管交互。
(() => {
  const $ = (id) => document.getElementById(id);
  const D = JSON.parse($("data").textContent);
  const S = D.s;
  const en = document.documentElement.lang === "en";
  const ATTRS = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="miter"';
  const cells = new Map([...document.querySelectorAll("#groups .cell")].map((b) => [b.dataset.n, b]));
  const names = [...cells.keys()];
  const fmtN = (n) => (en ? n.toLocaleString("en-US") : String(n));
  const norm = (s) => s.toLowerCase().replace(/[-_\s]/g, "");

  // ── 搜索：每个词都要命中；名字 > 别名 / Phosphor 名 > 中文关键词 > 分类，完全相同 > 开头相同 > 包含
  const index = names.map((n, order) => {
    const [g, kw, al, ph] = D.i[n];
    return {
      n, order, g,
      name: norm(n),
      other: [...al.split(" "), ...ph.split(" ")].filter(Boolean).map(norm),
      kw: kw.toLowerCase().split(" ").filter(Boolean),
      group: S.groupWords[g],
    };
  });
  const score = (e, w) => {
    const nw = norm(w);
    if (!nw) return 0;
    if (e.name === nw) return 100;
    if (e.other.includes(nw)) return 90;
    // 关键词排在前面的更像这个图标本来的意思：「删除」先出 Trash，再出 X（关闭 取消 删除）
    const k = e.kw.indexOf(w);
    if (k >= 0) return 80 - Math.min(k, 8);
    if (e.name.startsWith(nw)) return 70;
    if (e.other.some((x) => x.startsWith(nw))) return 60;
    if (e.kw.some((x) => x.startsWith(w))) return 50;
    if (e.name.includes(nw)) return 40;
    if (e.kw.some((x) => x.includes(w)) || e.other.some((x) => x.includes(nw))) return 30;
    if (e.group.includes(w)) return 10;
    return 0;
  };

  const q = $("q");
  const groupSel = $("group");
  const results = $("results");
  const groupsEl = $("groups");
  const count = $("count");
  const empty = $("empty");
  const hint = $("hint");
  const sections = [...document.querySelectorAll(".group")];

  function filter() {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const g = groupSel.value;
    hint.hidden = true;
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
      empty.hidden = true;
      return;
    }
    const hits = [];
    for (const e of index) {
      if (g && e.g !== g) continue;
      let total = 0;
      for (const w of words) {
        const s = score(e, w);
        if (!s) { total = 0; break; }
        total += s;
      }
      if (total) hits.push([total, e]);
    }
    hits.sort((a, b) => b[0] - a[0] || a[1].order - b[1].order);
    results.replaceChildren(...hits.map(([, e]) => cells.get(e.n).cloneNode(true)));
    markCurrent();
    groupsEl.hidden = true;
    results.hidden = hits.length === 0;
    empty.hidden = hits.length > 0;
    count.textContent = S.count.replace("{n}", fmtN(hits.length));
    // 按 Phosphor 的名字找过来的：说一句在这里叫什么
    if (words.length === 1 && hits.length && words[0].includes("-")) {
      const e = hits[0][1];
      const p = D.i[e.n][3].split(" ").find((x) => x === words[0]);
      if (p && p !== e.n.toLowerCase()) {
        hint.innerHTML = S.phosphorHint.replace("{p}", `<b>${p}</b>`).replace("{n}", `<b>${e.n}</b>`);
        hint.hidden = false;
      }
    }
  }
  let timer;
  q.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { filter(); syncURL(); }, 60);
  });
  groupSel.addEventListener("change", () => { filter(); syncURL(); });

  // ── 尺寸
  let size = 24;
  radios($("size"), (v) => {
    size = Number(v);
    document.documentElement.style.setProperty("--cell", `${size}px`);
    renderCode();
  });

  // ── 选中一个图标
  let current = "Search";
  let format = "svg";
  const panel = $("panel");
  const narrow = matchMedia("(max-width: 1023px)");

  function svgOf(name, px) {
    const inner = cells.get(name).querySelector("svg").innerHTML.replace(/><\/(path|circle|rect|line|polyline|polygon|ellipse)>/g, "/>");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" ${ATTRS}>${inner}</svg>`;
  }
  function snippet() {
    const n = current;
    if (format === "svg") return svgOf(n, size);
    if (format === "html") return `<i data-xxd-icon="${n}"${size === 16 ? "" : ` data-size="${size}"`}></i>`;
    if (format === "react") return `<Icon name="${n}"${size === 16 ? "" : ` size={${size}}`} />`;
    return n;
  }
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
  function select(name, { open = false } = {}) {
    if (!cells.has(name)) return;
    current = name;
    const [g, kw, al, ph, core] = D.i[name];
    const inner = cells.get(name).querySelector("svg").innerHTML;
    $("p-name").textContent = name;
    $("p-group").textContent = S.groups[g];
    $("p-core").textContent = core ? S.inCore : S.inAll;
    $("p-spec").innerHTML = inner;
    $("p-path").innerHTML = inner;
    for (const s of $("p-sizes").querySelectorAll("svg")) s.innerHTML = inner;
    $("p-source").href = $("p-source").href.replace(/[^/]+\.svg$/, `${name}.svg`);
    chips($("p-kw"), $("p-kw-row"), kw.split(" ").filter(Boolean), "", true);
    chips($("p-alias"), $("p-alias-row"), al.split(" ").filter(Boolean), " chip--mono", false);
    chips($("p-ph"), $("p-ph-row"), ph.split(" ").filter(Boolean), " chip--mono", false);
    renderCode();
    markCurrent();
    syncURL();
    if (open && narrow.matches) {
      panel.setAttribute("data-open", "");
      panel.focus({ preventScroll: true });
    }
  }
  function closePanel() {
    if (!panel.hasAttribute("data-open")) return;
    panel.removeAttribute("data-open");
    const back = document.querySelector(`#${groupsEl.hidden ? "results" : "groups"} .cell[data-n="${current}"]`);
    back?.focus({ preventScroll: true });
  }
  $("p-close").addEventListener("click", closePanel);

  document.addEventListener("click", (ev) => {
    const cell = ev.target.closest(".cell");
    if (cell) return select(cell.dataset.n, { open: true });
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
  // 双击直接复制
  document.addEventListener("dblclick", (ev) => {
    const cell = ev.target.closest(".cell");
    if (cell) copy(snippet());
  });

  tabs($("p-tabs"), (b) => { format = b.dataset.f; renderCode(); });

  // ── 复制、下载
  const toast = $("toast");
  let toastTimer;
  function say(text) {
    toast.textContent = text;
    toast.setAttribute("data-on", "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.removeAttribute("data-on"), 1600);
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea");
      t.value = text;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.append(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    say(`${S.copied}${label ? ` ${label}` : ""}`);
  }
  $("p-copy").addEventListener("click", () => copy(snippet(), current));
  $("p-download").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([svgOf(current, 24) + "\n"], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${current}.svg` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  for (const b of document.querySelectorAll("[data-copy-pre]")) {
    b.addEventListener("click", () => copy(b.parentElement.querySelector("code").textContent));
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
  const params = new URLSearchParams(location.search);
  if (params.get("q")) q.value = params.get("q");
  if (params.get("g") && S.groups[params.get("g")]) groupSel.value = params.get("g");
  filter();
  const fromHash = decodeURIComponent(location.hash.slice(1));
  select(cells.has(fromHash) ? fromHash : "Search");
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
