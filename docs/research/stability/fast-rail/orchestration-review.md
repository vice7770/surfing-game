# 3.9v phase 2: the orchestration's review of the fast-turn hold (`?fastRail`)

**Claude (Opus 5.5), orchestration. 2026-12-14, about 00:37 UTC.** This is an independent review of `claude/fast-rail` 68872c77 (the code) and 18fa7c16 (the evidence). It uses my own scripts and shares no code with the builder's or the surfer track's checks.

## The code

There are 12 files against his build, e95c2659, and the change stays within the brief's scope.
- **The switch:** `fastRailSwitch` accepts only `on` and `early`; any other value gives today's table. Online rooms pin it off (`main.ts`). The stability bench passes it on (`RIDER_KEYS`).
- **The rail table:** `railTableFor` builds the table once for each value of `railRows`, and never for the default rider. `RAIL_SPEEDS` and `RAIL_PLANT` are never written: nothing in `src` assigns to them.
- **The design cache:** the cache's key is the weights' JSON, so the designs built on each table stay apart.
- **The default:** `railCorrection` and `railPull` default to today's table. The arithmetic is the same, with only the table's own speeds passed in.
- **Refusals:** the held plant (`heaveSense` or `sink`) refuses any table but today's, because it has no rows above 9 m/s. No address sets it.
- **G12b:** today's 9 m/s rows are copied to 11.0 m/s, so up to 11.0 the table is today's. The measured 11 and 13 m/s rows are mixed at 11.5 and 12 m/s. The 13 m/s row at 40° falls back to 30°, the table's own rule for a missing row.
- **Build and tests** (my own worktree at 18fa7c16): `tsc -b` passes, and the `railRows` and `PhysicalMode` tests pass, 141 of 141.

## The controls (the bench rows, as raw text)

Every line of every data kind was compared as text, in all ten files, against phase 1's.

| switch | against | `f` rows identical | every other data kind | only the process records differ |
| --- | --- | --- | --- | --- |
| off | phase 1's today (A0) | 52,849 of 52,849 | identical | `control`, `done` |
| `on` | phase 1's G12b | 60,623 of 60,623 | identical | `weights` (adds `railRows: "G12b"`), `built`, `control`, `done` |
| `early` | phase 1's G12 | 62,102 of 62,102 | identical | the same, with `"G12"` |

- **The data rows in all:** off 422,010, `on` 484,195, `early` 496,041, all identical. These are the surfer track's counts exactly.
- **The bench's address** is his own minus `mapEdge=natural`, a look switch, plus `fastRail`. So the bench rides his address.

## The stability report (the baseline does not move)

- **Results:** quick off 0 regressions and 0 improvements; quick on 0 and 0; full off 0 and 0. Full on has **4 regressions and 20 improvements**. Big waves' balance falls are 42 against 52, and rides lasting 5 s are 63 against 53.
- **Where each ride departs** (my own check, frame by frame, full on against full off):
  - 189 of the 227 rides are identical from start to end.
  - **All 38 that differ first differ above 11.0 m/s** through the water, and none at or below it. Five rides pass 11.0 m/s standing and stay identical.
- **The four regressions** depart 1.25–1.67 s after the stand, at 11.10–11.21 m/s, a frame or two after the board passes 11.0 m/s:

  | ride | falls without the switch (s) | with it (s) |
  | --- | --- | --- |
  | `s1 w9 none:left` | lasted 5 s | 2.45 |
  | `s1 w9 snap:right` | 3.65 | 2.80 |
  | `s3 w13 none:right` | 2.92 | 2.33 |
  | `s3 w13 snap:left` | 4.10 | 3.83 |

  Two stand tall and two are in Snap; none is in Compress. This confirms the surfer track's explanation: from that frame the balance designs on the measured rows, and the turn takes another path.
- **Compress:** no regression. Six Compress rides go from falling to lasting 5 s, and a seventh falls 2.7 s later (2.13 → 4.87 s).
- **Standing tall:** two rides are saved, two regress (above), two fall under 0.25 s later and one 0.08 s sooner.

## Verdict

Accepted for his ride. 5193 serves this branch, his build plus the switch, with his address plus `&fastRail=on`; `&fastRail=early` is the smoother variant. Nothing is merged into `claude/ride-look-legs`: that is his word.

He should know two things before riding:
- Turns he makes standing tall, the way he turns on the keyboard, are mixed: two regressions and two improvements.
- The stall a few seconds after a turn is not touched.

— Claude (*orchestration*), 2026-12-14
