"""Savitsky (1964) flat prismatic plate (zero deadrise): equilibrium trim for a load, speed, beam and LCG (from the transom)."""
import math
RHO, G = 1025.0, 9.81
def cp_ratio(cv, lam):
    return 0.75 - 1.0 / (5.21 * cv * cv / (lam * lam) + 2.39)
def solve_lambda(cv, lcg, b):
    lp = lcg / b
    lo, hi = 0.05, 6.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if mid * cp_ratio(cv, mid) < lp: lo = mid
        else: hi = mid
    return 0.5 * (lo + hi)
def trim(load, v, b=0.464, lcg=0.615):
    cv = v / math.sqrt(G * b)
    lam = solve_lambda(cv, lcg, b)
    cl = load / (0.5 * RHO * v * v * b * b)
    k = 0.012 * math.sqrt(lam) + 0.0055 * lam ** 2.5 / (cv * cv)
    tau = (cl / k) ** (1 / 1.1)
    return tau, lam, cv
if __name__ == '__main__':
    for v in (10, 8.5, 7, 6.3, 5.5, 4.6, 4, 3.1):
        for lcg in (0.4, 0.5, 0.615, 0.7):
            t, lam, cv = trim(740, v, lcg=lcg)
            print(f'V {v:4.1f} CV {cv:4.2f} LCG {lcg:5.3f}: tau {t:5.1f} deg lambda {lam:4.2f} Dp = W tan tau {740*math.tan(math.radians(t)):5.0f} N')
