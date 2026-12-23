"""Order-of-magnitude bound [I]: an inverted pendulum (73 kg, CoM h above the stance point, radius of gyration k about
its CoM) leaning in from upright, the feet's moment held at its sole bound tau = 0.13 m x load from t = 0 (no turn yet,
so no centripetal righting; the board held level). Prints the lean at +0.3 and +0.5 s."""
import math
m, g = 73.0, 9.81
for name, h, load in (('tall', 0.841, 732.5), ('compress', 0.545, 743.3), ('crouch', 0.407, 723.7)):
    for k in (0.0, 0.25):
        for frac in (1.0, 0.4):
            I = m * (h * h + k * k); tau = frac * 0.13 * load
            th = w = 0.0; dt = 1e-4; out = {}
            for i in range(1, 5001):
                a = (m * g * h * math.sin(th) + tau) / I
                w += a * dt; th += w * dt
                if i in (3000, 5000): out[i] = math.degrees(th)
            print(f'{name:8s} h {h:.3f} k {k:.2f} feet {frac:.1f} of bound ({tau:5.1f} N·m): lean +0.3 s {out[3000]:5.1f}°, +0.5 s {out[5000]:5.1f}°')
