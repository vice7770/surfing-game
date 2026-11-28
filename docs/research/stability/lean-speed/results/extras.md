# 3.6l: beside the gate (deciding nothing)

## 1. The shipped design's twist in the lean-in (bench, rail 0)

*The largest |u_t| sent, N·m, over 0–0.5 s and over 0–1.0 s; the best plan's at c = 1 (both commands) beside it.*

| stance, speed | shipped 0–0.5 s | shipped 0–1.0 s | the plan at c = 1, 0–0.5 s |
| --- | --- | --- | --- |
| tall 6 | 10.5 | 10.5 | 100.0 |
| tall 7 | 11.8 | 11.8 | 100.0 |
| tall 8 | 13.9 | 13.9 | 100.0 |
| tall 9.5 | 13.0 | 13.0 | 100.0 |
| Compress 6 | 12.8 | 15.0 | 100.0 |
| Compress 7 | 7.5 | 7.5 | 100.0 |
| Compress 8 | 9.4 | 9.4 | 100.0 |
| Compress 9.5 | 9.1 | 9.1 | 100.0 |
| tuck 6 | 14.1 | 15.8 | 100.0 |
| tuck 7 | 6.6 | 9.1 | 100.0 |
| tuck 8 | 4.7 | 5.1 | 100.0 |
| tuck 9.5 | 5.1 | 5.1 | 100.0 |

## 2. A2's own turn: the equilibrium lean each offset makes (rail 0), and its lean at +0.5 / +1.0 / +1.5 s

*θ_eq: the body's bank in the plant's own equilibrium with the ankle's rest command at the offset (deg toward the steer), against the shipped target (the bench's ask). The lean reached is the C1 run's (bench's ask, rail 0).*

| stance, speed | the ask's target | θ_eq at 0.05 / 0.10 / 0.15 / 0.20 rad | C1 0.20: θ +0.5 / +1.0 / +1.5 s |
| --- | --- | --- | --- |
| tall 6 | 39.2 | 12.5 / 24.9 / 37.4 / 49.8 | 4.0 / 20.6 / 31.2 |
| tall 7 | 48.0 | 51.0 / 102.0 / 153.0 / 204.0 | 11.0 / 66.0 / 121.1 |
| tall 8 | 50.0 | 118.8 / 237.6 / 356.4 / 475.2 | 21.2 / 128.4 / 247.8 |
| tall 9.5 | 50.0 | 36.3 / 72.6 / 108.9 / 145.2 | 9.6 / 55.8 / 99.2 |
| Compress 6 | 39.2 | 10.8 / 21.7 / 32.5 / 43.4 | 6.4 / 27.5 / 33.3 |
| Compress 7 | 48.0 | 18.7 / 37.4 / 56.2 / 74.9 | 8.1 / 41.5 / 61.1 |
| Compress 8 | 50.0 | 40.3 / 80.7 / 121.0 / 161.3 | 12.5 / 69.3 / 114.8 |
| Compress 9.5 | 50.0 | 15.3 / 30.5 / 45.8 / 61.1 | 7.7 / 38.1 / 53.1 |
| tuck 6 | 39.2 | 9.6 / 19.2 / 28.8 / 38.4 | 8.6 / 31.3 / 30.8 |
| tuck 7 | 48.0 | 12.0 / 24.1 / 36.1 / 48.1 | 8.7 / 36.9 / 41.8 |
| tuck 8 | 50.0 | 18.3 / 36.7 / 55.0 / 73.4 | 9.7 / 45.9 / 61.6 |
| tuck 9.5 | 50.0 | 10.2 / 20.5 / 30.7 / 40.9 | 8.2 / 33.3 / 35.5 |

## 3. Against Forsyth et al. 2024 (99° of heading in 0.96 s; about 42° of rail in about half a second)

*On the picture (constant speed, flat water, rail 0 and the schedule's rail), the held ask: the heading at +0.96 s (deg toward the steer, from the stick going full) and the rail (the board's roll) at +0.5 s; and the yaw rate at +0.96 s. The plan is the c = 1 plan to +0.5 s only.*

| stance, speed | shipped rail 0: ψ(+0.96), φ(+0.5), r(+0.96) | shipped schedule: ψ, φ, r | C3a (rates) rail 0: ψ, φ, r | the plan c = 1: θ(+0.5), its ψ(+0.5) |
| --- | --- | --- | --- | --- |
| tall 6 | 17.4, 6.2, 62 | 14.7, 7.5, 66 | 50.1, 26.6, 58 | 33.0, -5.2 |
| tall 7 | 10.1, 6.8, 57 | 10.9, 7.5, 63 | 37.9, 26.4, 65 | 33.7, -6.0 |
| tall 8 | 9.2, 8.1, 55 | 10.8, 9.5, 60 | 34.0, 29.5, 63 | 33.8, -5.7 |
| tall 9.5 | 7.8, 7.0, 46 | 7.6, 8.1, 46 | 26.5, 24.0, 52 | 32.3, -4.7 |
| Compress 6 | 21.6, 7.4, 56 | 16.3, 8.0, 60 | 42.9, 24.1, 55 | 41.5, -0.7 |
| Compress 7 | 11.6, 6.9, 49 | 13.0, 8.2, 58 | 31.0, 22.4, 54 | 43.1, -3.3 |
| Compress 8 | 10.1, 7.9, 48 | 12.9, 10.6, 55 | 28.5, 25.4, 53 | 44.1, -3.8 |
| Compress 9.5 | 8.8, 7.2, 41 | 8.9, 8.7, 40 | 21.6, 20.0, 40 | 41.3, -2.3 |
| tuck 6 | 25.1, 9.3, 52 | 16.7, 8.1, 56 | 37.6, 20.9, 56 | 46.9, 17.5 |
| tuck 7 | 12.5, 7.5, 44 | 13.6, 8.3, 54 | 24.9, 18.3, 50 | 46.6, 1.7 |
| tuck 8 | 10.2, 7.8, 43 | 13.3, 10.6, 51 | 23.0, 20.7, 49 | 48.8, -1.0 |
| tuck 9.5 | 8.8, 7.2, 36 | 9.0, 8.6, 35 | 17.2, 16.0, 35 | 44.2, 0.6 |
