"""Week 5: every drill of drills.md, solved and checked against the published answer.

Run before committing a changed number: python3.11 week-05/check_drills.py
It stops at the first answer that does not match. Taken on 27 Nov 2026 from the Colab notebook
it replaces (the notebooks were dropped from the course); the code is the notebook's, unchanged."""
import plotly.graph_objects as _go
_go.Figure.show = lambda *a, **k: None   # no browser windows from a check
# ---- setup ----
import numpy as np, pandas as pd, plotly.graph_objects as go

def price(coupon, years, y, face=100.0):
    return sum(coupon*face/(1 + y)**t for t in range(1, years + 1)) + face/(1 + y)**years

print("ready")

# ---- helper from the notebook's demo part ----
def duration_table(coupon, years, y, face=100.0):
    P = price(coupon, years, y, face)
    print(f"P = {P:.2f}")
    print(f"{'t':>3} {'CF':>8} {'PV':>10} {'weight':>9} {'t·w':>9}")
    mac = 0.0
    for t in range(1, years + 1):
        cf = coupon*face + (face if t == years else 0)
        pv = cf/(1 + y)**t
        w = pv/P
        mac += t*w
        print(f"{t:>3} {cf:>8.2f} {pv:>10.2f} {w:>9.4f} {t*w:>9.4f}")
    print(f"{'':>3} {'':>8} {P:>10.2f} {1.0:>9.4f} {mac:>9.4f}")
    print(f"Macaulay duration = {mac:.4f} years")
    print(f"Modified duration = {mac/(1+y):.4f}  (% per 1% of yield)")
    return mac, mac/(1 + y)

duration_table(0.04, 5, 0.06)

# ---- helper from the notebook's demo part ----
L_pay, y0, horizon = 1_000_000, 0.05, 4
PV_pay = L_pay / (1 + y0) ** horizon                     # €822,702.47

def value_at_horizon(w_long, y):
    # w_long of today's money in the 6-year zero, the rest in the 2-year zero
    face2 = (1 - w_long) * PV_pay * (1 + y0) ** 2        # paid at year 2, reinvested to year 4 at y
    face6 = w_long * PV_pay * (1 + y0) ** 6              # sold at year 4, two years before maturity
    return face2 * (1 + y) ** 2 + face6 / (1 + y) ** 2

ys = np.linspace(0.03, 0.07, 81)
weights = np.round(np.linspace(0, 1, 21), 2)
fig = go.Figure()
for w in weights:
    fig.add_scatter(x=ys*100, y=[value_at_horizon(w, v) for v in ys], visible=bool(w == 0.5),
                    line=dict(color="#AF1F25", width=4), name=f"share in 6-year zero {w:.0%}")
fig.add_hline(y=L_pay, line=dict(color="#7a7f85", dash="dot"), annotation_text="the €1M we owe")
steps = [dict(method="update", label=f"{w:.0%}",
              args=[{"visible": [bool(j == i) for j in range(len(weights))]},
                    {"title": f"share in the 6-year zero {w:.0%} → portfolio duration {2*(1-w) + 6*w:.1f} years"}])
         for i, w in enumerate(weights)]
fig.update_layout(template="simple_white", height=480, showlegend=False,
                  title="share in the 6-year zero 50% → portfolio duration 4.0 years",
                  xaxis_title="yield after the move %", yaxis_title="value at year 4 €",
                  yaxis=dict(range=[955_000, 1_045_000]),
                  sliders=[dict(active=int(np.where(weights == 0.5)[0][0]), steps=steps,
                                currentvalue=dict(prefix="share in the 6-year zero: "))])
fig.show()

print(f"{'yield after':>12} {'all 2-year':>12} {'half-half':>12} {'all 6-year':>12}")
for y in (0.03, 0.04, 0.05, 0.06, 0.07):
    print(f"{y:>12.0%} {value_at_horizon(0, y):>12,.0f} {value_at_horizon(0.5, y):>12,.0f} {value_at_horizon(1, y):>12,.0f}")
# Two helpers used below. `close` checks our result against drills.md.
def close(value, expected, tol=0.01):
    assert abs(value - expected) <= tol, f"got {value}, drills.md says {expected}"

def cash_flow_table(coupon, years, y, face=100.0):
    # One row per year: time, cash flow, discount factor, present value, t × PV
    t = np.arange(1, years + 1)
    cf = np.full(years, coupon * face)
    cf[-1] += face                        # the face value comes back at maturity
    df = 1 / (1 + y) ** t                 # discount factor
    table = pd.DataFrame({"t": t, "CF": cf, "discount factor": df, "PV": cf * df})
    table["t·PV"] = table["t"] * table["PV"]
    return table

print("helpers ready")

# **D1 (a).** A 5-year bond, 4% annual coupon, face €100, yield 6%. Write the price as a sum.
#
# $$P = \sum_{t=1}^{5} \frac{4}{(1.06)^t} + \frac{100}{(1.06)^5}$$
coupon, face, y, years = 0.04, 100, 0.06, 5
# Each term of the sum is one cash flow divided by (1 + y)^t
terms = [coupon * face / (1 + y) ** t for t in range(1, years + 1)]
terms.append(face / (1 + y) ** years)     # the face value, repaid in year 5
for i, pv in enumerate(terms, start=1):
    label = f"coupon year {i}" if i <= years else "face value, year 5"
    print(f"{label:<20} {pv:6.2f}")
print(f"The price is the sum of these {len(terms)} present values.")

# **D1 (b).** Compute the price.
#
# $$P = 4 \times \frac{1-(1.06)^{-5}}{0.06} + \frac{100}{(1.06)^5}$$
coupon, face, y, years = 0.04, 100, 0.06, 5
annuity_factor = (1 - (1 + y) ** -years) / y        # 4.212364
coupons_pv = coupon * face * annuity_factor         # 16.85
face_pv = face / (1 + y) ** years                   # 74.73
P_d1 = coupons_pv + face_pv
print(f"annuity factor {annuity_factor:.6f}, coupons {coupons_pv:.2f}, face {face_pv:.2f}")
close(annuity_factor, 4.212364, 1e-6); close(coupons_pv, 16.85); close(face_pv, 74.73)
close(P_d1, 91.58)
print(f"The bond's price is €{P_d1:.2f}.")

# **D1 (c).** Is it at a premium or a discount, and why?
coupon, y = 0.04, 0.06
status = "premium" if coupon > y else ("par" if coupon == y else "discount")
assert status == "discount" and P_d1 < 100
print(f"A {status}: the bond pays {coupon:.0%} on its face while the market demands {y:.0%}, "
      f"so it must sell below €100 (here €{P_d1:.2f}) to make up the difference.")

# **D2 (a).** The same bond (5 years, 4% coupon) at a yield of 4%, then at 2%. Both prices.
coupon, face, years = 0.04, 100, 5
for y, expected in [(0.04, 100.00), (0.02, 109.43)]:
    annuity_factor = (1 - (1 + y) ** -years) / y
    coupons_pv = coupon * face * annuity_factor
    face_pv = face / (1 + y) ** years
    P = coupons_pv + face_pv
    print(f"yield {y:.0%}: {coupon*face:.0f} × {annuity_factor:.6f} + {face_pv:.2f} = €{P:.2f}")
    close(P, expected)
print(f"At 4% the bond is at par (€100.00); at 2% it costs €{P:.2f}.")

# **D2 (b).** State the rule that connects coupon, yield and price.
coupon = 0.04
rows = []
for y in (0.02, 0.04, 0.06):
    P = price(coupon, 5, y)
    status = "premium" if P > 100 + 1e-9 else ("par" if abs(P - 100) < 1e-9 else "discount")
    rows.append({"coupon": coupon, "yield": y, "price": round(P, 2), "status": status})
print(pd.DataFrame(rows).to_string(index=False))
assert [r["status"] for r in rows] == ["premium", "par", "discount"]
print("Rule: coupon > yield → premium; coupon = yield → par; coupon < yield → discount. "
      "Price and yield always move in opposite directions.")

# **D3 (resit form).** A bond trades **above** par. Therefore: (i) its coupon is above its yield (ii) its yield is above its coupon (iii) it must be close to maturity.
# Check each alternative on a 4% coupon bond at a few yields and maturities
premium_cases = [(y, n) for y in (0.02, 0.04, 0.06) for n in (2, 10, 30)
                 if price(0.04, n, y) > 100 + 1e-9]
print("Above par only when (yield, years) =", premium_cases)
assert all(y < 0.04 for y, _ in premium_cases)          # (i) always holds
assert any(n == 30 for _, n in premium_cases)           # (iii) fails: 30 years out, still a premium
print("Answer (i): its coupon is above its yield — investors pay more than face "
      "only to obtain a coupon better than the going rate.")

# **D4 (a).** A zero-coupon bond pays €100 in 8 years. The yield is 5%. Its price today.
#
# $$P = \frac{100}{(1.05)^8}$$
face, years, y = 100, 8, 0.05
growth = (1 + y) ** years             # 1.477455
P_zero_5 = face / growth
close(growth, 1.477455, 1e-6); close(P_zero_5, 67.68)
print(f"(1.05)^8 = {growth:.6f}, so the price is €{P_zero_5:.2f}.")

# **D4 (b).** If the yield rises to 6%, the new price and the percentage change.
face, years, y_new = 100, 8, 0.06
growth = (1 + y_new) ** years         # 1.593848
P_zero_6 = face / growth
pct_change = (round(P_zero_6, 2) - round(P_zero_5, 2)) / round(P_zero_5, 2)
close(growth, 1.593848, 1e-6); close(P_zero_6, 62.74); close(pct_change, -0.0730, 1e-4)
print(f"New price €{P_zero_6:.2f}; change ({P_zero_6:.2f} − {P_zero_5:.2f})/{P_zero_5:.2f} = {pct_change:.2%}.")

# **D5 (a).** For the 5-year 4% bond priced at a 6% yield (D1): compute Macaulay duration, showing the weight of each cash flow.
#
# $$D = \sum_t t \cdot w_t, \qquad w_t = \frac{PV_t}{P}$$
table = cash_flow_table(0.04, 5, 0.06)
P = table["PV"].sum()
table["weight"] = table["PV"] / P
table["t·w"] = table["t"] * table["weight"]
print(table.round(4).to_string(index=False))
print(f"sum of PV = {P:.2f}, sum of weights = {table['weight'].sum():.4f}")
D_mac = table["t·w"].sum()              # same as table["t·PV"].sum() / P
close(table["weight"].sum(), 1.0, 1e-9); close(D_mac, 4.611, 0.001)
print(f"Macaulay duration = {D_mac:.2f} years: the PV-weighted average time to being repaid, "
      "under five because the coupons come back earlier.")

# **D5 (b).** Convert it to modified duration.
#
# $$D_{mod} = \frac{D}{1+y}$$
y = 0.06
D_mod = D_mac / (1 + y)
close(D_mod, 4.350, 0.001)
print(f"Modified duration = {D_mac:.4f} / {1 + y} = {D_mod:.3f} (drills.md: 4.611/1.06 = 4.350).")

# **D5 (c).** Estimate the price change if the yield rises by 50 basis points.
#
# $$\frac{\Delta P}{P} \approx -D_{mod}\,\Delta y$$
dy = 0.005                              # 50 basis points
pct = -D_mod * dy                       # −2.17%
dP = round(pct * P_d1, 2)               # rounded to the cent, as on paper: −1.99
P_new = round(P_d1, 2) + dP
close(pct, -0.02175, 1e-4); close(dP, -1.99); close(P_new, 89.59)
print(f"ΔP/P ≈ −{D_mod:.3f} × {dy} = {pct:.2%}, i.e. about −€{-dP:.2f}, "
      f"giving roughly €{P_new:.2f}.")

# **D6 (a).** A 10-year bond with a 5% coupon trades at par (yield 5%). Its modified duration is 7.72. Estimate the new price if the yield rises to 6%.
P0, D_mod_10, dy = 100, 7.72, 0.01
# Check the given 7.72 from the cash flows (Macaulay / (1 + y))
table = cash_flow_table(0.05, 10, 0.05)
print(table.round(4).to_string(index=False))
close(table["t·PV"].sum() / table["PV"].sum() / 1.05, 7.72, 0.005)
P_dur_only = P0 * (1 - D_mod_10 * dy)
close(P_dur_only, 92.28)
print(f"ΔP/P ≈ −{D_mod_10} × {dy} = {-D_mod_10*dy:.2%}, so P ≈ €{P_dur_only:.2f}.")

# **D6 (b).** The actual price at 6% is €92.64. Compare, and say which way the estimate errs.
P_actual = price(0.05, 10, 0.06)        # recompute the "actual" price ourselves
close(P_actual, 92.64)
gap = P_actual - P_dur_only
close(gap, 0.36)
print(f"Actual €{P_actual:.2f} vs estimate €{P_dur_only:.2f}: the estimate is €{gap:.2f} too low. "
      "Duration alone overstates the loss (and understates the gain when yields fall).")

# **D7 (stretch).** Order by duration, longest first: (i) a 10-year zero-coupon bond (ii) a 10-year 8% coupon bond (iii) a 3-year 8% coupon bond.
# The drill gives no yield: any yield gives the same order; we try three.
bonds = {"(i) 10y zero": (0.0, 10), "(ii) 10y 8%": (0.08, 10), "(iii) 3y 8%": (0.08, 3)}
for y in (0.03, 0.05, 0.08):
    mac = {}
    for name, (c, n) in bonds.items():
        t = cash_flow_table(c, n, y)
        mac[name] = t["t·PV"].sum() / t["PV"].sum()
    print(f"y = {y:.0%}: " + ", ".join(f"{k} {v:.2f}" for k, v in mac.items()))
    assert mac["(i) 10y zero"] > mac["(ii) 10y 8%"] > mac["(iii) 3y 8%"]
print("Order (i) > (ii) > (iii): a zero's duration is its full maturity, coupons pull "
      "(ii)'s average forward, and (iii) returns the money in three years instead of ten.")

# **D8 (a).** Using the D6 bond ($P = 100$, $D_{mod} = 7.72$, convexity $C = 75.0$), estimate the price at a yield of 6% using duration **and** convexity.
#
# $$\frac{\Delta P}{P} \approx -D_{mod}\,\Delta y + \tfrac{1}{2}\,C\,(\Delta y)^2$$
P0, D_mod_10, C, dy = 100, 7.72, 75.0, 0.01
duration_term = -D_mod_10 * dy          # −0.0772
convexity_term = 0.5 * C * dy ** 2      # +0.00375
pct = duration_term + convexity_term    # −0.07345
P_dur_conv = P0 * (1 + pct)
close(pct, -0.07345, 1e-9); close(P_dur_conv, 92.66)
print(f"ΔP/P ≈ {duration_term:.4f} + {convexity_term:.5f} = {pct:.5f}, so P ≈ €{P_dur_conv:.2f}.")

# **D8 (b).** Compare with the actual €92.64 and with the duration-only estimate from D6.
err_dur = P_dur_only - P_actual         # about −0.36: below the truth
err_both = P_dur_conv - P_actual        # about +0.02: above the truth
close(err_dur, -0.36); close(err_both, 0.02)
print(pd.DataFrame({"estimate": ["duration only", "duration + convexity", "actual"],
                    "price €": [round(P_dur_only, 2), round(P_dur_conv, 2), round(P_actual, 2)]}
                   ).to_string(index=False))
print(f"Duration alone is €{abs(err_dur):.2f} below the truth; adding convexity leaves it only "
      f"€{err_both:.2f} above. The second term recovers almost all the curvature.")

# **D9 (the Board sentence).** In two sentences, no formulas: what does convexity buy the holder of a bond, and why does a risk manager care about it?
# Show it on the D6 bond: yields up 1% and down 1%
for dy in (+0.01, -0.01):
    actual = price(0.05, 10, 0.05 + dy)
    straight_line = 100 * (1 - 7.72 * dy)
    print(f"yield {dy:+.0%}: actual €{actual:.2f}, duration line €{straight_line:.2f}, "
          f"holder better off by €{actual - straight_line:.2f}")
    assert actual > straight_line       # the curve beats the line on both sides
print("Convexity bends the price curve in the holder's favour: gains are bigger and losses "
      "smaller than duration predicts. A risk manager cares because a duration-only report "
      "overstates losses, and between equal durations the more convex bond is worth more.")

# **D10 (stretch).** Two bonds have the same duration; one has higher convexity. Rates move sharply, direction unknown. Which would you rather hold, and why?
D_mod, C_low, C_high = 7.72, 40.0, 75.0     # same duration, different convexity
for dy in (-0.02, +0.02):                   # a sharp move either way
    low = 100 * (1 - D_mod * dy + 0.5 * C_low * dy ** 2)
    high = 100 * (1 - D_mod * dy + 0.5 * C_high * dy ** 2)
    print(f"yield {dy:+.0%}: less convex €{low:.2f}, more convex €{high:.2f}")
    assert high > low                       # the convex bond wins in both directions
print("The more convex one: same behaviour for small moves, but for a large move either way "
      "it gains more and loses less. That asymmetry is worth paying for.")

# **D11 (a).** Arno Bikes holds €400,000 of the D6 bond (at par) and €600,000 of a 2-year bond with modified duration 1.90. The portfolio's modified duration, weighting by market value.
holdings = pd.DataFrame({"bond": ["10-year 5% (D6)", "2-year"],
                         "market value €": [400_000, 600_000],
                         "modified duration": [7.72, 1.90]})
V = holdings["market value €"].sum()
holdings["weight"] = holdings["market value €"] / V
holdings["weight × D_mod"] = holdings["weight"] * holdings["modified duration"]
print(holdings.to_string(index=False))
D_port = holdings["weight × D_mod"].sum()
close(D_port, 4.228, 1e-9)
print(f"Portfolio modified duration = 0.4(7.72) + 0.6(1.90) = {D_port:.3f}.")

# **D11 (b).** The estimated loss in euros if yields rise by 1% across the board.
dy = 0.01
loss = -D_port * dy * V
close(loss, -42_280, 0.5)
print(f"ΔV ≈ −{D_port:.3f} × {dy} × €{V:,.0f} = −€{-loss:,.0f}.")

# **D11 (c).** One sentence to the Board.
share = -loss / V
ten_year_part = 0.4 * 7.72 * dy * V         # the part of the loss from the ten-year bond
print(f"Loss {share:.1%} of the reserve; €{ten_year_part:,.0f} of it comes from the ten-year holding.")
assert 0.04 < share < 0.045 and ten_year_part / -loss > 0.7
print('"A one-point rise in yields costs the reserve about €42,000, a little over 4% of it; '
      'about three quarters of the exposure sits in the ten-year holding, and shortening that would '
      'cut it roughly in half."')

# **D12 (a).** Arno Bikes must pay €500,000 in exactly 3 years; 1-year and 5-year zeros both yield 4%. How much must it set aside today?
#
# $$PV = \frac{500{,}000}{(1.04)^3}$$
L12, y12, h12 = 500_000, 0.04, 3
growth = (1 + y12) ** h12                 # 1.124864
PV12 = L12 / growth
close(growth, 1.124864, 1e-6); close(PV12, 444_498.18)
print(f"(1.04)^3 = {growth:.6f}, so Arno Bikes sets aside €{PV12:,.2f} today.")

# **D12 (b).** What share goes into each zero so that the portfolio's duration is 3 years?
#
# $$1\cdot w + 5\,(1-w) = 3$$
import sympy as sp
w = sp.symbols("w")
w12 = sp.solve(sp.Eq(1*w + 5*(1 - w), 3), w)[0]      # a zero's duration is its maturity
assert w12 == sp.Rational(1, 2)
print(f"w = {w12}: half in the 1-year zero, half in the 5-year zero (duration 1·½ + 5·½ = 3).")

# **D12 (c).** The euros in each, and the amount each zero pays at maturity.
each = round(PV12 / 2, 2)
face1 = round(each * (1 + y12), 2)        # paid in year 1
face5 = round(each * (1 + y12) ** 5, 2)   # paid in year 5
close(each, 222_249.09); close(face1, 231_139.05); close(face5, 270_400.00)
print(f"€{each:,.2f} in each; the 1-year zero pays €{face1:,.2f} in year 1, "
      f"the 5-year zero €{face5:,.2f} in year 5.")

# **D13 (a), (b), (c).** Yields jump to 5% the day after the purchase. Value at year 3 of each zero, the total against €500,000; then the same with 3%.
rows = []
for y_new in (0.05, 0.03):
    reinvested = round(face1 * (1 + y_new) ** 2, 2)   # year-1 payment, reinvested for two years
    sold = round(face5 / (1 + y_new) ** 2, 2)         # 5-year zero with two years left to run
    total = reinvested + sold
    rows.append({"yield after": f"{y_new:.0%}", "1-year zero at year 3": reinvested,
                 "5-year zero at year 3": sold, "total": round(total, 2), "vs €500,000": round(total - L12, 2)})
print(pd.DataFrame(rows).to_string(index=False))
close(rows[0]["1-year zero at year 3"], 254_830.80); close(rows[0]["5-year zero at year 3"], 245_260.77)
close(rows[0]["total"], 500_091.57); close(rows[1]["total"], 500_093.35)
unmatched = round(PV12 * (1 + y12) * 1.03 ** 2, 2)   # everything in the 1-year zero, yields fall to 3%
close(unmatched, 490_430.84)
print(f"Both ways the payment is covered with a little to spare (convexity). "
      f"All in the 1-year zero, a fall to 3% would leave €{unmatched:,.2f} — €{L12 - unmatched:,.0f} short.")

# **D14 (a) (stretch).** €1M due in 4 years, flat 5%. Replace the 6-year zero with a 6-year 5% coupon bond at par: its Macaulay duration, with the table of weights.
table = cash_flow_table(0.05, 6, 0.05)
P14 = table["PV"].sum()
table["weight"] = table["PV"] / P14
table["t·w"] = table["t"] * table["weight"]
print(table.round(4).to_string(index=False))
D14 = table["t·w"].sum()
close(P14, 100.0); close(table["weight"].sum(), 1.0, 1e-9); close(D14, 5.33, 0.001)
print(f"Macaulay duration = {D14:.2f} years — under six, because the coupons come back earlier.")

# **D14 (b).** The share in the 2-year zero that makes the portfolio's duration 4 years, and the euros in each.
#
# $$2w + 5.33\,(1-w) = 4$$
w14 = (D14 - 4) / (D14 - 2)
PV_pay = 822_702.47
close(w14, 0.40, 0.005)
close(w14 * PV_pay, 328_509, 1); close((1 - w14) * PV_pay, 494_193, 1)
print(f"w = {w14:.4f}: about {w14:.0%} (€{w14*PV_pay:,.0f}) in the 2-year zero and "
      f"{1-w14:.0%} (€{(1-w14)*PV_pay:,.0f}) in the coupon bond.")

# **D14 (c).** One year later, yields unchanged: by how much did each duration fall, and what must the treasurer do?
t5 = cash_flow_table(0.05, 5, 0.05)
D14_next = t5["t·PV"].sum() / t5["PV"].sum()      # now a 5-year 5% bond at par
close(D14_next, 4.55, 0.005); close(D14 - D14_next, 0.78, 0.005)
print(f"Payment date: 4 → 3 (−1). 2-year zero: 2 → 1 (−1). Coupon bond: {D14:.2f} → {D14_next:.2f} "
      f"(−{D14 - D14_next:.2f}).")
print("Durations drift apart as time passes, even if rates never move: re-compute the weights and "
      "rebalance, at least once a year and after any large rate move.")

print("\nweek 5: every drill checks out")
