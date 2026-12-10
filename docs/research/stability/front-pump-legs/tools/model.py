"""A model, not the game: a 73 kg body on the leg spring (20 kN/m, damping ratio 0.35) whose rest follows a raised
cosine dip of depth D over T, pulses back to back (n pulses), on a deck that does not move. The feet's load N = m(g + a)
(no pull: N >= 0, then the body flies). Reports the load's low and peak (body weights), the body's peak drop, and its rise
speed at each pulse's end."""
import math
m, k, z, g = 73.0, 20000.0, 0.35, 9.81
c = 2 * z * math.sqrt(k * m)
def run(D, T, n=6, gap=0.0, dt=1e-4):
    x = v = 0.0  # body displacement from its loaded rest (up +), velocity
    lo, hi, drop, ends = 9, -9, 0, []
    t, period = 0.0, T + gap
    tend = n * period + 0.5
    while t < tend:
        k_ = int(t // period); tau = t - k_ * period
        r = -D * 0.5 * (1 - math.cos(2 * math.pi * tau / T)) if (k_ < n and tau < T) else 0.0
        rv = -D * math.pi / T * math.sin(2 * math.pi * tau / T) if (k_ < n and tau < T) else 0.0
        F = -k * (x - r) - c * (v - rv)   # spring-damper force above the weight
        N = m * g + F
        if N < 0: F = -m * g; N = 0
        a = F / m
        v += a * dt; x += v * dt; t += dt
        lo = min(lo, N / (m * g)); hi = max(hi, N / (m * g)); drop = max(drop, -x)
        if k_ < n and abs(tau - T) < dt: ends.append(v)
    return lo, hi, drop, ends
print('D m  T s | feet load low  peak (BW) | body drop (m) | rest accel peak (m/s2) | body rise at pulse ends (m/s)')
for T in (0.4, 0.5, 0.6, 0.65, 0.8):
    for D in (0.03, 0.05, 0.075, 0.10, 0.15):
        lo, hi, drop, ends = run(D, T)
        acc = D * 2 * math.pi ** 2 / T ** 2
        print(f'{D:.3f} {T:.2f} | {lo:5.2f} {hi:5.2f} | {drop:.3f} | {acc:5.1f}{" > 6" if acc > 6 else ""} | ' + ' '.join(f'{e:+.2f}' for e in ends[:3]))
