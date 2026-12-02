/* Mixture of Policies — project page interactions. No dependencies. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Fixed source order and colours (colour follows the source, never its rank).
  const FAM = {
    gen: { label: "Generalist", c: "var(--c-gen)" },
    full: { label: "Full-param SFT", c: "var(--c-full)" },
    lora: { label: "LoRA SFT", c: "var(--c-lora)" },
    rsi: { label: "Physical RSI", c: "var(--c-rsi)" },
  };
  const FAM_ORDER = ["gen", "full", "lora", "rsi"];
  const TASKS = window.TASKS || [];
  const GALLERY = window.GALLERY || [];
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const pretty = (t) => t.replace(/_/g, " ");
  const srcLabel = (r) => {
    if (r.family === "gen") return `Generalist · ${r.method === "Pretrain" ? "Pretrain" : "SFT"}`;
    return FAM[r.family].label;
  };

  // ---------------- tooltip ----------------
  const tip = $("#tip");
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.classList.add("on");
    const r = tip.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  const hideTip = () => tip.classList.remove("on");
  function bindTip(el, html) {
    el.addEventListener("mousemove", (e) => showTip(html, e.clientX, e.clientY));
    el.addEventListener("mouseleave", hideTip);
    el.addEventListener("focus", () => { const b = el.getBoundingClientRect(); showTip(html, b.right, b.bottom); });
    el.addEventListener("blur", hideTip);
  }

  // ---------------- ladder ----------------
  const LADDER = [
    { lbl: "Generalist only", sub: "100 tasks, best of 2 checkpoints × 2 strides", prev: 0, v: 17.9, fam: "gen" },
    { lbl: "+ Full-parameter SFT", sub: "51 tasks", prev: 17.9, v: 22.8, fam: "full" },
    { lbl: "+ LoRA SFT", sub: "76 tasks", prev: 22.8, v: 26.7, fam: "lora" },
    { lbl: "+ Physical RSI", sub: "15 tasks · final submission", prev: 26.7, v: 30.4, fam: "rsi" },
  ];
  const lad = $("#ladder");
  if (lad) {
    const max = 35;
    LADDER.forEach((r, i) => {
      const row = document.createElement("div");
      row.className = "rung";
      const gain = (r.v - r.prev).toFixed(1);
      row.innerHTML = `<div class="lbl">${esc(r.lbl)}<small>${esc(r.sub)}</small></div>
        <div class="track"><div class="bar" style="width:${(r.v / max) * 100}%">
          ${r.prev ? `<div class="seg" style="width:${(r.prev / r.v) * 100}%;background:#c4cad1"></div>` : ""}
          <div class="seg" style="flex:1;background:${FAM[r.fam].c}"></div></div></div>
        <div class="val">${r.v.toFixed(1)}%</div>`;
      bindTip(row.querySelector(".track"), `<b>${esc(r.lbl)}</b><br>${r.v.toFixed(1)}% success${i ? ` (+${gain} pts)` : ""}`);
      lad.appendChild(row);
    });
  }

  // ---------------- router composition ----------------
  const rb = $("#routerBar");
  if (rb && TASKS.length) {
    const cnt = {};
    TASKS.forEach((t) => (cnt[t.family] = (cnt[t.family] || 0) + 1));
    const row = document.createElement("div");
    row.className = "rung";
    row.innerHTML = `<div class="lbl">Winning source<small>per task, 100 tasks</small></div>
      <div class="track" style="height:30px"><div class="bar" style="width:100%">${FAM_ORDER.map((f) =>
        `<div class="seg" data-f="${f}" style="width:calc(${cnt[f]}% - 2px);background:${FAM[f].c}"></div>`).join("")}</div></div>
      <div class="val">100</div>`;
    rb.appendChild(row);
    $$(".seg", row).forEach((s) => {
      const f = s.dataset.f;
      const succ = TASKS.filter((t) => t.family === f).reduce((a, t) => a + t.success, 0);
      bindTip(s, `<b>${FAM[f].label}</b><br>${cnt[f]} tasks · ${succ}/${cnt[f] * 10} successes`);
    });
    const lg = document.createElement("div");
    lg.className = "legend";
    lg.innerHTML = FAM_ORDER.map((f) => `<span><i style="background:${FAM[f].c}"></i>${FAM[f].label}: <b>${cnt[f]}</b></span>`).join("");
    rb.appendChild(lg);
  }

  // ---------------- RSI table ----------------
  const RSI = [
    [0, "turning_on_radio", 2, 8, 9, 1], [32, "wash_a_baseball_cap", 1, 6, 9, 1], [63, "installing_smoke_detectors", 0, 0, 9, 1],
    [37, "clean_a_trumpet", 0, 2, 8, 1], [35, "attach_a_camera_to_a_tripod", 1, 1, 7, 1], [57, "sweeping_garage", 1, 6, 7, 1],
    [77, "installing_a_modem", 2, 5, 7, 1], [89, "installing_a_fax_machine", 2, 4, 7, 1], [34, "hanging_pictures", 0, 3, 6, 1],
    [69, "vacuuming_floors", 1, 1, 4, 1], [60, "scrubbing_bathroom_floor", 1, 10, 5, 0], [56, "make_rose_centerpieces", 0, 3, 3, 0],
    [72, "cook_a_frozen_pie", 0, 2, 0, 0], [78, "make_cabinet_doors", 0, 2, 0, 0], [96, "cook_broccolini", 0, 3, 0, 0],
  ];
  const rt = $("#rsiTable tbody");
  if (rt) {
    rt.innerHTML = RSI.map(([id, t, s, b, r, best]) => `<tr${best ? ' style="font-weight:600"' : ""}>
      <td><span class="muted">${id}</span> ${esc(t)}</td><td class="n">${s}</td><td class="n">${b}</td><td class="n">${r}</td>
      <td><div class="track" style="position:relative;height:14px;background:var(--rule-2);border-radius:3px">
        <div style="position:absolute;left:0;top:0;bottom:0;width:${r * 10}%;background:var(--c-rsi);border-radius:0 3px 3px 0;opacity:${best ? 1 : .45}"></div>
        <div style="position:absolute;top:-2px;bottom:-2px;left:calc(${b * 10}% - 1px);width:2px;background:var(--ink)" title="best trained: ${b}/10"></div>
        <div style="position:absolute;left:0;top:0;bottom:0;width:${s * 10}%;background:#8a94a0;border-radius:0 3px 3px 0"></div>
      </div></td></tr>`).join("") +
      `<tr class="sep"><td><b>Total (15 tasks)</b></td><td class="n"><b>11</b></td><td class="n"><b>56</b></td><td class="n"><b>81</b></td><td class="small muted">out of 150</td></tr>`;
    const legend = document.createElement("div");
    legend.className = "legend";
    legend.style.margin = "8px 12px 10px";
    legend.innerHTML = `<span><i style="background:#8a94a0"></i>start (generalist, 1×)</span><span><i style="background:var(--c-rsi)"></i>RSI</span><span><i style="background:var(--ink);width:3px"></i>best trained policy</span>`;
    $("#rsiTable").parentElement.appendChild(legend);
  }

  // ---------------- galleries ----------------
  function vcard(g) {
    const fam = FAM[g.family];
    const out = g.kind === "success"
      ? `<span class="badge-ok">success</span>`
      : `<span class="badge-fail">failure · Q ${g.q.toFixed(2)}</span>`;
    return `<div class="vcard" data-f="${g.family}">
      <video src="${esc(g.file)}" poster="${esc(g.poster)}" controls muted loop playsinline preload="none"></video>
      <div class="body"><div class="t">${esc(pretty(g.task))}</div>
        <div class="m"><span class="src" style="--c:${fam.c}">${esc(fam.label)}${g.family !== "rsi" ? ", " + g.stride : ""}</span>
          <span>task ${g.task_success}/10</span></div>
        <div class="m"><span>#${g.id} · inst. ${g.inst}</span>${out}<span>${fmtTime(g.dur)} · ${g.speed}× speed</span></div>
      </div></div>`;
  }
  const gal = $("#gallery"), fgal = $("#failGallery");
  if (gal) {
    const succ = GALLERY.filter((g) => g.kind === "success").sort((a, b) => FAM_ORDER.indexOf(a.family) - FAM_ORDER.indexOf(b.family) || b.task_success - a.task_success);
    gal.innerHTML = succ.map(vcard).join("");
    fgal.innerHTML = GALLERY.filter((g) => g.kind === "failure").map(vcard).join("");
    const gf = $("#galFilters");
    const opts = [["all", "All", null]].concat(FAM_ORDER.map((f) => [f, FAM[f].label, FAM[f].c]));
    opts.forEach(([k, l, c]) => {
      const n = k === "all" ? succ.length : succ.filter((g) => g.family === k).length;
      const b = document.createElement("button");
      b.className = "fbtn"; b.type = "button";
      b.setAttribute("aria-pressed", k === "all");
      b.innerHTML = `${c ? `<span class="dot" style="--c:${c}"></span>` : ""}${esc(l)} (${n})`;
      b.onclick = () => {
        $$(".fbtn", gf).forEach((x) => x.setAttribute("aria-pressed", x === b));
        $$(".vcard", gal).forEach((v) => (v.style.display = k === "all" || v.dataset.f === k ? "" : "none"));
      };
      gf.appendChild(b);
    });
  }

  // ---------------- task explorer ----------------
  const tb = $("#taskTable tbody");
  if (tb) {
    const state = { q: "", fam: "all", split: "all", key: "id", dir: 1 };
    const ff = $("#famFilters");
    [["all", "All", null]].concat(FAM_ORDER.map((f) => [f, FAM[f].label, FAM[f].c])).forEach(([k, l, c]) => {
      const b = document.createElement("button");
      b.className = "fbtn"; b.type = "button";
      b.setAttribute("aria-pressed", k === "all");
      b.innerHTML = `${c ? `<span class="dot" style="--c:${c}"></span>` : ""}${esc(l)}`;
      b.onclick = () => { state.fam = k; $$(".fbtn", ff).forEach((x) => x.setAttribute("aria-pressed", x === b)); render(); };
      ff.appendChild(b);
    });
    $("#taskSearch").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase().replace(/\s+/g, "_"); render(); });
    $("#splitSel").addEventListener("change", (e) => { state.split = e.target.value; render(); });
    $$("#taskTable th.sortable").forEach((th) => th.addEventListener("click", () => {
      const k = th.dataset.k;
      if (state.key === k) state.dir *= -1; else { state.key = k; state.dir = k === "id" || k === "task" ? 1 : -1; }
      render();
    }));

    function render() {
      let rows = TASKS.filter((t) =>
        (state.fam === "all" || t.family === state.fam) &&
        (state.split === "all" || (state.split === "2025" ? t.id < 50 : t.id >= 50)) &&
        (!state.q || t.task.toLowerCase().includes(state.q) || String(t.id) === state.q));
      const k = state.key;
      rows.sort((a, b) => {
        let va = k === "family" ? FAM_ORDER.indexOf(a.family) : a[k], vb = k === "family" ? FAM_ORDER.indexOf(b.family) : b[k];
        if (typeof va === "string") return va.localeCompare(vb) * state.dir;
        return (va - vb) * state.dir || a.id - b.id;
      });
      $$("#taskTable th.sortable").forEach((th) => ($(".arr", th).textContent = th.dataset.k === k ? (state.dir > 0 ? "▲" : "▼") : ""));
      tb.innerHTML = rows.map((t) => `<tr>
        <td class="n id">${t.id}</td>
        <td class="task">${esc(pretty(t.task))}</td>
        <td><span class="src" style="--c:${FAM[t.family].c}">${esc(srcLabel(t))}</span>${t.rsi_version ? `<div class="small muted mono" style="font-size:11.5px">${esc(t.rsi_version)}</div>` : ""}</td>
        <td class="c">${t.family === "rsi" ? "–" : t.stride}</td>
        <td><span class="dots">${t.instances.map((x, j) => `<i class="${x.ok ? "ok" : ""}" tabindex="0" data-r="${t.id}" data-j="${j}" aria-label="instance ${x.i}: ${x.ok ? "success" : "failure"}, Q ${x.q}"></i>`).join("")}</span></td>
        <td class="n"><b>${t.success}</b>/10</td>
        <td class="n"><span class="qbar"><b style="width:${t.q * 100}%"></b></span>${t.q.toFixed(3)}</td>
      </tr>`).join("");
      $$(".dots i", tb).forEach((d) => {
        const t = TASKS.find((r) => r.id === +d.dataset.r), x = t.instances[+d.dataset.j];
        bindTip(d, `<b>${esc(pretty(t.task))}</b> · instance ${x.i}<br>${x.ok ? "✓ success" : "✗ failure"} · Q ${x.q.toFixed(2)}<br>duration ${fmtTime(x.t)} (simulated)`);
      });
      const n = rows.length, s = rows.reduce((a, t) => a + t.success, 0), q = n ? rows.reduce((a, t) => a + t.q, 0) / n : 0;
      $("#taskSummary").innerHTML = n
        ? `<b>${n}</b> tasks · <b>${s}</b>/${n * 10} successes (<b>${((s / (n * 10)) * 100).toFixed(1)}%</b>) · mean Q <b>${q.toFixed(3)}</b> · solved at least once: <b>${rows.filter((t) => t.success > 0).length}</b>`
        : "No tasks match.";
    }
    render();
  }

  // ---------------- lightbox ----------------
  const lb = $("#lightbox");
  $$("img.zoomable").forEach((img) => img.addEventListener("click", () => {
    $("img", lb).src = img.src; $("img", lb).alt = img.alt;
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false");
  }));
  const closeLb = () => { lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); };
  lb.addEventListener("click", closeLb);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

  // ---------------- copy bibtex ----------------
  $$("button.copy").forEach((b) => b.addEventListener("click", () => {
    const pre = document.getElementById(b.dataset.copy);
    const txt = pre.textContent.replace(b.textContent, "").trim();
    navigator.clipboard.writeText(txt).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1500); });
  }));

  // ---------------- play autoplay teasers only when visible ----------------
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
    }), { threshold: 0.2 });
    $$("video[autoplay]").forEach((v) => io.observe(v));
  }

  // ---------------- active nav link ----------------
  const links = $$(".nav a.link");
  const secs = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const nio = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach((s) => nio.observe(s));
  }
})();
