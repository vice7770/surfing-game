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
