"""Week 6: every drill of drills.md, solved and checked against the published answer.

Run before committing a changed number: python3.11 week-06/check_drills.py
It stops at the first answer that does not match. Taken on 27 Nov 2026 from the Colab notebook
it replaces (the notebooks were dropped from the course); the code is the notebook's, unchanged."""
import plotly.graph_objects as _go
_go.Figure.show = lambda *a, **k: None   # no browser windows from a check
# ---- setup ----
import math
import numpy as np, pandas as pd
import plotly.graph_objects as go

RED, GOLD, GREY = "#AF1F25", "#CDBA80", "#7a7f85"
print("ready")

# ---- helper from the notebook's demo part ----
def venn_count(N, nA, nB, neither, A="accessories", B="service plan"):
    # Four regions of a two-circle Venn diagram, from the four facts we usually have
    at_least_one = N - neither
    both = nA + nB - at_least_one          # the addition law, solved for the overlap
    only_A, only_B = nA - both, nB - both
    rows = [(f"{A} only", only_A), ("both", both), (f"{B} only", only_B), ("neither", neither)]
    print(f"at least one = {N} − {neither} = {at_least_one}")
    print(f"both = {nA} + {nB} − {at_least_one} = {both}\n")
    print(f"{'region':<20} {'count':>6} {'share':>7}")
    for name, n in rows:
        print(f"{name:<20} {n:>6} {n/N:>7.2f}")
    print(f"{'total':<20} {sum(n for _, n in rows):>6} {sum(n for _, n in rows)/N:>7.2f}")
    assert sum(n for _, n in rows) == N
    return both

both = venn_count(200, 120, 90, 40)
P_union = 120/200 + 90/200 - both/200
print(f"\nP(A or S) = .60 + .45 − {both/200:.2f} = {P_union:.2f};  complement = {1 - P_union:.2f}")
print("Eighty per cent of our customers buy at least one extra; a quarter buy both.")

# ---- helper from the notebook's demo part ----
def two_way(suppliers, counts, rates, bad="faulty", good="good"):
    # Build the table of counts from the three facts: who sent how many, at what defect rate
    faulty = [round(c * r) for c, r in zip(counts, rates)]
    tab = pd.DataFrame({good: [c - f for c, f in zip(counts, faulty)], bad: faulty}, index=suppliers)
    tab["total"] = tab[good] + tab[bad]
    tab.loc["total"] = tab.sum()
    return tab

for s, c, r in zip(["Volta", "Ampere"], [700, 300], [.02, .05]):
    print(f"{s}: {c} × {r:.0%} = {round(c*r)} faulty, {c} − {round(c*r)} = {c - round(c*r)} good")
tab = two_way(["Volta", "Ampere"], [700, 300], [.02, .05])
print("\n", tab.to_string(), sep="")

print("\nThe ROW — given the supplier, how often faulty?")
for s in ["Volta", "Ampere"]:
    print(f"  P(faulty | {s:<6}) = {tab.loc[s, 'faulty']:>2} / {tab.loc[s, 'total']:>4} = {tab.loc[s, 'faulty']/tab.loc[s, 'total']:.3f}")
print("  (the defect rates we started from: the table is built right)")
print("\nThe COLUMN — given faulty, which supplier?")
for s in ["Volta", "Ampere"]:
    print(f"  P({s:<6} | faulty) = {tab.loc[s, 'faulty']:>2} / {tab.loc['total', 'faulty']:>4} = {tab.loc[s, 'faulty']/tab.loc['total', 'faulty']:.2f}")
print(f"\nOverall P(faulty) = 29 / 1,000 = {tab.loc['total', 'faulty']/tab.loc['total', 'total']:.3f}")
print("The faulty battery is slightly more likely from Ampere, 52 to 48. Audit Ampere's line, but do not switch supplier on one battery.")

# ---- helper from the notebook's demo part ----
def bayes_table(suppliers, prior, rate):
    joint = [p * r for p, r in zip(prior, rate)]           # share of ALL batteries that are faulty from each
    total = sum(joint)
    t = pd.DataFrame({"prior share": prior, "× defect rate": rate, "= faulty, share of all": joint,
                      "÷ total faulty": [j / total for j in joint]}, index=suppliers)
    t.loc["total"] = [sum(prior), np.nan, total, 1.0]
    return t

bt = bayes_table(["Volta", "Ampere"], [.70, .30], [.02, .05])
print(bt.round(3).to_string())
print(f"\nP(Ampere | F) = .05 × .30 / (.02 × .70 + .05 × .30) = .015 / .029 = {bt.loc['Ampere', '÷ total faulty']:.2f}")
print("Before the evidence Ampere was .30; after, .52. A 30% supplier at twice the defect rate is only a coin-flip suspect.")

# ---- helper from the notebook's demo part ----
rates = np.round(np.arange(0.01, 0.1001, 0.005), 3)
def posterior(rA, rV=.02, pV=.70):
    jV, jA = pV * rV, (1 - pV) * rA
    return jV / (jV + jA), jA / (jV + jA)

fig = go.Figure()
for r in rates:
    pV, pA = posterior(r)
    fig.add_bar(x=["Volta", "Ampere"], y=[pV, pA], marker_color=[GREY, RED], visible=bool(abs(r - .05) < 1e-9),
                text=[f"{pV:.2f}", f"{pA:.2f}"], textposition="outside", name=f"{r:.1%}")
fig.add_hline(y=.30, line=dict(color=GOLD, dash="dot"), annotation_text="Ampere's prior share .30")
steps = [dict(method="update", label=f"{r:.1%}",
              args=[{"visible": [j == i for j in range(len(rates))]},
                    {"title": f"Ampere defect rate {r:.1%} → P(Ampere | faulty) = {posterior(r)[1]:.2f}"}])
         for i, r in enumerate(rates)]
fig.update_layout(template="simple_white", height=460, showlegend=False, yaxis_range=[0, 1],
                  title="Ampere defect rate 5.0% → P(Ampere | faulty) = 0.52", yaxis_title="P(supplier | faulty)",
                  sliders=[dict(active=int(np.argmin(abs(rates - .05))), steps=steps,
                                currentvalue=dict(prefix="Ampere's defect rate: "))])
fig.show()
print(f"{'Ampere rate':>12} {'P(Ampere | faulty)':>20}")
for r in (.01, .02, .05, .08, .10):
    print(f"{r:>12.0%} {posterior(r)[1]:>20.2f}")
# `close` checks our result against the number printed in drills.md
def close(value, expected, tol=1e-3):
    assert abs(value - expected) <= tol, f"got {value}, drills.md says {expected}"

print("helpers ready")

# **D1.** Last Saturday **150** people visited the showroom: **95** took a test ride ($T$), **70** asked about financing ($F$), **25** did neither. (a) How many did both? The four regions. (b) $P(T \cup F)$ with the addition law and $P(T \cap F)$. (c) 2 of 7 sales staff for the Saturday shift: how many pairs? If one opens and the other closes, how many assignments?
print("(a)"); both1 = venn_count(150, 95, 70, 25, A="test ride", B="financing")
close(both1, 40); close(95 - both1, 55); close(70 - both1, 30)

pT, pF, pTF = 95 / 150, 70 / 150, both1 / 150
print(f"\n(b) P(T or F) = {pT:.3f} + {pF:.3f} − {pTF:.3f} = {pT + pF - pTF:.3f};  as a count, 125 / 150 = {125/150:.3f}")
print(f"    P(T and F) = 40 / 150 = {pTF:.3f}")
close(pT, .633); close(pF, .467); close(pTF, .267); close(pT + pF - pTF, .833)
print("    Five visitors in six did at least one of the two; about one in four did both.")

pairs, assignments = math.comb(7, 2), math.perm(7, 2)
print(f"\n(c) C(7,2) = 7·6 / 2 = {pairs} pairs;  P(7,2) = 7·6 = {assignments} assignments")
print(f"    each pair takes the two roles in 2! = {math.factorial(2)} ways: {pairs} × 2 = {pairs * 2}. The 2! underneath in the combinations removes exactly those orderings.")
close(pairs, 21); close(assignments, 42); close(assignments / pairs, 2)

# **D2.** Chargers from two suppliers: **Ohm** sends 60%, 4% faulty; **Watt** sends 40%, 1% faulty. Last month, 500 chargers. (a) The two-way table. (b) $P(\text{faulty} \mid \text{Ohm})$ and $P(\text{Ohm} \mid \text{faulty})$. (c) Independent? (d) Bayes for $P(\text{Ohm} \mid \text{faulty})$; compare with this morning's battery case.
N = 500
counts = [round(.60 * N), round(.40 * N)]                                  # 300 Ohm, 200 Watt
print("(a) " + "; ".join(f"{s}: {c} chargers, {round(c*r)} faulty, {c - round(c*r)} good" for s, c, r in zip(["Ohm", "Watt"], counts, [.04, .01])))
d2 = two_way(["Ohm", "Watt"], counts, [.04, .01])
print(d2.to_string())
assert d2.loc["Ohm"].tolist() == [288, 12, 300] and d2.loc["Watt"].tolist() == [198, 2, 200] and d2.loc["total"].tolist() == [486, 14, 500]

p_f_ohm = d2.loc["Ohm", "faulty"] / d2.loc["Ohm", "total"]                 # the row
p_ohm_f = d2.loc["Ohm", "faulty"] / d2.loc["total", "faulty"]              # the column
print(f"\n(b) P(faulty | Ohm) = 12 / 300 = {p_f_ohm:.3f}   — Ohm's row: how good is Ohm")
print(f"    P(Ohm | faulty) = 12 / 14  = {p_ohm_f:.3f}   — the faulty column: who sent this faulty one")
close(p_f_ohm, .04); close(p_ohm_f, .857)

p_f_watt = d2.loc["Watt", "faulty"] / d2.loc["Watt", "total"]; p_f = d2.loc["total", "faulty"] / N
print(f"\n(c) rows: Ohm {p_f_ohm:.3f}, Watt {p_f_watt:.3f}; total {p_f:.3f} → the rows differ: DEPENDENT")
close(p_f_watt, .01); close(p_f, .028)

bt2 = bayes_table(["Ohm", "Watt"], [.60, .40], [.04, .01])
print("\n(d)"); print(bt2.round(3).to_string())
p_ohm_bayes = .04 * .60 / (.04 * .60 + .01 * .40)
print(f"    P(Ohm | faulty) = .04 × .60 / (.04 × .60 + .01 × .40) = .024 / .028 = {p_ohm_bayes:.3f};  via counts 12/14 = {12/14:.3f}")
close(.60 * .04, .024, 1e-9); close(.40 * .01, .004, 1e-9); close(.04 * .60 + .01 * .40, .028, 1e-9)
close(p_ohm_bayes, .857); close(.004 / .028, .143)
print("\nOhm sends 60% of the chargers and is behind 86% of the faulty ones. This morning the big supplier had the LOWER rate and the")
print("evidence pulled towards the small one; here the big supplier also has the higher rate, so both effects push the same way.")

print("\nweek 6: every drill checks out")
