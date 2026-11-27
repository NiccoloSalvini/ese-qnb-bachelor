"""Week 7: every drill of drills.md, solved and checked against the published answer.

Run before committing a changed number: python3.11 week-07/check_drills.py
It stops at the first answer that does not match. Taken on 27 Nov 2026 from the Colab notebook
it replaces (the notebooks were dropped from the course); the code is the notebook's, unchanged."""
import plotly.graph_objects as _go
_go.Figure.show = lambda *a, **k: None   # no browser windows from a check
# ---- setup ----
import math
import numpy as np, pandas as pd
from scipy import stats
import plotly.graph_objects as go

RED, GOLD, GREY, INK = "#AF1F25", "#CDBA80", "#7a7f85", "#363636"
print("ready")

# ---- helper from the notebook's demo part ----
def spread_table(x, label="returns"):
    x = np.array(x, dtype=float); n = len(x); xbar = x.sum() / n
    t = pd.DataFrame({"week": range(1, n + 1), label: x, "x − x̄": x - xbar, "(x − x̄)²": (x - xbar) ** 2})
    t.loc["sum"] = ["", x.sum(), (x - xbar).sum(), ((x - xbar) ** 2).sum()]
    print(t.to_string(index=False))
    ss = ((x - xbar) ** 2).sum()
    print(f"\nmean   x̄  = {x.sum():.0f} / {n} = {xbar:g}")
    print(f"variance s² = {ss:.0f} / ({n} − 1) = {ss:.0f} / {n-1} = {ss/(n-1):g}")
    print(f"st. dev. s  = √{ss/(n-1):g} = {math.sqrt(ss/(n-1)):.2f}")
    return xbar, ss / (n - 1)

xbar, s2 = spread_table([4, 7, 3, 6, 5])
print(f"\nReading: a typical week is {xbar:g} returns, give or take about {math.sqrt(s2):.1f}. The deviations sum to zero: a check, not a result.")

# ---- helper from the notebook's demo part ----
def rv_table(values, shares):
    v, P = np.array(values, dtype=float), np.array(shares, dtype=float)
    assert abs(P.sum() - 1) < 1e-9, "shares must add to 1"
    mu = (v * P).sum()
    t = pd.DataFrame({"x": v, "P(x)": P, "x·P(x)": v * P, "x − μ": v - mu, "(x − μ)²": (v - mu) ** 2,
                      "(x − μ)²·P(x)": (v - mu) ** 2 * P})
    t.loc["sum"] = ["", P.sum(), mu, "", "", ((v - mu) ** 2 * P).sum()]
    print(t.to_string(index=False))
    var = ((v - mu) ** 2 * P).sum()
    print(f"\nE(x) = {' + '.join(f'{a:g}({b:.2f})' for a, b in zip(v, P))} = {mu:.1f}")
    print(f"σ² = {var:.2f},  σ = √{var:.2f} = {math.sqrt(var):.2f}")
    return mu, var

mu_rv, var_rv = rv_table([3, 4, 5, 6, 7], [.15, .20, .30, .20, .15])
print(f"\nReading: expect {mu_rv:.0f} returns a week, give or take about {math.sqrt(var_rv):.1f}. No single week has exactly 5.0; over 50 weeks, about 250.")

# ---- helper from the notebook's demo part ----
def binomial_steps(n, x, p):
    ways = math.comb(n, x); yes = p ** x; no = (1 - p) ** (n - x)
    print(f"1. the ways to pick which {x} of the {n} buy:   C({n},{x}) = {ways}")
    print(f"2. those {x} buy:                              {p}^{x} = {yes:.6f}")
    print(f"3. the other {n-x} do not:                      {1-p}^{n-x} = {no:.4f}")
    print(f"4. multiply:                                 {ways} × {yes:.6f} × {no:.4f} = {ways*yes*no:.3f}")
    return ways * yes * no

n, p = 12, .25
P3 = binomial_steps(n, 3, p)
print(f"\nscipy agrees: binom.pmf(3, 12, .25) = {stats.binom.pmf(3, n, p):.3f}")
print(f"\nmean          np = {n} × {p} = {n*p:g} buyers")
print(f"st. dev.  √np(1−p) = √({n} × {p} × {1-p}) = √{n*p*(1-p):g} = {math.sqrt(n*p*(1-p)):g}")
P0 = (1 - p) ** n
print(f"nobody buys   P(0) = C(12,0) × .25^0 × .75^12 = {1-p}^{n} = {P0:.3f}")
print(f"at least one  1 − P(0) = 1 − {P0:.3f} = {1 - P0:.3f}")
print("\nReading: one Saturday in four ends with exactly three buyers; nobody buying is a one-in-thirty Saturday.")

# ---- helper from the notebook's demo part ----
ns = list(range(4, 41, 2)); ps = np.round(np.arange(0.05, 0.96, 0.05), 2)

def pmf_bars(n, p, visible):
    xs = np.arange(0, n + 1); ys = stats.binom.pmf(xs, n, p)
    return [go.Bar(x=xs, y=ys, marker_color=RED, visible=visible, name=f"n={n}, p={p}", showlegend=False),
            go.Scatter(x=[n * p, n * p], y=[0, ys.max() * 1.08], mode="lines", visible=visible, showlegend=False,
                       line=dict(color=GOLD, width=3, dash="dash"), name=f"mean {n*p:.1f}")]

fig = go.Figure()
for n_ in ns:
    fig.add_traces(pmf_bars(n_, .25, n_ == 12))
for p_ in ps:
    fig.add_traces(pmf_bars(12, p_, False))
T = 2 * (len(ns) + len(ps))
def vis(idx):                       # show the pair of traces number idx, hide all others
    v = [False] * T; v[2*idx] = v[2*idx + 1] = True; return v
steps_n = [dict(method="update", label=str(n_), args=[{"visible": vis(i)},
           {"title": f"n = {n_} test rides, p = .25 → mean np = {n_*.25:.1f}, σ = {math.sqrt(n_*.25*.75):.2f}"}]) for i, n_ in enumerate(ns)]
steps_p = [dict(method="update", label=f"{p_:.2f}", args=[{"visible": vis(len(ns) + i)},
           {"title": f"n = 12 test rides, p = {p_:.2f} → mean np = {12*p_:.1f}, σ = {math.sqrt(12*p_*(1-p_)):.2f}"}]) for i, p_ in enumerate(ps)]
fig.update_layout(template="simple_white", height=520, title="n = 12 test rides, p = .25 → mean np = 3.0, σ = 1.50",
                  xaxis_title="number of buyers", yaxis_title="probability", xaxis_range=[-0.5, 40.5],
                  sliders=[dict(active=ns.index(12), steps=steps_n, currentvalue=dict(prefix="n (p = .25): "), y=-0.05),
                           dict(active=int(np.argmin(abs(ps - .25))), steps=steps_p, currentvalue=dict(prefix="p (n = 12): "), y=-0.35)],
                  margin=dict(b=200))
fig.show()
print("Small n: count the ways. Large n: the bars smooth into a bell — block D uses that. Tiny p with many trials: a Poisson.")

# ---- helper from the notebook's demo part ----
def poisson_steps(rate, hours):
    mu = rate * hours
    print(f"μ = {rate} an hour × {hours:g} hour(s) = {mu:g}")
    P0 = math.exp(-mu)
    print(f"  P(0)  = {mu:g}^0 e^−{mu:g} / 0! = e^−{mu:g} = {P0:.3f}")
    print(f"  P(≥1) = 1 − {P0:.3f} = {1 - P0:.3f}")
    print(f"  P(2)  = {mu:g}² e^−{mu:g} / 2! = {mu**2:g} × {P0:.4f} / 2 = {stats.poisson.pmf(2, mu):.3f}")
    return mu, P0

print("The half hour she is away — rescale first:"); mu_half, P0_half = poisson_steps(3, 0.5)
print("\nA full hour:"); mu_h, P0_h = poisson_steps(3, 1)
print(f"\nWithout the rescaling you would say {P0_h:.0%} for the half hour. It is {P0_half:.0%}: four times out. μ first, always.")
print(f"Reading: leaving the helpline for half an hour, we miss at least one call {1 - P0_half:.0%} of the time — three times out of four.")

# ---- helper from the notebook's demo part ----
def table_left(z):
    # what the printed standard normal table shows: z to two decimals, area to the left to four
    return round(stats.norm.cdf(round(z, 2)), 4)

def normal_steps(x, mu, sigma, tail="below"):
    z = (x - mu) / sigma
    z2 = round(z, 2)                                       # the table has two decimals
    left = table_left(z)
    print(f"1. sketch: the bell centred at {mu}, shade the area {tail} {x}")
    print(f"2. standardise: z = ({x} − {mu}) / {sigma} = {x - mu} / {sigma} = {z:.3f} ≈ {z2:.2f}")
    print(f"3. table, area to the left of {z2:.2f}: {left:.4f}   (Excel: =NORM.S.DIST({z2:.2f}, TRUE))")
    area = left if tail == "below" else 1 - left
    if tail == "above":
        print(f"   the whole area is 1, so P(X > {x}) = 1 − {left:.4f} = {area:.3f}")
    print(f"4. P(X {'<' if tail == 'below' else '>'} {x}) = {area:.3f}")
    return z, area

print("Print 75 km: what share of riders see less?"); z75, below75 = normal_steps(75, 90, 8)
print(f"   Sentence: print 75 km and about {round(below75*100):.0f} riders in a hundred will see less than the box promised.\n")
print("And the share above 75 km:"); _, above75 = normal_steps(75, 90, 8, tail="above")

print("\nBackwards — the Board accepts 5% below the box. What do we print?")
z05 = -1.645                                                # .05 sits between z = −1.64 (.0505) and −1.65 (.0495)
x05 = 90 + z05 * 8
print(f"   table, backwards: area .05 → z = {z05}   (Excel: =NORM.S.INV(0.05) = {stats.norm.ppf(.05):.3f})")
print(f"   undo the standardisation: x = μ + zσ = 90 + ({z05}) × 8 = 90 − {abs(z05)*8:.1f} = {x05:.1f} km")
print(f"   Print 76 km, a promise rounds down: the share below it is P(z < {(76-90)/8:.2f}) = {table_left((76-90)/8):.3f}.")
print("   Sentence: print 76 km; about one rider in twenty-five will see less, and every km added to the box adds one or two complaints in a hundred.")

# ---- helper from the notebook's demo part ----
mus_ = list(range(80, 101, 2)); sigmas_ = list(range(4, 17, 2)); thr_ = list(range(70, 91, 1))
grid = np.linspace(50, 130, 400)

def bell(mu, sigma, thr, visible):
    pdf = stats.norm.pdf(grid, mu, sigma); tail = grid <= thr
    return [go.Scatter(x=grid, y=pdf, mode="lines", line=dict(color=INK, width=3), visible=visible, showlegend=False),
            go.Scatter(x=grid[tail], y=pdf[tail], fill="tozeroy", mode="lines", line=dict(color=RED, width=0),
                       fillcolor="rgba(175,31,37,.45)", visible=visible, showlegend=False)]
settings = [(m, 8, 75) for m in mus_] + [(90, s, 75) for s in sigmas_] + [(90, 8, t) for t in thr_]
fig = go.Figure()
for (m, s, t) in settings:
    fig.add_traces(bell(m, s, t, (m, s, t) == (90, 8, 75)))
T = 2 * len(settings)
def vis(idx):
    v = [False] * T; v[2*idx] = v[2*idx + 1] = True; return v
def title(m, s, t):
    return f"N({m}, {s}), box says {t} km → z = {(t-m)/s:.2f}, share below = {stats.norm.cdf(t, m, s):.3f}"
mk = lambda i, lab: dict(method="update", label=lab, args=[{"visible": vis(i)}, {"title": title(*settings[i])}])
off = 0; steps_mu = [mk(off + i, str(m)) for i, m in enumerate(mus_)]
off += len(mus_); steps_sg = [mk(off + i, str(s)) for i, s in enumerate(sigmas_)]
off += len(sigmas_); steps_th = [mk(off + i, str(t)) for i, t in enumerate(thr_)]
fig.update_layout(template="simple_white", height=600, title=title(90, 8, 75), xaxis_title="range, km", yaxis_title="density",
                  yaxis_range=[0, 0.105], margin=dict(b=260),
                  sliders=[dict(active=mus_.index(90), steps=steps_mu, currentvalue=dict(prefix="μ (σ = 8, box 75): "), y=-0.04),
                           dict(active=sigmas_.index(8), steps=steps_sg, currentvalue=dict(prefix="σ (μ = 90, box 75): "), y=-0.30),
                           dict(active=thr_.index(75), steps=steps_th, currentvalue=dict(prefix="box says, km (μ = 90, σ = 8): "), y=-0.56)])
fig.show()
print(f"{'print':>8} {'share who see less':>20}")
for t in (85, 80, 76.8, 75):
    print(f"{t:>8} {stats.norm.cdf(t, 90, 8):>20.0%}")
print("\nDouble σ to 16 and the 75-km tail grows from 3% to 17%: the spread, not the mean, is what a guarantee pays for.")

# ---- helper from the notebook's demo part ----
rng = np.random.default_rng(16)
N_ = 5000
def rescale(x, mu=90, sd=8):                       # same mean and σ for all three, so only the shape differs
    return mu + (x - x.mean()) / x.std() * sd
bell_s   = rescale(rng.normal(size=N_))                 # symmetric: battery range
skewed_s = rescale(rng.lognormal(0, .7, size=N_))       # right-skewed: delivery time, rescaled
fat_s    = rescale(rng.standard_t(3, size=N_))          # fat tails: delivery delays, rescaled

fig = go.Figure()
for name, x, col in (("bell (battery range)", bell_s, GREY), ("right-skewed (lognormal)", skewed_s, RED), ("fat-tailed (t, 3 d.f.)", fat_s, GOLD)):
    fig.add_histogram(x=x, xbins=dict(start=50, end=130, size=1), name=name, marker_color=col, opacity=.6)
fig.update_layout(template="simple_white", height=440, barmode="overlay", title="Three shapes, the same mean 90 and the same σ 8",
                  xaxis_title="value", yaxis_title="count of 5,000", xaxis_range=[50, 130], legend=dict(x=.62, y=.95))
fig.show()

print(f"{'sample':<26} {'mean':>6} {'median':>7} {'skewness':>9} {'kurtosis':>9} {'beyond 3σ':>10}   in plain words")
for name, x in (("bell", bell_s), ("right-skewed lognormal", skewed_s), ("fat-tailed t", fat_s)):
    sk, ku = stats.skew(x), stats.kurtosis(x)         # scipy's kurtosis is excess kurtosis: 0 for the bell
    far = np.mean(np.abs(x - 90) > 24)
    words = ("mean ≈ median, tails like the bell: the table applies" if abs(sk) < .2 and abs(ku) < .5 else
             "mean > median: leans right, a z from the mean gives the wrong areas" if sk > .5 else
             "symmetric but fat tails: the rare bad day is not as rare as the bell says")
    print(f"{name:<26} {x.mean():>6.1f} {np.median(x):>7.1f} {sk:>+9.2f} {ku:>+9.2f} {far:>10.4f}   {words}")
print("\nSkewness: zero for a bell, positive when the long tail is on the right. Kurtosis (excess): zero for a bell, positive for fat tails.")
print("Under the bell, 'beyond three σ' is about .003; the fat-tailed sample has several times that with the same σ.")

# ---- helper from the notebook's demo part ----
def rv_table(values, shares, unit="€"):
    v, P = np.array(values, dtype=float), np.array(shares, dtype=float)
    assert abs(P.sum() - 1) < 1e-9, "shares must add to 1"
    mu = (v * P).sum()
    t = pd.DataFrame({"x": v, "P(x)": P, "x·P(x)": v * P, "x − μ": v - mu, "(x − μ)²": (v - mu) ** 2,
                      "(x − μ)²·P(x)": (v - mu) ** 2 * P})
    t.loc["sum"] = ["", P.sum(), mu, "", "", ((v - mu) ** 2 * P).sum()]
    print(t.to_string(index=False))
    var = ((v - mu) ** 2 * P).sum()
    print(f"\nE(x) = {' + '.join(f'{b:.2f} × {a:g}' for a, b in zip(v, P))} = {' + '.join(f'{a*b:.2f}' for a, b in zip(v, P))} = {unit}{mu:.2f}")
    print(f"σ² = {var:.2f},  σ = √{var:.2f} = {unit}{math.sqrt(var):.1f}")
    return mu, var

print("Ampere, cost per battery — the chance node:\n")
E_amp, V_amp = rv_table([165, 165 + 90], [.95, .05])
sd_amp = math.sqrt(V_amp)
print(f"\nOn average Ampere costs €{E_amp:.2f} a battery: the €165 price plus €{.05*90:.2f} for the faulty ones.")
print(f"Against Volta's €180: €{180 - E_amp:.2f} cheaper a battery, €{1000*(180 - E_amp):,.0f} a month.\n")

tree = pd.DataFrame({"Volta": ["€180.00", "€0", "€180"], "Ampere": [f"€{E_amp:.2f}", f"€{sd_amp:.1f}", "€255"]},
                    index=["expected cost", "spread σ", "worst battery"])
print(tree.to_string())
print("\nExpected value picks Ampere. Spread picks Volta. A decision has two numbers, and the Board must hear both.")

# ---- helper from the notebook's demo part ----
# Drag Ampere's defect rate: when does the expected value flip back to Volta?
rates = np.round(np.arange(0.00, 0.3001, 0.01), 2)
def ev_amp(r, price=165, swap=90):
    return price + r * swap
flip = (180 - 165) / 90                      # the rate at which 165 + r × 90 = 180
fig = go.Figure()
for r in rates:
    e = ev_amp(r); sd = math.sqrt((1 - r) * (165 - e) ** 2 + r * (255 - e) ** 2)
    fig.add_bar(x=["Volta", "Ampere"], y=[180, e], marker_color=[GREY, RED if e < 180 else INK], visible=bool(abs(r - .05) < 1e-9),
                text=["€180.00", f"€{e:.2f} ± {sd:.1f}"], textposition="outside", showlegend=False, name=f"{r:.0%}")
fig.add_hline(y=180, line=dict(color=GOLD, dash="dot"), annotation_text="Volta, certain €180")
steps = [dict(method="update", label=f"{r:.0%}",
              args=[{"visible": [j == i for j in range(len(rates))]},
                    {"title": f"Ampere defect rate {r:.0%} → expected cost €{ev_amp(r):.2f} a battery  ({'Ampere cheaper' if ev_amp(r) < 180 else 'Volta cheaper' if ev_amp(r) > 180 else 'a tie'})"}])
         for i, r in enumerate(rates)]
fig.update_layout(template="simple_white", height=460, yaxis_range=[150, 215], yaxis_title="expected cost per battery, €",
                  title="Ampere defect rate 5% → expected cost €169.50 a battery  (Ampere cheaper)",
                  sliders=[dict(active=int(np.argmin(abs(rates - .05))), steps=steps, currentvalue=dict(prefix="Ampere's defect rate: "))])
fig.show()
print(f"{'defect rate':>12} {'E(Ampere)':>10} {'vs Volta':>10}")
for r in (.00, .05, .10, flip, .20):
    print(f"{r:>12.1%} {ev_amp(r):>10.2f} {ev_amp(r) - 180:>+10.2f}")
print(f"\nThe expected value flips at a defect rate of 15/90 = {flip:.1%}: above that, the €15 discount no longer pays for the swaps.")
# `close` checks our result against the number printed in drills.md
def close(value, expected, tol=1e-3):
    assert abs(value - expected) <= tol, f"got {value}, drills.md says {expected}"

print("helpers ready")

# **D1.** (a) Warranty returns in the last five weeks: 3, 8, 5, 6, 8 — mean, sample variance and standard deviation by hand, in a table. (b) Orders for the cargo model per day, $x = 0..4$ with shares .10, .20, .40, .20, .10: check the shares, then $E(x)$, $\sigma^{2}$, $\sigma$ in a table, and one sentence with a "give or take".
# D1 (a)
xbar3, s2_3 = spread_table([3, 8, 5, 6, 8])
close(xbar3, 6); close(s2_3, 4.5); close(math.sqrt(s2_3), 2.12, 5e-3)   # drills.md rounds to two decimals
close(sum((np.array([3, 8, 5, 6, 8]) - 6) ** 2), 18)
print(f"\nAbout {xbar3:g} returns a week, give or take {math.sqrt(s2_3):.0f}.")
# D1 (b)
v3, p3 = [0, 1, 2, 3, 4], [.10, .20, .40, .20, .10]
print(f"shares add to {sum(p3):.2f}\n")
mu3, var3 = rv_table(v3, p3, unit="")
close(mu3, 2.0); close(var3, 1.20); close(math.sqrt(var3), 1.10, 5e-3)
assert np.allclose(np.array(v3) * p3, [0, .20, .80, .60, .40]) and np.allclose((np.array(v3) - 2) ** 2 * p3, [.40, .20, 0, .20, .40])
print("\nExpect two cargo orders a day, give or take one; a day with none happens one day in ten, a day with four as well.")

# **D2.** (a) Saturday brings 10 test rides; three riders in ten buy, each deciding alone. Name the model; find $P(2)$, $P(0)$, $P(\geq 1)$, the mean and the standard deviation. (b) Web-shop orders arrive at random, 4 an hour: name the model, find $P(0)$ in an hour; then, for a 15-minute coffee break, $\mu$ first, $P(0)$ and $P(\geq 1)$.
# D2 (a)
n, p = 10, .3
print("(a) Binomial: a fixed number of trials (10), each yes or no, the same p = .3 every time, each rider alone.\n")
P2 = binomial_steps(n, 2, p)
P0 = (1 - p) ** n
print(f"\nP(0) = .7^10 = {P0:.3f}     P(≥1) = 1 − {P0:.3f} = {1 - P0:.3f}")
print(f"np = 10 × .3 = {n*p:g} buyers     σ = √(10 × .3 × .7) = √{n*p*(1-p):.1f} = {math.sqrt(n*p*(1-p)):.2f}")
close(math.comb(10, 2), 45); close(.3 ** 2, .09, 1e-9); close(.7 ** 8, .05765, 1e-4); close(45 * .09 * .05765, .233); close(P2, .233)
close(P0, .028); close(1 - P0, .972); close(n * p, 3); close(n * p * (1 - p), 2.1, 1e-9); close(math.sqrt(n * p * (1 - p)), 1.45)
print("Expect three buyers, give or take one and a half; a Saturday with no sale happens about three times in a hundred.\n")

# D2 (b)
print("(b) Poisson: orders arrive at random over time, at a constant rate, with no ceiling on the count.\n")
print("One hour:"); mu4, P0_4 = poisson_steps(4, 1)
print("\nA 15-minute break — a quarter of an hour, so μ first:"); mu1, P0_1 = poisson_steps(4, 0.25)
close(math.exp(-4), .01832, 1e-4); close(P0_4, .018)
close(mu1, 1, 1e-9); close(P0_1, .368); close(1 - P0_1, .632)
print("\nA silent hour is rare, two in a hundred; a silent coffee break happens more than once in three.")

# **D3.** Bike weight off the line: $X \sim N(22,\,1.5)$ kg. (a) Share under 20 kg. (b) The heaviest 5% are sent back for a check: from what weight? End in kg. (c) Delivery times: mean 3.1 days, median 2.4 — what shape, and why is the table the wrong tool?
mu, sigma = 22, 1.5
print("(a) shade the left tail below 20 kg"); z_a, below20 = normal_steps(20, mu, sigma)
close(z_a, -1.333); close(table_left(z_a), .0918, 1e-4); close(below20, .092)
print("    About nine bikes in a hundred come in under 20 kg; the customer will wait, or pay for the light frame.\n")

print("(b) backwards: the heaviest 5% is the right tail, so 95% of the area is to the left of the threshold")
print(f"    find .9500 inside the table: z = 1.64 gives {table_left(1.64):.4f}, z = 1.65 gives {table_left(1.65):.4f} → z = 1.645   (Excel: =NORM.S.INV(0.95) = {stats.norm.ppf(.95):.3f})")
z_c = 1.645; x_c = mu + z_c * sigma
print(f"    undo the standardisation: x = μ + zσ = 22 + 1.645 × 1.5 = 22 + {z_c*sigma:.2f} = {x_c:.1f} kg")
close(table_left(1.64), .9495, 1e-4); close(table_left(1.65), .9505, 1e-4); close(stats.norm.ppf(.95), 1.645); close(z_c * sigma, 2.47, 5e-3); close(x_c, 24.5, .05)
print("    A bike over about 24.5 kg goes back for a check.\n")

print("(c) delivery times: mean 3.1 days, median 2.4 days")
mean_d, median_d = 3.1, 2.4
assert mean_d > median_d
print(f"    mean − median = {mean_d - median_d:+.1f} days: a long right tail, POSITIVE skewness — most parcels in two or three days, a few much later.")
print("    The normal is symmetric (mean = median), so a z from a mean of 3.1 would give the wrong areas: the table only answers questions about bells.")

# **D4.** €2,000 for one promotion in December; each extra bike earns the €600 margin (list €1,000, variable cost €400). **Test-ride Saturday**, cost €2,000: extra sales 6 / 10 / 14 bikes with probability .3 / .5 / .2. **Online ads**, cost €1,000: extra sales 4 / 6 bikes with probability .5 / .5. (a) The tree with the **profit** at each end node. (b) Expected profit of each. (c) Standard deviation of the ads (the Saturday's, €1,680, is given). (d) Two sentences for the Board.
margin = 1000 - 400; close(margin, 600)
sat_x = [b * margin - 2000 for b in (6, 10, 14)]; sat_p = [.3, .5, .2]
ads_x = [b * margin - 1000 for b in (4, 6)];      ads_p = [.5, .5]
print("(a) end-node profits, margin €600 a bike minus the cost of the option")
print("    Saturday (cost €2,000): " + "; ".join(f"{b} × 600 − 2,000 = {x:,}" for b, x in zip((6, 10, 14), sat_x)))
print("    Ads (cost €1,000):      " + "; ".join(f"{b} × 600 − 1,000 = {x:,}" for b, x in zip((4, 6), ads_x)))
assert sat_x == [1600, 4000, 6400] and ads_x == [1400, 2600]
print("    The tree: a square 'which promotion?', two branches; on each a circle with branches .3 / .5 / .2 and .5 / .5, the profits at the ends.\n")

print("(b) Test-ride Saturday (its σ, €1,680, is given in the drill):"); E_sat, V_sat = rv_table(sat_x, sat_p)
print("\n(b), (c) Online ads:"); E_ads, V_ads = rv_table(ads_x, ads_p)
print(f"\n    σ(Saturday) / σ(ads) = {math.sqrt(V_sat):,.0f} / {math.sqrt(V_ads):,.0f} = {math.sqrt(V_sat)/math.sqrt(V_ads):.1f}: the Saturday is the riskier option, by far.")
assert np.allclose(np.array(sat_x) * sat_p, [480, 2000, 1280]) and np.allclose(np.array(ads_x) * ads_p, [700, 1300])
assert np.allclose(np.array(sat_x) - E_sat, [-2160, 240, 2640]) and np.allclose((np.array(sat_x) - E_sat) ** 2 * sat_p, [1399680, 28800, 1393920])
close(E_sat, 3760, 1e-6); close(E_ads, 2000, 1e-6); close(E_sat - E_ads, 1760, 1e-6)
close(V_sat, 2822400, 1e-6); close(math.sqrt(V_sat), 1680, 1e-6); close(V_ads, 360000, 1e-6); close(math.sqrt(V_ads), 600, 1e-6)
close(1680 / 600, 2.8, 1e-9); assert min(sat_x) == 1600 < E_ads

print(f"\n(d) The test-ride Saturday earns €{E_sat:,.0f} on average against €{E_ads:,.0f} for the ads, €{E_sat - E_ads:,.0f} more; its worst case, €{min(sat_x):,},")
print(f"    still beats the ads' average. Its spread is nearly three times larger (€{math.sqrt(V_sat):,.0f} against €{math.sqrt(V_ads):,.0f}): the Saturday can end anywhere")
print("    between €1,600 and €6,400, the ads between €1,400 and €2,600. Expected value picks the Saturday; the spread says the result will be a")
print("    surprise either way — and since even the bad Saturday beats the ads, the Board can take the Saturday without fear.")

print("\nweek 7: every drill checks out")
