# 3.9f registration: the speed budget (PLAN.md step 2.1–2.3)

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 16:31 UTC, pushed before any Canyon row. Branch
`claude/speed-budget` from `claude/deck-pair` `5b50396f`. A measurement: no game code changes; 2.4 (a correction) waits for
the water-physics advisor's answer.*

## 1. Arm and rows

- **T, today:** his address with the braced and dry legs,
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry`.
- The probe is 3.9a's `speed-probe.ts`, unchanged, built from this branch (`src` and `scripts` equal to `472bfeeb`, as 3.9c's).
  `PITCH=on PLACE=on` add the `p` row (his place); they do not change the other rows (3.9a's control C1).
- New rows (`jobs.txt`, `<scratch>/39f/runs/`): seeds 1–3 each of
  - **b1** Big, stick 1 s from tS 1, hold 5: `none:straight`, `compress:straight`, `hisway`, `hisway:left`, `hisway:right`;
  - **m8** Medium, stick 1 s, hold 8: the same five;
  - **b2** Big, stick 2 s from tS 1, hold 6: `none:left|right`, `compress:left|right`.
- **Reused:** 3.9c's arm D (= T) on b1, `none:left|right` and `compress:left|right` (the 1 s turn tall and in Compress),
  **only if control C1 holds**.
- At most 6 game processes of mine; none started that takes the machine above 8.

## 2. Controls

- **C1** T's `s` rows equal 3.9c's D rows, field for field, on every ride both have (b1 and m8 `none:straight`,
  `compress:straight`, `hisway`; m8 `hisway:left|right`; b2 seed 1 the four turns). If any differs, 3.9c's rows are not
  used and the b1 turns are run anew.
- **C2** the budget closes: |R|/Mg median ≤ 0.002, and the per-ride residual median ≤ 0.1 m/s per phase.
- **C3** no game code: `git diff 472bfeeb -- src scripts` empty.

## 3. The phases (tS = seconds since the stand; each window ends 0.25 s before a fall)

| phase | rides | window |
| --- | --- | --- |
| S the stand | all | the pop to the stand (`sx.pop` to `sx.stand`), attached frames, any phase |
| A after standing | straight rides (`none:straight`, `compress:straight`, `hisway`) | tS 0–2 |
| T straight trim | the same | tS 2–5 |
| U the turn | b1 and m8 turns tS 1–2; b2 tS 1–3 | the stick held |
| X after the turn | b1, m8 tS 2–5; b2 tS 3–6 | the 3 s after the release |

## 4. The terms (3.9a's level budget, `budget.py`, along the speed through the water)

- **Drive:** `slope` (gravity along the face, through the water forces' support), `wch` (the water's own flow changing along
  his path: the orbital flow he gains or loses).
- **Drags:** `Fp` hull pressure, `Ffr` friction, `Ffin` fins, `Frl` rails, `Fr` the water on the body, `Fam + Frad` the
  water's inertia (added mass and radiation), `Fb` buoyancy along the track, `other` (`Fbed + Ffro + Fsuc`).
- Beside them: `rel` the rider's motion on the board, `res` the residual.
- Each in **km/h per second** (the term's m/s over the window ÷ its duration × 3.6, mean over rides) and as a force
  **in N** (term × M ÷ duration; for forces the mean along the track), with the speed through the water (`vW`) and over the
  ground (`vG`, the HUD) at the window's ends.

## 5. Tall against Compress (2.2)

- **Pairs:** `none:straight` against `compress:straight`, same seed and wave, both stood; and `hisway` against
  `none:straight`. Window tS 0.2–5 (Compress starts at C_AT 0.2), and the phases A and T.
- **Read per pair (median of the paired differences, n, up/down):** `vW` at tS 1, 2, 3, 4, 5; the trim (`atk` the
  pressure-weighted local attack, `pit` the pitch); his load's place along the board (`p` row: `Gz` the weight line, `Nz`
  the feet's centre of pressure, `Lz` the hull pressure's centre, m from the middle, + forward); each term of §4.
- **Compress loses speed** if the paired `vW` at tS 4 is ≥ 0.3 m/s (1.1 km/h) lower with at least two thirds of the pairs
  below. **A term is where it loses** if its paired difference over tS 0.2–5 is ≥ 30 % of the paired difference in Δu.
- Prediction (before rows): Compress loses ≤ 0.3 m/s on straight rides (p 0.55); if it loses, hull pressure is the term
  (p 0.6), through a deeper trim (p 0.5), not through the load's place (3.8y: the place is the stance's, not Compress's).

## 6. Against real numbers (2.3): too big, too small

| term or quantity | reference | too big | too small |
| --- | --- | --- | --- |
| friction ÷ ITTC 1957 on the bottom's wetted area (`q3.frame_ref`) | 1.00–1.15 (the advisor, 3.9c) | > 1.15 | < 0.95 |
| (pressure + buoyancy) ÷ (load × tan atk) | Savitsky 0.95–1.05 | > 1.15 | < 0.95 |
| the hull's total ÷ load at vW 5.5–6.5 m/s | CFD 0.18–0.21 (D'Ambrosio) | > 0.24 | < 0.15 |
| fins ÷ the skin-and-form reference | 3.9a's | > 2 | < 0.5 |
| the water on the body, N | 3.9a's limits | > 10 straight, > 45 turn | |
| the water's inertia (Fam + Frad) | a reaction to acceleration only | its mean along the track removes > 10 % of the hull's total in a phase | |
| the axis attack against the advisor's band (5–9 m/s frames) | `q3.band` | > band top + 1° | < band low − 1° |
| **the speed held** through the turn (U, median vW) and at the end of X | Shormann & in het Panhuis 2020: 5.7–6.2 m/s through turns (20.5–22.3 km/h); Barlow 2014: 6.1 ± 1.2 m/s mean maximum on ~1 m waves | | **Big below 5.7 m/s; Medium below 4.9 m/s** |

- Ratios per ride are window means; the verdict is on the median over rides, per phase and bench, frames at vW ≥ 3 m/s.
- The drive (`slope + wch`) has no field reference; reported against the drag it must carry, and left to the advisor.

## 7. What is reported (2.1–2.3 only)

- The budget table per bench and phase, T, script groups: tall straight, Compress straight, his way straight; his-way turns
  (b1, m8); tall and Compress turns (b1 from 3.9c's D if C1, b2).
- Where the speed goes: the top three drag terms by km/h per second per phase; the drive's share.
- No correction is built until the coordinator sends the advisor's answer.

## 8. Amendment, 16:37 UTC, on the coordinator's message with the advisor's answer (consult log `94b19159`); before any of it is read

Descriptive, no verdict lines; read from the same rows (T, and 3.9c's D for the b1 tall and Compress turns if C1 holds).
No correction is built in this round (the coordinator).

- **A1 the pressure on the wave against the lab:** per frame `Dp ÷ (L × tan axis)` (`Dp` the hull pressure's drag along the
  track, `L` its load, `axis` from `q3.frame_ref`, frames at vW ≥ 3 m/s and axis > 0.5°), beside `Dp ÷ (L × tan atk)`;
  per ride the window's mean, the median per bench, group and phase, against the flat lab's 1.00 (3.9c §3).
- **A2 the upward flow:** per frame the corrected upward flow `w[1] + ub · sl` (`ub` the depth-averaged current [x, z],
  `sl` the surface's slope [x, z], the s row's) against `w[1]`: the median of `ub · sl` (m/s) per phase; at the stand (S)
  and over tS 0–1 especially. Sign: + means the game's `w[1]` is too small by that much, − too large.
- **A3 the height on the face:** `ff` (0 the trough, 1 the crest) through the ride: its median at tS 0, 1, 2, 3, 4, 5 per
  group; and the budget pooled by `ff` bin (0–0.1, 0.1–0.2, 0.2–0.4, 0.4–0.6, 0.6–1.0) over all standing frames of T's
  rides on each bench: per bin the frames' share, the mean du/dt, the drive (slope + wch) and the drag (the forces' sum),
  in km/h per second, and the share of all the speed lost that is lost in the bin.
