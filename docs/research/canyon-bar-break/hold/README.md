# Round W1b, the hold: the new waves with his own rider

## The builder's round W1b

*Claude Opus 5.5, the builder, wave track, high effort. Branch `claude/wave-hold` from `claude/wave-ride` `90ce1544` (his
ride build: `claude/flow-fix` `b56de8e8` with W1's code `8435efd7`). Begun 2026-12-09 (rule 1 written from 00:23 UTC); the rest written up from 03:27 UTC.
The brief is [BRIEF.md](BRIEF.md).*

Tags: [M] measured this round, [I] my inference. Big is Hs 2.4 m, Tp 14 s (the Surf screen's Big), Canyon B.

**How the brief changed while the round ran** (the coordinator's messages, carrying his words):
- First, after he rode `vb` and `kennedy`: vb before kennedy. Part 4 is his idea (the rider placed right and
  held). Find which of his two causes it is (the turn, or the board's drag). Measure turn speed from the steer rides.
- Then: "just test big waves ignore medium for now. he wont fall more on the newer waves, test all movement".
  So this round is **Big only**. Falls are not the question. Every Big drive is measured, and I added reversals.
- The coordinator's ruling on part 2: the stability report's ride-for-ride regression rules do not apply to a wave
  change. The group counts are reported instead (§2).

**How it ran.** I handed an interim report back at 01:40 UTC. After that, the queued runs (vb and kennedy, the bot
line's seeds) ran unattended in a background script, with at most 4 game processes at once. It finished at 03:23:52 UTC,
and every run exited 0. This write-up reads those finished runs; it started no game process.

### For Vicente

- **Placed right, the wave gives him speed, but he does not stay where it gives it.**
  - I placed your rider standing on the face, 2 m ahead of the curl, at 5 m/s. I asked him to hold 50° or 60° off the
    fall line, tall or in Compress.
  - While he is on the face he goes 8–10 m/s over the ground (29–36 km/h).
  - But he slides to the bottom of the wave in about 1.2–1.6 s on vb. At the bottom, the wave stops pushing.
- **He cannot hold the angle.** With the stick at full lock much of the time, he points 28–38° off the fall line instead
  of 50–60°. So he runs down the wave instead of across it.
- **On vb almost no held line passes** (2 s on the face at 6 m/s or more):
  - 0 of 44 tall at 50°, and 0 of 44 tall at 60°;
  - 1 of 44 in Compress at 50°, and 11 of 44 in Compress at 60°.
- **On today's wave more lines pass:** 6, 6, 9 and 23 of 42 for the same four. On kennedy: 1, 3, 0 and 0 of 39.
- **Your two causes:** the board's drag is not too big. It is below a real planing board's, against the textbook
  (Savitsky) value. The turn is the problem. He turns too slowly to stay on the face, so he ends up at the bottom, where the
  wave gives almost nothing and the board's drag takes 1.5–2 m/s every second.
- **Every movement does the same to his speed on vb:**
  - 10.7–11.0 m/s over the ground at 2 s after standing;
  - 4.3–6.2 m/s by 5 s, for the rides still standing (Snap left out: nearly all its rides fall before 5 s).
  - None of the moves keeps him on the face. By 2 s he is at the bottom in every drive.
- **How fast he turns on vb**, the stick at full lock for 1 s:
  - standing tall: 11–13° of track, at most 65–69°/s;
  - Crouch: 7°, at 36–37°/s;
  - Compress: 7–8°, at 32–33°/s;
  - Snap: 9–10°, at 49–58°/s.
  - A real surfer's bottom turn is far more than 10° in a second [I].
- **How fast he turns back on vb.** Push the stick the other way at 2 s:
  - Snap turns back in about 0.4–0.5 s.
  - Standing tall, Crouch and Compress take 0.8–0.9 s.
  - Meanwhile his track keeps going the old way for 17–31° more.
  - On today's wave he turns back faster, in 0.2–0.5 s.
- **Where the break starts:** vb breaks about 19 m nearer the shore than today, and kennedy about 43 m nearer. The
  water there is shallower: 2.8 m and 2.3 m against 3.1 m.

### What was built (tooling only; nothing under `src/`)

- **[bytes-probe.ts](bytes-probe.ts)**: main's byte probe without the thrown lip (rule 1).
- **[hold-tap.ts](hold-tap.ts) and [hold-ride.ts](hold-ride.ts)**: the stability report's own ride process
  (`scripts/stability-ride.ts`, imported unchanged), with a read-only tap loaded first. The tap records:
  - the board's share of the local wave height;
  - the distance along the crest to the nearest breaking cell;
  - 3.8h's level speed budget through the water ([budget.ts](budget.ts)).
- **The reversal drives** (`REVERSE=1`, in the tap, not in the report's list). For each stance's steer script, the stick
  goes full the other way for 1.0 s on the step after the script's own steer ends (tS 2.0167), then centres. The report's
  base drives are untouched.
- **[bot-probe.ts](bot-probe.ts)**: W1's `face-probe.ts` with his address and his rider (the report's `RIDER_KEYS`), the
  same sea, W1's placement and pass line. It adds per sample:
  - the reserve;
  - the speed through the water;
  - the step's budget.
  It also adds each onset's still depth and its distance to the shoreline.
- **[hold_report.py](hold_report.py)** reads everything into the tables in [runs/](runs/).
- **The stability report's build check already sees `barBreak`.** It prints every key of the address. An organic and a
  test-wave process each printed it asked `kennedy`, built `kennedy`. So no line of the tool changed; I added a note to
  `docs/research/stability/README.md` §2.

**Controls** [M]:
- [runs/verify.txt](runs/verify.txt): the tapped replays equal the report's ride files row for row, wall-clock fields left
  out. That is 9 of 9 Big jobs, 12903–21097 rows each. The tap changes no ride.
- In the tap, 513 of 513 stands were found at tS 0. The tap's ground speed equals the ride row's `vG` on 1640 of 1640
  sampled frames.
- The bot probe's sea is W1's: its onset counts equal W1's `probe-runs.txt` on the seeds compared:
  - today seed 1: 732 onsets (curl 616);
  - vb seed 1: 997 (831);
  - kennedy seed 2: 979 (847).

### 1. Rule 1

- **The rider's code is untouched** [M]: `git diff --name-only b56de8e8 90ce1544 -- src/physics` lists no file. The diff's
  14 files are all under `src/game`, `src/main.ts` and `src/wave` (W1's switch, its tests and the device layout).
- **The water is the same with the switch off** [M].
  - [bytes-probe.ts](bytes-probe.ts) was bundled from a detached checkout of `b56de8e8` and from this branch.
  - Each was run from its own tree's root, 40 s of sea (spun up to 22 s, then one hash a second).
  - Outputs: [runs/bytes/](runs/bytes/).

  | Sea | `claude/flow-fix` `b56de8e8` | `claude/wave-ride` `90ce1544` |
  | --- | --- | --- |
  | Canyon C, the default | `95ca223f8a7388cb` | `95ca223f8a7388cb` |
  | Canyon B (`?canyonWaves=true`) | `2dac7870ffbdea60` | `2dac7870ffbdea60` |
  | Canyon B with `&barBreak=kennedy` (the switch on) | | `9ed2ac0f6195b02f`, different from the spin-up (22 s) on |
  | Canyon B with `&barBreak=vb` (the switch on) | | `fbbfd48656032a5e`, different from the spin-up (22 s) on |

  These are the same hashes W1 recorded for Canyon B and C, and the same as the coordinator's W1 check for the two rules [M].

### 2. The stability report, Big

**The runs** [M], his address with `--extra '&cueLater=on&plantFloor=6&legTwist=braced&flows=three&deckHollow=dry'`:
- **today:** `--mode full`, 31.2 min, exit 0. Its baseline file was not committed.
- **vb and kennedy:** the same plus `&barBreak=vb|kennedy`, `--mode full --only big`, 15.8 and 16.3 min, exit 0.
- No ride was refused.
- Tables: [runs/report-today-full.md](runs/report-today-full.md), [runs/report-vb-big.md](runs/report-vb-big.md) and
  [runs/report-kennedy-big.md](runs/report-kennedy-big.md).

**The group counts** ([runs/report-groups.md](runs/report-groups.md)) [M]. The coordinator's counts for today and vb
agree with mine on every row. On the 3.5 m/s row, the speed is vW on the ride's last standing frame.

| | today | vb | kennedy |
| --- | --- | --- | --- |
| Rides | 162 | 171 | 180 |
| Lasted 5 s | 58 | 61 | 71 |
| Cut | 0 | 0 | 0 |
| Balance falls | 49 | 80 | 81 |
| Wave falls | 54 | 30 | 28 |
| Whitewater falls | 1 | 0 | 0 |
| Compress turns: balance falls | 8 of 36 | 18 of 38 | 17 of 40 |
| Compress turns: balance falls with vW >= 3.5 m/s on the last standing frame | 7 | 15 | 15 |
| His way: lasted | 11 of 18 | 15 of 19 | 17 of 20 |
| Stand vW, p50 (m/s) | 5.26 | 5.85 | 5.74 |
| Balance falls at, p50 (s) | 2.82 | 2.27 | 2.22 |
| Lowest reserve, p50, all rides | 0.024 | 0.038 | 0.052 |

**The same-stand rides** [M]. These are rides whose id is in both runs and that stand at the same sea time:
- **vb:** 54 of 162.
  - Lasted 5 s: 22 today, 23 on vb.
  - Balance falls: 23 today, 31 on vb.
  - Wave falls: 9 today, 0 on vb.
  - Of the 27 that fall on both, 15 fall 0.25 s or more sooner on vb and 4 later. Their fall time p50 is 2.77 s today and
    2.27 s on vb.
  - 4 lasted today and fall on vb; 5 fell today and last on vb.
  - None is identical, because the water under them differs.
- **kennedy:** 18 of 144. Wave falls 9 today, 0 on kennedy; balance falls 2 today, 16 on kennedy.

**My reading** [I]: on the new faces the wave no longer leaves him behind (wave falls 54 → 30 and 28). The rides it now
carries fall on balance instead, and about 0.5 s sooner. This is what the coordinator's ruling says not to score ride for
ride. Falls were not his question.

### 3. Every movement on Big: speed, place, turning (part 3 and his "test all movement")

All from [runs/moves.md](runs/moves.md) [M]. Each value is a p50, with the number of rides still standing in brackets.
- vG is over the ground and vW through the water, horizontal, m/s.
- tS is seconds after the first standing frame.
- 18–20 rides per drive and rule (3 seeds × 6–7 waves).

**Speed, his way and the Compress drives** (the full table has every drive):

| drive | rule | rides | vG tS 1 / 2 / 3 / 4 / 5 (m/s) | vW tS 1 / 2 / 3 / 4 / 5 (m/s) |
| --- | --- | --- | --- | --- |
| his way | today | 18 | 10.00 (18) / 10.52 (14) / 9.55 (13) / 7.47 (13) / 5.68 (11) | 7.59 (18) / 10.28 (14) / 9.53 (13) / 8.09 (13) / 6.37 (11) |
| his way | vb | 19 | 10.28 (18) / 10.85 (16) / 9.21 (16) / 7.57 (16) / 5.46 (15) | 9.17 (18) / 10.71 (16) / 9.49 (16) / 8.12 (16) / 5.93 (15) |
| his way | kennedy | 20 | 10.25 (20) / 10.22 (19) / 9.10 (18) / 7.38 (18) / 5.25 (17) | 9.29 (20) / 10.57 (19) / 9.66 (18) / 8.09 (18) / 5.97 (17) |
| compress left | today | 18 | 10.00 (18) / 10.49 (14) / 8.91 (10) / 7.56 (10) / 6.21 (9) | 7.59 (18) / 10.32 (14) / 8.89 (10) / 7.92 (10) / 6.29 (9) |
| compress left | vb | 19 | 10.28 (18) / 10.92 (15) / 8.08 (9) / 6.13 (8) / 4.39 (7) | 9.17 (18) / 10.74 (15) / 8.42 (9) / 7.02 (8) / 5.49 (7) |
| compress left then right | vb | 19 | 10.28 (18) / 10.92 (15) / 7.65 (9) / 5.95 (9) / 4.33 (7) | 9.17 (18) / 10.74 (15) / 8.39 (9) / 6.56 (9) / 5.43 (7) |

**Turning** (a selection; the full table has both sides, every stance and every rule). The course is the ground track's,
signed toward the stick. Turn-back is timed from tS 2.0:
- **board yaw**: the first of 0.1 s of yaw toward the second stick;
- **ground track**: its furthest course the first way, over tS 2–4.

| drive | rule | course change, first steer tS 1-2 (deg toward) | peak yaw, first steer (deg/s toward) | course change, second steer tS 2-3 (deg toward) | peak yaw, second steer (deg/s toward) | turn back from tS 2.0: board yaw (s) | turn back from tS 2.0: ground track (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| none right | today | 10.2 (14) | 68 (17) |  |  |  |  |
| none right | vb | 13.3 (15) | 69 (18) |  |  |  |  |
| compress left | today | 4.8 (14) | 35 (18) |  |  |  |  |
| compress right | today | 6.0 (15) | 34 (18) |  |  |  |  |
| compress left | vb | 7.0 (15) | 32 (18) |  |  |  |  |
| compress right | vb | 7.7 (15) | 33 (18) |  |  |  |  |
| none left then right | today | 9.6 (14) | 62 (17) | -16.9 (11) | 45 (14) | 0.42 (12) | 0.88 (12) |
| none left then right | vb | 11.3 (15) | 65 (18) | -31.3 (9) | 31 (15) | 0.92 (9) | 0.88 (9) |
| compress left then right | today | 4.8 (14) | 35 (18) | -10.4 (9) | 39 (14) | 0.50 (13) | 0.82 (14) |
| compress left then right | vb | 7.0 (15) | 32 (18) | -18.3 (9) | 21 (15) | 0.88 (10) | 0.81 (14) |
| snap left then right | today | 9.6 (14) | 60 (18) | -17.8 (8) | 40 (14) | 0.25 (11) | 0.45 (12) |
| snap left then right | vb | 9.0 (15) | 58 (19) | -22.0 (10) | 10 (15) | 0.38 (10) | 0.59 (10) |

What the table shows [M]:
- **Today, over all drives.** The first steer turns the track 4.1–10.2° in 1 s, at peak yaw 31–68°/s. In the second steer
  the track carries on the old way by 5.3–21.1°.
- **vb.** The first steer turns 6.9–13.3°, at 32–69°/s. The second carries on the old way by 17.0–31.3°.
- **Turn-back of the board's yaw:** today 0.22–0.53 s; vb 0.38–0.93 s; kennedy 0.44–0.93 s.
- **Snap's second steer barely yaws on the new waves:** peak toward the second stick 10 and −2°/s on vb, 1 and 12°/s on
  kennedy, against 40–42°/s today.

**A correction to my 01:40 hand-back** [M]. It said today's Compress turn was 4.5–7°, with peaks to 74°/s, and that
15–34° carried the old way. The committed table for today says otherwise: Compress turns 4.8–6.0°; the peak yaw is up to
68°/s over all drives; and 5.3–21.1° carries the old way. The table above is the one to use.

**Where on the face** [M]. On vb every drive is at 0.40–0.42 of the local wave height at tS 1. By tS 2 it is at 0.03–0.04,
the foot; today it is 0.08–0.11.

The distance to the breaking front along the crest needs care:
- **On today's wave it reads 0 m nearly always.** A breaking cell lies within 8 m up or down the face at his own station:
  the crest above him is broken. He is in the white at tS 1 on 10–11 of 17–18 rides.
- **On vb it is mostly 0 m too,** but he is in the white at tS 1 on only 4–5 of 18–19 rides.
- **On kennedy the search along the crest mostly finds no breaking cell**: at each of tS 1–5 only 1–7 of the 17–20
  rides standing find one, and he is in the white on none at tS 1–3. His crest is unbroken.

**The speed budget** ([runs/budget.md](runs/budget.md), 3.8h's level budget through the water) [M]. Values are m/s over
each window, the mean over the rides standing through the whole window. The terms sum to du, and the residual is at most
0.02 m/s except one Snap cell (0.10: today, tS 3–5, 2 rides).

| group | drive | rule | window tS | rides | gravity | hull pressure | friction | fins | rails, froth, rest | rider on board | water change | residual | du |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big | his way | vb | 0-1 | 18 | +2.82 | -0.41 | -0.34 | -0.17 | -0.03 | -0.01 | +0.98 | -0.00 | +2.83 |
| big | his way | vb | 1-2 | 16 | +1.60 | -0.54 | -0.78 | -0.29 | -0.01 | +0.06 | +1.23 | -0.00 | +1.27 |
| big | his way | vb | 2-3 | 16 | +0.29 | -0.66 | -0.77 | -0.28 | -0.00 | -0.03 | +0.31 | +0.00 | -1.13 |
| big | his way | vb | 3-5 | 15 | +0.11 | -1.98 | -0.99 | -0.37 | -0.01 | -0.03 | +0.28 | +0.00 | -2.99 |
| big | compress steer | vb | 0-1 | 36 | +2.82 | -0.44 | -0.34 | -0.17 | -0.03 | -0.00 | +0.98 | +0.00 | +2.82 |
| big | compress steer | vb | 1-2 | 30 | +1.63 | -0.64 | -0.68 | -0.29 | -0.01 | +0.22 | +1.25 | -0.00 | +1.48 |
| big | compress steer | vb | 2-3 | 19 | +0.33 | -1.11 | -0.58 | -0.23 | -0.01 | -0.17 | +0.30 | +0.00 | -1.47 |
| big | compress steer | vb | 3-5 | 14 | +0.35 | -2.13 | -0.98 | -0.34 | -0.03 | -0.05 | +0.32 | +0.00 | -2.86 |

- **Gravity along the face pays for tS 0–2 and then stops** [M]. It gives +2.6 to +2.8 m/s in the first second on every
  drive and rule, and +1.5 to +2.0 in the second. In the third it is down to +0.3 to +0.6, as he reaches the foot.
- **From tS 3 to 5 the hull pressure, friction and fins take about 3 m/s** (e.g. vb his way: 1.98 + 0.99 + 0.37).
- **The hull's drag over its load is below Savitsky** [M]. Every standing step, by the speed through the water:

| group | rule | u 5 +- 0.5 m/s | u 6 +- 0.5 m/s | u 7 +- 0.5 m/s | u 8 +- 0.5 m/s | u 9 +- 0.5 m/s |
| --- | --- | --- | --- | --- | --- | --- |
| (3.9a Savitsky reference) | | 0.29 | 0.21 | 0.17 | 0.155 | 0.15 |
| big | today | 0.113 (0.39x; n 2357) | 0.100 (0.48x; n 4087) | 0.120 (0.70x; n 4111) | 0.113 (0.73x; n 4004) | 0.128 (0.85x; n 4748) |
| big | vb | 0.172 (0.59x; n 1530) | 0.123 (0.58x; n 3298) | 0.120 (0.71x; n 4409) | 0.111 (0.72x; n 4584) | 0.126 (0.84x; n 5261) |
| big | kennedy | 0.167 (0.58x; n 2140) | 0.113 (0.54x; n 3961) | 0.120 (0.70x; n 4716) | 0.120 (0.77x; n 5089) | 0.130 (0.86x; n 5231) |

  The drag is the pressure, buoyancy and friction along the track, less their slope support (σ F_y), over (board +
  rider) g.
  - These steps are on the face and at the foot, not 3.9a's flat-water windows.
  - [I] The low values at 5–6 m/s are mostly fresh stands on the face, where the support's tilt is large. Compare them
    with 3.9a's 0.198–0.206 at 5.5–6.5 m/s on flat windows with care.

**The stand spots** ([runs/stand-spots.md](runs/stand-spots.md)) [M]. On all three waves the board stands at the same
place:
- x −122.6 to −123.0 and z about −164.7 (p50), on a bar;
- still depth 3.35 m;
- 165 m from the shoreline.

The organic drive places its riders at a fixed lineup, so the take-off spot does not move [I].

**Falls and the lowest reserve** (the moves table's last part) give the same picture as §2, and cost no extra runs. Two
examples on vb:
- his way: 15 of 19 last 5 s, lowest reserve p50 0.320;
- Compress steering left: 7 of 19 last 5 s, lowest reserve p50 0.084.

### 4. His idea: placed right and held (the bot line, Big)

The bot line is W1's line ([bot-probe.ts](bot-probe.ts)), with his rider and address, 3 seeds × 12 periods, 39–44 lines
per cell.
- At the first curl onset of each crest in x −108 to −100, the rider is placed standing 2 m ahead of the curl at 5 m/s
  along its heading.
- It holds ψ 50° or 60° off the local fall line by a proportional steer, for 3 s, tall or in Compress.
- **Pass**: at least 2 s on the face (at least 0.3 of H) at ≥ 6 m/s over the ground.

From [runs/bots.md](runs/bots.md) [M]:

| size | rule | ψ | stance | lines | pass | ends | ground 1 / 2 / 3 s (m/s) | through the water 1 / 2 / 3 s (m/s) | ψ held p50 (p10-p90) | lowest reserve per line p50 (min-max) | gain |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big | today | 50 | tall | 42 | 6 | balance 26, held 3 s 15, ? 1 | 8.71 (41)/8.07 (18)/8.88 (15) | 7.18/7.60/8.52 | 33.4 (20.2-54.9) | 0.025 (0.000-0.516) | 2.5 |
| big | today | 60 | tall | 42 | 6 | balance 34, held 3 s 7, ? 1 | 8.33 (41)/7.62 (10)/8.51 (7) | 6.63/6.74/7.31 | 39.9 (27.0-54.6) | 0.039 (0.000-0.445) | 2.5 |
| big | today | 50 | Compress | 42 | 9 | held 3 s 32, balance 9, ? 1 | 8.61 (40)/9.88 (35)/9.70 (32) | 7.04/9.11/9.83 | 29.0 (21.7-38.6) | 0.371 (0.000-0.418) | 2.5 |
| big | today | 60 | Compress | 42 | 23 | held 3 s 33, balance 7, lost board 1, ? 1 | 8.21 (41)/9.53 (34)/9.75 (33) | 6.53/8.35/9.19 | 35.6 (23.8-46.9) | 0.358 (0.000-0.442) | 2.5 |
| big | vb | 50 | tall | 44 | 0 | balance 33, held 3 s 10, ? 1 | 8.92 (43)/8.43 (13)/8.02 (10) | 7.61/8.70/8.11 | 31.3 (13.8-44.2) | 0.027 (0.000-0.251) | 2.5 |
| big | vb | 60 | tall | 44 | 0 | balance 43, held 3 s 1 | 8.52 (42)/7.15 (1)/6.17 (1) | 6.88/8.09/6.44 | 37.5 (14.8-46.4) | 0.037 (0.000-0.150) | 2.5 |
| big | vb | 50 | Compress | 44 | 1 | held 3 s 29, balance 14, ? 1 | 8.74 (42)/10.33 (31)/9.34 (29) | 7.42/10.20/9.70 | 27.6 (17.5-37.8) | 0.306 (0.000-0.404) | 2.5 |
| big | vb | 60 | Compress | 44 | 11 | held 3 s 25, balance 18, ? 1 | 8.44 (42)/10.09 (30)/10.05 (25) | 6.87/9.47/10.67 | 32.2 (19.7-44.1) | 0.312 (0.000-0.408) | 2.5 |
| big | kennedy | 50 | tall | 39 | 1 | balance 32, held 3 s 6, lost board 1 | 10.08 (37)/10.18 (14)/6.20 (6) | 8.70/10.16/6.14 | 28.8 (9.2-69.7) | 0.000 (0.000-0.301) | 2.5 |
| big | kennedy | 60 | tall | 39 | 3 | balance 28, held 3 s 10, impact 1 | 9.69 (38)/9.22 (14)/7.23 (10) | 7.89/9.18/6.58 | 35.2 (13.4-65.9) | 0.007 (0.000-0.294) | 2.5 |
| big | kennedy | 50 | Compress | 39 | 0 | balance 33, held 3 s 6 | 9.89 (21)/9.10 (11)/7.66 (6) | 8.44/9.26/7.85 | 28.1 (-4.2-51.6) | 0.000 (0.000-0.327) | 2.5 |
| big | kennedy | 60 | Compress | 39 | 0 | balance 31, held 3 s 6, lost board 2 | 9.34 (30)/7.95 (10)/7.29 (6) | 7.80/8.65/7.74 | 35.7 (15.2-51.3) | 0.000 (0.000-0.268) | 2.5 |

"?" is a line still riding when its seed's 12 periods ended.

**The height on the face** ([runs/bots-face.md](runs/bots-face.md)) [M]:

| rule | ψ | stance | lines | share at 0.5 / 1 / 2 / 3 s | time on the face (share >= 0.3), s, p50 | time on the face at >= 6 m/s over the ground, s, p50 | lines with >= 2 s on the face (any speed) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| today | 50 | tall | 42 | 0.62 (42) / 0.54 (41) / 0.23 (18) / 0.12 (15) | 1.32 | 1.32 | 6 |
| today | 60 | tall | 42 | 0.68 (42) / 0.63 (41) / 0.39 (10) / 0.27 (7) | 1.32 | 1.29 | 7 |
| today | 50 | Compress | 42 | 0.62 (42) / 0.54 (40) / 0.21 (35) / 0.07 (32) | 1.59 | 1.59 | 9 |
| today | 60 | Compress | 42 | 0.68 (42) / 0.63 (41) / 0.40 (34) / 0.17 (33) | 2.05 | 2.03 | 24 |
| vb | 50 | tall | 44 | 0.62 (43) / 0.49 (43) / 0.09 (13) / 0.07 (10) | 1.18 | 1.16 | 0 |
| vb | 60 | tall | 44 | 0.69 (42) / 0.61 (42) / 0.04 (1) / 0.05 (1) | 1.18 | 1.17 | 0 |
| vb | 50 | Compress | 44 | 0.62 (43) / 0.49 (42) / 0.13 (31) / 0.02 (29) | 1.35 | 1.34 | 1 |
| vb | 60 | Compress | 44 | 0.69 (42) / 0.61 (42) / 0.18 (30) / 0.02 (25) | 1.60 | 1.60 | 11 |
| kennedy | 50 | tall | 39 | 0.56 (38) / 0.34 (37) / 0.03 (14) / 0.46 (6) | 1.10 | 1.08 | 1 |
| kennedy | 60 | tall | 39 | 0.63 (38) / 0.47 (38) / 0.07 (14) / 0.12 (10) | 1.15 | 1.15 | 3 |
| kennedy | 50 | Compress | 39 | 0.56 (38) / 0.35 (21) / 0.09 (11) / 0.04 (6) | 0.97 | 0.97 | 0 |
| kennedy | 60 | Compress | 39 | 0.63 (38) / 0.48 (30) / 0.06 (10) / 0.09 (6) | 1.23 | 1.18 | 0 |

The time on the face and the time on the face at ≥ 6 m/s differ by at most 0.05 s. **While he is on the face, the wave
keeps him at speed; what ends the line is leaving the face** [M].

**The angle he holds** ([runs/bots-steer.md](runs/bots-steer.md)) [M]:

| rule | psi | stance | samples | stick at full lock | psi below the target |
| --- | --- | --- | --- | --- | --- |
| today | 50 | tall | 3757 | 33 % | 88 % |
| today | 60 | tall | 2886 | 44 % | 91 % |
| today | 50 | Compress | 5466 | 37 % | 96 % |
| today | 60 | Compress | 5455 | 60 % | 95 % |
| vb | 50 | tall | 3319 | 37 % | 96 % |
| vb | 60 | tall | 2047 | 49 % | 99 % |
| vb | 50 | Compress | 5239 | 47 % | 97 % |
| vb | 60 | Compress | 5024 | 68 % | 98 % |
| kennedy | 50 | tall | 2945 | 55 % | 85 % |
| kennedy | 60 | tall | 3046 | 60 % | 88 % |
| kennedy | 50 | Compress | 2453 | 51 % | 90 % |
| kennedy | 60 | Compress | 2667 | 57 % | 94 % |

**The gain check** ([runs/bots-today-s1-gain.md](runs/bots-today-s1-gain.md), today seed 1, 17 lines a cell) [M]. At gain
5 the held ψ was 32.9 / 39.5 / 33.6 / 38.2°, against 34.1 / 42.4 / 29.2 / 36.0° at W1's 2.5. The 50° Compress cell lost
one more line on balance (7 against 6). The stick is already at full lock much of the time, so a larger gain cannot turn
him further. W1's 2.5 stays.

**The budget on the held lines** ([runs/botbudget.md](runs/botbudget.md); m/s over each second, the lines standing through
it) [M], vb:

| size | rule | psi | stance | window (s) | lines standing | gravity | hull pressure | friction | fins | rails | froth | rest | rider on board | water change | residual | du | u p50 (m/s) | hull drag / load p50 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big | vb | 50 | tall | 0-1 | 43 | +2.57 | -0.21 | -0.27 | -0.12 | -0.00 | +0.00 | -0.00 | +0.04 | +0.39 | -0.00 | +2.39 | 5.99 | 0.042 |
| big | vb | 50 | tall | 1-2 | 13 | +1.93 | -1.26 | -0.54 | -0.21 | -0.00 | +0.00 | -0.13 | -0.21 | +1.12 | +0.00 | +0.69 | 8.71 | 0.165 |
| big | vb | 50 | tall | 2-3 | 10 | +0.73 | -0.98 | -0.60 | -0.19 | -0.01 | +0.00 | -0.01 | -0.38 | -0.90 | +0.01 | -2.31 | 8.42 | 0.152 |
| big | vb | 50 | Compress | 0-1 | 42 | +2.62 | -0.22 | -0.28 | -0.12 | -0.00 | +0.00 | -0.01 | -0.17 | +0.39 | +0.00 | +2.22 | 6.04 | 0.040 |
| big | vb | 50 | Compress | 1-2 | 31 | +2.40 | -0.51 | -0.57 | -0.23 | -0.00 | +0.00 | +0.01 | +0.05 | +1.30 | -0.00 | +2.44 | 8.88 | 0.093 |
| big | vb | 50 | Compress | 2-3 | 29 | +0.72 | -1.13 | -0.60 | -0.25 | -0.00 | +0.00 | -0.06 | +0.17 | +0.47 | +0.01 | -0.67 | 10.21 | 0.168 |
| big | vb | 60 | Compress | 0-1 | 42 | +2.33 | -0.22 | -0.22 | -0.11 | -0.00 | +0.00 | -0.02 | -0.19 | +0.02 | +0.00 | +1.59 | 5.72 | 0.036 |
| big | vb | 60 | Compress | 1-2 | 30 | +2.45 | -0.52 | -0.44 | -0.19 | -0.00 | +0.00 | -0.02 | +0.09 | +1.03 | +0.00 | +2.40 | 7.84 | 0.067 |
| big | vb | 60 | Compress | 2-3 | 25 | +1.18 | -0.88 | -0.64 | -0.26 | -0.00 | +0.00 | -0.01 | +0.21 | +0.93 | -0.00 | +0.52 | 10.31 | 0.155 |

The held lines' hull drag over load, against the 3.9a reference [M]:

| size | rule | u 5 +- 0.5 | u 6 +- 0.5 | u 7 +- 0.5 | u 8 +- 0.5 | u 9 +- 0.5 |
| --- | --- | --- | --- | --- | --- | --- |
| (3.9a Savitsky) | | 0.29 | 0.21 | 0.17 | 0.155 | 0.15 |
| big | today | 0.034 (0.12x; n 3637) | 0.049 (0.23x; n 5851) | 0.067 (0.40x; n 4344) | 0.094 (0.61x; n 3053) | 0.110 (0.74x; n 1885) |
| big | vb | 0.029 (0.10x; n 3061) | 0.044 (0.21x; n 5102) | 0.050 (0.29x; n 3055) | 0.075 (0.48x; n 2046) | 0.130 (0.87x; n 1985) |
| big | kennedy | 0.012 (0.04x; n 1608) | 0.020 (0.10x; n 3094) | 0.035 (0.20x; n 2582) | 0.066 (0.42x; n 1945) | 0.155 (1.03x; n 1617) |

**§4's case on vb** (the turn round's registered cases):
- **H, "at ψ 50° or 60°, tall or Compress, at least half the lines pass": no** [M]. The best cell is Compress at 60°, with
  11 of 44 passing.
- **D, "the line fails, and the held-line drag over load is more than 1.25× Savitsky": no** [M]. The drag over load is
  0.10–0.87× Savitsky at 5–9 m/s on the held lines, and 0.58–0.84× on the report's rides.
- **W, "the line fails, the drag is in band, and gravity is below the drag": yes, from the third second** [M].
  - In the first two seconds gravity exceeds the drag (hull pressure, friction and fins). Compress 60°: +2.33 against
    0.55, then +2.45 against 1.15.
  - In the third second it falls below. Compress 60°: +1.18 against 1.78. Compress 50°: +0.72 against 1.98. Tall 50°:
    +0.73 against 1.77.
- **The confound.** The bot never holds the ψ asked.
  - It holds 27.6–37.5° (p50) against 50–60°.
  - Its ψ is below the target on 96–99 % of samples on vb, with the stick at full lock on 37–68 %.
  - So it runs down the face and reaches the foot by 2–3 s (share 0.04–0.18 at 2 s, 0.02–0.07 at 3 s), and gravity drops
    because of where it is.
  - [I] W therefore reads as "the rider cannot hold the line across the face", the turn, not "the face does not give
    enough". These runs cannot tell whether a rider who held 50–60° would keep the face.

### 5. Where the break starts, Big ([runs/onsets.md](runs/onsets.md)) [M]

These are W1's onsets (the arm's most seaward breaking cell on a new crest) from the bot probe's runs, 3 seeds each. The
distance to the shoreline is along +z to the column's first cell with still depth 0.

| size | rule | which | onsets | x - tip (m) p50 (p10-p90) | still depth (m) p50 (p10-p90) | to the shoreline (m) p50 (p10-p90) | z p50 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| big | today | by the curl | 1966 | 28.5 (6.5-49.5) | 3.1 (2.0-3.6) | 143.0 (90.0-172.0) | -142.5 |
| big | vb | by the curl | 2372 | 26.5 (5.5-49.5) | 2.8 (1.9-3.5) | 124.0 (85.0-165.0) | -123.5 |
| big | kennedy | by the curl | 2254 | 27.5 (6.5-49.5) | 2.3 (1.6-2.8) | 100.0 (71.0-132.0) | -99.5 |
| big | today | take-off columns (x -114 to -110) | 84 | 1.0 (0.5-1.5) | 3.1 (1.9-3.6) | 154.0 (96.0-179.0) | -153.5 |
| big | vb | take-off columns (x -114 to -110) | 118 | 1.5 (0.5-1.5) | 2.4 (1.7-3.5) | 118.0 (85.0-174.0) | -117.5 |
| big | kennedy | take-off columns (x -114 to -110) | 97 | 0.5 (0.5-1.5) | 2.2 (1.5-2.8) | 109.0 (75.6-142.4) | -108.5 |

- **Along the bar the curl's onsets sit where they did** (p50 26.5–28.5 m from the tip) [M].
- **They start nearer the shore and in shallower water:**
  - vb: 19 m nearer and 0.3 m shallower than today.
  - kennedy: 43 m nearer and 0.8 m shallower.
  - At the take-off's columns: 36 m and 45 m nearer.
- **The report's take-off spots do not move** (§3, the stand spots: 165 m from the shore on all three) [M]. [I] The
  riders stand at the drive's lineup, now further seaward of where the wave starts to break, about 41 m on vb and 65 m on
  kennedy, against 22 m today (p50 z). This matches the higher stand speed through the water on the new waves (5.85 and 5.74 against
  5.26 m/s) and the fewer wave falls.

### The five answers

1. **Rule 1** [M]: with the switch off, the ride build makes `b56de8e8`'s water: Canyon B `2dac7870ffbdea60` and Canyon C
   `95ca223f8a7388cb`, 40 s each. No file under `src/physics` changes.
2. **The report, Big** [M]: every run exited 0 and no ride was refused. Today against vb against kennedy:
   - lasted 58 / 61 / 71;
   - balance falls 49 / 80 / 81;
   - wave falls 54 / 30 / 28.
   - The ride-for-ride rules do not apply (the coordinator's ruling); on the 54 same-stand rides vb has 31 balance falls
     against 23.
3. **Speed and place** [M]: on every drive and wave he reaches 10–11 m/s over the ground at tS 2 and is at the foot by
   then (share 0.03–0.11). His way is at 5.25–5.68 m/s over the ground by tS 5 (every drive is in the table). After tS 2, gravity gives under 0.6 m/s a second, while the
   hull and fins take about 1.5 m/s a second.
4. **Placed right and held** [M]: on vb 0, 0, 1 and 11 of 44 lines pass (today 6, 6, 9 and 23 of 42). The line keeps
   ≥ 6 m/s while on the face but leaves the face in 1.2–1.6 s (p50), because the rider holds 28–38° at full lock instead
   of 50–60°. §4's case on vb is W, confounded by the angle.
5. **Where the break starts** [M]: the curl's onsets start 19 m (vb) and 43 m (kennedy) nearer the shore, in 2.8 m and
   2.3 m of still water against 3.1 m. The report's stand spots do not move.

### Not done, or not verified

- **Medium and the test wave** were dropped on his word. Today's Medium and test-wave rides exist only in the
  reference run's table ([runs/report-today-full.md](runs/report-today-full.md)).
- **The distance to the breaking front** saturates at 0 m while the crest above him is broken (a ±8 m window across the
  wave). An open-shoulder distance was not measured.
- **Whether a rider who held 50–60° would keep the face** is not measured. The bot cannot reach the angle, so the probe
  cannot separate the face from the turn.
- **The held-line drag-over-load at 5–7 m/s** reads far below Savitsky (0.04–0.40×). [I] These are frames on a steep
  face just after placement, where the slope-support correction dominates. I did not check them against the lab.
- **The pipeline ran unattended** from 01:40 to 03:23 UTC. I read its outputs afterwards; every process exited 0 and the
  replays verify.
- **The peel** was not re-measured. The bot probe's seas equal W1's (same onset counts), so W1's peel stands for Big.
- Nothing was merged. The defaults, the baselines, the surfer and the water are unchanged.

## The coordinator's check

*Claude (coordinator, wave track), about 03:30 UTC, 2026-12-09. The builder's text above is unchanged.*

- **Branch** [M]: head `1937e74b` on the remote, as handed back.
- **Rule 1** [M]: I checked part 1's hashes myself against W1's table. There is no change under `src/` beyond W1's 14 files.
- **The bot line** [M, `runs/bots.md`]: the pass counts agree with the hand-back.

  | Rule | tall 50° | tall 60° | Compress 50° | Compress 60° |
  | --- | --- | --- | --- | --- |
  | today | 6 of 42 | 6 of 42 | 9 of 42 | 23 of 42 |
  | `vb` | 0 of 44 | 0 of 44 | 1 of 44 | 11 of 44 |
  | kennedy | 1 of 39 | 3 of 39 | 0 of 39 | 0 of 39 |

  No cell reaches half, so the case is not H on any rule.
- **The report's group counts:** for today and `vb`, my own counts from the ride files [M] match the builder's on every
  row.
- **The ruling** [the coordinator's call]: CLAUDE.md's ride-for-ride regression rules compare a change on the same
  rides. A wave change gives different catches: only 54 of 162 matching Big ride ids stand at the same sea time. So
  `vb`'s extra balance falls are reported as a finding about the new wave, not as regressions of a rider change.
- **The case for the turn round on `vb`** [I]:
  - The pattern is W: the drag stays in its band, and gravity falls below the drag by the third second.
  - The confound decides how to read it. At full lock the bot reaches only about 28–38° against the 50–60° asked, so it
    slides to the foot.
  - So these runs measure the turn's authority, not whether the face could hold a rider who reached 50–60°.
- **Open:**
  - the drag over load at 5–7 m/s on the held lines (0.04–0.40×), which is likely the slope correction [I];
  - an open-shoulder distance.
