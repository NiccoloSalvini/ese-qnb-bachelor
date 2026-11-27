// Week 5 widget: price against yield, duration as the tangent, convexity as the gap it misses.
// Mounted twice: data-conv="0" on "Duration is a derivative", data-conv="1" on "Watch the gap open".
(function () {
  const { C, num, eur, pill, bindPills, bindButtons, frame, ticks, text, mv, dragChart, register, MINUS, clamp } = QW;

  function bond(c, n, y, F = 100) {
    let P = 0, D = 0, K = 0;
    for (let t = 1; t <= n; t++) {
      const cf = c * F + (t === n ? F : 0), pv = cf / Math.pow(1 + y, t);
      P += pv; D += t * pv; K += t * (t + 1) * cf / Math.pow(1 + y, t + 2);
    }
    return { P, D: D / P, Dm: D / P / (1 + y), Cx: K / P };
  }

  register("bond", (root, o) => {
    const s = { c: 5, n: 10, y0: 5, dy: 1, conv: o.conv ? 1 : 0 };
    const pts = v => (v > 0 ? "+" : v < 0 ? MINUS : "") + num(Math.abs(v), 2);
    const spec = {
      c: { min: 0, max: 12, step: 0.5, px: 10, fmt: v => num(v, v % 1 ? 1 : 0) + "%" },
      n: { min: 1, max: 30, step: 1, px: 8 },
      y0: { min: 1, max: 12, step: 0.25, px: 8, fmt: v => num(v, 2) + "%" },
      dy: { min: -3, max: 3, step: 0.25, px: 8, fmt: v => pts(v) + " pt" }
    };
    root.innerHTML = `
      <div class="hd">${pill("c", "coupon")}${pill("n", "years")}${pill("y0", "yield now")}${pill("dy", "rates move", "key")}
        <span class="try">try</span><button class="qb" data-set='{"dy":1}'>+1</button><button class="qb" data-set='{"dy":3}'>+3</button><button class="qb" data-set='{"dy":-2}'>−2</button>
        <button class="qb" data-set='{"c":5,"n":10,"y0":5,"dy":1}'>10-year 5%</button><button class="qb tog">add convexity</button></div>
      <div class="grid" style="grid-template-columns:620px 1fr">
        <svg viewBox="0 0 620 430" width="620" height="430"></svg>
        <div class="side"><div class="m eq"></div><div class="verdict"></div></div></div>`;
    const svg = root.querySelector("svg"), eq = root.querySelector(".eq"), ver = root.querySelector(".verdict"), tog = root.querySelector(".tog");
    const paint = bindPills(root, s, spec, update), marks = bindButtons(root, s, update);
    tog.addEventListener("click", ev => { ev.stopPropagation(); s.conv = s.conv ? 0 : 1; tog.blur(); update(); });
    let Fcur = null;
    dragChart(svg, { ix: X => (Fcur ? Fcur.ix(X) : 0) }, x => { s.dy = clamp(Math.round((x - s.y0) * 4) / 4, -3, 3); update(); });

    function update() {
      const c = s.c / 100, y0 = s.y0 / 100, dy = s.dy / 100, y1 = y0 + dy, b0 = bond(c, s.n, y0), P1 = bond(c, s.n, y1).P;
      // the estimates use the rounded numbers the student reads off the slide (D_mod to 2 places, C to 1), as drills.md does
      const r2 = v => Math.round(v * 100) / 100, Pr = r2(b0.P), Dr = r2(b0.Dm), Cr = Math.round(b0.Cx * 10) / 10;
      const dur = Pr * (1 - Dr * dy), cvx = Pr * (1 - Dr * dy + 0.5 * Cr * dy * dy);
      const x0 = Math.max(0, s.y0 - 4), x1 = s.y0 + 4, Pf = x => bond(c, s.n, x / 100).P;
      const tk = ticks(Math.min(Pf(x1), dur) - 2, Math.max(Pf(x0), cvx) + 2, 5);
      const F = Fcur = frame({ x: [x0, x1], y: [tk.lo, tk.hi], px: [86, 600], py: [12, 362] });
      const xt = []; for (let v = Math.ceil(x0); v <= x1; v++) xt.push(v);
      let g = F.defs() + F.axes({ xt, yt: tk.t, xf: v => v + "%", yf: v => "€" + num(v), xl: "yield", yl: "price of €100 face", ylOff: 72 });
      const tan = x => b0.P * (1 - b0.Dm * (x - s.y0) / 100), par = x => b0.P * (1 - b0.Dm * (x - s.y0) / 100 + 0.5 * b0.Cx * ((x - s.y0) / 100) ** 2);
      g += F.curve(Pf, `stroke="${C.ink}" stroke-width="4.5"`, x0, x1, 160);
      g += F.curve(tan, `stroke="${C.red}" stroke-width="3"`, x0, x1, 2);
      if (s.conv) g += F.curve(par, `stroke="${C.navy}" stroke-width="3" stroke-dasharray="8 6"`, x0, x1, 120);
      g += F.dot(s.y0, b0.P, 8, C.ink, `stroke="#fff" stroke-width="2"`);
      if (s.dy !== 0) {
        g += F.seg(s.y0 + s.dy, tk.lo, s.y0 + s.dy, Math.max(P1, cvx), `stroke="${C.muted}" stroke-width="1.5" stroke-dasharray="4 5"`);
        g += F.seg(s.y0 + s.dy, dur, s.y0 + s.dy, P1, `stroke="${C.gold}" stroke-width="7" opacity=".8"`);
        g += F.dot(s.y0 + s.dy, dur, 8, C.red, `stroke="#fff" stroke-width="2"`);
        if (s.conv) g += F.dot(s.y0 + s.dy, cvx, 7, C.navy, `stroke="#fff" stroke-width="2"`);
        g += F.dot(s.y0 + s.dy, P1, 8, C.ink, `stroke="#fff" stroke-width="2"`);
      }
      // a magnifier on the move, when the gap is too thin to see at full scale
      const yv = s.y0 + s.dy, lo = Math.min(dur, P1, s.conv ? cvx : P1), hi = Math.max(dur, P1, s.conv ? cvx : P1);
      if (s.dy !== 0 && Math.abs(F.sy(dur) - F.sy(P1)) < 14) {
        const pad = Math.max(0.12, (hi - lo) * 0.7), Z = frame({ x: [yv - 0.3, yv + 0.3], y: [lo - pad, hi + pad], px: [F.L + 14, F.L + 204], py: [F.B - 150, F.B - 22] });
        let z = Z.defs() + `<rect x="${Z.L - 6}" y="${Z.T - 6}" width="${Z.R - Z.L + 12}" height="${Z.B - Z.T + 12}" fill="#fff" stroke="${C.grey}" stroke-width="1.5" rx="4"/>`;
        z += Z.curve(Pf, `stroke="${C.ink}" stroke-width="3.5"`, yv - 0.3, yv + 0.3, 40) + Z.curve(tan, `stroke="${C.red}" stroke-width="2.5"`, yv - 0.3, yv + 0.3, 2);
        if (s.conv) z += Z.curve(par, `stroke="${C.navy}" stroke-width="2.5" stroke-dasharray="6 5"`, yv - 0.3, yv + 0.3, 30);
        z += Z.seg(yv, dur, yv, P1, `stroke="${C.gold}" stroke-width="6" opacity=".8"`) + Z.dot(yv, dur, 6, C.red) + (s.conv ? Z.dot(yv, cvx, 5, C.navy) : "") + Z.dot(yv, P1, 6, C.ink);
        z += text(Z.L, Z.T - 12, `close up: gap €${num(Math.abs(P1 - dur), 2)}`, `font-size="15" fill="${C.muted}"`);
        g += z;
      }
      g += text(F.R - 4, F.T + 20, "the truth: the curve", `font-size="17" fill="${C.ink}" text-anchor="end"`);
      g += text(F.R - 4, F.T + 42, "duration: the tangent", `font-size="17" fill="${C.red}" text-anchor="end"`);
      if (s.conv) g += text(F.R - 4, F.T + 64, "duration + convexity", `font-size="17" fill="${C.navy}" text-anchor="end"`);
      svg.innerHTML = g;

      const P0 = num(b0.P, 2), Dm = num(b0.Dm, 2), d4 = (dy < 0 ? MINUS : "") + Math.abs(dy).toFixed(4);
      eq.innerHTML = `<i>P</i>(${num(s.y0, 2)}%) = ${P0} &nbsp;·&nbsp; <i>D</i><sub>mod</sub> = ${Dm}<br>
        <i>dP</i>/<i>dy</i> = −${Dm} × ${P0} = ${num(-b0.Dm * b0.P, 0)}<br>
        <span style="color:${C.red}">duration: ${P0} × (1 − ${Dm} × ${d4.replace(MINUS, "(" + MINUS) + (dy < 0 ? ")" : "")}) = <b style="color:${C.red}">${num(dur, 2)}</b></span><br>` +
        (s.conv ? `<span style="color:${C.navy}">+ ½ × ${num(Cr, 1)} × ${d4.replace(MINUS, "(" + MINUS) + (dy < 0 ? ")" : "")}² × ${P0} → <b style="color:${C.navy}">${num(cvx, 2)}</b></span><br>` : "") +
        `the truth: <i>P</i>(${num(s.y0 + s.dy, 2)}%) = <b style="color:${C.ink}">${num(P1, 2)}</b>`;
      const gap = P1 - dur, ga = num(Math.abs(gap), 2);
      if (s.dy === 0) { ver.className = "verdict"; ver.textContent = `Drag "rates move": each point of yield costs about ${Dm}% of the price.`; }
      else {
        ver.className = "verdict";
        const way = s.dy > 0 ? `overstates the loss by €${ga}` : `understates the gain by €${ga}`;
        ver.textContent = `Duration ${way}: the curve lies above the tangent.` +
          (s.conv ? ` With convexity: ${num(cvx, 2)}, €${num(Math.abs(cvx - P1), 2)} out.` : "");
      }
      tog.classList.toggle("sel", !!s.conv);
      paint(); marks();
    }
    update();
  });
})();
