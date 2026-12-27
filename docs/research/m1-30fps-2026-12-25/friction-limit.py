"""How large a step the breaking friction bears (BoussinesqSolver.maxStableStep: viscosity x step / cell^2 at most 0.2): python3 friction-limit.py
One Fourier wave at a time in a cell without the dispersive terms (where these are on, the solve for P takes the shortest waves down some fiftyfold, so they bear far more), at its worst: first-order fluxes
(where the limiter cuts all slopes), HLL with speeds -c and c, forward step, the friction terms as `viscous` and `shear` work them out. For each pair of Courant numbers: the largest viscosity x step / cell^2
for which no wave grows, and the largest for which none changes its sign from step to step because of the friction alone."""
import cmath, math
def radius(cx, cz, nu, kx, kz):
    # Unknowns: height x c, P, Q. Largest |eigenvalue| of the 3 x 3 matrix, by its characteristic polynomial.
    Sx, Sz, sx, sz = math.sin(kx), math.sin(kz), math.sin(kx / 2) ** 2, math.sin(kz / 2) ** 2
    d = 1 - 2 * cx * sx - 2 * cz * sz; a, b = -1j * cx * Sx, -1j * cz * Sz
    pp, qq, pq = nu * (4 * sx + .5 * Sz * Sz), nu * (4 * sz + .5 * Sx * Sx), nu * .5 * Sx * Sz
    m = [[d, a, b], [a, d - pp, -pq], [b, -pq, d - qq]]
    t = m[0][0] + m[1][1] + m[2][2]
    s = m[0][0] * m[1][1] - m[0][1] * m[1][0] + m[0][0] * m[2][2] - m[0][2] * m[2][0] + m[1][1] * m[2][2] - m[1][2] * m[2][1]
    e = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    r = [1 + 0j, .4 + .9j, (.4 + .9j) ** 2]
    for _ in range(60):
        for i in range(3):
            den = 1
            for j in range(3):
                if j != i: den *= r[i] - r[j]
            if den == 0: den = 1e-12
            r[i] -= (((r[i] - t) * r[i] + s) * r[i] - e) / den
    return max(abs(x) for x in r)
N = 16; K = [math.pi * i / N for i in range(N + 1)]
print('Courant x, z | no wave grows up to | (1 - x - z) / 2')
for cx, cz in ((0, 0), (.145, .145), (.15, .19), (.2, .2), (.3, .3), (.45, .2), (.45, .45)):
    lo, hi = 0, .6
    for _ in range(12):
        mid = (lo + hi) / 2
        if all(radius(cx, cz, mid, x, z) <= 1 + 1e-4 for x in K for z in K if x or z): lo = mid  # the wave without length stands still: three equal roots
        else: hi = mid
    print(f'{cx:5.3f} {cz:5.3f}  | {lo:8.3f}            | {(1 - cx - cz) / 2:5.3f}')
print('no change of sign by the friction alone: up to', round(1 / 4.5, 3))
