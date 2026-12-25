def brentq(f, a, b, xtol=1e-13, maxiter=300):
    fa, fb = f(a), f(b)
    assert fa * fb <= 0, (fa, fb)
    for _ in range(maxiter):
        m = 0.5 * (a + b); fm = f(m)
        if fm == 0 or b - a < xtol: return m
        if fa * fm < 0: b, fb = m, fm
        else: a, fa = m, fm
    return 0.5 * (a + b)
