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
4. **No deeper than the surfer comes up from.** The deepest lean a board brings up again is that of a circle of 4.5 m, one curve for all stances (`turn-ceiling`): 48 degrees at 7 m/s, 39 at 6, 29 at 5. The lean asked stays a quarter under it over the first three quarters of the stick and goes to it at the end, at the speed the board will have in half a second, and never past 54 degrees. On a very fast board a deeper lean pulls no harder, because the feet stand at the edge of the sole already: over those three quarters the lean asked comes down from 50 degrees at 10.5 m/s to 35 at 12.
   **A soft end of the way in.** From 8.5 m/s on, whole from 9.5, the lean asked goes no faster than what is left of its way in 0.3 s (`soft`, one number), and at least 8 degrees a second. A body that falls into the lean at 80 to 100 degrees a second takes load off the board; stopped, it puts load on, the board is thrown up and drops away under the feet, and 0.35 s later the feet lose it (`turn-ceiling`; section 5 has the same swing from our rides).
5. **The plan of the balance** stops at 48 degrees of rail and near the edge of the capture point, and goes on from the ride's own place when the water brings the surfer up faster than planned (the two falls of section 2).
6. **The legs.** A stance let go while the stick is out is one push: 0.3 m in 0.9 s, three quarters of it in the first half.
7. **The bar** in a turn, and for 1.5 s after it while the surfer comes up: the further of the lean by that curve (red from 0.8 of it, empty at it) and what the stick asks by what can be held (red from 1, that is from 0.86 of the stick's way, once it has asked for it for 0.1 s). Only the bar and the drawn arms (`flowReact`, drawing only) read it.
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

**With the version as built** (section 6 has the counts): at full stick 49 of 50 falls on Medium and 21 of 29 on Big are warned by 0.3 s or more, but there every ride is red, those that go on too: the red says "you ask for more than can be held", not "you fall now". Below that the bar is quieter than today's: at three quarters on Big 11 of 115 rides that go on show red, today 49 of 102.

**A gap that stays: at three quarters on Big 9 of 11 falls come without a warning.** Six times the board drops under the surfer: its load stays under one body weight nearly all the way while its speed grows, and the feet stand at the edge of the sole at 23 to 32 degrees of lean (Big 1 wave 3, Big 3 wave 6). Today's game has four of them too. Two are a slow board whose wave has gone (Big 1 wave 5), where the surfer falls without a stick as well. One is the bounce on a very fast board (Big 1 wave 1, 11 to 12 m/s). None of them shows 0.3 s before in the lean or in the stick.

**Checked: which speed the curve reads.** `turn-ceiling` found it with the speed of board and body together, the game reads the board's, which is 0.4 m/s more on Big and 0.7 on Medium in a deep lean. Both tell falls from the rest equally well (Medium 0.970 and 0.970, 1 = wholly; Big 0.568 and 0.568: there the curve decides hardly anything). So the board's stays. **And the ripple of the speed**, 0.14 m/s each way on Medium and 0.17 on Big in a held turn: it makes the lean asked go up again by more than 1.5 degrees in 5 to 16 % of the turns, the lean itself in 0 to 9 %, where today's does in 2 to 20 %. No filter.

## 6. The six seas: today beside the new version

Medium 1 to 3 (12 waves), Big 1 to 3 (14 waves), the first low turn, the same surfer copied at the pop-up and the same water for both. The stick goes out 0.7, 1.7 or 2.6 s after the stand, in 0.1 s, and comes back when the nose has gone 45 degrees round, or after 1.5 s; standing, Crouch (L2 from the stand) and Compress (R2 from 0.2 s). Speed over the ground as the stick goes out. *pull*: nose rate times speed over the ground, the best 0.3 s; *best s*: the best 0.96 s, as long as the turns the sensors average. The middle of a wave's rides first, then of the waves. Seas 1 were not looked at while the version was built; 2 and 3 were (section 9).

| Sea | stick | | waves / rides | km/h | pull, g | best s | lean | round 1 s | up 2 s | up 5 s | least bar | falls within 2.5 s | the same without a stick | warned 0.3 s | others red |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Medium | 0.25 | today | 12 / 105 | 29 | 0.29 | 0.19 | 11 | 9 | 90 % | 23 % | 0.52 | 15 | - | 0 of 15 | 5 of 90 |
| Medium | 0.25 | **new** | 12 / 105 | 29 | 0.36 | 0.22 | 14 | 11 | 91 % | 24 % | 0.55 | 12 | - | 9 of 12 | 5 of 93 |
| Medium | 0.5 | today | 12 / 105 | 29 | 0.60 | 0.41 | 23 | 17 | 89 % | 18 % | 0.41 | 31 | - | 3 of 31 | 9 of 74 |
| Medium | 0.5 | **new** | 12 / 105 | 29 | 0.74 | 0.53 | 28 | 24 | 90 % | 17 % | 0.48 | 13 | - | 11 of 13 | 14 of 92 |
| Medium | 0.75 | today | 12 / 105 | 29 | 0.91 | 0.71 | 37 | 27 | 68 % | 11 % | 0.27 | 50 | - | 3 of 50 | 12 of 55 |
| Medium | 0.75 | **new** | 12 / 105 | 29 | 0.91 | 0.71 | 36 | 29 | 90 % | 14 % | 0.36 | 13 | - | 11 of 13 | 18 of 92 |
| Medium | 1 | today | 12 / 105 | 29 | 0.94 | 0.77 | 38 | 29 | 67 % | 9 % | 0.26 | 53 | - | 4 of 53 | 14 of 52 |
| Medium | 1 | **new** | 12 / 105 | 29 | 1.34 | 1.04 | 44 | 34 | 75 % | 3 % | 0.01 | 50 | - | 49 of 50 | 55 of 55 |
| Big | 0.25 | today | 14 / 126 | 38 | 0.26 | 0.18 | 11 | 5 | 98 % | 56 % | 0.48 | 4 | 2 | 0 of 4 | 18 of 122 |
| Big | 0.25 | **new** | 14 / 126 | 38 | 0.27 | 0.19 | 13 | 4 | 98 % | 56 % | 0.55 | 3 | 2 | 3 of 3 | 8 of 123 |
| Big | 0.5 | today | 14 / 126 | 38 | 0.57 | 0.38 | 24 | 12 | 96 % | 52 % | 0.36 | 12 | 4 | 0 of 12 | 32 of 114 |
| Big | 0.5 | **new** | 14 / 126 | 38 | 0.61 | 0.45 | 28 | 11 | 97 % | 49 % | 0.53 | 5 | 3 | 2 of 5 | 10 of 121 |
| Big | 0.75 | today | 14 / 126 | 38 | 0.89 | 0.62 | 35 | 20 | 91 % | 33 % | 0.26 | 24 | 3 | 1 of 24 | 49 of 102 |
| Big | 0.75 | **new** | 14 / 126 | 38 | 0.85 | 0.61 | 35 | 16 | 92 % | 32 % | 0.39 | 11 | 3 | 2 of 11 | 11 of 115 |
| Big | 1 | today | 14 / 126 | 38 | 0.98 | 0.68 | 38 | 21 | 82 % | 24 % | 0.22 | 36 | 4 | 2 of 36 | 52 of 90 |
| Big | 1 | **new** | 14 / 126 | 38 | 1.18 | 0.85 | 44 | 20 | 81 % | 18 % | 0.16 | 29 | 4 | 21 of 29 | 97 of 97 |

*The same without a stick* is known for Big 1 only: the surfer who never touches the stick falls on that wave within half a second of the same moment. *Warned*: the bar is red for the last 0.3 s or more before the fall. *Others red*: rides without such a fall that show red for 0.1 s or more; at full stick that is every one, because the stick asks for more than can be held.

By stance, three quarters and full:

| Sea | stick | stance | | waves / rides | km/h | pull, g | best s | lean | round 1 s | up 2 s | up 5 s | least bar | falls within 2.5 s | the same without a stick | warned 0.3 s | others red |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Medium | 0.75 | tall | today | 12 / 35 | 29 | 0.83 | 0.64 | 32 | 22 | 66 % | 9 % | 0.24 | 16 | - | 3 of 16 | 6 of 19 |
| Medium | 0.75 | tall | **new** | 12 / 35 | 29 | 0.94 | 0.73 | 33 | 23 | 89 % | 14 % | 0.39 | 4 | - | 4 of 4 | 5 of 31 |
| Medium | 0.75 | crouch | today | 12 / 35 | 29 | 0.89 | 0.71 | 36 | 27 | 74 % | 14 % | 0.38 | 13 | - | 0 of 13 | 0 of 22 |
| Medium | 0.75 | crouch | **new** | 12 / 35 | 29 | 0.88 | 0.73 | 38 | 29 | 91 % | 14 % | 0.35 | 4 | - | 3 of 4 | 6 of 31 |
| Medium | 0.75 | compress | today | 12 / 35 | 29 | 1.01 | 0.76 | 38 | 36 | 63 % | 11 % | 0.26 | 21 | - | 0 of 21 | 6 of 14 |
| Medium | 0.75 | compress | **new** | 12 / 35 | 29 | 0.88 | 0.68 | 38 | 32 | 91 % | 14 % | 0.33 | 5 | - | 4 of 5 | 7 of 30 |
| Medium | 1 | tall | today | 12 / 35 | 29 | 0.83 | 0.63 | 32 | 22 | 63 % | 9 % | 0.24 | 16 | - | 4 of 16 | 6 of 19 |
| Medium | 1 | tall | **new** | 12 / 35 | 29 | 1.21 | 0.99 | 42 | 25 | 69 % | 0 % | 0.00 | 23 | - | 22 of 23 | 12 of 12 |
| Medium | 1 | crouch | today | 12 / 35 | 29 | 0.94 | 0.77 | 36 | 29 | 74 % | 6 % | 0.37 | 16 | - | 0 of 16 | 0 of 19 |
| Medium | 1 | crouch | **new** | 12 / 35 | 29 | 1.33 | 1.03 | 44 | 33 | 83 % | 9 % | 0.12 | 13 | - | 13 of 13 | 22 of 22 |
| Medium | 1 | compress | today | 12 / 35 | 29 | 1.03 | 0.81 | 40 | 37 | 63 % | 11 % | 0.26 | 21 | - | 0 of 21 | 8 of 14 |
| Medium | 1 | compress | **new** | 12 / 35 | 29 | 1.35 | 1.03 | 46 | 44 | 74 % | 0 % | 0.00 | 14 | - | 14 of 14 | 21 of 21 |
| Big | 0.75 | tall | today | 14 / 42 | 38 | 0.93 | 0.61 | 33 | 17 | 90 % | 29 % | 0.11 | 9 | 2 | 1 of 9 | 30 of 33 |
| Big | 0.75 | tall | **new** | 14 / 42 | 38 | 1.00 | 0.65 | 30 | 15 | 90 % | 29 % | 0.39 | 4 | 1 | 0 of 4 | 4 of 38 |
| Big | 0.75 | crouch | today | 14 / 42 | 38 | 0.89 | 0.65 | 36 | 20 | 93 % | 31 % | 0.32 | 7 | 1 | 0 of 7 | 7 of 35 |
| Big | 0.75 | crouch | **new** | 14 / 42 | 38 | 0.87 | 0.64 | 35 | 18 | 90 % | 26 % | 0.40 | 5 | 2 | 1 of 5 | 2 of 37 |
| Big | 0.75 | compress | today | 14 / 42 | 38 | 0.81 | 0.61 | 38 | 20 | 90 % | 38 % | 0.30 | 8 | 0 | 0 of 8 | 12 of 34 |
| Big | 0.75 | compress | **new** | 14 / 42 | 38 | 0.81 | 0.58 | 35 | 16 | 95 % | 40 % | 0.39 | 2 | 0 | 1 of 2 | 5 of 40 |
| Big | 1 | tall | today | 14 / 42 | 38 | 0.97 | 0.62 | 33 | 17 | 88 % | 29 % | 0.11 | 9 | 2 | 2 of 9 | 30 of 33 |
| Big | 1 | tall | **new** | 14 / 42 | 38 | 1.17 | 0.79 | 35 | 15 | 86 % | 26 % | 0.16 | 9 | 2 | 9 of 9 | 33 of 33 |
| Big | 1 | crouch | today | 14 / 42 | 38 | 1.02 | 0.69 | 38 | 21 | 90 % | 21 % | 0.30 | 9 | 2 | 0 of 9 | 10 of 33 |
| Big | 1 | crouch | **new** | 14 / 42 | 38 | 1.26 | 0.92 | 44 | 22 | 83 % | 17 % | 0.16 | 7 | 1 | 2 of 7 | 35 of 35 |
| Big | 1 | compress | today | 14 / 42 | 38 | 1.00 | 0.75 | 43 | 26 | 67 % | 21 % | 0.21 | 18 | 0 | 0 of 18 | 12 of 24 |
| Big | 1 | compress | **new** | 14 / 42 | 38 | 1.17 | 0.87 | 49 | 21 | 74 % | 12 % | 0.16 | 13 | 1 | 10 of 13 | 29 of 29 |

The nose in pairs (same wave, stance, moment and stick), today / new:

| Sea | stick | pairs | round 1 s | 1.5 s | 2 s | to 45, s (reached) | to 60, s (reached) | km/h after 2 s | falls within 2.5 s | of these, the board drops |
|---|---|---|---|---|---|---|---|---|---|---|
| Medium | 0.25 | 105 | 9 / 11 | 14 / 16 | 21 / 23 | 2.68 / 2.86 (35, 26) | 2.94 / 3.02 (26, 22) | 19 / 19 | 15 / 12 | 0 / 0 |
| Medium | 0.5 | 105 | 17 / 24 | 32 / 38 | 47 / 52 | 1.79 / 1.70 (76, 89) | 2.39 / 2.38 (50, 60) | 18 / 18 | 31 / 13 | 0 / 0 |
| Medium | 0.75 | 105 | 27 / 29 | 57 / 53 | 76 / 66 | 1.33 / 1.25 (100, 98) | 1.64 / 1.72 (93, 84) | 18 / 19 | 50 / 13 | 0 / 0 |
| Medium | 1 | 105 | 29 / 34 | 57 / 75 | 81 / 85 | 1.27 / 1.11 (101, 100) | 1.52 / 1.25 (97, 98) | 19 / 16 | 53 / 50 | 0 / 0 |
| Big | 0.25 | 126 | 5 / 4 | 9 / 8 | 13 / 13 | 3.49 / 3.54 (22, 19) | 3.27 / 3.27 (17, 16) | 28 / 28 | 4 / 3 | 0 / 0 |
| Big | 0.5 | 126 | 12 / 11 | 21 / 22 | 31 / 37 | 2.25 / 1.95 (42, 45) | 3.45 / 3.13 (32, 31) | 26 / 26 | 12 / 5 | 0 / 0 |
| Big | 0.75 | 126 | 20 / 16 | 37 / 35 | 56 / 46 | 1.65 / 1.61 (93, 92) | 1.88 / 2.01 (68, 59) | 26 / 26 | 24 / 11 | 0 / 0 |
| Big | 1 | 126 | 21 / 20 | 42 / 52 | 63 / 63 | 1.59 / 1.36 (97, 100) | 1.80 / 1.56 (80, 89) | 26 / 24 | 36 / 29 | 1 / 2 |

- **A turn of under a second gains nothing on Big**: the nose is as far round after 1 s (21 and 20 degrees), because the lean asked now ends softly there. What the harder pull gives comes after it: 10 degrees more after 1.5 s, and 60 degrees reached 0.24 s sooner. On Medium 5 degrees more after 1 s and 18 after 1.5.
- **Three quarters of the stick turn a little softer than today's full turn, and safer**: 0.91 for 0.94 g on Medium and 0.85 for 0.98 on Big, 66 for 81 and 46 for 63 degrees round after 2 s; falls within 2.5 s of the stick 13 for 53 and 11 for 36.
- **The one group that loses is standing tall on Medium with the full stick**: 23 falls for 16, and nobody up after 5 s for 9 in 100. It pulls 1.21 g there for 0.83.

## 7. The held key

A key is out or not, so a scale for a thumb says nothing to it. Three ways, with the game's own ramp of the key, Medium 2 and Big 2 (4 waves each), waits 0.7, 1.7 and 2.6 s, let go at 45 and at 80 degrees round; pairs with today's held key:

| | rides | pull, g | round after 1.5 / 2 s | to 45 degrees | up after 2 s | falls within 2.5 s |
|---|---|---|---|---|---|---|
| Medium, today | 66 | 0.93 | 60 / 74 | 1.26 s | 61 % | 39 |
| the full turn at once | 66 | 1.32 | 83 / 92 | 1.07 | 64 % | 37 |
| K1: three quarters, and stays there | 66 | 0.90 | 55 / 64 | 1.20 | 79 % | 19 |
| **K2: three quarters, and from 0.7 to 1.3 s of holding the full turn (built)** | 66 | 0.93 to 0.98 | 59 / 79 | 1.21 | 79 % | 26 |
| Big, today | 72 | 0.96 | 37 / 53 | 1.71 | 89 % | 8 |
| the full turn at once | 72 | 1.25 | 47 / 70 | 1.47 | 92 % | 11 |
| K1 | 72 | 0.81 | 35 / 55 | 1.72 | 100 % | 0 |
| **K2 (built)** | 72 | 0.95 to 0.97 | 37 / 69 | 1.64 | 97 % | 5 |

K2 falls less than today on both, turns as hard, and gets further round when held on: "hold it longer, turn harder". The numbers stand in one place, `KEY_TURN` in `InputAxes.ts`.

