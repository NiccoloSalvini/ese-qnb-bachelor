// Week 3 widgets: walking a cubic with f, f′ and f″ stacked; marginal against average cost;
// marginal revenue equals marginal cost, with the log revenue and the rent in your hands.
(function () {
  const { C, num, eur, pill, bindPills, bindButtons, frame, text, mv, dragChart, register, MINUS, clamp } = QW;
  const sg = v => (Math.abs(v) < 1e-9 ? "0" : v > 0 ? "+" : MINUS);

  // ---------- walk the cubic: f, f′, f″ ----------
  register("study", root => {
    const s = { q: 1 };
    const spec = { q: { min: 0, max: 8.5, step: 0.25, px: 8, fmt: v => num(v, v % 1 ? 2 : 0) } };
    const f = q => q ** 3 - 12 * q * q + 36 * q, d1 = q => 3 * q * q - 24 * q + 36, d2 = q => 6 * q - 24;
    root.innerHTML = `
      <div class="hd">${pill("q", "<i>q</i> =", "key")}<span class="try">try</span>
        <button class="qb" data-set='{"q":2}'>2</button><button class="qb" data-set='{"q":4}'>4</button><button class="qb" data-set='{"q":6}'>6</button>
        <span class="try">· or drag on any of the three charts</span></div>
      <div class="grid" style="grid-template-columns:620px 1fr">
        <div><svg class="f" viewBox="0 0 620 250" width="620" height="250"></svg>
          <svg class="d1" viewBox="0 0 620 118" width="620" height="118"></svg>
          <svg class="d2" viewBox="0 0 620 130" width="620" height="130"></svg></div>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const [S0, S1, S2] = ["svg.f", "svg.d1", "svg.d2"].map(q => root.querySelector(q));
    const eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F0 = frame({ x: [0, 8.5], y: [-8, 56], px: [70, 600], py: [10, 236] });
    const F1 = frame({ x: [0, 8.5], y: [-16, 50], px: [70, 600], py: [8, 108] });
    const F2 = frame({ x: [0, 8.5], y: [-26, 28], px: [70, 600], py: [8, 98] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    [[S0, F0], [S1, F1], [S2, F2]].forEach(([S, F]) => dragChart(S, F, x => { s.q = Math.round(clamp(x, 0, 8.5) * 4) / 4; update(); }));

    function update() {
      const q = s.q, y = f(q), a = d1(q), b = d2(q);
      const bands = F => `<rect x="${F.sx(0)}" y="${F.T}" width="${F.sx(4) - F.sx(0)}" height="${F.B - F.T}" fill="${C.redbg}" opacity=".7"/>
        <rect x="${F.sx(4)}" y="${F.T}" width="${F.sx(8.5) - F.sx(4)}" height="${F.B - F.T}" fill="${C.greenbg}" opacity=".8"/>`;
      let g = F0.defs() + bands(F0) + F0.axes({ xt: [], yt: [0, 16, 32, 48], xgrid: false });
      g += text(F0.sx(2), F0.T + 20, "concave: a dome", `font-size="17" fill="${C.red}" text-anchor="middle"`);
      g += text(F0.sx(6.25), F0.T + 20, "convex: a bowl", `font-size="17" fill="${C.green}" text-anchor="middle"`);
      g += F0.curve(f, `stroke="${C.ink}" stroke-width="4"`);
      g += F0.seg(q - 1.1, y - 1.1 * a, q + 1.1, y + 1.1 * a, `stroke="${C.navy}" stroke-width="3.5" stroke-linecap="round"`);
      [[2, 32, "max"], [4, 16, "inflection"], [6, 0, "min"]].forEach(([x, v, l]) => {
        g += F0.dot(x, v, 5, C.muted) + text(F0.sx(x) + (l === "inflection" ? 10 : 0), F0.sy(v) + (l === "max" ? -12 : l === "min" ? 26 : -8), `${l} (${x}, ${v})`, `font-size="16" fill="${C.muted}" text-anchor="${l === "inflection" ? "start" : "middle"}"`);
      });
      g += F0.dot(q, y, 8, C.navy, `stroke="#fff" stroke-width="2"`);
      g += text(F0.L - 50, (F0.T + F0.B) / 2, mv("f"), `font-size="22" fill="${C.ink}" text-anchor="middle"`);
      S0.innerHTML = g;

      const lower = (F, fn, lab, col, ticksY) => {
        let h = F.defs() + F.axes({ xt: F === F2 ? [0, 2, 4, 6, 8] : [], yt: ticksY });
        h += F.area(x => Math.max(0, fn(x)), 0, 8.5, 0, `fill="${C.greenbg}"`) + F.area(x => Math.min(0, fn(x)), 0, 8.5, 0, `fill="${C.redbg}"`);
        h += F.curve(fn, `stroke="${col}" stroke-width="3.5"`);
        h += F.seg(q, F.y[0], q, F.y[1], `stroke="${C.navy}" stroke-width="1.5" opacity=".5"`) + F.dot(q, fn(q), 7, C.navy, `stroke="#fff" stroke-width="2"`);
        h += text(F.L - 50, (F.T + F.B) / 2 + 6, lab, `font-size="20" fill="${C.ink}" text-anchor="middle"`);
        return h;
      };
      S1.innerHTML = lower(F1, d1, `${mv("f")}′`, C.ink, [0, 40]);
      S2.innerHTML = lower(F2, d2, `${mv("f")}″`, C.ink, [-24, 0, 24]);

      const qq = num(q, q % 1 ? 2 : 0);
      eq.innerHTML = `<i>f</i>(${qq}) = ${num(y, 2)}<br><i>f</i><span class="pr">′</span>(${qq}) = 3(<i>q</i> − 2)(<i>q</i> − 6) = <b>${num(a, 2)}</b><br><i>f</i><span class="pr">″</span>(${qq}) = 6<i>q</i> − 24 = <b>${num(b, 2)}</b>`;
      const rise = Math.abs(a) < 1e-9 ? "flat" : a > 0 ? "rising" : "falling", bend = Math.abs(b) < 1e-9 ? "neither: the switch" : b > 0 ? "convex" : "concave";
      box.innerHTML = `<i class="v">f</i><span class="pr">′</span> ${sg(a)} → <b>${rise}</b> &nbsp;·&nbsp; <i class="v">f</i><span class="pr">″</span> ${sg(b)} → <b>${bend}</b>`;
      let v, cls = "verdict";
      if (q === 2) { v = "f′ = 0 and f″ < 0: a maximum, (2, 32)."; cls += " good"; }
      else if (q === 6) { v = "f′ = 0 and f″ > 0: a minimum, (6, 0)."; cls += " good"; }
      else if (q === 4) { v = "f″ = 0 and it changes sign: the inflection, (4, 16). The fall is steepest here."; cls += " even"; }
      else v = `${rise[0].toUpperCase() + rise.slice(1)} and ${bend}${q > 2 && q < 6 ? (q < 4 ? ": falling faster and faster" : ": still falling, but slowing") : ""}.`;
      ver.className = cls; ver.textContent = v;
      paint(); marks();
    }
    update();
  });

  // ---------- marginal cost against average cost ----------
  register("acmc", root => {
    const s = { q: 4, F: 25 };
    const spec = { q: { min: 1, max: 20, step: 0.5, px: 6, fmt: v => num(v, v % 1 ? 1 : 0) }, F: { min: 5, max: 100, step: 5, px: 8 } };
    root.innerHTML = `
      <div class="hd">${pill("q", "units <i>q</i>", "key")}${pill("F", "fixed cost")}<span class="try">try</span>
        <button class="qb" data-set='{"q":4}'>4</button><button class="qb" data-set='{"q":12}'>12</button>
        <button class="qb" data-set='{"F":60}'>fixed cost 60</button><span class="try">· or drag on the chart</span></div>
      <div class="grid" style="grid-template-columns:640px 1fr">
        <svg viewBox="0 0 640 430" width="640" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="box"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), box = root.querySelector(".box"), ver = root.querySelector(".verdict");
    const F = frame({ x: [0, 20], y: [0, 25], px: [70, 620], py: [12, 362] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    dragChart(svg, F, x => { s.q = Math.round(clamp(x, 1, 20) * 2) / 2; update(); });

    function update() {
      const AC = q => 0.4 * q + 3 + s.F / q, MC = q => 0.8 * q + 3, qm = Math.sqrt(s.F / 0.4), q = s.q, a = AC(q), m = MC(q);
      let g = F.defs() + F.axes({ xt: [0, 5, 10, 15, 20], yt: [0, 5, 10, 15, 20, 25], yf: v => "€" + v, xl: "units, q", yl: "euros per unit", ylOff: 54 });
      g += F.seg(qm, 0, qm, AC(qm), `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`);
      g += F.curve(AC, `stroke="${C.red}" stroke-width="4.5"`, 0.5, 20) + F.curve(MC, `stroke="${C.ink}" stroke-width="4"`);
      g += text(F.sx(19.8), F.sy(AC(19.8)) + 26, "average AC", `font-size="18" font-weight="700" fill="${C.red}" text-anchor="end"`);
      g += text(F.sx(19.8), F.sy(MC(19.8)) - 10, "marginal MC", `font-size="18" font-weight="700" fill="${C.ink}" text-anchor="end"`);
      g += F.dot(qm, AC(qm), 7, C.gold) + text(F.sx(qm) + 6, F.sy(0) - 8, `${num(qm, 2)}`, `font-size="17" font-weight="700" fill="${C.gold}"`);
      g += F.seg(q, Math.min(a, m), q, Math.max(a, m), `stroke="${m < a ? C.green : m > a ? C.red : C.gold}" stroke-width="6" opacity=".7"`);
      g += F.dot(q, a, 8, C.red, `stroke="#fff" stroke-width="2"`) + F.dot(q, m, 8, C.ink, `stroke="#fff" stroke-width="2"`);
      svg.innerHTML = g;

      const qq = num(q, q % 1 ? 1 : 0);
      eq.innerHTML = `<i>AC</i>(${qq}) = 0.4 × ${qq} + 3 + ${s.F} / ${qq} = <b style="color:${C.red}">${num(a, 2)}</b><br>
        <i>MC</i>(${qq}) = 0.8 × ${qq} + 3 = <b style="color:${C.ink}">${num(m, 2)}</b>`;
      box.innerHTML = `lowest average: <span class="m"><i>AC</i><span class="pr">′</span> = 0.4 − ${s.F}/<i>q</i>² = 0 ⇒ <i>q</i> = √(${s.F}/0.4) = ${num(qm, 2)}</span>, where <span class="m"><i>AC</i> = <i>MC</i> = ${num(AC(qm), 2)}</span>`;
      if (Math.abs(m - a) < 0.005) { ver.className = "verdict even"; ver.textContent = "The next unit costs exactly the average: the average stops falling. The minimum."; }
      else if (m < a) { ver.className = "verdict good"; ver.textContent = `The next unit costs ${num(m, 2)}, less than the average ${num(a, 2)}: it pulls the average down.`; }
      else { ver.className = "verdict bad"; ver.textContent = `The next unit costs ${num(m, 2)}, more than the average ${num(a, 2)}: it pushes the average up.`; }
      paint(); marks();
    }
    update();
  });

  // ---------- push the log revenue: R′ = C′ ----------
  register("mrmc", root => {
    const s = { k: 30, F: 25 };
    const spec = { k: { min: 10, max: 60, step: 1, px: 6 }, F: { min: 0, max: 100, step: 5, px: 8 } };
    root.innerHTML = `
      <div class="hd"><span class="m" style="font-size:21px"><i>R</i>(<i>q</i>) = </span>${pill("k", "", "key")}<span class="m" style="font-size:21px"> ln(<i>q</i> + 1) &nbsp;·&nbsp; <i>C</i>(<i>q</i>) = 0.4<i>q</i>² + 3<i>q</i> + </span>${pill("F", "")}
        <span class="try">try</span><button class="qb" data-set='{"k":30,"F":25}'>the case</button><button class="qb" data-set='{"k":40,"F":25}'>40 ln</button><button class="qb" data-set='{"k":30,"F":60}'>fixed 60</button></div>
      <div class="grid" style="grid-template-columns:520px 1fr; gap:0 18px">
        <svg class="mg" viewBox="0 0 520 330" width="520" height="330"></svg>
        <svg class="pf" viewBox="0 0 600 330" width="600" height="330"></svg></div>
      <div class="grid" style="grid-template-columns:520px 1fr; gap:0 18px; margin-top:4px">
        <div class="m eq" style="font-size:21px"></div><div class="verdict"></div></div>`;
    const A = root.querySelector("svg.mg"), B = root.querySelector("svg.pf"), eq = root.querySelector(".eq"), ver = root.querySelector(".verdict");
    const FA = frame({ x: [0, 10], y: [0, 30], px: [64, 505], py: [10, 268] });
    const FB = frame({ x: [0, 10], y: [-100, 100], px: [72, 585], py: [10, 268] });
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);

    function update() {
      const Rp = q => s.k / (q + 1), Cp = q => 0.8 * q + 3, pi = q => s.k * Math.log(q + 1) - 0.4 * q * q - 3 * q - s.F;
      const c = 15 - 5 * s.k, qs = (-19 + Math.sqrt(361 - 16 * c)) / 8, ps = pi(qs);
      let a = FA.defs() + FA.axes({ xt: [0, 2, 4, 6, 8, 10], yt: [0, 10, 20, 30], yf: v => "€" + v, xl: "units, q", yl: "one more unit", ylOff: 50 });
      a += FA.curve(Rp, `stroke="${C.green}" stroke-width="4"`) + FA.curve(Cp, `stroke="${C.red}" stroke-width="4"`);
      a += text(FA.sx(Math.max(0.4, s.k / 27.5 - 0.75)), FA.sy(27), `${mv("R")}′ = ${s.k} / (${mv("q")} + 1)`, `font-size="17" fill="${C.green}"`);
      a += text(FA.sx(9.8), FA.sy(Cp(9.8)) - 12, `${mv("C")}′ = 0.8${mv("q")} + 3`, `font-size="17" fill="${C.red}" text-anchor="end"`);
      a += FA.seg(qs, 0, qs, Cp(qs), `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`) + FA.dot(qs, Cp(qs), 8, C.gold, `stroke="#fff" stroke-width="2"`);
      a += text(FA.sx(qs) + 10, FA.sy(0) - 10, `${mv("q")}* = ${num(qs, 2)}`, `font-size="18" font-weight="700" fill="${C.gold}"`);
      A.innerHTML = a;
      let b = FB.defs() + FB.axes({ xt: [0, 2, 4, 6, 8, 10], yt: [-100, -50, 0, 50, 100], xl: "units, q", yl: "profit π(q)", ylOff: 56 });
      b += FB.curve(pi, `stroke="${C.green}" stroke-width="4.5"`);
      b += FB.seg(qs, -100, qs, ps, `stroke="${C.gold}" stroke-width="2" stroke-dasharray="6 5"`) + FB.dot(qs, ps, 8, C.gold, `stroke="#fff" stroke-width="2"`);
      b += text(FB.sx(qs), FB.sy(ps) - 14, `top ${num(ps, 2)}`, `font-size="18" font-weight="700" fill="${C.gold}" text-anchor="middle"`);
      B.innerHTML = b;

      eq.innerHTML = `${s.k} / (<i>q</i> + 1) = 0.8<i>q</i> + 3 &nbsp;⇒&nbsp; 4<i>q</i>² + 19<i>q</i> ${c < 0 ? "−" : "+"} ${num(Math.abs(c))} = 0<br>
        <i>q</i>* = ${num(qs, 2)}, &nbsp; <i>π</i>(<i>q</i>*) = <b>${num(ps, 2)}</b>`;
      ver.className = ps >= 0 ? "verdict" : "verdict bad";
      ver.textContent = `Make ${num(qs, 2)} units: there one more brings in what it costs, ${num(Cp(qs), 2)}. The fixed cost does not appear in R′ = C′: it moves the profit, never the optimum.` +
        (ps < 0 ? " Here even the best is a loss." : "");
      paint(); marks();
    }
    update();
  });
})();
