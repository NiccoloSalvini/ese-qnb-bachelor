"""Week 4: every drill of drills.md, solved and checked against the published answer.

Run before committing a changed number: python3.11 week-04/check_drills.py
It stops at the first answer that does not match. Taken on 27 Nov 2026 from the Colab notebook
it replaces (the notebooks were dropped from the course); the code is the notebook's, unchanged."""
import plotly.graph_objects as _go
_go.Figure.show = lambda *a, **k: None   # no browser windows from a check
# ---- setup ----
import numpy as np, pandas as pd, plotly.graph_objects as go
from math import exp
print("ready")

# ---- helper from the notebook's demo part ----
def ear(nominal, m):
    return exp(nominal) - 1 if m is None else (1 + nominal/m)**m - 1

print("12% nominal:")
for lab, m in [("semi-annually", 2), ("quarterly", 4), ("monthly", 12), ("continuously", None)]:
    print(f"  compounded {lab:<14} EAR = {ear(0.12, m):.4%}")

print()
print("Bank A: 7.8% monthly  → EAR", f"{ear(0.078, 12):.4%}")
print("Bank B: 8.0% annually → EAR", f"{ear(0.08, 1):.4%}")
print("The lower headline rate is the dearer loan.")

# **D1 (a).** €8,000 is invested for 3 years at 6% a year. Simple interest: the final amount.
#
# $$A = P(1 + r\,t)$$
P = 8000     # principal, €
r = 0.06     # yearly rate
t = 3        # years

A_simple = P * (1 + r * t)    # interest only on the original €8,000
print(f"With simple interest the final amount is €{A_simple:,.2f}.")
assert abs(A_simple - 9440.00) < 0.01

# **D1 (b).** Same money, compounded annually: the final amount.
#
# $$A = P(1 + r)^t$$
P, r, t = 8000, 0.06, 3

A_compound = P * (1 + r) ** t    # interest also earns interest
print(f"Compounded annually the final amount is €{A_compound:,.2f}.")
assert abs(A_compound - 9528.13) < 0.01

# **D1 (c).** The difference, and one sentence on where it comes from.
P, r, t = 8000, 0.06, 3
A_simple = P * (1 + r * t)
A_compound = P * (1 + r) ** t

difference = A_compound - A_simple
print(f"Compounding earns €{difference:,.2f} more: interest is paid on the interest already earned.")
assert abs(difference - 88.13) < 0.01

# **D2 (a).** €5,000 for 4 years at 8% nominal, compounded quarterly. The final amount.
#
# $$A = P\left(1 + \frac{i}{m}\right)^{m t}$$
P = 5000     # principal, €
i = 0.08     # nominal yearly rate
m = 4        # compounding periods per year (quarterly)
t = 4        # years

A = P * (1 + i / m) ** (m * t)    # 2% a quarter, 16 quarters
print(f"The final amount is €{A:,.2f}.")
assert abs(A - 6863.93) < 0.01

# **D2 (b).** The interest earned.
P, i, m, t = 5000, 0.08, 4, 4
A = P * (1 + i / m) ** (m * t)

interest = A - P
print(f"The interest earned is €{interest:,.2f}.")
assert abs(interest - 1863.93) < 0.01

# **D3.** A bank quotes 6% nominal. Which is worth more to a depositor?
# (i) compounded annually (ii) compounded monthly (iii) they are the same
i = 0.06
ear_annual = (1 + i / 1) ** 1 - 1
ear_monthly = (1 + i / 12) ** 12 - 1

print(f"Annually: EAR = {ear_annual:.2%}.  Monthly: EAR = {ear_monthly:.2%}.")
print("Answer (ii): monthly compounding pays interest on interest sooner, so it is worth more.")
assert ear_monthly > ear_annual
assert abs(ear_monthly - 0.0617) < 0.00005

# **D4.** Compute the EAR for a 12% nominal rate compounded (a) semi-annually, (b) quarterly, (c) monthly.
#
# $$\text{EAR} = \left(1 + \frac{i}{m}\right)^m - 1$$
i = 0.12
ear_a = (1 + i / 2) ** 2 - 1      # (a) semi-annually
ear_b = (1 + i / 4) ** 4 - 1      # (b) quarterly
ear_c = (1 + i / 12) ** 12 - 1    # (c) monthly

print(f"(a) semi-annually: EAR = {ear_a:.2%}")
print(f"(b) quarterly:     EAR = {ear_b:.2%}")
print(f"(c) monthly:       EAR = {ear_c:.2%}")
assert abs(ear_a - 0.1236) < 0.00005 and abs(ear_b - 0.1255) < 0.00005
assert abs(ear_c - 0.1268) < 0.00005

# **D4 (d).** The same 12% compounded continuously.
#
# $$\text{EAR} = e^{i} - 1$$
i = 0.12
ear_d = exp(i) - 1    # the ceiling that (a), (b), (c) approach

print(f"(d) continuously:  EAR = {ear_d:.2%} — the gaps shrink towards this ceiling.")
assert abs(ear_d - 0.1275) < 0.00005

# **D5.** Bank A offers 7.8% compounded monthly. Bank B offers 8% compounded annually. Which do you borrow from, and why?
ear_A = (1 + 0.078 / 12) ** 12 - 1    # put Bank A on an annual basis
ear_B = (1 + 0.08 / 1) ** 1 - 1       # Bank B is already annual

print(f"Bank A: EAR = {ear_A:.3%}.  Bank B: EAR = {ear_B:.3%}.")
print("Borrow from B: A's lower quoted rate hides more frequent compounding.")
assert abs(ear_A - 0.08085) < 0.000005
assert ear_B < ear_A

# **D6 (stretch).** 5% nominal compounded continuously. What annual compounding rate leaves a depositor equally well off?
i = 0.05
equivalent_annual = exp(i) - 1    # one year of continuous growth, as a yearly rate

print(f"An annual rate of {equivalent_annual:.2%} is equivalent.")
assert abs(equivalent_annual - 0.0513) < 0.00005

# **D7.** What is €10,000 receivable in 5 years worth today at 7%?
#
# $$PV = \frac{FV}{(1 + r)^n}$$
FV = 10000   # € received in the future
r = 0.07
n = 5        # years away

PV = FV / (1 + r) ** n
print(f"€10,000 in 5 years is worth €{PV:,.2f} today.")
assert abs(PV - 7129.86) < 0.01

# **D8.** Pay for a €50,000 machine with (i) €50,000 today or (ii) €18,000 at the end of each of the next three years. Cost of capital 9%. Which do you choose?
#
# $$PV_{\text{annuity}} = C \cdot \frac{1 - (1 + r)^{-n}}{r}$$
C, r, n = 18000, 0.09, 3
price_today = 50000

factor = (1 - (1 + r) ** -n) / r     # annuity factor
PV_instalments = C * factor
print(f"Annuity factor {factor:.6f}; PV of the instalments = €{PV_instalments:,.2f}.")
print(f"Pay in instalments: about €{price_today - PV_instalments:,.0f} less in today's money.")
assert abs(PV_instalments - 45563.31) < 0.02

# **D9 (a).** An annuity pays €12,000 at the end of each year for 10 years. At 6%, what is it worth today?
C, r, n = 12000, 0.06, 10

PV_annuity = C * (1 - (1 + r) ** -n) / r
print(f"The 10-year annuity is worth €{PV_annuity:,.2f} today.")
assert abs(PV_annuity - 88321.04) < 0.01

# **D9 (b).** A perpetuity pays €12,000 at the end of every year for ever. At 6%, what is it worth today?
#
# $$PV = \frac{C}{r}$$
C, r = 12000, 0.06

PV_perpetuity = C / r
print(f"The perpetuity is worth €{PV_perpetuity:,.2f} today.")
assert abs(PV_perpetuity - 200000.00) < 0.01

# **D9 (c).** Explain the gap between (a) and (b).
C, r, n = 12000, 0.06, 10
PV_annuity = C * (1 - (1 + r) ** -n) / r
PV_perpetuity = C / r

gap = PV_perpetuity - PV_annuity    # value today of every payment after year 10
print(f"All the payments after year 10 are worth only €{gap:,.0f} today:")
print("discounting shrinks distant money towards nothing.")
assert abs(gap - 111679) < 1

# **D10 (core).** A perpetuity pays €5,000 next year and grows at 2% a year for ever. At 7%, what is it worth today?
#
# $$PV = \frac{C_1}{r - g}$$
C1 = 5000    # first payment, next year
r = 0.07     # discount rate
g = 0.02     # growth rate of the payment

PV = C1 / (r - g)
print(f"The growing perpetuity is worth €{PV:,.2f} today (€{C1/r:,.2f} with no growth).")
assert abs(PV - 100000.00) < 0.01

# **D11 (a).** What is Arno Bikes worth? Free cash flow €350k next year, growing 4% a year for ever, cost of capital 9%.
#
# $$V = \frac{CF_1}{r - g}$$
CF1 = 350    # € thousand, next year
r, g = 0.09, 0.04

V = CF1 / (r - g)
print(f"Arno Bikes is worth €{V:,.2f}k today.")
assert abs(V - 7000.00) < 0.01

# **D11 (b).** By how much does the value change if growth is one point lower (3% instead of 4%)?
CF1, r = 350, 0.09
V4 = CF1 / (r - 0.04)
V3 = CF1 / (r - 0.03)

change = V3 - V4
print(f"At 3% the value is €{V3:,.2f}k: a change of €{change:,.2f}k, or {change/V4:.2%}.")
assert abs(V3 - 5833.33) < 0.01 and abs(change - (-1166.67)) < 0.01 and abs(change/V4 + 0.1667) < 0.00005

# **D11 (c).** One sentence for the Board.
CF1, r = 350, 0.09
V4, V3 = CF1 / (r - 0.04), CF1 / (r - 0.03)
print(f"On our forecast Arno Bikes is worth about €{V4/1000:.1f}M; if growth is one point lower it is worth "
      f"€{V3/1000:.1f}M, so the price should rest on the growth we can defend, not the one we hope for.")
assert round(V4/1000, 1) == 7.0 and round(V3/1000, 1) == 5.8

# **D12 (stretch).** A listed rival is valued at €12M; next year's free cash flow is €600k; cost of capital 9%. What growth for ever is the market pricing in?
#
# $$P = \frac{CF_1}{r - g} \quad\Longrightarrow\quad g = r - \frac{CF_1}{P}$$
P = 12000    # € thousand, market value
CF1 = 600    # € thousand, next year
r = 0.09

g_implied = r - CF1 / P
print(f"The market is pricing in growth of {g_implied:.2%} a year for ever.")
assert abs(g_implied - 0.04) < 1e-9
assert abs(CF1 / (r - g_implied) - P) < 1e-6    # plug it back: the formula returns the price

# **D13 (a).** Arno Bikes' assembly line at a 9% cost of capital: write the NPV as a sum (€ thousand).
#
# $$NPV = -2400 + \frac{700}{1.09} + \frac{800}{1.09^2} + \frac{900}{1.09^3} + \frac{1000}{1.09^4}$$
flows = [-2400, 700, 800, 900, 1000]    # € thousand, years 0..4
r = 0.09

terms = [f"{cf}/(1.09)^{t}" for t, cf in enumerate(flows)]
print("NPV = " + " + ".join(terms))

# **D13 (b).** Compute each discounted flow and the NPV.
flows = [-2400, 700, 800, 900, 1000]    # € thousand
r = 0.09

table = pd.DataFrame({"Year": range(len(flows)), "Flow (€k)": flows})
table["Factor"] = 1 / (1 + r) ** table["Year"]
table["Present value (€k)"] = table["Flow (€k)"] * table["Factor"]
print(table.round({"Factor": 6, "Present value (€k)": 2}).to_string(index=False))

NPV = table["Present value (€k)"].sum()
print(f"NPV = €{NPV:,.2f}k")
assert abs(NPV - 318.94) < 0.01

# **D13 (c).** Accept or reject, and say the sentence you would tell the Board.
flows = [-2400, 700, 800, 900, 1000]
r = 0.09
NPV = sum(cf / (1 + r) ** t for t, cf in enumerate(flows))

decision = "Accept" if NPV > 0 else "Reject"
print(f"{decision}. At our 9% cost of capital the line adds about €{round(NPV)*1000:,.0f}")
print("of value in today's money.")
assert decision == "Accept"

# **D13b (a).** 60% equity, 40% debt. Shareholders expect 12%, the bank charges 6%, tax rate 25%. Compute the WACC.
#
# $$\text{WACC} = w_e\,r_e + w_d\,r_d\,(1 - T)$$
w_e, w_d = 0.60, 0.40    # weights of equity and debt
r_e, r_d = 0.12, 0.06    # cost of equity, cost of debt
T = 0.25                 # corporate tax rate

WACC = w_e * r_e + w_d * r_d * (1 - T)
print(f"WACC = {w_e*r_e:.1%} + {w_d*r_d*(1-T):.1%} = {WACC:.1%} — the 9% we were handed.")
assert abs(WACC - 0.09) < 1e-9

# **D13b (b).** Why does the tax rate appear at all, and only on the debt side?
r_d, T = 0.06, 0.25

after_tax_debt = r_d * (1 - T)    # interest is deductible from taxable profit
print(f"Interest is tax-deductible, so a 6% loan really costs {after_tax_debt:.1%} after tax.")
print("Dividends are not deductible, so the equity side gets no (1 - T).")
assert abs(after_tax_debt - 0.045) < 1e-9

# **D13b (c).** If the mix became 40/60 (more debt), what happens to the WACC and to the NPV of the line?
r_e, r_d, T = 0.12, 0.06, 0.25
flows = [-2400, 700, 800, 900, 1000]
npv = lambda r: sum(cf / (1 + r) ** t for t, cf in enumerate(flows))

WACC_new = 0.40 * r_e + 0.60 * r_d * (1 - T)    # more weight on the cheaper source
print(f"WACC falls from 9.0% to {WACC_new:.1%}; NPV rises from €{npv(0.09):,.2f}k to €{npv(WACC_new):,.2f}k.")
print("Not free: more debt means more risk, and in time r_e and r_d rise with it.")
assert WACC_new < 0.09 and npv(WACC_new) > npv(0.09)

# **D14 (stretch).** Recompute the NPV at 16%. What does the change in sign tell you, and what is the rate at which it happens?
flows = [-2400, 700, 800, 900, 1000]    # € thousand
npv = lambda r: sum(cf / (1 + r) ** t for t, cf in enumerate(flows))
print(f"NPV at 16% = −€{-npv(0.16):,.2f}k: negative.")

lo, hi = 0.09, 0.16            # NPV > 0 at 9%, < 0 at 16%: the zero is in between
for _ in range(50):            # bisection: halve the interval, keep the sign change
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if npv(mid) > 0 else (lo, mid)
irr = (lo + hi) / 2
print(f"NPV = 0 at {irr:.1%}: the internal rate of return. Above it the project destroys value.")
assert abs(npv(0.16) - (-73.14)) < 0.01 and abs(irr - 0.146) < 0.0005

print("\nweek 4: every drill checks out")
