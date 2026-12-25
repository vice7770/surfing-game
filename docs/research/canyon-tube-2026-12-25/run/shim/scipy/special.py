import math
import numpy as np
def ellipkm1(m1):
    a, b = 1.0, math.sqrt(m1)
    while abs(a - b) > 1e-15 * a: a, b = 0.5 * (a + b), math.sqrt(a * b)
    return math.pi / (2 * a)
def ellipk(m): return ellipkm1(1.0 - m)
def ellipe(m):
    a, b, c, s, p = 1.0, math.sqrt(1.0 - m), math.sqrt(m), 0.0, 0.5
    while True:
        s += p * c * c; p *= 2
        if abs(c) < 1e-16: break
        a, b, c = 0.5 * (a + b), math.sqrt(a * b), 0.5 * (a - b)
        if p > 1e12: break
    return math.pi / (2 * a) * (1 - s)
def ellipj(u, m):
    """Abramowitz & Stegun 16.4."""
    a, c, b = [1.0], [math.sqrt(m)], math.sqrt(1.0 - m)
    while abs(c[-1]) > 1e-15 and len(a) < 40:
        a.append(0.5 * (a[-1] + b)); c.append(0.5 * (a[-2] - b)); b = math.sqrt(a[-2] * b)
    n = len(a) - 1; ph = 2.0 ** n * a[n] * np.asarray(u, float)
    for k in range(n, 0, -1): ph = 0.5 * (ph + np.arcsin(np.clip(c[k] * np.sin(ph) / a[k], -1, 1)))
    sn, cn = np.sin(ph), np.cos(ph); return sn, cn, np.sqrt(1 - m * sn * sn), ph
