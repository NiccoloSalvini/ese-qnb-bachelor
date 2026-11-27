// QnB widgets · the shared kit.
// A widget is a <div class="qw" data-w="name"></div> on a slide; the week's file
// (w01.js … w05.js) registers what "name" draws. Numbers are pills you drag left and
// right; a chart you can drag on moves its point; everything downstream is recomputed.
// Same idea as sbd_26_27/lectures/media/18-*.js (Niccolò, 27 Nov 2026), in ESE colours.
// Plain JS, no libraries, nothing fitted at runtime.
(function () {
  if (window.QW) return;

  const C = {
    red: "#AF1F25", redbg: "#f8e8e8", ink: "#363636", gold: "#a8955a", goldl: "#CDBA80", goldbg: "#f7f1df",
    green: "#1E8449", greenbg: "#e6f2ea", navy: "#2471A3", navybg: "#e8f0f7", muted: "#7a7f85", grey: "#d9d6cc", light: "#f4f3ef"
  };

  const css = `
  .reveal .qw { position:relative; font-family:"Source Sans 3","Source Sans Pro",sans-serif; color:${C.ink}; font-size:21px; line-height:1.35;
                user-select:none; -webkit-user-select:none; text-align:left; }   /* vertical place: the deck centres whatever follows the title */
  .reveal .qw svg { max-height:none !important; max-width:none !important; display:block; overflow:visible; touch-action:none; }
  .reveal .qw .hd { display:flex; align-items:center; gap:9px; flex-wrap:wrap; color:${C.muted}; font-size:19px; min-height:38px; }
  .reveal .qw .grid { display:grid; gap:0 26px; margin-top:6px; align-items:start; }
  .reveal .qw .side { display:flex; flex-direction:column; gap:10px; padding-top:4px; }
  .reveal .qw .m { font-family:KaTeX_Main,"Times New Roman",serif; color:${C.ink}; font-variant-numeric:tabular-nums; }
  .reveal .qw .m i, .reveal .qw i.v { font-family:KaTeX_Math,"Times New Roman",serif; font-style:italic; }
  .reveal .qw sub, .reveal .qw sup { font-size:68%; font-style:normal; }
  .reveal .qw .pr { font-family:"Source Sans 3",sans-serif; font-style:normal; font-size:95%; position:relative; top:-.25em; margin-left:1px; }
  .reveal .qw .pill { display:inline-flex; align-items:baseline; gap:7px; border:1.5px solid ${C.grey}; border-radius:18px;
                      padding:2px 12px; font-size:18px; color:${C.muted}; background:#fff; white-space:nowrap; }
  .reveal .qw .pill .lab i { font-family:KaTeX_Math,serif; font-style:italic; color:${C.ink}; font-size:22px; }
  .reveal .qw .pill .val { font-weight:700; color:${C.ink}; border-bottom:2px dotted ${C.ink}; cursor:ew-resize;
                           font-variant-numeric:tabular-nums; touch-action:none; padding:0 1px; }
  .reveal .qw .pill .val.drag { color:${C.red}; border-bottom-color:${C.red}; }
  .reveal .qw .pill.key { border-color:${C.goldl}; background:#fffaf0; }
  .reveal .qw button.qb { all:unset; box-sizing:border-box; font:600 16px "Source Sans 3",sans-serif; border:1.5px solid ${C.red};
                          color:${C.red}; background:#fff; border-radius:16px; padding:3px 12px; cursor:pointer; white-space:nowrap; }
  .reveal .qw button.qb:hover { background:${C.redbg}; }
  .reveal .qw button.qb.sel { background:${C.red}; color:#fff; }
  .reveal .qw .try { font-size:16px; color:${C.muted}; }
  .reveal .qw .eq { font-size:23px; line-height:1.5; }
  .reveal .qw .eq b { color:${C.red}; }
  .reveal .qw .note { font-size:18px; color:${C.muted}; line-height:1.35; }
  .reveal .qw .box { border-radius:8px; padding:8px 14px; background:${C.light}; font-size:20px; line-height:1.45; }
  .reveal .qw .verdict { border-radius:8px; padding:9px 14px; font-weight:700; font-size:20px; line-height:1.35; color:#fff; background:${C.ink}; }
  .reveal .qw .verdict.good { background:${C.green}; }
  .reveal .qw .verdict.bad { background:${C.red}; }
  .reveal .qw .verdict.even { background:${C.gold}; }
  .reveal .qw table.qt { border-collapse:collapse; margin:0 !important; font-size:20px; }
  .reveal .qw table.qt { width:auto; min-width:300px; }
  .reveal .qw table.qt th i { text-transform:none; font-size:18px; }
  .reveal .qw table.qt th { font-size:15px; color:${C.muted}; font-weight:700; padding:2px 8px 5px !important; text-align:right !important;
                            border:none !important; border-bottom:1.5px solid ${C.red} !important; text-transform:uppercase; letter-spacing:.05em; }
  .reveal .qw table.qt td { text-align:right !important; padding:2px 8px !important; border:none !important; border-bottom:1px solid ${C.grey} !important;
                            font-family:KaTeX_Main,serif; font-variant-numeric:tabular-nums; }
  .reveal .qw table.qt tr.tot td { border-bottom:none !important; border-top:1.5px solid ${C.ink} !important; font-weight:700; }
  .reveal .qw .chartdrag { cursor:ew-resize; }
  .reveal .qw-ask { display:block; font-size:.66em; color:${C.muted}; margin:-.1em 0 .1em; }
  .reveal .qw-ask b { color:${C.ink}; }`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- numbers ----------
  const MINUS = "−";
  function num(v, d = 0) {
    if (!isFinite(v)) return isNaN(v) ? "–" : (v > 0 ? "∞" : MINUS + "∞");
    const r = Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v;
    const [a, b] = (Math.abs(r) * (1 + 1e-12)).toFixed(d).split(".");   // 92.655 prints 92.66, as on paper
    return (r < 0 ? MINUS : "") + a.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (b ? "." + b : "");
  }
  const eur = (v, d = 0) => (v < 0 && Math.abs(v) >= 0.5 * Math.pow(10, -d) ? MINUS : "") + "€" + num(Math.abs(v), d);
  const pct = (v, d = 1) => num(v * 100, d) + "%";
  const par = (s, v) => (v < 0 ? "(" + s + ")" : s);          // wrap a negative in brackets
  const decOf = step => { const s = String(step); return s.includes(".") ? s.split(".")[1].length : 0; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- pills ----------
  // spec[k] = { min, max, step, px (screen pixels per step, default 6), fmt(v) } or { list:[…], fmt }
  function pill(k, label, cls = "") {
    return `<span class="pill ${cls}"><span class="lab">${label}</span><span class="val" data-k="${k}"></span></span>`;
  }
  function bindPills(root, s, spec, update) {
    root.querySelectorAll(".val[data-k]").forEach(el => {
      const k = el.dataset.k, sp = spec[k];
      if (!sp) return;
      el.addEventListener("pointerdown", ev => {
        ev.preventDefault(); ev.stopPropagation();
        try { el.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic events have no pointer */ } el.classList.add("drag");
        const x0 = ev.clientX, v0 = s[k], i0 = sp.list ? Math.max(0, sp.list.indexOf(v0)) : 0;
        const move = m => {
          const n = Math.round((m.clientX - x0) / (sp.px || 6));
          let v;
          if (sp.list) v = sp.list[clamp(i0 + n, 0, sp.list.length - 1)];
          else { const d = decOf(sp.step); v = +clamp(v0 + n * sp.step, sp.min, sp.max).toFixed(d); }
          if (v !== s[k]) { s[k] = v; update(); }
        };
        const end = () => {
          el.classList.remove("drag");
          el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end);
        };
        el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
      });
    });
    return () => root.querySelectorAll(".val[data-k]").forEach(el => {
      const sp = spec[el.dataset.k];
      if (sp) el.textContent = sp.fmt ? sp.fmt(s[el.dataset.k]) : num(s[el.dataset.k], decOf(sp.step || 1));
    });
  }
  // preset buttons: <button class="qb" data-set='{"F":72000}'>…</button>
  function bindButtons(root, s, update) {
    const btns = [...root.querySelectorAll("button.qb[data-set]")];
    btns.forEach(b => b.addEventListener("click", ev => {
      ev.stopPropagation(); Object.assign(s, JSON.parse(b.dataset.set)); b.blur(); update();
    }));
    return () => btns.forEach(b => {
      const want = JSON.parse(b.dataset.set);
      b.classList.toggle("sel", Object.keys(want).every(k => s[k] === want[k]));
    });
  }

  // ---------- charts ----------
  let uid = 0;
  // f = frame({ x:[x0,x1], y:[y0,y1], px:[left,right], py:[top,bottom] })
  function frame(o) {
    const [x0, x1] = o.x, [y0, y1] = o.y, [L, R] = o.px, [T, B] = o.py, id = "qwc" + (++uid);
    const sx = x => L + (x - x0) / (x1 - x0) * (R - L);
    const sy = y => B - (y - y0) / (y1 - y0) * (B - T);
    const ix = X => x0 + (X - L) / (R - L) * (x1 - x0);
    const iy = Y => y0 + (B - Y) / (B - T) * (y1 - y0);
    const f1 = v => v.toFixed(1);
    const F = { sx, sy, ix, iy, L, R, T, B, x: o.x, y: o.y, clip: id };
    F.defs = () => `<clipPath id="${id}"><rect x="${L}" y="${T - 2}" width="${R - L}" height="${B - T + 4}"/></clipPath>`;
    // axes: { xt:[…], yt:[…], xf, yf, xl, yl, grid }
    F.axes = a => {
      let g = "";
      const xf = a.xf || (v => num(v)), yf = a.yf || (v => num(v));
      (a.yt || []).forEach(v => {
        if (a.grid !== false) g += `<line x1="${L}" y1="${f1(sy(v))}" x2="${R}" y2="${f1(sy(v))}" stroke="${v === 0 ? C.muted : C.grey}" stroke-width="${v === 0 ? 1.4 : 1}"/>`;
        g += `<text x="${L - 9}" y="${f1(sy(v) + 6)}" font-size="16" fill="${C.muted}" text-anchor="end">${yf(v)}</text>`;
      });
      (a.xt || []).forEach(v => {
        if (a.grid !== false && a.xgrid) g += `<line x1="${f1(sx(v))}" y1="${T}" x2="${f1(sx(v))}" y2="${B}" stroke="${C.grey}" stroke-width="1"/>`;
        g += `<line x1="${f1(sx(v))}" y1="${B}" x2="${f1(sx(v))}" y2="${B + 6}" stroke="${C.muted}"/>`;
        g += `<text x="${f1(sx(v))}" y="${B + 24}" font-size="16" fill="${C.muted}" text-anchor="middle">${xf(v)}</text>`;
      });
      g += `<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="${C.muted}" stroke-width="1.5"/>`;
      g += `<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="${C.muted}" stroke-width="1.5"/>`;
      if (a.xl) g += `<text x="${(L + R) / 2}" y="${B + 50}" font-size="18" fill="${C.muted}" text-anchor="middle">${a.xl}</text>`;
      if (a.yl) g += `<text transform="translate(${L - (a.ylOff || 62)} ${(T + B) / 2}) rotate(-90)" font-size="18" fill="${C.muted}" text-anchor="middle">${a.yl}</text>`;
      return g;
    };
    // a curve y = fn(x) from a to b, clipped to the plot
    F.path = (fn, a = x0, b = x1, n = 200) => {
      let d = "", pen = false;
      const lo = y0 - (y1 - y0) * 2, hi = y1 + (y1 - y0) * 2;
      for (let k = 0; k <= n; k++) {
        const x = a + (b - a) * k / n, y = fn(x);
        if (!isFinite(y) || y < lo || y > hi) { pen = false; continue; }
        d += (pen ? " L" : " M") + f1(sx(x)) + "," + f1(sy(y)); pen = true;
      }
      return d.trim();
    };
    F.curve = (fn, attrs, a, b, n) => `<path d="${F.path(fn, a, b, n)}" fill="none" clip-path="url(#${id})" ${attrs}/>`;
    F.seg = (xa, ya, xb, yb, attrs) => `<line x1="${f1(sx(xa))}" y1="${f1(sy(ya))}" x2="${f1(sx(xb))}" y2="${f1(sy(yb))}" clip-path="url(#${id})" ${attrs}/>`;
    F.dot = (x, y, r, fill, extra = "") => `<circle cx="${f1(sx(x))}" cy="${f1(sy(y))}" r="${r}" fill="${fill}" ${extra}/>`;
    // the region between two curves, from a to b
    F.band = (fa, fb, a, b, attrs = "", n = 120) => {
      if (!(b > a)) return "";
      let d = "";
      for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; d += (k ? " L" : "M") + f1(sx(x)) + "," + f1(sy(fa(x))); }
      for (let k = n; k >= 0; k--) { const x = a + (b - a) * k / n; d += " L" + f1(sx(x)) + "," + f1(sy(fb(x))); }
      return `<path d="${d} Z" clip-path="url(#${id})" ${attrs}/>`;
    };
    F.area = (fn, a, b, base = 0, attrs = "", n = 120) => {
      let d = `M${f1(sx(a))},${f1(sy(base))}`;
      for (let k = 0; k <= n; k++) { const x = a + (b - a) * k / n; d += ` L${f1(sx(x))},${f1(sy(fn(x)))}`; }
      return `<path d="${d} L${f1(sx(b))},${f1(sy(base))} Z" clip-path="url(#${id})" ${attrs}/>`;
    };
    return F;
  }
  // round ticks for a range that moves: { t:[…], lo, hi }
  function ticks(a, b, n = 5) {
    const raw = (b - a) / n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    const st = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p, lo = Math.floor(a / st) * st, hi = Math.ceil(b / st) * st, t = [];
    for (let v = lo; v <= hi + st * 1e-6; v += st) t.push(+v.toFixed(10));
    return { t, lo, hi, st };
  }
  const text = (x, y, s, attrs = "") => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" ${attrs}>${s}</text>`;
  const mv = s => `<tspan font-family="KaTeX_Math,serif" font-style="italic">${s}</tspan>`;   // a variable inside SVG text

  // drag anywhere on a chart to move one x value: onX(dataX) is called while dragging
  function dragChart(svg, F, onX) {
    svg.classList.add("chartdrag");
    const toX = ev => {
      const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      return F.ix(vb.x + (ev.clientX - r.left) / r.width * vb.width);
    };
    svg.addEventListener("pointerdown", ev => {
      if (ev.button !== 0) return;
      ev.preventDefault(); ev.stopPropagation();
      try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic events have no pointer */ }
      onX(toX(ev));
      const move = m => onX(toX(m));
      const end = () => { svg.removeEventListener("pointermove", move); svg.removeEventListener("pointerup", end); svg.removeEventListener("pointercancel", end); };
      svg.addEventListener("pointermove", move); svg.addEventListener("pointerup", end); svg.addEventListener("pointercancel", end);
    });
  }

  // ---------- registry ----------
  const registry = {};
  function opts(el) {
    const o = {};
    for (const [k, v] of Object.entries(el.dataset)) if (k !== "w" && k !== "mounted") o[k] = v !== "" && !isNaN(+v) ? +v : v;
    return o;
  }
  function mountAll() {
    document.querySelectorAll(".qw[data-w]").forEach(el => {
      const fn = registry[el.dataset.w];
      if (!fn || el.dataset.mounted) return;
      el.dataset.mounted = "1";
      el.classList.add("qw-" + el.dataset.w);
      try { fn(el, opts(el)); } catch (e) { console.error("QW " + el.dataset.w, e); el.textContent = "widget error: " + e.message; }
    });
  }
  function register(name, fn) { registry[name] = fn; if (document.readyState !== "loading") mountAll(); }
  document.addEventListener("DOMContentLoaded", mountAll);

  window.QW = { C, num, eur, pct, par, clamp, pill, bindPills, bindButtons, frame, ticks, text, mv, dragChart, register, MINUS };
})();
