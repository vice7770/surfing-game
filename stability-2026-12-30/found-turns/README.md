# The found turns of 27 December on the mended board

*M1, 30 December 2026. Order of the M4 Pro's coordinator, 06:06 UTC (steps 1 to 3). Bench only: the body goes by stored numbers, nobody rides by hand. Nothing in the game is changed.*

*Added 30 December, 08:06 UTC: "the turn as asked" is counted by the beach's view alone. The rule of 07:56 UTC wants the view from above beside it (nose 10 degrees below the crest's line); these rides did not keep it, and as the search is closed they were not ridden again. So the one turn counted here, N-a3 on today's address, is counted in one view only.*

**The question:** the three turns found in December (`rides/real.jsonl` of `claude/wall-turn`, lines 27 `G2-all`, 29 `N-a2`, 31 `N-a3`) ride on the old hull. Do they still turn on the mended one?

**The answer: not as they are.** By the order's words (nose 30 or more in the upper half of the wall, 45 below within 0.65 s, never slower than 2 m/s through the water, and all of it before the ride is lost) one of the six rides turns with today's address, `N-a3` with the readings (`G2-all` misses it by the height alone, 0.46). With the test version's address none of the six does, with `railWet` on top none either. The short search (step 3) was stopped after about 120 rides from each, by the M4 Pro's word of 06:49 UTC; nothing is claimed from it.

## Step 1: the entry, and the told numbers

- **Tree** `ccb429348f9b` (`claude/test-30-december` 4287b498a with the cure 883b705af), the bench of `claude/wall-turn` 2d98711dc copied over it.
- **The kept ride G:** Big, seed 2, `MYWAVE=6`, hand `f-0-56-b>6.38-l-50`, today's address (`address-2026-12-30.txt`); the piece begins at sea second 108.8667, 8.8 s after the stand, the wall's number is 23, 290 steps.
- **Control:** 0.000000 cm over 104 ticks, until the fall 10.550 s after the stand.
- **The told numbers came again,** each ride with the three readings: `G2-all` nose 61 at 0.46 and 0.32 s, stands 0.77 s; `N-a2` 55 at 0.65, lost after 0.15 s; `N-a3` 56 at 0.74 and 0.35 s, feet 1.89 / 0.85 / 0.34 / 0.00, let go at 0.48 s.

## Step 2: the changed addresses

**An address alone changes nothing here, twice over.** The bench's list of switches (`RIDER_KEYS`, `src/dev/faceRide.ts`) is from 26 December and drops `wallGlide`, `quickHands`, `turnForce`, `snapMove`, `lying` without a word; and `carry.ts` writes the surfer down whole, with the switches they were built with. `readdress.ts` builds two fresh surfers, one with the kept address and one with the new one, and sets every field in which they differ on the surfer taken over.

- With today's address switched to itself nothing differs, and the six rides are the same to the last digit.
- On fresh surfers no field is left that differs from one built with the new address (`proof.ts`).
- `wallGlide=on` sets three fields of the board, `railWet=on` one more; the test version three more on the surfer (`snapMove`, `turnForce`, `goesAcross`).
- **The test version's rides are the same as with `wallGlide=on` alone, to the last digit:** the body goes by numbers, so neither the stick, nor a stance, nor the Snap button asks for anything. The table therefore has them once.

"Lost": the game lets go for the first time. Columns "nose every 0.05 s" begin at the highest nose. "Switched 0.5 s sooner": the new board from the piece's beginning on, not from the take-over, as a second look.

| ride | address | readings | highest nose, deg | at, share of the wall | nose every 0.05 s from there on | 45 below after, s | feet at 0, 0.1, 0.2, 0.3 s, body weights | body up at 0 s, m/s | slowest through the water from 0.6 s before until 45 below, m/s | first lost | falls | turns as asked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G2-all | today | with | 60.7 | 0.46 | 61 55 42 26 7 -17 -43 -69 -87 -98 -106 -108 -106 | 0.32 | 1.68, 1.26, 1.36, 0.86 | 2.6 | 4.6 | 0.77 s (lost board/posture) | 0.77 s (lost board/posture) | no (nose 61 at 0.46) |
| G2-all | today | without | 47.2 | 0.45 | 47 39 25 10 -3 -20 -17 -10 -10 -11 -14 -19 -58 | (0.60, lost before) | 1.01, 0.59, 0.80, 0.97 | 2.2 | 1.3 | 0.08 s (balance/posture) | 0.67 s (over the crest) | no (nose 47 at 0.45) |
| N-a2 | today | with | 54.5 | 0.65 | 55 51 40 – – – – – – – – – – | (0.38, lost before) | 1.54, 1.23, 0.84, 0.46 | 2.4 | 4.1 | 0.15 s (balance/capture) | 0.15 s (balance/capture) | no (lost 0.23 s before 45 below) |
| N-a2 | today | without | 54.9 | 0.62 | 55 53 44 29 13 -3 -15 -18 -5 65 110 121 – | (0.92, lost before) | 2.03, 1.21, 0.49, 0.00 | 3.0 | 1.6 | 0.58 s (lost board/posture) | 0.58 s (lost board/posture) | no (45 below after 0.92 s) |
| N-a3 | today | with | 55.7 | 0.74 | 56 53 44 28 8 -12 -27 -45 168 154 – – – | 0.35 | 1.89, 0.85, 0.34, 0.00 | 3.0 | 4.6 | 0.48 s (lost board/posture) | 0.48 s (lost board/posture) | **yes** |
| N-a3 | today | without | 49.5 | 0.96 | 50 44 40 39 37 33 28 20 11 3 -1 – – | never | 0.00, 0.00, 0.22, 0.08 | -0.0 | 1.6 | -0.13 s (balance/posture) | 0.55 s (over the crest) | no (45 below never) |
| G2-all | test version | with | 29.7 | 0.27 | 30 27 19 3 -14 -34 -66 -101 – – – – – | 0.28 | 1.55, 1.12, 0.48, 0.00 | 2.6 | 5.3 | 0.37 s (lost board/posture) | 0.37 s (lost board/posture) | no (nose 30 at 0.27) |
| G2-all | test version | without | 46.6 | 2.24 | 47 – – – – – – – – – – – – | never | 0.00, –, –, – | 1.9 | 3.7 | -0.57 s (balance/capture) | 0.02 s (over the crest) | no (45 below never) |
| N-a2 | test version | with | 32.1 | 0.56 | 32 29 18 – – – – – – – – – – | never | 1.37, 0.78, 0.44, 0.20 | 2.0 | 4.8 | 0.13 s (balance/capture) | 0.13 s (balance/capture) | no (45 below never) |
| N-a2 | test version | without | 29.6 | 0.50 | 30 26 16 1 -17 -35 -59 -89 – – – – – | 0.28 | 1.73, 1.15, 0.10, 0.00 | 2.7 | 4.9 | 0.38 s (lost board/posture) | 0.38 s (lost board/posture) | no (nose 30 at 0.50) |
| N-a3 | test version | with | 44.7 | 0.89 | 45 42 33 29 26 23 21 18 14 10 6 1 -3 | never | 0.00, 0.00, 0.00, 0.00 | 0.9 | 2.0 | 0.17 s (lost board/posture) | 0.63 s (over the crest) | no (45 below never) |
| N-a3 | test version | without | 31.5 | 0.88 | 32 29 26 27 30 31 30 29 28 25 22 18 13 | never | 0.00, 0.00, 0.00, 0.00 | -0.3 | 2.3 | -0.12 s (balance/posture) | 0.95 s (over the crest) | no (45 below never) |
| G2-all | test version + railWet | with | 33.1 | 0.39 | 33 30 18 – – – – – – – – – – | never | 0.70, 0.31, 0.07, 0.00 | 1.8 | 4.6 | 0.12 s (balance/capture) | 0.12 s (balance/capture) | no (nose 33 at 0.39) |
| G2-all | test version + railWet | without | 141.6 | 1.91 | 142 -173 -110 -67 -40 -11 38 89 59 14 -14 -44 -94 | (0.05, lost before) | 0.00, 0.05, 0.00, 0.00 | 1.9 | 1.6 | -0.52 s (balance/posture) | 0.73 s (over the crest) | no (lost 0.57 s before 45 below) |
| N-a2 | test version + railWet | with | 35.6 | 0.66 | 36 34 21 11 – – – – – – – – – | never | 0.01, 0.00, 0.00, 0.00 | 0.7 | 3.3 | 0.20 s (lost board/posture) | 0.20 s (lost board/posture) | no (45 below never) |
| N-a2 | test version + railWet | without | 55.2 | 1.51 | 55 – – – – – – – – – – – – | never | 0.01, –, –, – | -0.1 | 2.2 | -0.47 s (balance/posture) | 0.02 s (over the crest) | no (45 below never) |
| N-a3 | test version + railWet | with | 47.8 | 0.88 | 48 47 41 34 29 25 21 18 14 11 7 2 – | never | 0.26, 0.00, 0.00, 0.00 | 1.7 | 3.3 | 0.22 s (lost board/posture) | 0.60 s (over the crest) | no (45 below never) |
| N-a3 | test version + railWet | without | 30.9 | 0.85 | 31 30 25 25 28 27 25 19 -2 -57 – – – | (0.45, lost before) | 0.00, 0.00, 0.00, 0.08 | 0.0 | 2.2 | -0.10 s (balance/posture) | 0.47 s (over the crest) | no (lost 0.55 s before 45 below) |
| G2-all | test version, switched 0.5 s sooner | with | 30.5 | 0.27 | 30 28 19 5 -11 -31 -67 -108 – – – – – | 0.28 | 1.57, 1.12, 0.48, 0.00 | 2.7 | 5.3 | 0.37 s (lost board/posture) | 0.37 s (lost board/posture) | no (nose 30 at 0.27) |
| G2-all | test version, switched 0.5 s sooner | without | 28.2 | 0.36 | 28 26 14 7 6 6 4 9 3 -9 -20 -20 -18 | never | 0.27, 0.82, 0.92, 0.47 | 1.2 | 4.1 | 0.07 s (balance/capture) | 0.80 s (over the crest) | no (nose 28 at 0.36) |
| N-a2 | test version, switched 0.5 s sooner | with | 33.7 | 0.53 | 34 30 20 3 -18 -41 -69 -97 – – – – – | 0.27 | 1.63, 1.35, 0.44, 0.00 | 2.4 | 4.8 | 0.38 s (lost board/posture) | 0.38 s (lost board/posture) | **yes** |
| N-a2 | test version, switched 0.5 s sooner | without | 31.9 | 0.51 | 32 29 19 4 -12 -31 -55 -88 – – – – – | 0.28 | 1.77, 1.12, 0.06, 0.00 | 2.9 | 4.9 | 0.38 s (lost board/posture) | 0.38 s (lost board/posture) | **yes** |
| N-a3 | test version, switched 0.5 s sooner | with | 46.4 | 0.89 | 46 44 35 30 27 24 21 18 14 10 5 0 -6 | never | 0.00, 0.00, 0.00, 0.00 | 1.0 | 2.0 | 0.18 s (lost board/posture) | 0.62 s (over the crest) | no (45 below never) |
| N-a3 | test version, switched 0.5 s sooner | without | 32.6 | 0.88 | 33 30 27 28 31 31 30 28 26 23 19 14 8 | never | 0.00, 0.00, 0.00, 0.00 | -0.2 | 2.2 | -0.12 s (balance/posture) | 0.88 s (over the crest) | no (45 below never) |
| G2-all | test version + railWet, switched 0.5 s sooner | with | 36.7 | 0.39 | 37 35 25 8 -10 -29 -50 -73 -97 -115 – – – | 0.30 | 1.43, 1.10, 1.28, 0.25 | 2.8 | 5.1 | 0.47 s (lost board/posture) | 0.47 s (lost board/posture) | no (nose 37 at 0.39) |
| G2-all | test version + railWet, switched 0.5 s sooner | without | 147.7 | 2.34 | 148 162 177 -168 -153 -137 -122 -107 – – – – – | (0.12, lost before) | 0.00, 0.00, 0.00, 0.00 | 2.6 | 3.0 | -0.67 s (balance/posture) | 0.38 s (over the crest) | no (lost 0.79 s before 45 below) |
| N-a2 | test version + railWet, switched 0.5 s sooner | with | 41.0 | 0.66 | 41 37 25 7 -15 -38 -64 -97 – – – – – | 0.27 | 1.58, 1.13, 0.27, 0.00 | 2.8 | 4.7 | 0.40 s (lost board/posture) | 0.40 s (lost board/posture) | **yes** |
| N-a2 | test version + railWet, switched 0.5 s sooner | without | 42.0 | 0.69 | 42 39 29 15 -2 -14 -19 -14 21 106 – – – | (1.07, lost before) | 1.85, 1.00, 0.14, 0.00 | 3.3 | 1.9 | 0.48 s (lost board/posture) | 0.48 s (lost board/posture) | no (45 below after 1.07 s) |
| N-a3 | test version + railWet, switched 0.5 s sooner | with | 58.5 | 0.90 | 59 55 44 29 17 9 5 1 – – – – – | never | 2.17, 0.02, 0.00, 0.00 | 3.8 | 4.3 | 0.38 s (lost board/posture) | 0.38 s (lost board/posture) | no (45 below never) |
| N-a3 | test version + railWet, switched 0.5 s sooner | without | 40.0 | 0.81 | 40 37 29 15 2 – – – – – – – – | never | 1.67, 0.16, 0.00, 0.15 | 2.8 | 4.4 | 0.25 s (balance/capture) | 0.25 s (balance/capture) | no (45 below never) |

- The strict form is the first (switched at the take-over tick). There the nose comes to 30, 32 and 45 degrees with the readings, where it was 61, 55 and 56.
- With the new board half a second sooner `N-a2` turns, low and narrowly: 34 degrees at 0.53 of the wall, 45 below after 0.27 s, the board lost at 0.38 s. With `railWet` 41 degrees at 0.66.
- What is quick stays quick: where the nose comes down at all, 45 below is reached after 0.27 to 0.30 s.

### Where the two boards part

The three rides with the readings: today / test version / test version with `railWet`, at the same moment.

| ride | s after the take-over | nose, deg | height on the wall | m/s through the water | board against the water, deg | feet, body weights |
| --- | --- | --- | --- | --- | --- | --- |
| G2-all | 0.5 | 7 / 6 / 6 | 0.02 / 0.01 / 0.02 | 8.7 / 8.5 / 8.4 | 27 / 16 / 16 | 1.46 / 1.39 / 1.35 |
| G2-all | 0.6 | 9 / 9 / 9 | 0.01 / 0.01 / 0.02 | 8.6 / 8.5 / 8.2 | 15 / 10 / 9 | 1.44 / 1.42 / 1.32 |
| G2-all | 0.7 | 20 / 16 / 17 | 0.07 / 0.07 / 0.08 | 8.2 / 7.6 / 7.4 | 15 / 13 / 13 | 2.32 / 2.33 / 2.19 |
| G2-all | 0.8 | 47 / 27 / 29 | 0.26 / 0.21 / 0.24 | 5.6 / 5.6 / 5.5 | 19 / 15 / 19 | 2.43 / 2.11 / 1.90 |
| G2-all | 0.9 | 61 / 27 / 33 | 0.46 / 0.33 / 0.42 | 5.1 / 5.6 / 4.7 | 23 / 12 / 29 | 1.68 / 1.13 / 0.46 |
| G2-all | 1.0 | 42 / 3 / 14 | 0.57 / 0.41 / 0.61 | 6.0 / 6.8 / 6.5 | 31 / 12 / 35 | 1.26 / 0.88 / 0.35 |
| G2-all | 1.1 | 7 / -34 / -4 | 0.65 / 0.43 / 0.76 | 4.6 / 6.3 / 6.4 | 44 / 18 / 29 | 1.36 / 0.01 / 0.00 |
| N-a2 | 0.7 | 9 / 8 / 8 | 0.01 / 0.01 / 0.02 | 8.3 / 7.8 / 7.5 | 13 / 9 / 8 | 1.39 / 1.42 / 1.34 |
| N-a2 | 0.8 | 14 / 9 / 10 | 0.07 / 0.07 / 0.09 | 8.2 / 7.7 / 7.7 | 13 / 9 / 9 | 1.80 / 1.55 / 1.53 |
| N-a2 | 0.9 | 28 / 15 / 18 | 0.26 / 0.22 / 0.26 | 6.7 / 6.7 / 6.4 | 17 / 11 / 13 | 1.90 / 1.53 / 1.29 |
| N-a2 | 1.0 | 49 / 28 / 31 | 0.52 / 0.44 / 0.50 | 4.1 / 4.8 / 4.2 | 16 / 12 / 22 | 1.86 / 1.47 / 0.75 |
| N-a2 | 1.1 | 53 / 31 / 35 | 0.70 / 0.62 / 0.73 | 5.0 / 5.4 / 2.7 | 19 / 20 / 32 | 1.50 / 1.29 / 0.00 |
| N-a2 | 1.2 | 28 / 9 / 14 | 0.81 / 0.79 / 0.89 | 5.8 / 6.2 / 3.2 | 25 / 31 / 26 | 1.02 / 0.74 / 0.00 |
| N-a3 | 0.7 | 9 / 7 / 7 | 0.01 / 0.01 / 0.02 | 7.2 / 7.1 / 7.0 | 17 / 13 / 15 | 1.05 / 1.14 / 1.13 |
| N-a3 | 0.8 | 9 / 7 / 7 | 0.04 / 0.05 / 0.05 | 8.0 / 7.7 / 7.7 | 13 / 8 / 10 | 1.90 / 1.88 / 1.92 |
| N-a3 | 0.9 | 17 / 14 / 14 | 0.17 / 0.18 / 0.19 | 7.9 / 7.5 / 7.6 | 15 / 9 / 9 | 1.70 / 1.49 / 1.58 |
| N-a3 | 1.0 | 32 / 26 / 27 | 0.40 / 0.42 / 0.44 | 6.5 / 5.9 / 6.1 | 20 / 12 / 11 | 2.16 / 1.58 / 1.84 |
| N-a3 | 1.1 | 53 / 41 / 44 | 0.68 / 0.70 / 0.72 | 4.6 / 3.8 / 4.1 | 20 / 21 / 16 | 2.11 / 0.81 / 1.35 |
| N-a3 | 1.2 | 51 / 44 / 47 | 0.81 / 0.92 / 0.94 | 5.3 / 1.8 / 2.5 | 26 / 31 / 49 | 1.21 / 0.00 / 0.00 |

- **Until about 0.7 s after the take-over the nose stays within 4 degrees and the height within 0.01.** The mended board lies flatter already then (`G2-all`, 0.5 s: 16 degrees against the water, not 27), but at the foot of the wall that does not show in its way yet.
- **On the way up the wall it does:** at the same movement of the body the board stands 15 degrees against the water, not 19 (`G2-all`, 0.8 s), 12, not 16 (`N-a2`, 1.0 s), 12, not 20 (`N-a3`, 1.0 s), and the nose comes up less: 27 degrees, not 47; 28, not 49; 26, not 32.
- That fits `claude/turn-rail`, section 20: the mended board needs the feet further inside for the same roll. The movement of December does not press further, it only repeats its numbers.

## Step 3: a short search from each

Not done: stopped by the M4 Pro's word of 06:49 UTC (it had ridden steps 1 and 2 itself). A search of 1,000 rides from one of them needs over an hour on this Mac (4.5 s a ride).

**Both Macs agree.** The M4 Pro's numbers on the mended board (`G2-all` 30 at 0.27, 0.28 s; `N-a2` 34 at 0.53, 0.27 s; `N-a3` 46 at 0.89, never) are the rows here with the readings, "switched 0.5 s sooner": 30.5 at 0.27, 0.28 s; 33.7 at 0.53, 0.27 s; 46.4 at 0.89, never. Switched at the take-over instead, `N-a2` loses its balance 0.13 s after the highest nose, before the turn is through.

## Files

- `curves.csv`: the body and the board every 0.05 s from 0.6 s before the highest nose to 0.6 s after it, for every ride of the table. `t` s from the highest nose; `nose` as the beach sees it, deg; `high` height on the wall; `lean` body from straight up, deg; `deck` deck from level, deg; `swing` upper body to the side, deg; `coil` shoulders against the board, deg (plus: wound up toward the way up); `legs` feet to the middle of the body, m; `back` middle of the body behind the feet along the board, m; `front` share of the weight on the front foot; `load` push of the feet, body weights; `rise` body up, m/s; `water` board through the water, m/s; `spin` board turning, deg/s; `over` board over the water, m; `left` balance left, 0 to 1.
- `readdress.ts`, `again.ts`, `proof.ts`: new files for `docs/research/stability/wall-turn/`; `bench.patch`: the few lines changed in `answers.ts`, `wholeRide.ts`, `physics.ts` there.
- To ride it: `WAS=<kept address> ADDRESS=<new address> [WHEN=start] SEA=… WHO=… KEEPWAVE=23 SWELL=big SEED=2 LINES=27,29,31 OUT=<json> node again.mjs`.
