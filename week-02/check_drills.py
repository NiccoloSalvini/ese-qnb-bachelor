"""Week 2: every drill of drills.md, solved and checked against the published answer.

Run before committing a changed number: python3.11 week-02/check_drills.py
It stops at the first answer that does not match. Taken on 27 Nov 2026 from the Colab notebook
it replaces (the notebooks were dropped from the course); the code is the notebook's, unchanged."""
import plotly.graph_objects as _go
_go.Figure.show = lambda *a, **k: None   # no browser windows from a check
# ---- setup ----
import numpy as np, plotly.graph_objects as go, sympy as sp
q = sp.Symbol("q", real=True)
print("ready")

# **D1 (a)** State the domain of $f(q) = \sqrt{q - 20}$.
from sympy import solve_univariate_inequality
# A square root needs a non-negative inside
domain = solve_univariate_inequality(q - 20 >= 0, q, relational=False)
print("Domain of sqrt(q - 20):", domain)
assert domain == sp.Interval(20, sp.oo)

# **D1 (b)** State the domain of $g(q) = \ln(q - 5)$.
# A logarithm needs a strictly positive inside (ln 0 does not exist)
domain = solve_univariate_inequality(q - 5 > 0, q, relational=False)
print("Domain of ln(q - 5):", domain)
assert domain == sp.Interval.open(5, sp.oo)

# **D1 (c)** State the domain of $h(q) = \dfrac{120}{q - 40}$.
# A fraction needs a denominator different from zero
domain = solve_univariate_inequality(sp.Ne(q - 40, 0), q, relational=False)
print("Domain of 120/(q - 40):", domain)
# For a quantity we also need q >= 0
print("For a quantity:", domain.intersect(sp.Interval(0, sp.oo)))
assert domain == sp.Union(sp.Interval.open(-sp.oo, 40), sp.Interval.open(40, sp.oo))

# **D2 (a)** Arno Bikes faces demand $p(q) = 1600 - 4q$. Write revenue $R(q)$ and simplify.
price = 1600 - 4*q
R = sp.expand(price * q)          # revenue = price x quantity
print("R(q) =", R)
assert R == 1600*q - 4*q**2

# **D2 (b)** Write profit $\pi(q)$ using $C(q) = 60{,}000 + 400q$.
C = 60000 + 400*q
pi_q = sp.expand(R - C)           # profit = revenue - cost
print("π(q) =", pi_q)
assert pi_q == -4*q**2 + 1200*q - 60000

# **D2 (c)** Evaluate $\pi(100)$ and $\pi(200)$. Which quantity is better, and by how much?
p100 = int(pi_q.subs(q, 100))
p200 = int(pi_q.subs(q, 200))
print(f"π(100) = €{p100:,}   π(200) = €{p200:,}   difference = €{p200 - p100:,}")
print("They are equal: the parabola is symmetric about q = 150.")
assert p100 == 20000 and p200 == 20000

# **D3 (a)** A second firm has $R(q) = 30\ln(q + 1)$ (€ thousand). State the domain of $R$ for $q \ge 0$.
# The log needs q + 1 > 0; then keep only quantities q >= 0
domain = solve_univariate_inequality(q + 1 > 0, q, relational=False)
domain_q = domain.intersect(sp.Interval(0, sp.oo))
print("Domain of 30 ln(q + 1):", domain, "  for a quantity:", domain_q)
assert domain_q == sp.Interval(0, sp.oo)

# **D3 (b)** With $C(q) = 0.4q^2 + 3q + 25$, compute $\pi(5)$ and $\pi(10)$ to two decimals.
R2 = 30*sp.log(q + 1)
C2 = sp.Rational(4, 10)*q**2 + 3*q + 25
profit2 = R2 - C2
pi5 = round(float(profit2.subs(q, 5)), 2)
pi10 = round(float(profit2.subs(q, 10)), 2)
print(f"π(5) = €{pi5}k   π(10) = €{pi10}k  → past its best scale at 10")
assert pi5 == 3.75
assert pi10 == -23.06   # 30 ln 11 = 71.94, so 71.94 - 95 = -23.06

# **D4 (a)** Evaluate $\displaystyle\lim_{q\to 10} \frac{q^2 - 100}{q - 10}$, showing the factoring step.
expr = (q**2 - 100)/(q - 10)
print("numerator factored:", sp.factor(q**2 - 100))
print("after cancelling:  ", sp.cancel(expr))
answer = sp.limit(expr, q, 10)
print("The limit as q → 10 is", answer)
assert answer == 20

# **D4 (b)** Evaluate $\displaystyle\lim_{q\to 3} \frac{q^2 - 5q + 6}{q - 3}$, showing the factoring step.
expr = (q**2 - 5*q + 6)/(q - 3)
print("numerator factored:", sp.factor(q**2 - 5*q + 6))
print("after cancelling:  ", sp.cancel(expr))
answer = sp.limit(expr, q, 3)
print("The limit as q → 3 is", answer)
assert answer == 1

# **D5** Evaluate the one-sided limit $\displaystyle\lim_{q\to 1^+} \frac{(q - 1)^2}{q - q^2}$.
expr = (q - 1)**2/(q - q**2)
print("denominator factored:", sp.factor(q - q**2))   # -q(q - 1)
print("after cancelling:    ", sp.cancel(expr))       # -(q - 1)/q
answer = sp.limit(expr, q, 1, dir="+")                # from above only
print("The limit as q → 1 from above is", answer)
assert answer == 0

# **D6 (a)** Evaluate $\displaystyle\lim_{q\to\infty} \frac{1200q - 4q^2}{q^2}$ and say what it means for the firm.
expr = (1200*q - 4*q**2)/q**2
print("divided through by q²:", sp.expand(expr))    # 1200/q - 4
answer = sp.limit(expr, q, sp.oo)
print("The limit is", answer, "→ far out, the -4q² term dominates: deep loss.")
assert answer == -4

# **D6 (b)** Evaluate $\displaystyle\lim_{q\to\infty} \frac{60{,}000 + 400q}{q}$ — average cost per bike as the run gets long.
AC = (60000 + 400*q)/q
print("split the fraction:", sp.expand(AC))          # 60000/q + 400
answer = sp.limit(AC, q, sp.oo)
print(f"Average cost settles at €{answer} per bike: fixed cost spreads to nothing.")
assert answer == 400

# **D7** Evaluate $\displaystyle\lim_{q\to -\infty} \frac{3q^3 - 2q + 1}{5q^3 + q^2}$.
expr = (3*q**3 - 2*q + 1)/(5*q**3 + q**2)
# Divide top and bottom by q³: every other term goes to 0
answer = sp.limit(expr, q, -sp.oo)
print("The limit as q → -∞ is", answer, "(ratio of the leading coefficients)")
assert answer == sp.Rational(3, 5)

# **D8** Differentiate, term by term:
# (a) $\pi(q) = -4q^2 + 1200q - 60{,}000$ (b) $C(q) = 0.4q^2 + 3q + 25$ (c) $R(q) = 30\ln(q + 1)$ (d) $f(q) = 5q^3 - 2q^2 + 7q - 1$
d_a = sp.diff(-4*q**2 + 1200*q - 60000, q)
d_b = sp.diff(sp.Rational(4, 10)*q**2 + 3*q + 25, q)
d_c = sp.diff(30*sp.log(q + 1), q)
d_d = sp.diff(5*q**3 - 2*q**2 + 7*q - 1, q)
print("(a) π'(q) =", d_a, "  (b) C'(q) =", d_b)
print("(c) R'(q) =", d_c, "  (d) f'(q) =", d_d)
assert d_a == -8*q + 1200 and d_b == sp.Rational(8, 10)*q + 3
assert d_c == 30/(q + 1) and d_d == 15*q**2 - 4*q + 7

# **D8b** Differentiate, naming the inside each time:
# (a) $\ln(q + 1)$ (b) $\ln(5q)$ (c) $(3q - 4)^5$ (d) $e^{0.08t}$ (e) $20\ln(2q + 7)$
t = sp.Symbol("t", real=True)
d_a = sp.diff(sp.log(q + 1), q)                  # inside q + 1, times 1
d_b = sp.simplify(sp.diff(sp.log(5*q), q))       # inside 5q, times 5
d_c = sp.diff((3*q - 4)**5, q)                   # inside 3q - 4, times 3
d_d = sp.diff(sp.exp(0.08*t), t)                 # inside 0.08t, times 0.08
d_e = sp.diff(20*sp.log(2*q + 7), q)             # inside 2q + 7, times 2
print("(a)", d_a, " (b)", d_b, " (c)", d_c, " (d)", d_d, " (e)", d_e)
assert (d_a, d_b, d_c) == (1/(q + 1), 1/q, 15*(3*q - 4)**4)
assert d_d == 0.08*sp.exp(0.08*t) and d_e == 40/(2*q + 7)

# **D9 (a)** For $\pi(q) = -4q^2 + 1200q - 60{,}000$, compute $\pi'(80)$ and say what it means for a manager.
marginal = sp.diff(-4*q**2 + 1200*q - 60000, q)   # -8q + 1200
m80 = marginal.subs(q, 80)
print(f"π'(80) = {m80}: at 80 bikes a month, one more bike adds about €{m80} to profit. Make more.")
assert m80 == 560

# **D9 (b)** Compute $\pi'(200)$ and say what it means.
m200 = marginal.subs(q, 200)
print(f"π'(200) = {m200}: at 200 bikes, one more bike costs about €{-m200} of profit. Make fewer.")
assert m200 == -400

# **D9 (c)** Solve $\pi'(q) = 0$ and compare with the week-1 vertex $-b/2a$.
q_best = sp.solve(sp.Eq(marginal, 0), q)[0]
vertex = sp.Rational(-1200, 2*(-4))                # -b / 2a from week 1
print(f"π'(q) = 0 at q = {q_best}; the week-1 vertex is q = {vertex}. Same point.")
assert q_best == 150 and vertex == 150

# **D10** Using the definition $f'(a) = \lim_{h\to 0} \frac{f(a+h) - f(a)}{h}$, show that the derivative of $f(q) = 3q^2$ at $q = a$ is $6a$.
a, h = sp.symbols("a h", real=True)
f = lambda x: 3*x**2
quotient = (f(a + h) - f(a))/h
print("difference quotient, simplified:", sp.cancel(quotient))   # 6a + 3h
answer = sp.limit(quotient, h, 0)
print("Letting h → 0, f'(a) =", answer)
assert answer == 6*a

# **D11** Find $f(q)$ given $f'(q) = 6q^2 - 2q$ and $f(1) = 4$.
c = sp.Symbol("c")
f = sp.integrate(6*q**2 - 2*q, q) + c          # antiderivative + constant
print("general solution: f(q) =", f)
c_value = sp.solve(sp.Eq(f.subs(q, 1), 4), c)[0]   # use f(1) = 4
f = f.subs(c, c_value)
print(f"f(1) = 4 gives c = {c_value}, so f(q) = {f}")
assert sp.expand(f - (2*q**3 - q**2 + 3)) == 0

# **D12** Find the total cost function given marginal cost $MC(q) = 0.8q + 3$ and fixed cost $C(0) = 25$.
c = sp.Symbol("c")
C = sp.integrate(sp.Rational(8, 10)*q + 3, q) + c   # antiderivative + constant
c_value = sp.solve(sp.Eq(C.subs(q, 0), 25), c)[0]   # use C(0) = 25
C = C.subs(c, c_value)
print(f"C(0) = 25 gives c = {c_value}, so C(q) = {C}. The constant IS the fixed cost.")
assert sp.expand(C - (sp.Rational(4, 10)*q**2 + 3*q + 25)) == 0

# **D13** Integrate: (a) $\int (6q^2 - 4q + 1)\,dq$; (b) $\int \frac{3q^3 + 4q^2 - 2}{q}\,dq$.
F_a = sp.integrate(6*q**2 - 4*q + 1, q)
print("(a)", F_a, "+ c")
split = sp.expand((3*q**3 + 4*q**2 - 2)/q)      # divide every term by q first
F_b = sp.integrate(split, q)
print("(b) split:", split, "  ->  integral:", F_b, "+ c")
assert sp.expand(F_a - (2*q**3 - 2*q**2 + q)) == 0
assert sp.simplify(sp.diff(F_b, q) - (3*q**3 + 4*q**2 - 2)/q) == 0   # differentiate back

# **D3b** $C(q) = 0.6q^2 + 4q + 15$, $R(q) = 25\ln(0.5q + 1)$: domains, axes, and the vertex of $C$.
C3 = sp.Rational(3, 5)*q**2 + 4*q + 15
R3 = 25*sp.log(q/2 + 1)
dom_R = solve_univariate_inequality(q/2 + 1 > 0, q, relational=False)
print("algebraic domain of R:", dom_R, "  economic domain of both: [0, oo)")
disc = 4**2 - 4*sp.Rational(3, 5)*15
vertex = sp.solve(sp.diff(C3, q), q)[0]
print("C(0) =", C3.subs(q, 0), "(fixed cost);  discriminant of C =", disc, "-> no zero")
print("R(0) =", R3.subs(q, 0), "-> through the origin;  vertex of C at q =", vertex, "outside [0, oo)")
assert dom_R == sp.Interval.open(-2, sp.oo) and disc == -20 and C3.subs(q, 0) == 15
assert R3.subs(q, 0) == 0 and vertex == sp.Rational(-10, 3)

# **D7b** Slant asymptotes: $m = \lim f(q)/q$, then $b = \lim (f(q) - mq)$.
x = sp.Symbol('x', real=True)
cases = {"C": C3, "R": R3, "AC": C3/q, "f": (2*x**2 + 3*x - 1)/(x + 1)}
found = {}
for name, f in cases.items():
    v = x if name == "f" else q
    m = sp.limit(f/v, v, sp.oo)
    b = sp.limit(f - m*v, v, sp.oo) if m.is_finite and m != 0 else None
    found[name] = (m, b)
    print(f"{name}: m = {m}, b = {b}", "-> y = %s·q + %s" % (m, b) if b is not None and b.is_finite else "-> no slant asymptote")
assert found["C"][0] == sp.oo and found["R"][0] == 0
assert found["AC"] == (sp.Rational(3, 5), 4) and found["f"] == (2, 1)

print("\nweek 2: every drill checks out")
