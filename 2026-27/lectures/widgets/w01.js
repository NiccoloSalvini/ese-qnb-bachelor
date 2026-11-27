// Week 1 widgets: break-even, the revenue rectangle, the profitable window, doubling time.
// Arno Bikes: rent €60,000 a month, parts €400 a bike, list price €1,000, demand p = 1600 − 4q.
(function () {
  const { C, num, eur, pill, bindPills, bindButtons, frame, text, mv, dragChart, register, MINUS } = QW;
  const k = v => (v === 0 ? "0" : (v < 0 ? MINUS : "") + "€" + num(Math.abs(v) / 1000) + "k");
  const q1 = v => (Math.abs(v - Math.round(v)) < 1e-9 ? num(v) : num(v, 1));

  // ---------- break-even: move the price, then raise the rent ----------
  register("breakeven", root => {
    const s = { p: 1000, F: 60000, v: 400, q: 80 };
    const spec = {
      p: { min: 450, max: 2000, step: 50, fmt: v => eur(v) },
      F: { min: 0, max: 150000, step: 1000, px: 4, fmt: v => eur(v) },
      v: { min: 0, max: 900, step: 25, fmt: v => eur(v) }
    };
    root.innerHTML = `
      <div class="hd">${pill("p", "price <i>p</i>", "key")}${pill("F", "rent")}${pill("v", "parts per bike")}
        <span class="try">try</span>
        <button class="qb" data-set='{"p":1000,"F":60000,"v":400}'>the case</button>
        <button class="qb" data-set='{"p":1600,"F":60000,"v":400}'>price €1,600</button>
        <button class="qb" data-set='{"p":1000,"F":72000,"v":400}'>rent €72,000</button></div>
      <div class="grid" style="grid-template-columns:660px 1fr">
        <svg viewBox="0 0 660 440" width="660" height="440"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div>
          <div class="note">drag on the chart to read any quantity</div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 250], y: [0, 250000], px: [88, 640], py: [12, 372] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.q = Math.round(QW.clamp(x, 0, 250)); update(); });

    function update() {
      const R = q => s.p * q, Co = q => s.F + s.v * q, m = s.p - s.v, qs = m > 0 ? s.F / m : Infinity;
      let g = F.defs() + F.axes({ xt: [0, 50, 100, 150, 200, 250], yt: [0, 50000, 100000, 150000, 200000, 250000], yf: k, xl: "bikes a month, q", yl: "euros a month", ylOff: 70 });
      g += F.band(Co, R, 0, Math.min(qs, 250), `fill="${C.redbg}"`);
      if (qs < 250) g += F.band(R, Co, qs, 250, `fill="${C.greenbg}"`);
      g += F.curve(Co, `stroke="${C.red}" stroke-width="4"`) + F.curve(R, `stroke="${C.ink}" stroke-width="4"`);
      const xr = Math.min(235, 225000 / s.p);
      g += text(F.sx(xr) - 12, F.sy(R(xr)) - 4, "revenue R", `font-size="18" font-weight="700" fill="${C.ink}" text-anchor="end"`);
      g += text(F.sx(250) - 4, F.sy(Math.min(Co(250), 245000)) + 24, "cost C", `font-size="18" font-weight="700" fill="${C.red}" text-anchor="end"`);
      // the quantity being read
      const yq = Math.max(R(s.q), Co(s.q));
      g += F.seg(s.q, 0, s.q, Math.min(yq, 250000), `stroke="${C.muted}" stroke-width="1.5" stroke-dasharray="4 5"`);
      g += F.seg(s.q, Math.min(R(s.q), 250000), s.q, Math.min(Co(s.q), 250000), `stroke="${R(s.q) >= Co(s.q) ? C.green : C.red}" stroke-width="7" stroke-linecap="butt" opacity=".85"`);
      if (qs <= 250) {
        g += F.seg(qs, 0, qs, R(qs), `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`);
        g += F.dot(qs, R(qs), 9, C.gold, `stroke="#fff" stroke-width="2.5"`);
        g += text(F.sx(qs) + 12, F.sy(R(qs)) + 26, `break-even ${mv("q")}* = ${q1(qs)}`, `font-size="19" font-weight="700" fill="${C.gold}"`);
      }
      svg.innerHTML = g;

      const pv = num(s.p), Fv = num(s.F), vv = num(s.v);
      eq.innerHTML = m > 0
        ? `<i>R</i>(<i>q</i>) = ${pv} <i>q</i><br><i>C</i>(<i>q</i>) = ${Fv} + ${vv} <i>q</i><br>
           ${pv} <i>q</i> = ${Fv} + ${vv} <i>q</i><br>${num(m)} <i>q</i> = ${Fv}<br>
           <i>q</i>* = ${Fv} / ${num(m)} = <b>${q1(qs)}</b>`
        : `<i>R</i>(<i>q</i>) = ${pv} <i>q</i><br><i>C</i>(<i>q</i>) = ${Fv} + ${vv} <i>q</i><br>price ≤ parts: the lines never meet`;
      const pr = R(s.q) - Co(s.q);
      box.innerHTML = `at <span class="m"><i>q</i> = ${s.q}</span>: revenue ${eur(R(s.q))}, cost ${eur(Co(s.q))}<br>
        <b style="color:${pr >= 0 ? C.green : C.red}">${pr >= 0 ? "profit" : "loss"} ${eur(Math.abs(pr))}</b>`;
      if (m <= 0) { ver.className = "verdict bad"; ver.textContent = "Every bike loses money: no quantity breaks even."; }
      else {
        ver.className = "verdict";
        const whole = Math.abs(qs - Math.round(qs)) < 1e-9;
        ver.innerHTML = `Each bike leaves ${eur(m)} towards the rent: ` +
          (whole ? `${num(qs)} bikes cover it.` : `from ${num(Math.ceil(qs))} bikes on, no loss.`) + (qs > 250 ? " (off the chart)" : "");
      }
      paint(); marks();
    }
    update();
  });

  // ---------- the revenue rectangle sweeps out a parabola ----------
  register("rectangle", root => {
    const s = { q: 50, cost: 0 };
    const spec = { q: { min: 0, max: 400, step: 5, px: 3 } };
    const P = q => 1600 - 4 * q, Rv = q => (1600 - 4 * q) * q, Co = q => 60000 + 400 * q;
    root.innerHTML = `
      <div class="hd">${pill("q", "bikes <i>q</i>", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"q":50}'>50</button><button class="qb" data-set='{"q":150}'>150</button>
        <button class="qb" data-set='{"q":200}'>200</button><button class="qb" data-set='{"q":300}'>300</button>
        <button class="qb tog">add the cost</button>
        <span class="try">· or drag on either chart</span></div>
      <div class="grid" style="grid-template-columns:560px 1fr; gap:0 10px">
        <svg class="a" viewBox="0 0 560 410" width="560" height="410"></svg>
        <svg class="b" viewBox="0 0 600 410" width="600" height="410"></svg></div>
      <div class="grid" style="grid-template-columns:560px 1fr; gap:0 10px; margin-top:2px">
        <div class="m eq" style="font-size:22px"></div><div class="verdict"></div></div>`;
    const A = root.querySelector("svg.a"), B = root.querySelector("svg.b"), eq = root.querySelector(".eq"), ver = root.querySelector(".verdict");
    const tog = root.querySelector(".tog");
    const FA = frame({ x: [0, 400], y: [0, 1600], px: [78, 540], py: [12, 330] });
    const FB = frame({ x: [0, 400], y: [0, 180000], px: [86, 580], py: [12, 330] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    const setQ = x => { s.q = Math.round(QW.clamp(x, 0, 400) / 5) * 5; update(); };
    dragChart(A, FA, setQ); dragChart(B, FB, setQ);
    tog.addEventListener("click", ev => { ev.stopPropagation(); s.cost = s.cost ? 0 : 1; tog.blur(); update(); });

    function update() {
      const q = s.q, p = P(q), r = Rv(q);
      let a = FA.defs() + FA.axes({ xt: [0, 100, 200, 300, 400], yt: [0, 400, 800, 1200, 1600], yf: v => "€" + num(v), xl: "bikes q", yl: "price p", ylOff: 66 });
      a += `<rect x="${FA.sx(0)}" y="${FA.sy(p)}" width="${FA.sx(q) - FA.sx(0)}" height="${FA.sy(0) - FA.sy(p)}" fill="${C.goldbg}" stroke="${C.gold}" stroke-width="2.5"/>`;
      a += FA.curve(P, `stroke="${C.ink}" stroke-width="4"`);
      a += FA.dot(q, p, 9, C.gold, `stroke="#fff" stroke-width="2.5"`);
      const wide = FA.sx(q) - FA.sx(0) > 150;
      if (p >= 120) a += text(wide ? (FA.sx(0) + FA.sx(q)) / 2 : FA.sx(q) + 12, (FA.sy(p) + FA.sy(0)) / 2 + 8, `R = ${eur(r)}`, `font-size="20" font-weight="700" fill="${C.gold}" text-anchor="${wide ? "middle" : "start"}"`);
      a += text(FA.sx(400) - 4, FA.sy(1450), `demand ${mv("p")} = 1600 − 4${mv("q")}`, `font-size="18" fill="${C.ink}" text-anchor="end"`);
      A.innerHTML = a;

      let b = FB.defs() + FB.axes({ xt: [0, 100, 200, 300, 400], yt: [0, 60000, 120000, 180000], yf: k, xl: "bikes q", yl: "revenue R(q)", ylOff: 72 });
      b += FB.curve(Rv, `stroke="${C.grey}" stroke-width="2.5" stroke-dasharray="6 6"`);
      if (s.cost) {
        b += FB.curve(Co, `stroke="${C.red}" stroke-width="3.5"`);
        b += text(FB.sx(400) - 4, FB.sy(170000), "cost C", `font-size="18" font-weight="700" fill="${C.red}" text-anchor="end"`);
        const c = Co(q);
        b += FB.seg(q, Math.min(r, 180000), q, Math.min(c, 180000), `stroke="${r >= c ? C.green : C.red}" stroke-width="7" opacity=".8"`);
      }
      b += FB.curve(Rv, `stroke="${C.ink}" stroke-width="4.5"`, 0, q, 120);
      b += FB.seg(q, 0, q, r, `stroke="${C.gold}" stroke-width="2" stroke-dasharray="5 5"`);
      b += FB.dot(q, r, 9, C.gold, `stroke="#fff" stroke-width="2.5"`);
      if (q >= 200) b += FB.dot(200, 160000, 5, C.ink) + text(FB.sx(200), FB.sy(160000) - 14, "top: 200 bikes, €160k", `font-size="17" fill="${C.ink}" text-anchor="middle"`);
      B.innerHTML = b;

      eq.innerHTML = `<i>p</i> = 1600 − 4 × ${q} = ${num(p)}<br><i>R</i> = <i>p</i> × <i>q</i> = ${num(p)} × ${q} = <b>${eur(r)}</b>` +
        (s.cost ? `<br><i>π</i> = ${eur(r)} − ${eur(Co(q))} = <b style="color:${r >= Co(q) ? C.green : C.red}">${eur(r - Co(q))}</b>` : "");
      if (q < 200) { ver.className = "verdict good"; ver.textContent = "More bikes, more revenue: the rectangle is still growing."; }
      else if (q === 200) { ver.className = "verdict even"; ver.textContent = "The top: €160,000 at 200 bikes and €800 a bike."; }
      else { ver.className = "verdict bad"; ver.textContent = "More bikes, less revenue: the price now falls faster than the volume grows."; }
      tog.classList.toggle("sel", !!s.cost);
      paint(); marks();
    }
    update();
  });

  // ---------- push the fixed cost: where do the two break-evens merge? ----------
  register("window", root => {
    const s = { F: 60000 };
    const spec = { F: { min: 0, max: 140000, step: 1000, px: 3, fmt: v => eur(v) } };
    root.innerHTML = `
      <div class="hd">${pill("F", "rent", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"F":60000}'>€60,000</button><button class="qb" data-set='{"F":90000}'>€90,000</button>
        <button class="qb" data-set='{"F":110000}'>€110,000</button></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 440" width="640" height="440"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 300], y: [-150000, 100000], px: [92, 620], py: [12, 372] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);

    function update() {
      const pi = q => -4 * q * q + 1200 * q - s.F, c4 = s.F / 4, D = 90000 - s.F;
      let g = F.defs() + F.axes({ xt: [0, 50, 100, 150, 200, 250, 300], yt: [-150000, -100000, -50000, 0, 50000, 100000], yf: k, xl: "bikes a month, q", yl: "profit π(q)", ylOff: 74 });
      let r1 = null, r2 = null;
      if (D >= 0) { r1 = (300 - Math.sqrt(D)) / 2; r2 = (300 + Math.sqrt(D)) / 2; }
      if (D > 0) g += F.area(pi, r1, r2, 0, `fill="${C.greenbg}"`);
      g += F.curve(pi, `stroke="${C.green}" stroke-width="4.5"`);
      g += F.dot(150, pi(150), 8, C.green, `stroke="#fff" stroke-width="2"`);
      g += text(F.sx(150), F.sy(pi(150)) + (pi(150) > 60000 ? 30 : -16), `top ${eur(pi(150))}`, `font-size="18" font-weight="700" fill="${C.green}" text-anchor="middle"`);
      if (D > 0) [r1, r2].forEach((r, i) => {
        g += F.dot(r, 0, 9, C.red, `stroke="#fff" stroke-width="2.5"`);
        g += text(F.sx(r) + (i ? 12 : -12), F.sy(0) - 12, num(r, 1), `font-size="19" font-weight="700" fill="${C.red}" text-anchor="${i ? "start" : "end"}"`);
      });
      if (D === 0) g += F.dot(150, 0, 10, C.gold, `stroke="#fff" stroke-width="2.5"`);
      svg.innerHTML = g;

      const sgn = D > 0 ? "&gt; 0" : D === 0 ? "= 0" : "&lt; 0";
      eq.innerHTML = `<i>π</i>(<i>q</i>) = −4<i>q</i>² + 1200<i>q</i> − ${num(s.F)}<br>
        <span class="note">÷ (−4):</span> <i>q</i>² − 300<i>q</i> + ${num(c4)} = 0<br>
        <i>b</i>² − 4<i>ac</i> = 300² − 4 × ${num(c4)} = <b>${num(D)}</b> ${sgn}` +
        (D > 0 ? `<br><i>q</i> = (300 ± √${num(D)}) / 2 = ${num(r1, 1)}, ${num(r2, 1)}` : D === 0 ? `<br><i>q</i> = 300 / 2 = 150` : "");
      box.innerHTML = `top of the hill: <span class="m"><i>π</i>(150) = 90,000 − ${num(s.F)} = ${eur(pi(150))}</span>`;
      if (D > 0) { ver.className = "verdict good"; ver.textContent = `Two break-evens: profit between ${num(r1, 1)} and ${num(r2, 1)} bikes.`; }
      else if (D === 0) { ver.className = "verdict even"; ver.textContent = "One break-even, at 150: the top just touches zero."; }
      else { ver.className = "verdict bad"; ver.textContent = "No roots: no quantity covers the rent. No viable scale."; }
      paint(); marks();
    }
    update();
  });

  // ---------- linear against exponential: doubling time ----------
  register("growth", root => {
    const s = { g: 12, R0: 1.2, t: 6 };
    const spec = { g: { min: 1, max: 30, step: 1, fmt: v => v + "%" }, R0: { min: 0.4, max: 2, step: 0.1, px: 8, fmt: v => "€" + v.toFixed(1) + "M" } };
    root.innerHTML = `
      <div class="hd">${pill("g", "growth a year", "key")}${pill("R0", "revenue today")}<span class="try">try</span>
        <button class="qb" data-set='{"g":12,"R0":1.2}'>the case</button><button class="qb" data-set='{"g":6,"R0":1.2}'>6%</button>
        <button class="qb" data-set='{"g":24,"R0":1.2}'>24%</button><span class="try">· drag on the chart to move the year</span></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 440" width="640" height="440"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 20], y: [0, 6], px: [80, 620], py: [12, 372] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.t = Math.round(QW.clamp(x, 0, 20)); update(); });

    function update() {
      const g = s.g / 100, E = t => s.R0 * Math.pow(1 + g, t), Ln = t => s.R0 * (1 + g * t);
      const td = Math.log(2) / Math.log(1 + g), tl = 1 / g, dbl = 2 * s.R0;
      let h = F.defs() + F.axes({ xt: [0, 5, 10, 15, 20], yt: [0, 1, 2, 3, 4, 5, 6], yf: v => "€" + v + "M", xl: "years from now, t", yl: "revenue", ylOff: 62 });
      h += F.seg(0, dbl, 20, dbl, `stroke="${C.gold}" stroke-width="2" stroke-dasharray="7 6"`);
      h += text(F.sx(0) + 8, F.sy(dbl) - 8, `double: €${dbl.toFixed(1)}M`, `font-size="17" fill="${C.gold}"`);
      h += F.curve(Ln, `stroke="${C.muted}" stroke-width="4"`) + F.curve(E, `stroke="${C.red}" stroke-width="4.5"`);
      if (td <= 20) h += F.seg(td, 0, td, dbl, `stroke="${C.red}" stroke-width="2" stroke-dasharray="4 4"`) + F.dot(td, dbl, 8, C.red, `stroke="#fff" stroke-width="2"`);
      if (tl <= 20) h += F.seg(tl, 0, tl, dbl, `stroke="${C.muted}" stroke-width="2" stroke-dasharray="4 4"`) + F.dot(tl, dbl, 8, C.muted, `stroke="#fff" stroke-width="2"`);
      h += F.seg(s.t, 0, s.t, 6, `stroke="${C.navy}" stroke-width="1.5" opacity=".6"`);
      if (E(s.t) <= 6) h += F.dot(s.t, E(s.t), 7, C.red);
      h += F.dot(s.t, Ln(s.t), 7, C.muted);
      const lx = Math.min(19.5, Math.max(9, Math.log(5.4 / s.R0) / Math.log(1 + g)));
      h += text(F.sx(Math.min(lx, 19.5)) - 6, F.sy(Math.min(E(lx), 5.6)) - 4, "+" + s.g + "% a year", `font-size="18" font-weight="700" fill="${C.red}" text-anchor="end"`);
      h += text(F.sx(20) - 4, F.sy(Math.min(Ln(14.5), 5.4)) + 30, `+€${(s.R0 * g).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}M a year`, `font-size="18" font-weight="700" fill="${C.muted}" text-anchor="end"`);
      svg.innerHTML = h;

      const b = (1 + g).toFixed(2), R0 = s.R0.toFixed(1);
      eq.innerHTML = `${R0} · ${b}<sup><i>t</i></sup> = ${dbl.toFixed(1)}<br>${b}<sup><i>t</i></sup> = 2<br>
        <i>t</i> = ln 2 / ln ${b} = 0.6931 / ${Math.log(1 + g).toFixed(4)} = <b>${td.toFixed(1)}</b> years<br>
        <span class="note" style="font-family:'Source Sans 3',sans-serif">the line, same first year:</span> <i>t</i> = 1 / ${g.toFixed(2)} = ${tl.toFixed(1)} years`;
      box.innerHTML = `in year <span class="m">${s.t}</span>: exponential <b style="color:${C.red}">€${E(s.t).toFixed(2)}M</b>, line <b>€${Ln(s.t).toFixed(2)}M</b>`;
      ver.className = "verdict";
      ver.textContent = `Doubles every ${td.toFixed(1)} years, whatever it starts from. The line takes ${tl.toFixed(1)} years to double once.`;
      paint(); marks();
    }
    update();
  });
})();
