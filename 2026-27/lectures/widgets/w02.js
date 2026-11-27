// Week 2 widgets: average cost and its floor, the secant becoming the tangent,
// the tangent walking the profit curve, thinner slices for the definite integral.
(function () {
  const { C, num, eur, pill, bindPills, bindButtons, frame, text, mv, dragChart, register, MINUS, clamp } = QW;
  const k = v => (v === 0 ? "0" : (v < 0 ? MINUS : "") + "€" + num(Math.abs(v) / 1000) + "k");

  // ---------- the rent, split thinner and thinner ----------
  register("avgcost", root => {
    const s = { q: 30, F: 60000 };
    const spec = { q: { min: 1, max: 400, step: 1, px: 2 }, F: { min: 0, max: 120000, step: 1000, px: 3, fmt: v => eur(v) } };
    root.innerHTML = `
      <div class="hd">${pill("q", "bikes <i>q</i>", "key")}${pill("F", "rent")}<span class="try">try</span>
        <button class="qb" data-set='{"q":30}'>30 bikes</button><button class="qb" data-set='{"q":300}'>300 bikes</button>
        <button class="qb" data-set='{"q":5}'>5 bikes</button><span class="try">· or drag on the curve</span></div>
      <div class="grid" style="grid-template-columns:200px 590px 1fr; gap:0 18px">
        <svg class="bar" viewBox="0 0 200 430" width="200" height="430"></svg>
        <svg class="ac" viewBox="0 0 590 430" width="590" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="verdict"></div></div></div>`;
    const bar = root.querySelector("svg.bar"), svg = root.querySelector("svg.ac"), eq = root.querySelector(".eq"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 400], y: [0, 3000], px: [76, 570], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.q = Math.round(clamp(x, 1, 400)); update(); });

    function update() {
      const share = s.F / s.q, ac = share + 400, AC = q => s.F / q + 400;
      // one bike, as a bar: the parts at the bottom, the rent on top
      const by = v => 362 - Math.min(v, 3000) / 3000 * 350;
      let b = `<text x="100" y="${384}" font-size="17" fill="${C.muted}" text-anchor="middle">one bike</text>`;
      b += `<rect x="55" y="${by(400)}" width="90" height="${362 - by(400)}" fill="${C.ink}"/>`;
      b += `<rect x="55" y="${by(ac)}" width="90" height="${by(400) - by(ac)}" fill="${C.goldl}" stroke="${C.gold}" stroke-width="2"/>`;
      if (ac > 3000) b += `<text x="100" y="${by(3000) + 22}" font-size="22" fill="${C.gold}" text-anchor="middle">↑</text>`;
      b += `<text x="100" y="${by(400) + 24}" font-size="16" fill="#fff" text-anchor="middle">parts €400</text>`;
      if (by(400) - by(ac) > 46) b += `<text x="100" y="${(by(400) + by(ac)) / 2 + 2}" font-size="16" fill="${C.ink}" text-anchor="middle">rent</text>
        <text x="100" y="${(by(400) + by(ac)) / 2 + 21}" font-size="17" font-weight="700" fill="${C.ink}" text-anchor="middle">${eur(share)}</text>`;
      b += `<text x="100" y="${Math.max(18, by(ac) - 10)}" font-size="19" font-weight="700" fill="${C.red}" text-anchor="middle">${eur(ac)}</text>`;
      bar.innerHTML = b;

      let g = F.defs() + F.axes({ xt: [0, 100, 200, 300, 400], yt: [0, 500, 1000, 1500, 2000, 2500, 3000], yf: v => "€" + num(v), xl: "bikes a month, q", yl: "cost of one bike", ylOff: 66 });
      g += F.seg(0, 400, 400, 400, `stroke="${C.ink}" stroke-width="2" stroke-dasharray="7 6"`);
      g += text(F.sx(400) - 4, F.sy(400) + 24, "the floor: €400 of parts", `font-size="17" fill="${C.ink}" text-anchor="end"`);
      g += F.curve(AC, `stroke="${C.red}" stroke-width="4.5"`, 1, 400, 400);
      if (ac <= 3000) {
        g += F.seg(s.q, 400, s.q, ac, `stroke="${C.gold}" stroke-width="6" opacity=".9"`);
        g += F.dot(s.q, ac, 9, C.red, `stroke="#fff" stroke-width="2.5"`);
      }
      g += text(F.sx(400) - 4, F.sy(AC(400)) - 14, `${mv("AC")}(${mv("q")}) = ${num(s.F)} / ${mv("q")} + 400`, `font-size="18" fill="${C.red}" text-anchor="end"`);
      svg.innerHTML = g;

      eq.innerHTML = `<i>AC</i>(${s.q}) = ${num(s.F)} / ${s.q} + 400<br>= ${num(share, share % 1 ? 2 : 0)} + 400 = <b>${eur(ac, ac % 1 ? 2 : 0)}</b>
        <div class="note" style="margin-top:10px">as <span class="m"><i>q</i> → 0<sup>+</sup></span>: one bike carries the whole rent, <span class="m"><i>AC</i> → +∞</span><br>
        as <span class="m"><i>q</i> → ∞</span>: the rent per bike → 0, <span class="m"><i>AC</i> → 400</span></div>`;
      ver.className = "verdict";
      ver.textContent = `At ${s.q} bike${s.q > 1 ? "s" : ""} each carries ${eur(share, share % 1 ? 2 : 0)} of rent. The €400 of parts never shrinks.`;
      paint(); marks();
    }
    update();
  });

  // ---------- two points become one: the secant turns into the tangent ----------
  register("secant", root => {
    const H = [60, 40, 20, 10, 5, 2, 1, 0.5, 0.1, 0.01];
    const s = { a: 80, h: 40 };
    const spec = {
      a: { min: 20, max: 260, step: 5, px: 4 },
      h: { list: H, px: 22, fmt: v => num(v, v < 1 ? (v < 0.1 ? 2 : 1) : 0) }
    };
    const pi = q => -4 * q * q + 1200 * q - 60000;
    root.innerHTML = `
      <div class="hd">at ${pill("a", "<i>q</i> =")} take a step ${pill("h", "<i>h</i> =", "key")}<span class="try">drag <i class="v">h</i> right to shrink it</span>
        <button class="qb" data-set='{"a":80,"h":40}'>from 80 to 120</button><button class="qb" data-set='{"a":80,"h":1}'>the 81st bike</button></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 430" width="640" height="430"></svg>
        <div class="side"><div class="m eq"></div><table class="qt"></table><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), tab = root.querySelector("table"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 300], y: [-60000, 40000], px: [92, 620], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    const hf = v => num(v, v < 1 ? (v < 0.1 ? 2 : 1) : 0);

    function update() {
      const a = s.a, h = s.h, m = (pi(a + h) - pi(a)) / h, d = 1200 - 8 * a;
      let g = F.defs() + F.axes({ xt: [0, 50, 100, 150, 200, 250, 300], yt: [-60000, -40000, -20000, 0, 20000, 40000], yf: k, xl: "bikes a month, q", yl: "profit π(q)", ylOff: 74 });
      g += F.curve(pi, `stroke="${C.green}" stroke-width="4.5"`);
      if (h <= 2) g += F.seg(0, pi(a) - d * a, 300, pi(a) + d * (300 - a), `stroke="${C.gold}" stroke-width="3" stroke-dasharray="8 6"`);
      g += F.seg(0, pi(a) - m * a, 300, pi(a) + m * (300 - a), `stroke="${C.navy}" stroke-width="3"`);
      if (h >= 5) {
        g += F.seg(a, pi(a), a + h, pi(a), `stroke="${C.muted}" stroke-width="2"`) + F.seg(a + h, pi(a), a + h, pi(a + h), `stroke="${C.muted}" stroke-width="2"`);
        g += text((F.sx(a) + F.sx(a + h)) / 2, F.sy(pi(a)) + 22, `${mv("h")} = ${hf(h)}`, `font-size="17" fill="${C.muted}" text-anchor="middle"`);
        g += F.dot(a + h, pi(a + h), 8, C.navy, `stroke="#fff" stroke-width="2"`);
      }
      g += F.dot(a, pi(a), 9, C.ink, `stroke="#fff" stroke-width="2.5"`);
      svg.innerHTML = g;

      eq.innerHTML = `slope = [<i>π</i>(${a} + <i>h</i>) − <i>π</i>(${a})] / <i>h</i><br>= [${num(pi(a + h), h < 1 ? 2 : 0)} − ${num(pi(a))}] / ${hf(h)} = <b>${num(m, h < 1 ? 2 : 0)}</b>`;
      tab.innerHTML = `<tr><th><i class="v">h</i></th><th>slope</th></tr>` +
        [40, 10, 1, 0.1, 0.01].map(v => `<tr style="${v === h ? `background:${C.navybg};font-weight:700` : ""}"><td>${hf(v)}</td><td>${num((pi(a + v) - pi(a)) / v, v < 1 ? 2 : 0)}</td></tr>`).join("") +
        `<tr class="tot"><td><i class="v">h</i> → 0</td><td>${num(d)}</td></tr>`;
      ver.className = "verdict";
      ver.textContent = h === 1 ? `h = 1 is bike ${a + 1}: it adds ${eur(m)}. The slope at ${a} itself is ${eur(d)}.`
        : h <= 0.1 ? `The two points have become one: the slope at ${a} is ${eur(d)} a bike.`
        : `Over ${a} to ${a + h} profit rises ${eur(m)} a bike on average. Shrink h: it heads for ${eur(d)}.`;
      paint(); marks();
    }
    update();
  });

  // ---------- the tangent walks the curve; then move the price ----------
  register("tangent", root => {
    const s = { q: 80, b: 4 };
    const spec = { q: { min: 0, max: 300, step: 5, px: 3 }, b: { min: 2, max: 6, step: 0.5, px: 14, fmt: v => "€" + num(v, v % 1 ? 1 : 0) } };
    root.innerHTML = `
      <div class="hd">${pill("q", "bikes <i>q</i>", "key")}${pill("b", "price cut per extra bike")}<span class="try">try</span>
        <button class="qb" data-set='{"q":80}'>80</button><button class="qb" data-set='{"q":150}'>150</button><button class="qb" data-set='{"q":220}'>220</button>
        <button class="qb" data-set='{"b":3}'>cut €3</button><span class="try">· or drag on the curve</span></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 430" width="640" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 300], y: [-100000, 140000], px: [92, 620], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.q = Math.round(clamp(x, 0, 300) / 5) * 5; update(); });
    const bf = v => num(v, v % 1 ? 1 : 0);

    function update() {
      const b = s.b, pi = q => -b * q * q + 1200 * q - 60000, d = q => 1200 - 2 * b * q, qs = 600 / b, q = s.q, m = d(q);
      let g = F.defs() + F.axes({ xt: [0, 50, 100, 150, 200, 250, 300], yt: [-100000, -50000, 0, 50000, 100000], yf: k, xl: "bikes a month, q", yl: "profit π(q)", ylOff: 74 });
      if (qs <= 300) g += F.seg(qs, -100000, qs, pi(qs), `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`) +
        text(F.sx(qs) + 8, F.sy(-85000), `top: ${bf(qs)} bikes`, `font-size="17" fill="${C.gold}" font-weight="700"`);
      g += F.curve(pi, `stroke="${C.green}" stroke-width="4.5"`);
      const col = Math.abs(m) < 1e-9 ? C.gold : m > 0 ? C.green : C.red;
      g += F.seg(q - 55, pi(q) - 55 * m, q + 55, pi(q) + 55 * m, `stroke="${C.navy}" stroke-width="4" stroke-linecap="round"`);
      g += F.dot(q, pi(q), 9, col, `stroke="#fff" stroke-width="2.5"`);
      g += text(F.sx(q), F.sy(pi(q)) + 34, `slope ${eur(m)}`, `font-size="18" font-weight="700" fill="${col}" text-anchor="middle"`);
      svg.innerHTML = g;

      eq.innerHTML = `<i>p</i> = 1600 − ${bf(b)}<i>q</i> &nbsp;⇒&nbsp; <i>π</i>(<i>q</i>) = −${bf(b)}<i>q</i>² + 1200<i>q</i> − 60,000<br>
        <i>π</i><span class="pr">′</span>(<i>q</i>) = −${bf(2 * b)}<i>q</i> + 1200<br>
        <i>π</i><span class="pr">′</span>(${q}) = −${num(2 * b * q)} + 1200 = <b>${num(m)}</b><br>
        <i>π</i><span class="pr">′</span>(<i>q</i>) = 0 &nbsp;⇒&nbsp; <i>q</i> = 1200 / ${bf(2 * b)} = ${bf(qs)}`;
      box.innerHTML = `profit at ${q}: <b>${eur(pi(q))}</b> · at the top: <b>${eur(pi(qs))}</b>`;
      if (Math.abs(m) < 1e-9) { ver.className = "verdict even"; ver.textContent = "Zero: the next bike adds nothing. This is the top: stop here."; }
      else if (m > 0) { ver.className = "verdict good"; ver.textContent = `Positive: the next bike adds about ${eur(m)}. Make more.`; }
      else { ver.className = "verdict bad"; ver.textContent = `Negative: the next bike costs about ${eur(-m)}. Make fewer.`; }
      paint(); marks();
    }
    update();
  });

  // ---------- thinner slices, truer area ----------
  register("riemann", root => {
    const s = { n: 4 };
    const spec = { n: { list: [1, 2, 4, 5, 8, 10, 20, 50, 100], px: 22 } };
    const MC = q => 0.8 * q + 3;
    root.innerHTML = `
      <div class="hd">${pill("n", "slices <i>n</i>", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"n":4}'>4</button><button class="qb" data-set='{"n":8}'>8</button>
        <button class="qb" data-set='{"n":20}'>20</button><button class="qb" data-set='{"n":50}'>50</button></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 430" width="640" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 20], y: [0, 20], px: [80, 620], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);

    function update() {
      const n = s.n, w = 20 / n;
      let sum = 0, g = F.defs() + F.axes({ xt: [0, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20], yf: v => "€" + v, xl: "units, q", yl: "marginal cost MC(q)", ylOff: 56 });
      g += F.area(MC, 0, 20, 0, `fill="${C.redbg}"`);
      for (let i = 0; i < n; i++) {
        const x = i * w, h = MC(x); sum += h * w;
        g += `<rect x="${F.sx(x).toFixed(1)}" y="${F.sy(h).toFixed(1)}" width="${(F.sx(x + w) - F.sx(x)).toFixed(1)}" height="${(F.sy(0) - F.sy(h)).toFixed(1)}" fill="${C.goldl}" stroke="${n <= 50 ? C.gold : "none"}" stroke-width="1.2"/>`;
      }
      g += F.curve(MC, `stroke="${C.ink}" stroke-width="4"`);
      g += text(F.sx(0.6), F.sy(18), `${mv("MC")} = 0.8${mv("q")} + 3`, `font-size="19" fill="${C.ink}"`);
      svg.innerHTML = g;
      const ws = num(w, w % 1 ? (w * 10 % 1 ? 2 : 1) : 0);
      eq.innerHTML = `width of a slice = 20 / ${n} = ${ws}<br>height = <i>MC</i> at its left edge<br>
        sum of the slices = <b>${num(sum, sum % 1 ? 1 : 0)}</b><br>
        <span style="color:${C.red}">∫<sub>0</sub><sup>20</sup> (0.8<i>q</i> + 3) d<i>q</i> = [0.4<i>q</i>² + 3<i>q</i>]<sub>0</sub><sup>20</sup> = 220</span>`;
      box.innerHTML = `pink, not gold: <b>${num(220 - sum, (220 - sum) % 1 ? 1 : 0)}</b> the slices still miss`;
      ver.className = "verdict";
      ver.textContent = `${n} slice${n > 1 ? "s" : ""}: ${num(sum, sum % 1 ? 1 : 0)}. Thinner slices, truer area; the limit is 220.`;
      paint(); marks();
    }
    update();
  });
})();
