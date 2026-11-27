// Week 4 widgets: simple against compound, more often is more (the ceiling e),
// and the NPV of the assembly line against the rate, with its IRR.
(function () {
  const { C, num, eur, pill, bindPills, bindButtons, frame, ticks, text, mv, dragChart, register, MINUS, clamp } = QW;

  // ---------- simple against compound, year by year ----------
  register("compound", root => {
    const s = { P: 8000, i: 6, t: 10 };
    const spec = { P: { min: 1000, max: 20000, step: 500, px: 5, fmt: v => eur(v) }, i: { min: 1, max: 15, step: 0.5, px: 10, fmt: v => num(v, v % 1 ? 1 : 0) + "%" }, t: { min: 1, max: 30, step: 1, px: 8 } };
    root.innerHTML = `
      <div class="hd">${pill("P", "put in <i>P</i>")}${pill("i", "rate <i>i</i>", "key")}${pill("t", "years <i>t</i>", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"P":8000,"i":6,"t":3}'>3 years</button><button class="qb" data-set='{"P":8000,"i":6,"t":10}'>10 years</button>
        <button class="qb" data-set='{"P":8000,"i":6,"t":25}'>25 years</button></div>
      <div class="grid" style="grid-template-columns:660px 1fr">
        <svg viewBox="0 0 660 430" width="660" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="verdict"></div><div class="note"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), ver = root.querySelector(".verdict"), note = root.querySelector(".note");
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);

    function update() {
      const i = s.i / 100, simple = t => s.P * (1 + i * t), comp = t => s.P * Math.pow(1 + i, t), T = s.t;
      const tk = ticks(0, comp(T) * 1.06, 5);
      const F = frame({ x: [-0.6, T + 0.6], y: [0, tk.hi], px: [86, 640], py: [12, 362] });
      const step = T <= 12 ? 1 : T <= 20 ? 2 : 5, xt = [];
      for (let t = 0; t <= T; t += step) xt.push(t);
      let g = F.defs() + F.axes({ xt, yt: tk.t, yf: v => "€" + num(v), xl: "end of year", yl: "balance", ylOff: 74 });
      const bw = Math.min(30, (F.sx(1) - F.sx(0)) * 0.7);
      for (let t = 0; t <= T; t++) {
        const x = F.sx(t) - bw / 2;
        g += `<rect x="${x.toFixed(1)}" y="${F.sy(simple(t)).toFixed(1)}" width="${bw.toFixed(1)}" height="${(F.sy(0) - F.sy(simple(t))).toFixed(1)}" fill="${C.ink}" opacity=".82"/>`;
        g += `<rect x="${x.toFixed(1)}" y="${F.sy(comp(t)).toFixed(1)}" width="${bw.toFixed(1)}" height="${(F.sy(simple(t)) - F.sy(comp(t))).toFixed(1)}" fill="${C.goldl}" stroke="${C.gold}" stroke-width="1"/>`;
      }
      const gap = comp(T) - simple(T);
      g += text(F.sx(T) - bw / 2 - 8, F.sy(comp(T)) + 4, `+${eur(gap)}`, `font-size="19" font-weight="700" fill="${C.gold}" text-anchor="end"`);
      g += `<rect x="${F.L + 16}" y="${F.T + 8}" width="16" height="16" fill="${C.ink}" opacity=".82"/>` + text(F.L + 40, F.T + 22, "simple", `font-size="17" fill="${C.ink}"`);
      g += `<rect x="${F.L + 110}" y="${F.T + 8}" width="16" height="16" fill="${C.goldl}" stroke="${C.gold}"/>` + text(F.L + 134, F.T + 22, "what compounding adds", `font-size="17" fill="${C.ink}"`);
      svg.innerHTML = g;

      const r = (1 + i).toFixed(i * 1000 % 10 ? 3 : 2);
      eq.innerHTML = `simple: <i>A</i> = ${num(s.P)} × (1 + ${i.toFixed(i * 1000 % 10 ? 3 : 2)} × ${T}) = ${num(simple(T), 2)}<br>
        compound: <i>A</i> = ${num(s.P)} × ${r}<sup>${T}</sup> = ${num(comp(T), 2)}<br>the gap: <b>${eur(gap, 2)}</b>`;
      ver.className = "verdict";
      ver.textContent = `Same ${num(s.i, s.i % 1 ? 1 : 0)}% every year: compounding adds ${eur(gap)} over ${T} year${T > 1 ? "s" : ""}.`;
      note.innerHTML = `in the simple column the interest repeats (${eur(s.P * i, 2)} a year); in the compound one it is ${num(s.i, s.i % 1 ? 1 : 0)}% of whatever is there, so it climbs`;
      paint(); marks();
    }
    update();
  });

  // ---------- more often is more, and the ceiling is e ----------
  register("ceiling", root => {
    const M = [1, 2, 4, 12, 52, 365, 8760, Infinity], NAME = ["yearly", "half-yearly", "quarterly", "monthly", "weekly", "daily", "hourly", "continuously"];
    const s = { m: 1, i: 12 };
    const spec = { m: { list: M, px: 26, fmt: v => (isFinite(v) ? num(v) : "∞") }, i: { min: 2, max: 20, step: 1, px: 10, fmt: v => v + "%" } };
    root.innerHTML = `
      <div class="hd">€1,000 at ${pill("i", "nominal", "")} added ${pill("m", "<i>m</i> =", "key")} times a year
        <span class="try">try</span><button class="qb" data-set='{"m":1,"i":12}'>once</button><button class="qb" data-set='{"m":365,"i":12}'>daily</button>
        <span class="try">· drag <i class="v">m</i> to the right, all the way to ∞</span></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 430" width="640" height="430"></svg>
        <div class="side"><div class="m eq"></div><table class="qt"></table><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), tab = root.querySelector("table"), ver = root.querySelector(".verdict");
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    const A = (m, i) => (isFinite(m) ? 1000 * Math.pow(1 + i / m, m) : 1000 * Math.exp(i));

    function update() {
      const i = s.i / 100, lo = A(1, i), hi = A(Infinity, i), pad = (hi - lo) * 0.12;
      const tk = ticks(lo - pad, hi + pad, 5);
      const F = frame({ x: [-0.5, 7.5], y: [tk.lo, tk.hi], px: [96, 620], py: [12, 340] });
      let g = F.defs() + F.axes({ xt: [], yt: tk.t, yf: v => "€" + num(v, tk.st >= 1 ? 0 : tk.st >= 0.1 ? 1 : 2), yl: "€1,000 after a year", ylOff: 84 });
      M.forEach((m, j) => {
        g += text(F.sx(j), F.B + 24, isFinite(m) ? num(m) : "∞", `font-size="17" fill="${m === s.m ? C.red : C.muted}" font-weight="${m === s.m ? 700 : 400}" text-anchor="middle"`);
        g += text(F.sx(j), F.B + 44, NAME[j], `font-size="14" fill="${C.muted}" text-anchor="middle"`);
      });
      g += F.seg(-0.5, hi, 7.5, hi, `stroke="${C.red}" stroke-width="2" stroke-dasharray="7 6"`);
      g += text(F.sx(-0.3), F.sy(hi) - 9, `ceiling: 1,000 × ${mv("e")}<tspan dy="-8" font-size="13">${i.toFixed(2)}</tspan><tspan dy="8"> = ${num(hi, 2)}</tspan>`, `font-size="17" fill="${C.red}"`);
      let d = "";
      M.forEach((m, j) => { d += (j ? " L" : "M") + F.sx(j).toFixed(1) + "," + F.sy(A(m, i)).toFixed(1); });
      g += `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`;
      M.forEach((m, j) => { g += F.dot(j, A(m, i), m === s.m ? 10 : 6, m === s.m ? C.red : C.ink, m === s.m ? `stroke="#fff" stroke-width="2.5"` : ""); });
      svg.innerHTML = g;

      const mi = M.indexOf(s.m), a = A(s.m, i);
      eq.innerHTML = isFinite(s.m)
        ? `<i>A</i> = 1,000 × (1 + ${i.toFixed(2)} / ${num(s.m)})<sup>${num(s.m)}</sup> = <b>${num(a, 2)}</b>`
        : `<i>A</i> = 1,000 × <i>e</i><sup>${i.toFixed(2)}</sup> = <b>${num(a, 2)}</b>`;
      tab.innerHTML = `<tr><th>added</th><th>after a year</th><th>more than once</th></tr>` + M.map((m, j) =>
        `<tr style="${m === s.m ? `background:${C.redbg};font-weight:700` : ""}"><td style="font-family:'Source Sans 3',sans-serif">${NAME[j]}</td><td>${num(A(m, i), 2)}</td><td>${j ? "+" + num(A(m, i) - lo, 2) : ""}</td></tr>`).join("");
      ver.className = "verdict";
      ver.textContent = mi === 0 ? `Once a year: ${num(lo, 2)}. Every step to the right helps, and by less each time.`
        : `${NAME[mi][0].toUpperCase() + NAME[mi].slice(1)}: ${num(a - lo, 2)} more than once a year; ${isFinite(s.m) ? num(hi - a, 2) + " short of the ceiling." : "that is the ceiling, e."}`;
      paint(); marks();
    }
    update();
  });

  // ---------- NPV against the rate; the crossing is the IRR ----------
  register("npv", root => {
    const BASE = [-2400, 700, 800, 900, 1000], LATE = [-2400, 0, 700, 800, 900, 1000];
    const s = { r: 9, late: 0 };
    const spec = { r: { min: 0, max: 25, step: 0.5, px: 5, fmt: v => num(v, v % 1 ? 1 : 0) + "%" } };
    root.innerHTML = `
      <div class="hd">${pill("r", "cost of capital <i>r</i>", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"r":5}'>5%</button><button class="qb" data-set='{"r":9}'>9%</button><button class="qb" data-set='{"r":12}'>12%</button><button class="qb" data-set='{"r":15}'>15%</button>
        <button class="qb tog">delay the €700k a year</button><span class="try">· or drag on the curve</span></div>
      <div class="grid" style="grid-template-columns:600px 1fr">
        <svg viewBox="0 0 600 430" width="600" height="430"></svg>
        <div class="side"><table class="qt"></table><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), tab = root.querySelector("table"), ver = root.querySelector(".verdict"), tog = root.querySelector(".tog");
    const F = frame({ x: [0, 25], y: [-800, 1200], px: [86, 580], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.r = Math.round(clamp(x, 0, 25) * 2) / 2; update(); });
    tog.addEventListener("click", ev => { ev.stopPropagation(); s.late = s.late ? 0 : 1; tog.blur(); update(); });
    const npv = (cf, r) => cf.reduce((a, c, t) => a + c / Math.pow(1 + r, t), 0);
    function irr(cf) { let a = 0, b = 1; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (npv(cf, m) > 0) a = m; else b = m; } return (a + b) / 2; }

    function update() {
      const cf = s.late ? LATE : BASE, r = s.r / 100, v = npv(cf, r), R = irr(cf), other = s.late ? BASE : LATE;
      let g = F.defs() + F.axes({ xt: [0, 5, 10, 15, 20, 25], yt: [-800, -400, 0, 400, 800, 1200], xf: v => v + "%", yf: v => (v === 0 ? "0" : (v < 0 ? MINUS : "") + "€" + num(Math.abs(v)) + "k"), xl: "cost of capital r", yl: "NPV", ylOff: 74 });
      g += F.curve(x => npv(other, x / 100), `stroke="${C.grey}" stroke-width="3" stroke-dasharray="6 6"`);
      g += F.curve(x => npv(cf, x / 100), `stroke="${C.ink}" stroke-width="4.5"`);
      g += F.seg(R * 100, -800, R * 100, 0, `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`) + F.dot(R * 100, 0, 8, C.gold, `stroke="#fff" stroke-width="2"`);
      g += text(F.sx(R * 100) + 10, F.sy(0) - 12, `IRR ${num(R * 100, 1)}%`, `font-size="18" font-weight="700" fill="${C.gold}"`);
      const col = v > 0.005 ? C.green : v < -0.005 ? C.red : C.gold;
      g += F.seg(s.r, 0, s.r, v, `stroke="${col}" stroke-width="6" opacity=".75"`) + F.dot(s.r, v, 9, col, `stroke="#fff" stroke-width="2.5"`);
      g += text(F.R - 4, F.T + 20, s.late ? "dashed: on time" : "dashed: €700k a year late", `font-size="16" fill="${C.muted}" text-anchor="end"`);
      svg.innerHTML = g;

      const fac = t => 1 / Math.pow(1 + r, t);
      tab.innerHTML = `<tr><th>year</th><th>flow €k</th><th>× factor</th><th>today €k</th></tr>` +
        cf.map((c, t) => `<tr><td>${t}</td><td>${num(c)}</td><td>${fac(t).toFixed(4)}</td><td>${num(c * fac(t), 2)}</td></tr>`).join("") +
        `<tr class="tot"><td colspan="3" style="text-align:right">NPV at ${num(s.r, s.r % 1 ? 1 : 0)}%</td><td style="color:${col}">${v > 0 ? "+" : ""}${num(v, 2)}</td></tr>`;
      ver.className = "verdict " + (v > 0.005 ? "good" : v < -0.005 ? "bad" : "even");
      ver.textContent = v > 0.005 ? `Build it: brought to today it leaves €${num(v)}k over its cost. Room to the IRR: ${num(R * 100 - s.r, 1)} points.`
        : v < -0.005 ? `Don't: at ${num(s.r, s.r % 1 ? 1 : 0)}% the line does not pay for its money (IRR ${num(R * 100, 1)}%).` : "NPV zero: this rate is the IRR.";
      tog.classList.toggle("sel", !!s.late);
      paint(); marks();
    }
    update();
  });
})();
