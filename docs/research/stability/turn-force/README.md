# The turn follows the force (`?turnForce=on`)

29 December 2026, branch `claude/turn-force`, from `ab6036df0` (= `main` = the owner's game that day). Off by default. In work: what is still open stands at the end.

**The owner's rule.** The stick sets how tight the turn is. The surfer's lean follows the force of that turn, in every stance. Straightening the legs in the turn makes it sharper. The balance only judges whether the surfer stays up.

## Answers

(filled at the end, from the counts)

## 1. Today's turns, before anything was changed

Recorded seas (`tools/record.ts`): Medium 1 to 3 (12 waves), Big 1 to 3 (8 waves). Each surfer is copied at the pop-up and rides the same water; no water is pushed back by the board. First low turn, stick out 0.7, 1.7 or 2.7 s after the stand and held. Speed over the ground as the stick goes out. *pull* = the nose's turning rate times the speed over the ground, the best 0.3 s; *lean* = the body's line; *force* = the line from where the feet press to the body's middle; *rail* = the board's to the water; *press* = where the feet press, mm of the sole's 130; *bar* = the least balance reserve in the first 2 s. Middle over a wave's rides first, then over the waves (`tools/table1.py low low`).

| Sea, km/h | Stance | Stick | waves / rides | lost after 1 / 2 s, km/h | lean / force / rail | round after 1 s | pull, g | press, mm | load | up after 2 / 5 s | bar |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Medium under 32 | standing | half | 12 / 47 | 2 / 8 | 22 / 20 / 22 | 16 | 0.63 | 44 | 1.13 | 87 / 11 % | 0.39 |
|  | Crouch | half | 12 / 46 | 2 / 9 | 22 / 18 / 20 | 17 | 0.56 | 46 | 1.08 | 91 / 30 % | 0.47 |
|  | Compress | half | 12 / 43 | 3 / 9 | 24 / 20 / 23 | 20 | 0.59 | 42 | 1.13 | 84 / 26 % | 0.40 |
|  | Compress, let go at 0.3 s | half | 12 / 43 | 5 / 12 | 23 / 20 / 24 | 20 | 0.65 | 37 | 1.28 | 74 / 5 % | 0.23 |
|  | at 0.5 s | half | 12 / 43 | 4 / 9 | 25 / 22 / 26 | 22 | 0.71 | 34 | 1.27 | 81 / 7 % | 0.25 |
|  | at 0.8 s | half | 12 / 43 | 3 / 9 | 24 / 22 / 25 | 21 | 0.63 | 35 | 1.13 | 81 / 7 % | 0.29 |
| Medium under 32 | standing | full | 12 / 47 | 1 / 12 | 32 / 30 / 34 | 22 | 0.82 | 55 | 1.23 | 60 / 13 % | 0.27 |
|  | Crouch | full | 12 / 46 | 2 / 8 | 36 / 32 / 38 | 28 | 0.88 | 49 | 1.20 | 78 / 17 % | 0.38 |
|  | Compress | full | 12 / 43 | 3 / 10 | 38 / 34 / 42 | 39 | 1.08 | 48 | 1.28 | 58 / 12 % | 0.18 |
|  | Compress, let go at 0.3 s | full | 12 / 43 | 4 / 12 | 36 / 33 / 38 | 32 | 0.89 | 44 | 1.26 | 51 / 9 % | 0.15 |
|  | at 0.5 s | full | 12 / 43 | 3 / 7 | 38 / 35 / 43 | 36 | 1.08 | 41 | 1.48 | 56 / 9 % | 0.18 |
|  | at 0.8 s | full | 12 / 43 | 3 / 7 | 40 / 36 / 46 | 40 | 1.09 | 44 | 1.37 | 49 / 9 % | 0.08 |
| Medium 32-40 | standing | half | 6 / 12 | 3 / 9 | 22 / 18 / 20 | 13 | 0.52 | 59 | 1.12 | 100 / 17 % | 0.35 |
|  | Crouch | half | 6 / 13 | 3 / 10 | 23 / 18 / 19 | 14 | 0.51 | 63 | 1.08 | 100 / 31 % | 0.47 |
|  | Compress | half | 8 / 16 | 5 / 12 | 24 / 19 / 20 | 15 | 0.49 | 58 | 1.13 | 100 / 50 % | 0.29 |
|  | Compress, let go at 0.3 s | half | 8 / 16 | 4 / 11 | 22 / 19 / 20 | 15 | 0.56 | 41 | 1.26 | 100 / 25 % | 0.26 |
|  | at 0.5 s | half | 8 / 16 | 6 / 11 | 25 / 21 / 23 | 16 | 0.53 | 47 | 1.36 | 100 / 25 % | 0.21 |
|  | at 0.8 s | half | 8 / 16 | 5 / 12 | 25 / 21 / 23 | 16 | 0.59 | 38 | 1.13 | 100 / 25 % | 0.29 |
| Medium 32-40 | standing | full | 6 / 12 | 2 / 8 | 32 / 28 / 31 | 18 | 0.72 | 69 | 1.23 | 100 / 8 % | 0.27 |
|  | Crouch | full | 6 / 13 | 3 / 10 | 41 / 35 / 39 | 25 | 0.91 | 76 | 1.25 | 100 / 8 % | 0.37 |
|  | Compress | full | 8 / 16 | 4 / 13 | 41 / 35 / 40 | 28 | 0.90 | 78 | 1.26 | 100 / 19 % | 0.29 |
|  | Compress, let go at 0.3 s | full | 8 / 16 | 3 / 10 | 34 / 30 / 33 | 24 | 0.86 | 66 | 1.36 | 100 / 19 % | 0.26 |
|  | at 0.5 s | full | 8 / 16 | 4 / 10 | 39 / 35 / 40 | 29 | 0.93 | 70 | 1.43 | 100 / 6 % | 0.18 |
|  | at 0.8 s | full | 8 / 16 | 4 / 10 | 42 / 37 / 43 | 28 | 0.96 | 68 | 1.43 | 100 / 6 % | 0.23 |
| Big under 32 | standing | half | 2 / 7 | -6 / -6 | 19 / 15 / 19 | 7 | 0.55 | 65 | 1.19 | 100 / 86 % | 0.53 |
|  | Crouch | half | 3 / 8 | -9 / -6 | 20 / 14 / 16 | 8 | 0.41 | 68 | 1.06 | 100 / 100 % | 0.46 |
|  | Compress | half | 3 / 8 | -9 / -7 | 21 / 13 / 15 | 7 | 0.39 | 85 | 1.14 | 100 / 100 % | 0.40 |
|  | Compress, let go at 0.3 s | half | 3 / 8 | -6 / -5 | 21 / 14 / 18 | 10 | 0.48 | 64 | 1.24 | 88 / 75 % | 0.27 |
|  | at 0.5 s | half | 3 / 8 | -9 / -7 | 22 / 15 / 18 | 9 | 0.53 | 66 | 1.24 | 100 / 75 % | 0.34 |
|  | at 0.8 s | half | 3 / 8 | -9 / -7 | 23 / 16 / 20 | 7 | 0.54 | 68 | 1.18 | 100 / 75 % | 0.34 |
| Big under 32 | standing | full | 2 / 7 | -6 / -6 | 31 / 24 / 37 | 11 | 0.89 | 94 | 1.27 | 71 / 71 % | 0.27 |
|  | Crouch | full | 3 / 8 | -9 / -6 | 30 / 24 / 29 | 10 | 0.73 | 110 | 1.07 | 100 / 62 % | 0.38 |
|  | Compress | full | 3 / 8 | -9 / -5 | 37 / 26 / 29 | 14 | 0.76 | 97 | 1.23 | 88 / 62 % | 0.32 |
|  | Compress, let go at 0.3 s | full | 3 / 8 | -6 / -5 | 29 / 19 / 24 | 17 | 0.54 | 100 | 1.06 | 62 / 25 % | 0.22 |
|  | at 0.5 s | full | 3 / 8 | -9 / -7 | 34 / 25 / 30 | 15 | 0.79 | 108 | 1.23 | 75 / 38 % | 0.21 |
|  | at 0.8 s | full | 3 / 8 | -9 / -4 | 36 / 27 / 31 | 14 | 0.95 | 83 | 1.37 | 75 / 50 % | 0.05 |
| Big 32-40 | standing | half | 8 / 19 | -1 / 5 | 24 / 18 / 20 | 11 | 0.59 | 75 | 1.18 | 100 / 53 % | 0.32 |
|  | Crouch | half | 8 / 17 | -1 / 5 | 24 / 17 / 18 | 11 | 0.52 | 76 | 1.12 | 94 / 65 % | 0.39 |
|  | Compress | half | 8 / 18 | -2 / 3 | 24 / 16 / 18 | 11 | 0.45 | 70 | 1.18 | 100 / 83 % | 0.41 |
|  | Compress, let go at 0.3 s | half | 8 / 18 | -2 / 5 | 24 / 18 / 20 | 12 | 0.55 | 62 | 1.17 | 89 / 56 % | 0.31 |
|  | at 0.5 s | half | 8 / 18 | -1 / 5 | 25 / 19 / 21 | 13 | 0.52 | 67 | 1.16 | 94 / 61 % | 0.27 |
|  | at 0.8 s | half | 8 / 18 | -2 / 4 | 24 / 19 / 21 | 10 | 0.56 | 61 | 1.11 | 100 / 67 % | 0.28 |
| Big 32-40 | standing | full | 8 / 19 | 0 / 5 | 31 / 25 / 29 | 16 | 0.86 | 89 | 1.23 | 89 / 42 % | 0.15 |
|  | Crouch | full | 8 / 17 | 0 / 7 | 38 / 29 / 33 | 19 | 1.04 | 96 | 1.17 | 82 / 35 % | 0.25 |
|  | Compress | full | 8 / 18 | -2 / 6 | 42 / 31 / 36 | 22 | 0.98 | 101 | 1.22 | 78 / 33 % | 0.23 |
|  | Compress, let go at 0.3 s | full | 8 / 18 | 2 / 10 | 36 / 29 / 33 | 24 | 0.93 | 92 | 1.36 | 67 / 22 % | 0.27 |
|  | at 0.5 s | full | 8 / 18 | -2 / 11 | 40 / 32 / 37 | 23 | 1.09 | 97 | 1.40 | 56 / 6 % | 0.13 |
|  | at 0.8 s | full | 8 / 18 | -2 / 5 | 41 / 33 / 38 | 23 | 1.01 | 98 | 1.44 | 83 / 33 % | 0.16 |
| Big over 40 | standing | half | 8 / 19 | 5 / 12 | 25 / 19 / 20 | 13 | 0.59 | 79 | 1.22 | 100 / 63 % | 0.27 |
|  | Crouch | half | 8 / 20 | 5 / 11 | 24 / 17 / 18 | 12 | 0.55 | 77 | 1.16 | 100 / 70 % | 0.40 |
|  | Compress | half | 8 / 19 | 5 / 11 | 24 / 15 / 16 | 11 | 0.47 | 71 | 1.15 | 100 / 84 % | 0.38 |
|  | Compress, let go at 0.3 s | half | 8 / 19 | 4 / 11 | 24 / 18 / 20 | 13 | 0.52 | 69 | 1.29 | 89 / 58 % | 0.23 |
|  | at 0.5 s | half | 8 / 19 | 5 / 12 | 25 / 18 / 20 | 13 | 0.54 | 72 | 1.11 | 100 / 63 % | 0.24 |
|  | at 0.8 s | half | 8 / 19 | 5 / 11 | 25 / 18 / 20 | 11 | 0.51 | 74 | 1.12 | 100 / 63 % | 0.31 |
| Big over 40 | standing | full | 8 / 19 | 5 / 12 | 31 / 25 / 28 | 14 | 0.85 | 88 | 1.26 | 100 / 58 % | 0.12 |
|  | Crouch | full | 8 / 20 | 4 / 12 | 39 / 29 / 32 | 18 | 0.93 | 97 | 1.24 | 100 / 50 % | 0.32 |
|  | Compress | full | 8 / 19 | 4 / 13 | 45 / 34 / 37 | 23 | 0.96 | 100 | 1.29 | 84 / 47 % | 0.24 |
|  | Compress, let go at 0.3 s | full | 8 / 19 | 4 / 12 | 35 / 27 / 30 | 20 | 0.99 | 93 | 1.46 | 74 / 37 % | 0.21 |
|  | at 0.5 s | full | 8 / 19 | 4 / 11 | 39 / 29 / 35 | 22 | 0.97 | 98 | 1.40 | 63 / 32 % | 0.13 |
|  | at 0.8 s | full | 8 / 19 | 4 / 14 | 41 / 33 / 34 | 24 | 0.98 | 96 | 1.34 | 84 / 37 % | 0.07 |

The turn back at the top of the way up, the same way (`table1.py back back`):

| Sea, km/h | Stance | Stick | waves / rides | lost after 1 / 2 s, km/h | lean / force / rail | round after 1 s | pull, g | press, mm | load | up after 2 / 5 s | bar |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Medium under 32 | standing | half | 12 / 41 | 5 / 15 | 21 / 21 / 27 | 24 | 0.80 | 16 | 1.18 | 54 / 0 % | 0.14 |
|  | Crouch | half | 12 / 42 | 6 / 16 | 22 / 21 / 24 | 27 | 0.72 | 21 | 1.18 | 62 / 5 % | 0.23 |
|  | Compress | half | 12 / 43 | 6 / 14 | 29 / 28 / 36 | 28 | 0.72 | 33 | 1.11 | 47 / 2 % | 0.14 |
|  | Compress, let go at 0.3 s | half | 12 / 43 | 6 / 14 | 26 / 25 / 32 | 24 | 0.74 | 16 | 1.29 | 47 / 0 % | 0.10 |
|  | at 0.5 s | half | 12 / 43 | 6 / 14 | 28 / 27 / 34 | 29 | 0.81 | 17 | 1.34 | 47 / 0 % | 0.11 |
|  | at 0.8 s | half | 12 / 43 | 5 / 14 | 30 / 28 / 38 | 28 | 0.72 | 31 | 1.12 | 49 / 0 % | 0.08 |
| Medium under 32 | standing | full | 12 / 41 | 4 / 18 | 32 / 29 / 42 | 29 | 1.08 | 22 | 1.27 | 39 / 0 % | 0.06 |
|  | Crouch | full | 12 / 42 | 6 / 19 | 34 / 32 / 42 | 36 | 1.06 | 33 | 1.31 | 45 / 2 % | 0.09 |
|  | Compress | full | 12 / 43 | 4 / 14 | 51 / 45 / 56 | 40 | 1.17 | 46 | 1.33 | 16 / 0 % | 0.02 |
|  | Compress, let go at 0.3 s | full | 12 / 43 | 4 / 13 | 43 / 39 / 49 | 35 | 1.05 | 32 | 1.25 | 30 / 0 % | 0.01 |
|  | at 0.5 s | full | 12 / 43 | 4 / 14 | 46 / 40 / 52 | 42 | 1.27 | 35 | 1.50 | 26 / 0 % | 0.00 |
|  | at 0.8 s | full | 12 / 43 | 4 / 13 | 50 / 43 / 53 | 43 | 1.20 | 40 | 1.54 | 19 / 0 % | 0.00 |
| Medium 32-40 | standing | half | 2 / 6 | 7 / 12 | 22 / 19 / 22 | 14 | 0.72 | 30 | 1.19 | 100 / 0 % | 0.28 |
|  | Crouch | half | 2 / 5 | 8 / 14 | 22 / 20 / 21 | 15 | 0.76 | 40 | 1.19 | 100 / 0 % | 0.31 |
|  | Compress | half | 2 / 4 | 6 / 14 | 27 / 23 / 24 | 8 | 0.78 | 49 | 1.14 | 100 / 25 % | 0.29 |
|  | Compress, let go at 0.3 s | half | 2 / 4 | 6 / 16 | 28 / 24 / 26 | 7 | 0.76 | 48 | 1.21 | 100 / 0 % | 0.22 |
|  | at 0.5 s | half | 2 / 4 | 6 / 16 | 28 / 25 / 26 | 8 | 0.78 | 48 | 1.21 | 100 / 0 % | 0.21 |
|  | at 0.8 s | half | 2 / 4 | 6 / 16 | 28 / 25 / 26 | 8 | 0.78 | 48 | 1.20 | 100 / 0 % | 0.20 |
| Medium 32-40 | standing | full | 2 / 6 | 6 / 14 | 32 / 29 / 34 | 17 | 0.89 | 46 | 1.24 | 100 / 0 % | 0.23 |
|  | Crouch | full | 2 / 5 | 7 / 16 | 36 / 32 / 36 | 19 | 1.00 | 46 | 1.28 | 100 / 0 % | 0.30 |
|  | Compress | full | 2 / 4 | 5 / 16 | 47 / 43 / 48 | 17 | 1.45 | 48 | 1.61 | 100 / 0 % | 0.13 |
|  | Compress, let go at 0.3 s | full | 2 / 4 | 5 / 17 | 47 / 44 / 49 | 16 | 1.47 | 43 | 1.79 | 100 / 0 % | 0.07 |
|  | at 0.5 s | full | 2 / 4 | 5 / 15 | 47 / 45 / 50 | 18 | 1.54 | 42 | 1.81 | 100 / 0 % | 0.06 |
|  | at 0.8 s | full | 2 / 4 | 5 / 15 | 48 / 45 / 50 | 17 | 1.54 | 42 | 1.82 | 100 / 0 % | 0.06 |
| Big under 32 | standing | half | 3 / 6 | 8 / 7 | 24 / 20 / 24 | 16 | 0.73 | 39 | 1.17 | 83 / 50 % | 0.31 |
|  | Crouch | half | 3 / 6 | 9 / 7 | 24 / 20 / 22 | 18 | 0.70 | 38 | 1.14 | 100 / 67 % | 0.38 |
|  | Compress | half | 4 / 7 | 7 / 15 | 26 / 23 / 24 | 25 | 0.81 | 46 | 1.10 | 86 / 57 % | 0.38 |
|  | Compress, let go at 0.3 s | half | 4 / 7 | 7 / 13 | 25 / 22 / 24 | 24 | 0.87 | 38 | 1.29 | 100 / 57 % | 0.31 |
|  | at 0.5 s | half | 4 / 7 | 9 / 15 | 27 / 24 / 27 | 28 | 0.93 | 30 | 1.32 | 100 / 57 % | 0.26 |
|  | at 0.8 s | half | 4 / 7 | 6 / 13 | 27 / 24 / 28 | 26 | 0.84 | 45 | 1.15 | 86 / 57 % | 0.30 |
| Big under 32 | standing | full | 3 / 6 | 6 / 10 | 35 / 30 / 36 | 23 | 1.18 | 64 | 1.24 | 83 / 50 % | 0.22 |
|  | Crouch | full | 3 / 6 | 9 / 9 | 39 / 34 / 39 | 32 | 1.01 | 64 | 1.28 | 83 / 33 % | 0.30 |
|  | Compress | full | 4 / 7 | 7 / 9 | 50 / 41 / 50 | 45 | 1.29 | 74 | 1.35 | 71 / 29 % | 0.14 |
|  | Compress, let go at 0.3 s | full | 4 / 7 | 7 / 14 | 37 / 33 / 43 | 39 | 1.30 | 59 | 1.33 | 86 / 14 % | 0.23 |
|  | at 0.5 s | full | 4 / 7 | 7 / 10 | 42 / 40 / 48 | 48 | 1.48 | 61 | 1.57 | 71 / 14 % | 0.06 |
|  | at 0.8 s | full | 4 / 7 | 6 / 10 | 46 / 42 / 50 | 46 | 1.39 | 68 | 1.33 | 71 / 14 % | 0.02 |
| Big 32-40 | standing | half | 8 / 18 | 7 / 15 | 25 / 21 / 23 | 16 | 0.62 | 75 | 1.10 | 100 / 22 % | 0.27 |
|  | Crouch | half | 8 / 17 | 7 / 15 | 25 / 19 / 22 | 16 | 0.62 | 60 | 1.15 | 100 / 29 % | 0.37 |
|  | Compress | half | 8 / 18 | 6 / 13 | 26 / 19 / 21 | 14 | 0.53 | 69 | 1.04 | 100 / 61 % | 0.42 |
|  | Compress, let go at 0.3 s | half | 8 / 18 | 4 / 14 | 26 / 20 / 23 | 15 | 0.61 | 61 | 1.13 | 100 / 44 % | 0.30 |
|  | at 0.5 s | half | 8 / 18 | 7 / 13 | 27 / 22 / 26 | 15 | 0.60 | 68 | 1.10 | 100 / 44 % | 0.28 |
|  | at 0.8 s | half | 8 / 18 | 5 / 15 | 27 / 22 / 27 | 14 | 0.69 | 67 | 0.96 | 100 / 44 % | 0.27 |
| Big 32-40 | standing | full | 8 / 18 | 6 / 18 | 35 / 31 / 39 | 21 | 1.17 | 84 | 1.30 | 94 / 17 % | 0.13 |
|  | Crouch | full | 8 / 17 | 7 / 18 | 41 / 35 / 40 | 27 | 1.10 | 90 | 1.24 | 100 / 18 % | 0.27 |
|  | Compress | full | 8 / 18 | 5 / 17 | 47 / 39 / 45 | 28 | 1.12 | 88 | 1.32 | 94 / 17 % | 0.21 |
|  | Compress, let go at 0.3 s | full | 8 / 18 | 5 / 16 | 42 / 35 / 40 | 26 | 1.06 | 86 | 1.35 | 89 / 22 % | 0.16 |
|  | at 0.5 s | full | 8 / 18 | 5 / 15 | 46 / 40 / 47 | 28 | 1.19 | 90 | 1.35 | 94 / 17 % | 0.13 |
|  | at 0.8 s | full | 8 / 18 | 5 / 16 | 48 / 42 / 48 | 28 | 1.22 | 85 | 1.49 | 94 / 17 % | 0.07 |
| Big over 40 | standing | half | 7 / 12 | 6 / 13 | 25 / 19 / 22 | 12 | 0.59 | 77 | 1.08 | 100 / 58 % | 0.22 |
|  | Crouch | half | 7 / 13 | 6 / 13 | 25 / 17 / 20 | 12 | 0.62 | 67 | 1.10 | 100 / 77 % | 0.28 |
|  | Compress | half | 7 / 11 | 6 / 12 | 26 / 17 / 19 | 6 | 0.53 | 61 | 1.04 | 100 / 82 % | 0.28 |
|  | Compress, let go at 0.3 s | half | 7 / 11 | 6 / 14 | 27 / 20 / 24 | 5 | 0.69 | 75 | 0.98 | 100 / 73 % | 0.27 |
|  | at 0.5 s | half | 7 / 11 | 6 / 14 | 27 / 20 / 24 | 5 | 0.70 | 75 | 0.98 | 100 / 73 % | 0.27 |
|  | at 0.8 s | half | 7 / 11 | 6 / 14 | 27 / 20 / 25 | 5 | 0.74 | 76 | 0.97 | 100 / 73 % | 0.27 |
| Big over 40 | standing | full | 7 / 12 | 5 / 15 | 33 / 27 / 32 | 13 | 0.95 | 90 | 1.25 | 100 / 50 % | 0.14 |
|  | Crouch | full | 7 / 13 | 6 / 15 | 41 / 32 / 36 | 21 | 0.96 | 85 | 1.20 | 77 / 31 % | 0.23 |
|  | Compress | full | 7 / 11 | 6 / 16 | 51 / 40 / 45 | 12 | 1.13 | 98 | 1.33 | 82 / 36 % | 0.17 |
|  | Compress, let go at 0.3 s | full | 7 / 11 | 6 / 15 | 49 / 41 / 48 | 13 | 1.43 | 94 | 1.43 | 91 / 45 % | 0.00 |
|  | at 0.5 s | full | 7 / 11 | 6 / 15 | 49 / 41 / 48 | 13 | 1.50 | 94 | 1.39 | 91 / 45 % | 0.00 |
|  | at 0.8 s | full | 7 / 11 | 6 / 15 | 50 / 41 / 48 | 12 | 1.46 | 94 | 1.40 | 91 / 36 % | 0.00 |

What it says:
- **The stick asks for an angle, so the pull does not grow with the speed**: 0.7 to 1.1 g at every speed with the full stick.
- **Standing is held back most**: 31 to 32 degrees of lean at every speed, where Compress reaches 38 to 45.
- **Letting the legs go gives nothing today**: −18 to +11 % of pull. The lean allowed falls from 45 to 35 degrees while the legs straighten.
- **A long body does not pull harder at the same lean in these rides.** Its force line is 2 to 4 degrees deeper on Big; the pull goes both ways (0.55 against 0.51 g at 30 to 35 degrees on Big, 0.41 against 0.57 at 25 to 30). The 15 % on paper isn't seen.
- **A lean costs speed**: about 1.5 m/s each second at 20 to 25 degrees, 2 at 35 to 40, 2.7 to 3.5 at 45 to 50.

## 2. Why a deep lean falls

The limit lifted to 45, 50, 55 and 60 degrees in all three stances, turns held, Medium 1 and Big 1, two waves each, 216 turns a swell; what goes first in the turns that fell within 2 s of the stick:

| | fell | rail past 48° to the water | board under 4 m/s | feet past 120 of 130 mm | knees | feet too light | margin used up |
|---|---|---|---|---|---|---|---|
| Medium | 57 of 216 | 33, 0.60 s before | 18 | 3 | 3 | | |
| Big | 26 of 216 | | | 14, 0.22 s before | 3 | 5 | 4 |
| Medium, today's own full stick | 49 of 180 | 30 | | | | | |
| Big, today's own full stick | 17 of 90 | | | 11 | | | |

- **The balance's picture of the water is not the cause up to 46 degrees of rail.** Step by step it misses the board's roll by about 3 rad/s² at 30 as at 50 degrees of the body's lean. From 48 degrees of rail on it breaks (10 to 30). So it was not fitted again.
- **More bite for the rail does not save them**: with the bite moved from 48 to 75 degrees 15 of 48 fall, without 16; with the ankles' lost range told to the balance 16.
- **Past about 50 degrees of rail the board bogs**: from 28 to 9 to 12 km/h in 0.6 s in the rides read one by one. Then nothing brings the body up.
- **Medium meets it early** because on the way up the face the water is tilted 6 to 10 degrees toward the rail: a deck at 40 lies at 48 to the water.

Two more falls showed only once the stick went back (level water, step by step):
- **The way down did not stop.** Past 50 degrees of rail the ankles have no bite, so the body goes on down although the stick is back. Cure: the lean asked, and the plan's way into it, stop at 48 degrees of rail to the water.
- **The body was thrown over the other side.** The water brings the body up faster than the balance's plan: the plan still says 40 degrees when the body is at 6, and carries it over. Cure: the plan goes on from the ride's own place when that is nearer to what is asked.

## 3. What was built

`src/physics/turnForce.ts`, with thin hooks in `AttachedRider.ts` (the lean asked, the ankles' range told to the balance, the legs' push, the bar) and `waterPicture.ts` (the plan). Without the stick nothing of it runs; `undefined` in online rooms.

1. **The ask.** The stick asks for a pull: 1.2 × stick^1.2 of the pull that can be held at the speed the board has through the water (1.02 to 1.1 g from 6 to 9 m/s, 0.86 at 10.5, 0.8 at 12, `stability/turn-ceiling`), less where the water is tilted up on the inside, more where it falls away. So half a stick asks for 0.52 of what holds, three quarters for 0.85, the full stick for 1.2: more than can be held, at every speed.
2. **The lean** is the one that pull needs in a steady turn: the body goes round inside the board's circle, and the feet press 22 to 132 mm inside, which costs the short body more. One rule for every stance.
3. **Ahead of the ride.** It is asked for the speed and the water 0.35 s ahead, only ever slower and steeper. So the lean comes up by itself while the board slows.
4. **No deeper than the surfer comes up from.** The deepest lean a board brings up again is that of a circle of 4.5 m, one curve for all stances (`turn-ceiling`): 48 degrees at 7 m/s, 39 at 6, 29 at 5. The lean asked stays a quarter under it over the first three quarters of the stick and goes to it at the end, at the speed the board will have in half a second.
5. **The plan of the balance** stops at 48 degrees of rail and near the edge of the capture point, and goes on from the ride's own place when the water brings the surfer up faster than planned (the two falls of section 2).
6. **The legs.** A stance let go while the stick is out is one push: 0.3 m in 0.9 s, three quarters of it in the first half.
7. **The bar** in a turn: the further of the lean by that curve (red from 0.8 of it, empty at it) and what the stick asks by what can be held (red from 1, that is from 0.86 of the stick's way, once it has asked for it for 0.1 s). Only the bar reads it.
8. **A held key** (`Controls.ts`, with the switch alone) asks for three quarters of the stick, and from 0.7 to 1.3 s of holding for the full turn. Pad and touch stay as they are.

### The two scales of the stick, on paper

The circle: pull = v² × stick / 4 m. The share: as built. Where the thumb meets the most that can be held on level water (speed through the water):

| km/h | full stick, the circle | what can be held | the circle: held up to | the share: held up to |
|---|---|---|---|---|
| 25 | 1.23 g | 1.09 g | 0.89 of the stick | 0.86 |
| 30 | 1.77 | 1.09 | 0.62 | 0.86 |
| 40 | 3.15 | 0.82 | 0.26 | 0.86 |
| 50 | 4.9 | 0.80 | 0.16 | 0.86 |

With the circle the whole of the thumb's way lies past the limit at 40 km/h and more. The share was built (the coordinator's word of 15:36 UTC as well).

## 4. Level water

Player's hands (the stick out in 0.1 s, held for 0.6, 0.8, 1.0 or 1.4 s, back in 0.1 s); 6 rides a cell: standing, Crouch, Compress, Compress let go after 0.4, 0.6 and 0.8 s. Up of 6, and the middle of the best half second of pull, g (`tools/level.ts`). The version before the cap of point 4:

| m/s, stick | today | new |
|---|---|---|
| 6, half | | 6 6 6 6, 0.73 0.80 0.73 0.69 |
| 6, three quarters | | 6 6 5 5, 1.23 1.38 1.23 1.20 |
| 6, full | 5 5 5 4, 1.08 1.18 1.15 1.21 | 5 5 5 5, 1.44 1.57 1.43 1.39 |
| 7, half | | 6 6 6 6, 0.81 0.81 0.75 0.70 |
| 7, three quarters | | 6 6 6 6, 1.40 1.53 1.40 1.39 |
| 7, full | 6 6 6 6, 1.08 0.98 0.90 0.94 | 6 6 6 6, 1.60 1.67 1.57 1.56 |
| 9, half | | 6 6 5 5, 0.73 0.71 0.63 0.59 |
| 9, three quarters | | 6 6 6 6, 1.07 1.15 1.28 1.06 |
| 9, full | 6 6 6 6, 0.94 0.99 0.83 0.83 | 6 6 5 4, 1.14 1.23 1.42 1.29 |
| 10.5, half | | 6 6 5 3 |
| 10.5, three quarters | | 6 5 6 3, 1.03 1.15 1.07 0.98 |
| 10.5, full | 6 6 6 5, 0.96 1.02 1.03 0.87 | 6 1 1 0 |

## 5. The warning

How long before a fall the bar turns red for good, and how often it is red in rides that go on. Falls within 2.5 s of the stick, all sticks, stances and waits (`tools/warnbar.py`); *0.3 s* = falls with 0.3 s of red or more; *others* = rides without such a fall that show red for 0.1 s or more. The version without the cap.

| The bar shows | Medium 2 and 3: 0.3 s / others | Big 1 to 3: 0.3 s / others | Big 1, first version (another count) |
|---|---|---|---|
| falls / others | 130 / 146 | 106 / 398 | 19 / 33 |
| today’s reserve | 2 / 44 | 9 / 189 | 1 / 23 |
| the lean by the curve alone, red at 0.8 of it | 127 / 31 | 51 / 56 | 0 / 1 |
| and the stick as it stands | 127 / 39 | 83 / 97 | 10 / 8 |
| **and the stick once it has asked for 0.1 s (built)** | 127 / 39 | 83 / 97 | 10 / 8 |
| and the lean asked after its easing, by what holds | 127 / 39 | 74 / 97 | 5 / 8 |
| the same, red from 1.05 | 127 / 38 | 68 / 96 | 5 / 8 |

- **On Medium the lean says it all**: the surfer who falls there hangs further over than the slowing board can bring up. Red 0.85 s before (the middle).
- **On Big the feet lose the board at the edge of the sole**, 0.35 to 0.45 s after a peak of the load, as the board comes up out of the water again and the load falls from 1.5 to 0.5 body weights. Every sign of the body swings with that: it turns red, comes back, and then the surfer falls. The feet's press times the load is no better (20 of 34 falls, and 55 of 182 other rides red).
- **The stick is the only sign that speaks in time there**, which is also what the owner's rule says: the turn asked for is more than can be held. Its raw value, once it has asked for more than can be held for 0.1 s, warns before more falls than the lean asked after its easing, at the same false reds; and a flick of the stick doesn't show.
- `ASK_RED = 0` in `turnForce.ts` takes the stick out of the bar again.

