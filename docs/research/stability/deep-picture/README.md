# 3.6t: the validated picture in the deep stances, in the game

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/deep-picture`, from `dc66f143`
(`claude/robust-balance` `f1f535d8` plus the brief). `BRIEF.md` in this folder is the work order and the authority for
scope and the lines. The owner's words: "The turn is too slow in Compress and Crouch"; "This system is not correctly
implemented"; "I dont want a nudge in the middle of the turning".*

## 0. Pre-registration (written and committed before any game run of this round)

**What had been read.** The brief; `CLAUDE.md`; 3.6r's README (§0–§11, with the coordinator's review), its
`results/gate-picture.md` and its tools (`r.ts`'s `fadeF`, `gateLib.ts`); 3.6n's `design/picture.ts` and the frozen R1
fits; 3.6m's `measuredPicture.ts` and `DesignWeights.picture`; 3.6j's README §0 and §2 (its probe, `run.py`,
`measure.sh`, `line4.py`, `quantities.py`), 3.6i's `screen.py` and `release.py`; 3.6p's README §2–§4 and §9 and its
`run.py` and `screen.py`; 3.6d's twin probe and `run.py`; 3.6e's `closures.ts`; 3.6q's §0.9 and §4 (the game's slip).

**What had been run.** Only the model controls (§0.4) and the readers on saved switch-off rows (3.6j's off; 3.6d's twins).
No game process of this round has run.

### 0.1 The switch as built (`src` frozen from this commit unless a dated amendment fixes a bug)

- **`?deepPicture=on`** → `PhysicalMode.deepPictureSwitch` → `SurfZoneConfig.deepPicture` → `SurfZoneRunner` →
  `RideSessionOptions.deepPicture` → `AttachedRiderOptions.deepPicture` → the design weights' route (`pictureWeights`,
  beside 3.5w's `speedWeights`) as `DesignWeights.picture: 'deep'`. Read through `devParam`, only the value `on`; off by
  default; pinned off online (`main.ts`'s overrides, `deepPicture: undefined`); `scripts/stability-ride.ts`'s
  `RIDER_KEYS` carries it.
- **`scheduledDesign`** with `picture: 'deep'`, at a knot of depth ≥ 0.30 m (the schedule's 0.30 and 0.45 m knots),
  builds the plant with `refitPicture.deepPictureMultipliers(speed, depth, rail)` through `multipliedPlantAt` (3.6m's
  `measuredPlantAt` body, factored out unchanged so both share it): R1's water scales and twist multipliers for the
  stance's speed bin, faded by f = min(|rail| / 12°, 1) — linear in value for the twelve water scales, in ln for `kt`, `ct`
  — exactly 3.6r's `fadeMult`; the inertias and the yaw split held at 1 (R1's `held`). At the 0 and 0.195 m knots, and at
  every knot from the 15° rail on (f = 1), the shipped plant. The design (`design()` with his weights), the filter, the
  prediction and the aim (the 'tan' steady turn on the blended Φ, Γ) all follow the plant. The 0.195–0.30 m blend mixes the
  two pictures as the controller's blend does. His weights, the 0.1 s line, the muscles, the stick, every bound and the
  board are unchanged; no motor is added.
- **R1** is copied into `src/physics/refitPicture.ts` (Compress and the tuck only), with `refitPicture.test.ts` checking
  every entry against `physical-refit/results/fit/fit-Compress.json` and `fit-tuck.json` (`bins[i].R1.mult`).
- **The gain lock** (`stabilityGains.test.ts`) is untouched and passes.

### 0.2 The probes

- **`probe.ts`** — 3.6j's `first-probe.ts` with `deepPicture` in `RIDER_KEYS` and three read-only fields at the end of
  the `o` row: `beta` (the board's slip through the water, deg, the model's sign, computed as 3.6d's twin probe does),
  `fTq` (|`ankleTorque`| / `soleBound()`, the feet's torque over the soles' moment) and `uRawT` (the twist's raw command).
- **`twin-probe.ts`** — 3.6d's `response-probe.ts` with `deepPicture` in `RIDER_KEYS`.
- Bundles from this commit into `<scratch>/36t/bin/` (`npx rolldown <file>.ts -o <out>.mjs --format esm --platform
  node`), with this branch's `stability-ride.mjs` and `stability-report.mjs`.

### 0.3 The runs

- **Machine:** at most 4 of my own game processes at once (a report counts as its `--jobs`); a new one only while fewer
  than 8 run machine-wide (`run.py`'s `pgrep` count, `--own 4 --cap 8`). Raw rows in `<scratch>/36t/`.
- **The controls first** (§0.4): the quick report with no switch (`--jobs 3`) and the Canyon byte check, together.
- **The screening** (`run.py --set screen --tw`, 3.6j's set): Canyon Big seeds 1–3, `PERIODS=12`, scripts
  `compress|crouch:left|right`, `hisway:left|right`, `release0:left|right`, `compress|crouch:straight`,
  `none:left|right`, `snap:left|right`, `twin`; and the test wave's eight deep turns; at his address with
  `&cueLater=on&plantFloor=6&deepPicture=on`. Measured by `measure.sh` (the report's `--reuse`), with 3.6i's switch-off
  `tw-catch:twin` for the cause labels as 3.6j and 3.6p did.
- **Off** is 3.6j's off rows (`<scratch>/36j/scr/off`, `36j/ext/off`), which 3.6p already used: its `src` rode identically
  to the shipped build. This build's switch-off identity is checked by the quick and full reports (§0.4); if either
  differs from its baseline, off is re-run and this is amended. **Beside, if a slot is free** (deciding nothing): this
  probe with no switch on Big seeds 1–3 (the screen set), for the off values of the three new fields and as the check that
  it reproduces 3.6j's off rows in every shared field.
- **The swing** (line 4): `run.py --set twins`, the twin probe with the switch, Big seeds 1–3, `PERIODS=12`,
  `SCRIPTS=TWINS=compress:straight,crouch:straight`. Off is 3.6d's own rows (`<scratch>/36d/twins/`, archived as
  `response/runs/twins.tar.gz`).
- **The extra set** (`run.py --set extra`, Big seeds 1–3, deciding nothing): `release0.2|0.4|0.6:left|right`,
  `release0`, `none|compress|crouch:rev`, `none|compress|crouch:long`, `twin`.
- **The full reports** (§0.6).

### 0.4 The controls

Run before this commit (model only; `results/controls-model.md`, `tools/controls.ts`, `tools/dump.ts`):

| control | result |
| --- | --- |
| the switch-off identity: `scheduledDesign(·, his weights)` at the 408 knots (17 speeds × 4 depths × 6 rails), every field of every design as JSON, this branch against the base revision's `src` (`f1f535d8`, the same tool built from `git archive`) | **identical byte for byte**: 4 792 132 bytes, sha256 `8236a657…4f8e` both |
| the deep knots (0.30 and 0.45 m, 204 knots) with the switch against 3.6r's `picture` factory (`fadeF`), over Φ, Γ, C, K, L, Φe, Γe, Ce, Φᴺ and the predictor | max \|Δ\| = **0** |
| the shallow knots (0 and 0.195 m, 204 knots) with the switch against today's | max \|Δ\| = **0** |
| 3.6r's gate (`evalPoint`, the aim's check on) at the 8 deep points on the switch's designs against `gate-picture.json.gz` | 1664 numbers, max \|Δ\| = **0**; Compress 6, 7, 8 and the tuck 6, 7, 8 pass; Compress 9.5 and the tuck 9.5 fail check 5 only (the aim's feet torque 1.064 and 1.004 of the bound) |
| `npx tsc -b` | clean |
| the touched tests: `npx vitest run refitPicture measuredPicture stabilityGains` (3 files, 12 of 12, the gain lock 5 of 5 with its file untouched); `npx vitest run src/game/PhysicalMode.test.ts -t deepPicture` (1 of 1) | pass |
| the swing reader (`tools/swing.ts`) on 3.6d's twins | Compress 66 sets, Prony ζ **0.033**, f 2.56 Hz; Crouch 61, **0.060**, 2.73 Hz; tall 73, 0.057, 2.24 Hz: 3.6e's `q3-ltv-c.md` "fitting: the closed twins" rows exactly |
| the screening reader (`screen.py`) on 3.6j's off against itself | bench 47 (29 during / 18 after), release0 22, straight 2, hisway 19; 0 regressions over the 152 baseline rides it carries |

Run after this commit, before the screening: **the quick report** with no switch (`npm run report:stability`'s bundles,
`--mode quick --jobs 3`), which must be identical to `baseline-quick.json` (26 of 26); **the Canyon byte check**
(`m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, fresh state), which must give snapshots
`a367d938f15fa934`, state `9e5831f80e38abd9`. Before review: **the full report** with no switch (`--mode full`), 227 of
227 ride lines identical to `baseline-full.json`. Every probe and report process must print `deepPicture` back as asked
in its `built` row (the report refuses otherwise), and its predictor's weights with `picture: 'deep'` only when asked.

### 0.5 The pass lines (switch off is the control)

1. **Regressions:** at most 1 by the standing rule (`scripts/stability-report.ts`) in the full report at his address with
   the switch, each explained; tall and Snap rides count; `big:s2:w16:crouch:left` named as on the edge if it appears
   (the null floor). The screening's count (`screen.py`, over every ride it carries that the baseline has) is reported.
2. **Falls no worse** (balance falls by the report's cause rule, over the whole ride; `screen.py`): the bench's 80
   (`compress|crouch:left|right`, Big + the test wave) **≤ 47**; `release0:left|right` **≤ 22 of 36**;
   `compress|crouch:straight` **≤ 2 of 36**. His way is counted once: it is reported beside, with whether it is
   frame-identical to `compress` (`line4.py`). Falls before (tS < 1.0), during ([1.0, 2.0)) and after (≥ 2.0) the steer are
   reported apart.
3. **No slower turn, and no nudge**, in Compress and in Crouch, each: `course05` and `course10` paired with off over that
   stance's 40 bench rides, mean ≥ 0 each (`screen.py`); and 3.6j's `line4.py`, unchanged: on Big, the paired heading
   change toward the steer from tS 1.0 to 2.5 (rides standing at 2.5 in both) ≥ 0, and the paired largest change between
   tS 1.0 and 3.0 (rides standing at 3.0 in both) ≥ 0. Standing tall (`none:left|right`) is reported as the control.
4. **The swing dies out sooner:** the closed twins on straight rides (`tools/swing.ts`: 3.6e's sets, `pass90`, kick speed
   ≥ 4 m/s, Prony's dominant mode in 1.5–5 Hz of Ω over 1.5 s), the median Prony ζ **at least twice off's** in each of
   Compress (≥ 0.066) and Crouch (≥ 0.120).
5. **His ride** (port 5179, the coordinator serves it after review): the switch if it meets lines 1–4; if it meets lines
   1–3 but not 4, served labelled as not passing; otherwise nothing.

**The full reports** (`npm run report:stability`'s two bundles from this branch, `--mode full --jobs 4 --ride-bundle
<scratch>/36t/bin/probe.mjs --extra '&cueLater=on&plantFloor=6&deepPicture=on'`): with the switch **if the screening
meets lines 2 and 3** (line 4 is read from the twins either way; if it fails, the full report is labelled "meets 1–3 at
most"); otherwise none with the switch. Once with no switch (§0.4).

### 0.6 The readers (committed with this section, before any game run)

- `screen.py` — lines 2 and 3's first half; the screening's regressions; the tall and Snap falls; the peak yaw paired;
  3.6h's straight swing (beside).
- 3.6j's `turn-first/line4.py`, unchanged — line 3's second half, with his way's frame identity.
- `tools/swing.ts` — line 4.
- `steer.py` — reported: the board's slip through the water in the steer as 3.6q §0.9 reads it (tS 1.25–2.0, toward the
  steer, per-ride mean, median over rides; off from this probe's off rows if they run, else 3.6q's −0.69° / −0.53° /
  −0.67° for Compress / the tuck / tall, from the same β on the base rides of the same seeds, beside); the share of steer
  frames with the ankle at its range (`aSat`), the twist's raw command past 100 N·m, the feet's torque over the soles'
  moment, and the largest feet / bound.
- `extra.py` — reported: the held turn (`:long`) and the reversal (`:rev`), falls, standing at 3.0 s and the held turn's
  heading; with 3.6i's `turn-entry/release.py` for the release offsets.
- The report's own `measure` (`measure.sh`) labels every ride.

### 0.7 Predictions (before any game run; low confidence)

1. **The controls hold**: the quick report 26 of 26 identical, the byte check identical, every process printing the switch.
2. **Tall rides** (`none:*`) are frame-identical to off up to the first frame the held depth passes 0.195 m; Snap rides
   and his way differ (they go deep). Most tall rides identical throughout.
3. **Line 4** (the swing): Compress's Prony ζ rises from 0.033 to 0.05–0.12 and Crouch's from 0.060 to 0.07–0.15; R1's
   designs damp 3.6d's measured board (S0 +0.25 / +0.23), but the closed game has the rail and the load moving.
   P(line 4 holds in both) ≈ 0.4.
4. **Line 2:** the straight deep rides stay at 1–3 falls of 36 (P(≤ 2) ≈ 0.6); the bench at 40–55 of 80 (P(≤ 47) ≈ 0.45);
   `release0` 18–26 (P(≤ 22) ≈ 0.5). The falls after the steer drop more than the falls during it (the swing that carries
   him on is less lively), the falls during the steer rise or stay (the first wrong-way swing is up to 0.9° further on the
   model).
5. **Line 3:** the turns are faster at +0.5 s in both stances (the model's +0.3 to +0.8° of lean at +0.5 s), and
   `course10` within ±3°; line4.py's heading at +2.5 s ≥ 0 in Compress, Crouch at risk. P(line 3 in both stances) ≈ 0.4.
6. **Line 1:** 2–10 regressions in the full report if it runs, mostly deep rides whose lowest reserve moves by more than
   0.10 either way; P(≤ 1) ≈ 0.15.
7. **The steer's quantities:** the game's slip stays about −0.5 to −0.8° (the board, not the aim, sets it); the ankle at
   its range on 10–20 % of the steer's frames as off; the feet over their bound on a few percent of the steer's frames in
   both off and on.
8. **Overall:** P(lines 1–4 all hold) ≈ 0.07; P(served labelled, lines 1–3 but not 4) ≈ 0.08.

### 0.8 Guards and amendments

Usage at each milestone; at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Later changes to §0 go
in only as dated amendments that fix a bug, each committed before the numbers it governs are read. Decisions that are
Vicente's (scope, a bound, realism) stop the round at a clean commit.

### 0.9 The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| 00:57–01:07 | the brief, `CLAUDE.md`, 3.6r's README and tools, 3.6j's, 3.6i's, 3.6p's, 3.6d's and 3.6e's readers read; `src` built; the model controls and the readers on saved off rows run | — |
| **01:08:34** | **the pre-registration** (§0.1–§0.8), before any game run | `959c7a77` |
| 01:08–01:24 | the quick report with no switch (`--jobs 3`, 01:08:58–01:23:46) and the Canyon byte check (01:11:26–01:16:32) | — |
| 01:23–01:43 | the screening with the switch (Big seeds 1–3, 1029–1127 s each; the test wave's eight, 92–112 s each) | — |
| 01:44 | the screening read | `7495900d` (01:45:12) |
| 01:43–02:25 | the twins with the switch (1949–2488 s a seed); this probe with no switch on Big 1–3 (01:43–02:36) | — |
| 02:26 | line 4 read | `a9a1cd76` (02:26:03) |
| 02:25–03:10 | the full report with no switch (`--jobs 3`) | — |
| 02:36–03:26 | the extra set with the switch (seeds 1 and 2 in turn by `run.py --own 1`; seed 3 by hand from 03:11) | — |
| 02:37 | the steer's quantities with this probe's off | `a3d5c601` (02:37:35) |

## 1. The answer

**The switch meets lines 2 and 4 and misses line 3 in Compress by hundredths of a degree, so by the registered rule it is
not served and gets no full report with the switch.**

- **Line 4, the swing, holds by far:** on straight rides the closed twins' swing is damped 7.7 times as much in Compress
  (Prony ζ 0.253 against 0.033) and 4.3 times in Crouch (0.258 against 0.060). It is the first change on this track to
  do what 3.6r's models said in the game: 3.6d's measured board predicted +0.25 / +0.23.
- **Line 2 holds:** the bench falls 38 of 80 against 47; the steer's own falls drop from 29 to 8, but the falls after the
  steer rise from 18 to 30, most of them in the half second after the stick centres. `release0` 22 of 36 (as off) and the
  straight deep rides 2 of 36 (as off).
- **Line 3 fails in Compress by a hair and holds in Crouch:** Compress's course at +0.5 s is −0.11° on 31 rides paired
  (17 up, 14 down) and its largest heading to +3.0 s −0.02° on 11; every other mean is positive (Compress +2.91° at
  +1.0 s, +2.63° at +2.5 s; Crouch +0.63°, +1.99°, +6.48°, +5.26°).
- **The screening counts 16 regressions** by the standing rule over the 152 baseline rides it carries, every one at or
  after the release (§2.3), so line 1 would very likely fail too.

## 2. The screening (Big seeds 1–3 + the test wave's eight; his address; off = 3.6j's off rows)

*Input: `&cueLater=on&plantFloor=6&deepPicture=on` at his address; Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3,
`PERIODS=12`; the stick at full lock from tS 1.0 s for 1.0 s; balance falls by the report's cause rule; times tS, s
after the first standing frame; courses from the board's ground velocity, toward the steer. `results/screen.md`,
`results/line4.md`.*

### 2.1 Line 2: falls

| configuration | bench of 80 (before / during / after) | release0 of 36 | straight deep of 36 | his way of 36 (beside) | tall of 36 | Snap of 36 |
| --- | --- | --- | --- | --- | --- | --- |
| **line** | **≤ 47** | **≤ 22** | **≤ 2** | | | |
| off | 47 (0 / 29 / 18) | 22 (0 / 15 / 7) | 2 (0 / 0 / 2) | 19 (0 / 12 / 7) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) |
| `deepPicture=on` | **38** (0 / 8 / 30) | **22** (0 / 15 / 7) | **2** (0 / 0 / 2) | 12 (0 / 2 / 10) | 16 (0 / 1 / 15) | 22 (0 / 7 / 15) |

- **Where the bench's falls went** (paired, the same 80 rides): of off's 29 falls during the steer, 7 still fall during
  it, **15 fall after it** (a median 0.53 s later) and 7 now last; of off's 18 falls after it, 12 still fall after, 1
  during and 5 now last; of the 9 rides that lasted, 4 still last, 3 fall after the steer and 2 fall in whitewater; the 24
  wave falls are unchanged. Rides that last: 16 against 9. The falls after the steer come at tS 2.03–4.88 s, 13 of the 30
  before tS 2.5.
- His way is frame-identical to Compress on 28 of 36 rides (headings), so it is counted once (with the bench).
- `release0:left|right` changed on every ride (0 of 36 identical) but falls the same 22.

### 2.2 Line 3: the turn's pace and the nudge

| stance | course +0.5 s, paired mean (n; up / down) | course +1.0 s (n; up / down) | heading +1.0 → +2.5 s: off / on / paired (n) | largest +1.0…+3.0 s: off / on / paired (n) | line 3 |
| --- | --- | --- | --- | --- | --- |
| Compress | **−0.11°** (31; 17 / 14) | +2.91° (18; 16 / 2) | 24.37 / 27.00 / +2.63° (14) | 33.05 / 33.03 / **−0.02°** (11) | **fails** |
| Crouch | +0.63° (36; 20 / 16) | +1.99° (16; 10 / 6) | 22.86 / 29.34 / +6.48° (9) | 24.62 / 29.88 / +5.26° (7) | holds |
| standing tall (control) | +0.00° (30) | −0.06° (25; 5 / 16) | 37.21 / 38.48 / +1.27° (20) | 48.50 / 49.15 / +0.65° (18) | (holds) |
| the 80 pooled (beside) | +0.29° (67) | +2.48° (34) | | | |

- `course10` is only read on rides standing at +2.0 s; 12 Compress and 10 Crouch rides have it only with the switch
  (they fell during the steer in off), so its pairs are the survivors of both.
- The peak yaw rate over +1.0 to +3.0 s is 6.3 deg/s lower, paired over the 80.

### 2.3 The screening's regressions (the standing rule against `baseline-full.json`; 16 of the 152 baseline rides carried)

Every one comes at or after the stick centres (tS ≥ 2.0 s); none is in the steer itself.

| ride | off | on | why |
| --- | --- | --- | --- |
| `big:s1:w11:crouch:left`, `big:s1:w11:compress:right`, `big:s2:w6:crouch:right` | lasted | balance falls at 2.93, 4.22, 4.43 s | lasted, now falls after the steer |
| `big:s3:w6:none:left` (tall) | lasted | balance fall 4.12 s | lasted, now falls (the tall rider deepens past 0.195 m in the turn, §2.4) |
| `big:s3:w3:crouch:left`, `big:s3:w3:compress:left` | lasted | whitewater falls 4.38, 3.58 s | lasted, now falls in whitewater |
| `big:s1:w6:compress:right`, `big:s1:w9:none:right` (tall) | balance 4.65, 3.48 s | 4.00, 3.13 s | 0.65 and 0.35 s sooner |
| `big:s1:w9:snap:right`, `big:s2:w15:snap:right`, `big:s3:w6:snap:left`, `big:s3:w9:snap:left` | balance 2.95, 2.98, 2.37, 3.68 s | 2.23, 2.02, 2.08, 2.75 s | 0.29–0.96 s sooner (Snap goes deep from tS 0.53 s) |
| `big:s2:w6:compress:right` | lasted, lowest 0.265 | lasted, lowest 0.123 | the lowest reserve 0.14 lower |
| `big:s1:w8:snap:right`, `big:s2:w12:crouch:left`, `big:s2:w16:crouch:left` | wave falls; lowest 0.112, 0.128, 0.160 | wave falls; lowest 0.000, 0.002, 0.049 | the lowest reserve 0.11–0.13 lower before a wave fall; `big:s2:w16:crouch:left` is the named null-floor edge |

Reported beside: 7 bench rides raise their lowest reserve by more than 0.10 and 5 lower it (paired mean +0.011 over 80).

### 2.4 Standing tall and Snap are not untouched

The switch changes only the 0.30 and 0.45 m knots, but the controller blends between the 0.195 and 0.30 m knots by the
held depth, and the rider deepens in the turn. **On 22 of 36 tall steer rides the depth passes 0.195 m in the steer**
(the yaw depth 0.20–0.21 m at the first differing frame, tS 1.65–1.78 s), and from there the ride differs; 14 are
frame-identical throughout. Snap rides go deep from tS 0.53 s and differ on all 36. Tall rides fall 16 against 15.

## 3. Line 4: the swing (`results/swing.md`)

*Input: 3.6d's twin probe with the switch, Big seeds 1–3, `PERIODS=12`, `compress:straight` and `crouch:straight`,
each with its 50 twins (kicks at tS 1.0, 1.5, 2.0, 2.5 s on the ankle and the twist, ±1, +2; closed and open). Read:
the closed sets that pass at 1.5 s with the kick speed ≥ 4 m/s; Prony's dominant mode in 1.5–5 Hz of Ω (the board's
world yaw rate) over m = 1…90 ticks; medians. Off: 3.6d's own rows (reproduced exactly, §0.4).*

| stance | off: sets, Prony ζ, f | on: sets, Prony ζ, f | ratio | line (≥ 2×) |
| --- | --- | --- | --- | --- |
| Compress | 66, 0.033, 2.56 Hz | 81, **0.253**, 2.62 Hz | **7.7** | holds |
| Crouch | 61, 0.060, 2.73 Hz | 60, **0.258**, 2.33 Hz | **4.3** | holds |

The kick speeds' medians are 9.86 and 9.82 m/s on (9.30 and 9.37 off). Beside, 3.6h's measure on the screening's own
straight rides (the board's yaw rate about its 15-frame mean, tS 0.5–3.0 s, paired with off): 0.31 of off's in Compress
(13 rides) and 0.43 in Crouch (13).

## 4. Reported in the steer (`results/steer.md`)

*Input: the screening's steer rides on Big seeds 1–3 (`none|compress|crouch:left|right`), this probe's `o` rows while
attached; off is this probe with no switch (§5). The slip: per ride the mean over tS 1.25–2.0 s of β toward the steer
(−β × the sign of the lean asked; β the board's velocity through the water against the rider's heading), the median over
rides [5–95 %]. The rest over the steer's frames, tS 1.0–2.0 s.*

| stance | slip toward the steer: off / on | ankle at its range: off / on | twist raw > 100 N·m: off / on | feet over their bound: off / on | largest feet / bound, median: off / on |
| --- | --- | --- | --- | --- | --- |
| standing tall | −0.73° / −0.74° | 4.5 / 4.3 % | 7.3 / 7.3 % | 4.2 / 4.1 % | 1.00 / 1.00 |
| Compress | −0.78° [−1.98, +2.15] / −0.71° [−2.16, +1.32] | 13.5 / **3.9 %** | 6.9 / **2.4 %** | 5.0 / **1.6 %** | 2.05 / **0.74** |
| Crouch | −0.60° [−1.41, +2.25] / −0.70° [−1.91, +2.01] | 14.6 / 11.0 % | 3.7 / 3.4 % | 7.7 / 5.6 % | 5.90 / **0.87** |

- **The board's slip does not change** (3.6q measured −0.69 / −0.53 / −0.67° on the twin probe's base rides of the same
  seeds): the board, not the aim, sets it, though the aim at the cap asks −1.7 to −3.6° on the model.
- **The deep balance works its limits far less in the steer**: the ankle at its range a third as often in Compress, the
  twist's raw command past its clamp a third as often, the feet over the soles' moment a third as often; the median
  ride's worst feet torque falls from 2.05 to 0.74 of the bound in Compress and from 5.90 to 0.87 in Crouch.
- The model's check 5 said the aim at 9.5 m/s needs 1.06 / 1.00 of the feet's bound; in the game the steer's medians stay
  below 1.

## 5. Controls run after the pre-registration

- **The quick report with no switch** (`--mode quick --jobs 3`, 01:08:58–01:23:46 UTC, 14.8 min): exit 0, 0 regressions,
  **26 of 26 ride lines identical to `baseline-quick.json`** (`results/report-quick-off.md`).
- **The Canyon byte check** (01:11:26–01:16:32 UTC): snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`,
  **identical** (`results/byte-check.txt`).
- **This probe with no switch against 3.6j's off rows** (Big seeds 1–3, the screen set): every line identical in every
  shared field but the control row's wall-clock `spinUp`; 252 of 252 ride lines identical (`results/probe-off-identity.md`).
  So 3.6j's off rows are this build's off.
- **Every process printed the switch back**: `"deepPicture":{"asked":"on","built":"on"}` in every screening, twin and
  extra process, and the predictor's weights `"picture":"deep"`; none with no switch carries it.

## 6. The full reports

- **With the switch: none.** §0.5 runs one if the screening meets lines 2 and 3; it meets 2 and misses 3 (Compress), so
  line 1 is not read from a full report, and the screening's 16 regressions (§2.3) stand in for it, labelled.
- **With no switch** (this branch's bundles, `--mode full --jobs 3`, 02:25:40–03:10:24 UTC, 44.7 min): exit 0,
  0 regressions; **227 of 227 ride lines identical to `baseline-full.json`** and its 26 test-wave lines identical to
  `baseline-quick.json`'s 26, in every field (3.6m's `same.py`; `results/report-full-off.md`). No regression to explain.

## 7. Reported beside: the extra set (`results/extra.md`)

*Input: Big seeds 1–3, his address with the switch (`run.py --set extra`; seed 3 started by hand with `run.py`'s own
environment at 03:11 UTC, once the full report had freed the slots, after the runner was stopped); off is 3.6j's off
rows; balance falls by the report's cause rule; headings from the probe's `o` rows (`hdg`), toward the steer.*

| drive | off: balance falls of 18 (standing at tS 3.0) | on | the held turn's heading tS 1.0 → 3.0, paired (n) |
| --- | --- | --- | --- |
| standing tall, held turn (`none:long`, +1 for 2 s) | 9 (7) | 9 (7) | −1.25° (7) |
| Compress, held turn | 11 (4) | 9 (7) | −6.05° (2) |
| Crouch, held turn | 11 (4) | 11 (2) | +7.77° (2) |
| standing tall, reversal (`none:rev`) | 8 (9) | 8 (10) | |
| Compress, reversal | 11 (6) | 10 (9) | |
| Crouch, reversal | 10 (5) | 10 (4) | |
| `release0` (the let-go, no steer) | 2 (12) | 1 (13) | |

The release offsets (3.6i's `release.py`; balance falls before +2.0 s / over the ride, of 36; the course paired with off):

| let go of Compress before the steer by | off | on | course +0.5 / +1.0 s, paired |
| --- | --- | --- | --- |
| 0.2 s | 6 / 18 | 3 / 16 | +0.65° (28) / −0.09° (19) |
| 0.4 s | 3 / 15 | 3 / 15 | +0.06° (32) / −0.02° (23) |
| 0.6 s | 3 / 18 | 3 / 18 | +0.00° (32) / −0.01° (23) |

The held turn's pairs are few (2–7 rides standing at 3.0 s in both), so its heading is reported, not read.

## 8. My predictions (§0.7) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold | **right**: quick 26 of 26, the byte check, every print-back, this probe's off identical to 3.6j's |
| 2 | tall rides frame-identical until the depth passes 0.195 m; most identical throughout; Snap and his way differ | **half right**: identical until the depth passes 0.195 m, but that happens in the steer on 22 of 36 tall rides (14 identical throughout); Snap and his way differ, as said |
| 3 | the swing's Prony ζ 0.05–0.12 Compress, 0.07–0.15 Crouch; P(line 4) ≈ 0.4 | **wrong, too low**: 0.253 and 0.258, as 3.6d's measured board (S0 +0.25 / +0.23) said; line 4 holds |
| 4 | straight 1–3 falls; bench 40–55; `release0` 18–26; the falls after the steer drop more than during | straight 2 and `release0` 22 **right**; bench 38, **just under the range**; **wrong way round on where**: the falls during the steer drop (29 → 8) and those after it rise (18 → 30) |
| 5 | faster at +0.5 s in both stances; `course10` within ±3°; line4.py's Compress holds, Crouch at risk; P(line 3) ≈ 0.4 | **wrong on Compress at +0.5 s** (−0.11°) and its largest heading (−0.02°); Crouch holds everything; `course10` +2.9° / +2.0°; line 3 fails |
| 6 | 2–10 regressions in a full report; P(line 1) ≈ 0.15 | no full report with the switch; the screening counts 16 |
| 7 | the slip −0.5 to −0.8°; the ankle at its range 10–20 % as off; the feet over the bound a few % in both | slip **right** (−0.71° / −0.70°); **wrong on the limits**: in Compress the ankle at its range 13.5 → 3.9 %, the feet 5.0 → 1.6 % |
| 8 | P(1–4 all) ≈ 0.07; P(served labelled) ≈ 0.08 | neither: line 3 fails, so nothing is served by the rule |

## 9. For Vicente

You said the turn in Compress and Crouch is too slow and the balance isn't built right. This round put the board picture
that best matches how your board really answers on a straight line into the balance, for Compress and Crouch only, and
rode it on the bots.

- **The wobble riding straight in Compress and Crouch nearly goes away.** After a small nudge the board's swing dies
  four to eight times faster than in the game you ride now.
- **Fewer falls in the turn itself:** of the bots' 80 deep turns, 8 fall during the turn instead of 29, and 16 ride to
  the end instead of 9. But more of them fall just after you let go of the stick: 30 instead of 18.
- **The turn is about as fast:** Crouch turns a bit further; Compress is the same within a few hundredths of a degree at
  half a second, which is just under the line we set, so by our rule this version isn't served for you to ride.
- **It also works the feet much less in the turn**: the ankles hit their limit about a third as often in Compress.
- **Standing tall is changed a little too**, because the body sinks a bit in a turn and passes into the deep picture.
- **Nothing changed in your game.** The switch is off by default. Whether to ride it anyway is the coordinator's call.

## 10. Findings for the coordinator

1. **The validated picture is the first `src` change that damps the game's straight swing as the model said:** Prony ζ
   0.253 / 0.258 against 0.033 / 0.060 on the closed twins, matching 3.6r's S0 prediction (+0.248 / +0.232) to within
   0.03. 3.6h's measure on the screening's own straight rides agrees (0.31 / 0.43 of off's amplitude).
2. **The falls move from the steer to its release.** The steer's falls drop 29 → 8, the release's rise 18 → 30, a
   median 0.53 s later for the 15 that moved; 13 of the 30 come in tS 2.0–2.5 s. This is 3.6p's finding again: the body
   is carried on when the stick centres. The release's lean return is untouched by this switch, and at the release the
   rail falls back from the cap, so the controller blends back from today's picture (the 15° knot) to R1 (the 0° knot) at
   the moment the body is furthest in.
3. **Line 3 misses by −0.11° (course at +0.5 s, Compress, 31 pairs, 17 up / 14 down) and −0.02° (the largest heading to
   +3.0 s, 11 pairs).** Both are well inside the spread of the pairs; every other line-3 number is positive, by +0.6 to
   +6.5°. The line as registered is the line.
4. **The switch is not deep-only in the game:** the rider's held depth passes 0.195 m in the steer standing tall on 22 of
   36 rides, so the 0.195–0.30 m blend reaches the deep picture there; 2 of the 16 screening regressions are tall rides
   (5 are Snap's, which goes deep). A version limited to depths ≥ 0.30 m in the blend would be a new registration.
5. **The steer's limits are worked far less** (ankle at range, twist clamp, feet over the soles' moment: about a third as
   often in Compress), and the board's slip is unchanged (−0.71° against −0.78°).
6. **The 16 screening regressions** are all at or after the release (§2.3); 6 are rides that lasted and now fall, 6 fall
   sooner (4 Snap, 1 tall, 1 Compress), 4 are reserve drops (3 before wave falls).

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

- **The chain, the design step:** add the switch `?deepPicture=on` (off by default): `scheduledDesign` with
  `DesignWeights.picture: 'deep'` builds the 0.30 and 0.45 m knots on 3.6n's R1 fading to today's by the 12° cap
  (`src/physics/refitPicture.ts` `deepPictureMultipliers`, through `predictiveBalance.multipliedPlantAt`, the body of
  3.6m's `measuredPlantAt` factored out unchanged); the 0 and 0.195 m knots stay today's. Name the new file and function.
- **The measured problems:** add that with the deep picture the closed twins' swing on straight rides is damped 0.253
  (Compress) and 0.258 (Crouch) against today's 0.033 / 0.060 (Big seeds 1–3), and that the falls move from the steer
  (29 → 8 of 80) to just after it (18 → 30).
- **The options:** add "3.6t, the validated picture in the deep stances, in the game — meets lines 2 and 4, misses
  line 3 in Compress by −0.11° at +0.5 s and −0.02° at its largest heading; 16 screening regressions, all at or after
  the release; not served".
- **The "Updated" line:** add 3.6t's result with this branch's head.

No number the page quotes for the shipped game changes (the switch is off; the quick report and this probe's off are
identical to the baselines).

## 11. What I could not settle

- **Line 1 from a full report with the switch**, which the rule did not run; the screening's 16 stand in for it.
- **Whether the falls after the release come from the blend back to R1 at the release** (finding 2) or from the body
  being carried in, as 3.6p found with the shipped picture; a diagnostic of the release's frames would separate them.
- **Whether Compress's −0.11° at +0.5 s is a real slowing.** 31 pairs, 17 up and 14 down; the round's line resolves
  hundredths of a degree that the rides' spread does not.

## 12. Where everything is

- **The switch:** `src/physics/refitPicture.ts` (+ test), `src/physics/predictiveBalance.ts` (`multipliedPlantAt`,
  `scheduledDesign`, `DesignWeights.picture`), `AttachedRider.ts`, `RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `PhysicalMode.ts` (+ test), `main.ts`, `scripts/stability-ride.ts`.
- **This folder:** `probe.ts`, `twin-probe.ts`, `run.py`, `measure.sh`, `screen.py`, `steer.py`, `extra.py`,
  `tools/` (`controls.ts`, `dump.ts`, `swing.ts`), `results/`, `runs/scr-deep-rides.tar.gz` (the screening's ride lines).
- **Raw rows:** `<scratch>/36t/` (`scr/deep`, `scr/off`, `twins/deep`, `ext/deep`, `quick`, `full`, `byte`, `bin`
  with `sha1.txt`).

## 13. The coordinator's review

*Claude coordinator (Opus 5.5), surfer track, 2026-11-29, 03:37 UTC. Checked with my own code, sharing nothing with the builder's readers:*
- *`<scratch>/review36t/lines36t.py` (output `lines36t.out`), on my own `--reuse` measurement of the screening rows (`<scratch>/review36t/m/`, my build of `stability-report.ts`, unchanged from `a1f22e33` to `09b264be`);*
- *my twin reader from the 3.6d review (`<scratch>/review36t/twins_mine_t.py`), which fits a damped sinusoid to the closed twins' Ω.*

**The verdict stands.** The switch fails line 3 in Compress as registered, so it is not served. Line 1 was not read from a full report. The screening's 16 regressions, which I reproduce, would fail his line 1: no more regressions than the null-change floor of one ride (his choice, 2026-11-27).

### 13.1 What I checked

1. **The labels.** My measurement of the screening equals the builder's, 260 of 260 rides. This probe's own off run on Big equals my measurement of 3.6j's off rows byte for byte.
2. **Line 2,** off against on:

   | | off | on |
   | --- | --- | --- |
   | bench of 80 (before / during / after) | 47 (0 / 29 / 18) | 38 (0 / 8 / 30) |
   | `release0` | 22 | 22 |
   | straight deep | 2 | 2 |
   | his way | 19 | 12 |
   | standing tall | 15 | 16 |
   | Snap | 22 | 22 |
   | bench rides lasting | 9 | 16 |

   The paired moves reproduce:
   - 15 falls in the steer now fall after it, a median 0.53 s later;
   - 7 steer falls now last;
   - 5 of off's late falls now last;
   - 3 rides that lasted now fall after the steer, and 2 now fall in whitewater.
3. **Line 3:**

   | | course at +0.5 s | course at +1.0 s |
   | --- | --- | --- |
   | Compress | −0.114° (31 pairs; 17 up, 14 down) | +2.909° (18) |
   | Crouch | +0.629° (36) | +1.994° (16) |

   `line4.py`'s cells are the builder's.
4. **Regressions:**
   - against the baseline, over the 152 baseline rides the screening carries: 16 rides (18 lines), and 44 improvements;
   - against off, over all 260 rides: 24 rides and 74 improvements. The extra rides are `release0` and his way.
5. **Line 4, by my own reader** (a damped sinusoid on Ω over 1/30–0.8 s):

   | | off | on |
   | --- | --- | --- |
   | Compress: ζ (sets) | −0.034 (68) | +0.138 (83) |
   | Compress: swing kept two periods after the kick | 0.86 | 0.12 |
   | the tuck: ζ (sets) | +0.002 (61) | +0.160 (60) |
   | the tuck: swing kept two periods after the kick | 0.58 | 0.11 |

   - The builder's Prony reader gives 0.033 → 0.253 and 0.060 → 0.258.
   - The two estimators differ, but they give the same answer: the swing dies far sooner.
   - My fit puts the frequency at 1.75–1.77 Hz, where Prony keeps 2.3–2.6 Hz. With this much damping one mode's frequency is poorly fixed, so I quote neither.
6. **The code** (`git diff f1f535d8 09b264be -- src`) is as §0.1 says:
   - `deepPictureMultipliers` returns nothing shallower than 0.30 m;
   - at f = 1 every multiplier is 1, which `multipliedPlantAt` turns into the shipped plant;
   - online, `main.ts` pins it off;
   - the gain lock's file is untouched.

### 13.2 Corrections

1. **Line 3's miss is the size of the noise.**
   - Compress's −0.11° at +0.5 s has a standard error of 1.14° (31 pairs, sd 6.3°): it is a tenth of one standard error.
   - It is no evidence of a slower turn. But the line as registered is the line, so the verdict stands.
2. **Finding 2's cause is not supported.**
   - The design's rail (`sRail`, the schedule's rail) follows the lean asked, not the board's rail.
     - It sits at the 12° cap from about tS 1.2 until the ask eases.
     - It then falls to 0 at about tS 2.5–2.8, while the board is still on its rail.
   - **At the cap the deep design is mostly today's.** 12° lies between two knots: the 10° knot keeps 1/6 of R1's departure, and the 15° knot is today's. So in the steer, and for half a second after it, the deep balance is about 90 % today's.
   - **13 of the 22 Big falls after the steer come while the design's rail is still at the cap.** 9 of those 13 are off's falls in the steer, now 0.03–0.25 s after tS 2.0.
   - **The late falls are not new.** With the stick centred and R1's design in use, they number 9 against off's 8 on Big. Both are of one kind: the board capsizes onto its rail, at 55–102° at the fall.
   - So the falls "after the steer" are mostly the steer's falls coming a little later, not a new failure at the release.
3. **Where the gain comes from.** The deep balance differs from today's mostly while riding straight. The board then enters the steer calm instead of swinging, and fewer rides fall in it. The turn itself runs on about today's design, which is why line 3 barely moves.

### 13.3 The findings I endorse

- **The validated picture works in the game where it was validated: riding straight.** It is the first prediction from the measured board on this track that the game confirms (3.6d's S0: +0.25 / +0.23).
- **Fewer falls in the deep turns:** 38 of 80 against 47, and 16 rides to the end against 9.
- **The feet and the ankle are worked about a third as much in Compress.**
- **The turn is no faster at the start.** It is further round by tS 2.5 on rides standing in both: +2.6° in Compress and +6.5° in Crouch.

### 13.4 What it means for the plan

- **His line 1 has not been met by any change of this size.** Calming the straight ride changes every deep ride from the stand: 16 rides worse, 44 better. Since 3.6h, every arm that changed the deep rides' paths has had 13 or more regressions, against a null-change floor of one ride.
- That line is his. The coordinator puts it to him, with this switch as the closest so far.
- **Meanwhile 3.6u builds the turn on this calm entry,** with the aim's slip at the share the board really makes (3.6s's review, §11.2).

— Claude coordinator (Opus 5.5)
