# 3.8h: the slow end after the turn (a measurement)

*Builder: Claude Opus 5.5, high effort, 2026-12-02, 06:48 – 07:51 UTC (times below are UTC; the runs `bl` and `b1` 07:01–07:18, the diagnostic 07:30–07:47, the quick report 07:30–07:51). Branch `claude/after-turn`,
from the brief `ddab4c43` (on `claude/edge-ahead` `46c2e0c7`). Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`99d67d92`,
pushed at 07:08 before any of this round's rows was read; addendum 1 `9514542b`, 07:30, before the diagnostic's run).*

**The answer, in eight lines.**
- **After a 2 s turn the board is not climbing.** It ends the turn at the foot of the wave, heading along it (95° from the
  fall line, on a face of about 2°). The slope gives nothing, and the wave comes on (§3).
- **The speed goes in the first half second after the release:** 3.1 m/s, against 0.6 on the rides that keep it. In the
  budget **the water on the rider's body takes 40 %** (the low body dips in as it leans), **the hull's pressure 31 %**, the
  rider's motion on the board 19 % and the hull's friction 8 % (§3.2). Kept dry, the board keeps only 0.5 m/s of the
  body's share; the rest moves into the body's own motion on the board (§7).
- **The deep body takes that water drag, standing tall does not.** It grows with the lean: about 30 N along the track at
  30–40° of bank, 100 N at 50–60°; tall about nothing at any lean (§3.3).
- **What tips him over below 4 m/s is the lean he still carries.** The board drops below 4 m/s only 0.38 s before the fall
  (median). Then the body still leans 19° into the turn, 10° more than the board's turn holds. The turn then dies (36 → 0
  deg/s), and board and body roll over together into the turn (11 of 13) (§4).
- **The lean at the slow entry decides it.** Of the rides that go below 4 m/s with at least 1 s left, those entering at
  under 5° of bank fall 2 times in 10, at 20° or more 7 in 7 (§4.4, §5).
- **The ankle's command is at its bound on 40 % of those frames (65 % on the median ride), and the balance's picture does
  not see the roll-over coming:** 0.25 s ahead it puts the board 13° less far over than it goes (0.3° at 6–9 m/s) (§4.2,
  §4.5).
- **The bench's 2 s script is a cause through the heading and the lean it leaves.** On the same waves, the deep turns fall
  after the release 20 times in 32 on the 2 s turn and 2 times on the 1 s turn. The slow-end turns end the stick at H 54° and
  run on to 83° within half a second (§6). His own recorded turn is about this long, so it is not a bench artefact.
- **Keeping the standing body dry does not keep him up** (a diagnostic, never served). All 13 slow-end rides still fall (5 now
  before the board gets below 4 m/s), the deep falls after the release go 21 → 19 and tall 11 → 11, and the turn is
  unchanged. The board keeps only 0.5 m/s more at REL + 0.5 s. The water on the body is real, but the lean tips him over
  (§7).

## 1. The question

After a 2 s turn, where does the board's speed go? Once it is below about 4 m/s, what tips the rider over? For each part,
is it the balance's doing, the board and the water's, or the bench script's route? (`BRIEF.md`.)

## 2. What was read and what was run

### 2.1 Read

- The brief's list: the handoff's rules 2, 5, 8, 9 and 10 and its traps; 3.8g's README (§2, §4–§6, §16) and the
  coordinator's readers `rel_long.py`, `speed_long.py`, `slow_seq.py`; 3.8f's README (§1, §5, §6, §14); 3.6p's README §1;
  the consult log's slow-end history (the planing latch, 3.5v, 3.5w's taper, 3.6a part 2, the 3.8f review).
- The code: `AttachedRider` (`planingStep`, `prepareBank` and the lean cap, the balance's tick call, `waterForces` and the
  reaching hand), `predictiveBalance` (`tick`, `predicted`, `ahead`, `keepDesign`), `BoardBody` (`forces`, the ledgers),
  `hullForces` (`patchForce`: buoyancy normal to the local surface), `SurfWater`'s sample, `waveFrame`, the report's cause
  rule (`stability-report.ts` `measure`: whitewater only when the hull's froth passes 0.1 body weights).
- Existing rows (read only): 3.8d's `braced-long` (the 2 s turn) and 3.8a's `fix-braced` (the 1 s turn), first with
  `tools/first.py`, `tools/timeline.py`, `tools/release.py`, `tools/slow.py` and `explore/hbins.py`.

### 2.2 Run (registered first, `REGISTRATION.md` §1 and §5)

*Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, all ten scripts (tall, Compress, Crouch, each left, right and straight,
and the twin), his address with the braced legs
(`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`).
The stance from tS 0.2, the full stick ±1 from tS 1.0. Labels by the report's own cause rule
(`stability-report.mjs --mode full --only big --reuse`).*

| run | stick | bundle | purpose |
| --- | --- | --- | --- |
| `bl` | 2.0 s, `HOLD=6` (the release REL at tS 3.0) | `turn-probe.ts` at `99d67d92` (src `ddab4c43`) | A and B on the 2 s turn |
| `b1` | 1.0 s, `HOLD=5` (REL at tS 2.0) | the same | C: the 1 s turn on the same waves |
| `dry` | as `bl`, `KNOBS=bodyWater=0` | `turn-probe.ts` with the src at `9514542b` | D-dry (addendum 1): the water off the standing body |
| `bl-new` | as `bl`, seed 1 | the same as `dry` | the new bundle's control |

**The probe** (`turn-probe.ts`, 3.8g's `ahead-probe.ts` plus two read-only additions; its header lists every column):
1. **a `b` row** after each `w` row on standing frames: the wave frame the drive already measures (`WaveFrameGauge`: metres
   ahead of the crest, the height on the face, the crest's speed, the board's speed shoreward), the board's and the
   rider's velocities, the water's flow and slope at the board, the board's axes, the masses, and the step's mean water
   forces on the board by part (`BoardBody.forces`) and the water's force on the rider's body;
2. **a read of the balance's tick** (a wrapper that calls the original with its own arguments, then reads): the speed,
   lean and twist asked, the clamps, the raw and sent commands, the predicted state, and the balance's own loop run forward
   from it (`ahead`) at 0.10, 0.15, 0.20 and 0.25 s.

### 2.3 Controls

| control | result |
| --- | --- |
| `bl` against 3.8d's `braced-long`, f, o and w rows in order on every field the reference prints (`tools/samerows.py`) | **103,965 of 103,965** (`out/samerows-bl.out`) |
| `b1` against 3.8a's `fix-braced` | **106,189 of 106,189** (`out/samerows-b1.out`) |
| The labels (`rides.jsonl`), ride for ride, every field (`tools/samelabels.py`) | 162 of 162 on each (`out/samelabels-*.out`) |
| The budget's closure: the pair's momentum change M ΔV/Δt against the forces booked and M g, per frame (`tools/budget.py`) | \|R\| / M g median 0.0008, q90 0.005 on `bl` (0.0008, 0.002 on `b1`); above 0.05 on 1.6 % of `bl`'s steps (0.9 % on `b1`), 71 % (82 %) of them within 0.2 s of a fall. Along the track the residual is +0.02 m/s on the windows read (§3) |
| The src change (addendum 1: the `bodyWater` knob, identity by default, read by no address) | the switch-off quick report from `9514542b`'s bundles (`--mode quick --jobs 2`, 07:30–07:51 UTC, 20.5 min): the report's "Exit 0", 0 regressions, **26 of 26 ride lines identical to `baseline-quick.json`** in every field (`tools/samequick.py`, `out/same-quick-off.out`); `tsc -b` clean; by path `bodyWater` 3 / 3, the gain lock 5 / 5, `lowerStance` 4 / 4, `ankleLever` 6 / 6, `edgeAhead` 5 / 5 (`out/vitest.out`); the new bundle at identity = `bl` (§7.1); the baselines and the gain lock's files unchanged |

## 3. A: where the speed goes

*The 2 s turn (`bl`), the turns up at the release (tS 3.0). The board's speed through the water: vS (the `o` row, along the
heading, the lean cap's speed) and vW (the `f` row, level |v − flow|, the planing latch's). Groups (`tools/split.py`):
**S, the slow end**, the turns that go below vS 4 m/s after the release and then fall by balance (13: 12 deep, 1 tall);
**K, keeping**, vS ≥ 6 m/s on every frame to REL + 1.5 (15: 9 deep, 6 tall); W, slowing then another cause (whitewater,
wave; 8); N, the rest (11). Headings and slopes in the world frame; H the heading change toward the steer since tS 1.0.*

### 3.1 Where the board is when the stick comes back (`tools/budget.py`, `explore/groups.py`, `out/groups.out`)

| group | n | H at REL → +0.5 s (run-on) | vS at REL | board's roll at REL | face under the board | track from the fall line | height on the face | shoreward speed against the crest's: REL → +0.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S (slow end) | 13 | 53.5° → 82.6° (37.7°) | 8.1 m/s | 45° | 1.7° | 95° (along the wave) | 0.12 (11.2 m ahead of the crest) | 6.0 / 5.9 → 0.9 / 6.6 m/s |
| K (keeping) | 15 | 21.7° → 30.8° (10.5°) | 9.9 m/s | 17° | 4.5° | 25° (down it) | 0.19 (11.1 m) | 9.4 / 7.0 → 8.9 / 7.4 m/s |

- **Both groups are at the foot of the face** (the height on the face 0–0.2, about 11 m ahead of the crest). K still heads
  down the gentle lower face, ahead of the wave. S heads along the wave where the face is nearly flat, so the slope can push
  it no further, and its shoreward speed drops to about 1 m/s while the crest comes on at 6–7 m/s.
- **The board does not climb** (registered P-A3 and P-A4, refuted): the track points uphill on 3 % of S's frames from
  REL + 0.25 s to the slow entry, and the height on the face stays at 0.04–0.18 to REL + 1.0.
- **S turned further and leaned deeper by the release** (the board's roll 45° against 17°; the deep slow-end turns' body
  bank 46°, against 27° on the deep turns that keep their speed, `tools/release.py`), and kept turning 38° in the next half
  second with the stick centred (K: 10°).

### 3.2 The budget along the track (`tools/split.py`, `out/split-bl.out`)

*The level budget: vW's own change along its own direction e (the planing latch's speed), split exactly into the face's
slope (each water force's support pushed along by the slope along e), each water part's push along the surface's track,
the rider's motion on the board (−(m_r/M) e·Δ(v_r − v_b)), the water's own change along the board's path, and the residual.
**Means**, which sum; m/s. A 3D version on the flow's reconstructed vertical gives the same reading (`out/budget-bl.out`).*

| group | window | Δv | slope | hull pressure | hull friction | fins | water on the body | rider's motion | water's change | rest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S | the turn (tS 1.0–3.0) | −0.07 | +2.26 | −2.04 | −1.44 | −0.46 | −0.24 | +0.52 | +1.29 | +0.04 |
| K | the turn | +1.57 | +3.02 | −1.66 | −1.35 | −0.49 | 0.00 | +0.33 | +1.71 | +0.02 |
| **S** | **REL → +0.5 s** | **−3.07** | +0.06 | **−0.98** | −0.25 | −0.05 | **−1.28** | **−0.62** | +0.05 | +0.02 |
| **K** | **REL → +0.5 s** | **−0.60** | +0.24 | −0.45 | −0.26 | −0.09 | −0.10 | −0.11 | +0.14 | +0.02 |
| S | REL → the first frame below 4 m/s (0.42 s median) | −4.03 | +0.10 | −1.45 | −0.37 | −0.07 | −1.47 | −0.75 | −0.04 | +0.03 |
| S, Compress (6) | REL → +0.5 s | −2.48 | +0.10 | −1.05 | −0.28 | −0.07 | −0.90 | −0.43 | +0.07 | +0.07 |
| S, Crouch (6) | REL → +0.5 s | −3.86 | +0.01 | −0.98 | −0.20 | −0.05 | −1.89 | −0.67 | −0.05 | −0.03 |

**Which terms separate the rides that slow from those that keep their speed, and by how much** (S less K, the same half
second after the release, −2.47 m/s in all): the water on the rider's body **−1.18**, the hull's pressure **−0.53**, the
rider's motion on the board **−0.51**, the slope −0.18, the water's own change −0.09; friction, fins and rails nothing.
During the turn S already gains 1.6 m/s less than K: the slope −0.76 (S turned along the wave sooner), the water's own
change −0.42, the hull's pressure −0.38, the body's water −0.24. **A budget term is not a cause:** §7 takes the body's water
away, and the board then keeps only 0.49 of its 1.28 m/s (the body moves ahead of the board more instead).

- **Gravity is not the largest loss** (P-A1 refuted). After the release it gives S +0.06 m/s; the board sits on the flat
  foot of the face. The rails and fins take 2 % (P-A1's ≤ 20 %: held).
- **The hull's pressure drag doubles as the board comes off its rail.** On `big:s1:w11:compress:left` (`tools/trace.py`) it
  is about −100 N along the track through the turn, −140 N at the release and −210 to −230 N at REL + 0.3–0.5 s, as the
  roll comes back from 45° to 6° and the wetted area grows from 0.28 to 0.41 m².
- **The rider's motion on the board** is the body moving ahead of a slowing board (the board's share of the pair's
  momentum), and it grows into the fall.

### 3.3 The water on the rider's body (`explore/dip.py`, `out/dip.out`)

*The standing frames of the turns from tS 1.0 to 0.25 s before a fall (the fall's own splash left out); the water's force on
the rider's body (`AttachedRider.waterForces`: each body part's buoyancy and drag where it dips under the surface, and, in
Compress past 10° of bank, the inside hand reaching to the water by design, "a few tens of newtons"), along the level
track, N.*

| \|bank\| | deep (2 s turn): frames over 20 N / mean along the track / q90 \|F\| | tall (2 s turn) | deep (1 s turn) |
| --- | --- | --- | --- |
| 0–10° | 3 % / −3 N / 6 N | 0 % / 0 / 0 | 9 % / −6 / 14 |
| 10–20° | 12 % / −15 / 28 | 1 % / −1 / 0 | 12 % / −11 / 43 |
| 20–30° | 17 % / −15 / 94 | 1 % / −3 / 1 | 17 % / −15 / 120 |
| 30–40° | 21 % / −29 / 176 | 2 % / −1 / 0 | 18 % / −20 / 135 |
| 40–50° | 30 % / −42 / 185 | 4 % / −2 / 0 | 35 % / −50 / 219 |
| 50–60° | 69 % / −103 / 351 | 0 % / 0 / 0 | 54 % / −7 / 795 |

- **It is the deep stance's low body.** Standing tall it is about nothing at every lean; in Compress and the tuck it grows
  with the lean. On the slow-end rides it starts before the release (on `big:s1:w11:crouch:left` from tS 2.65, at 45° of
  bank) and reaches 270 N along the track at the release.
- **On the 1 s turn's slow ends it is absent** (those rides lean less by the time they slow; `out/split-b1.out`).

### 3.4 Deep against tall, left against right, the 2 s turn against the 1 s turn

- **Deep against tall.** Of the 2 s turn's 13 slow-end falls, 12 are deep. Tall falls after the release too (11 balance
  falls), but at speed, from the edge: tall reaches the release at roll 43–64° (median 51°) and H 80° and goes over within
  0.5 s, before it slows (`out/split-bl.out` K and N tall; `tools/first.py` on `braced-long`).
- **Left against right** (`explore/mirror.py`, `out/mirror.out`): 21 mirror pairs (the same seed, wave and stance) up at the
  release; the same fate on 20, the same group on 15; the half second's loss within 0.5 m/s on 13.
- **The 2 s turn against the 1 s turn** (C, §6).

## 4. B: what tips the rider over below 4 m/s

*The 2 s turn's 13 turns that go below vS 4 m/s after the release and then fall by balance (`tools/slow.py`,
`out/slow-bl.out`). Signs toward the side he falls (the body's bank on the last standing frame); roll + is the board rolled
that way, the roll ledger's moments turned to the same side. "The entry": the first frame below 4 m/s.*

### 4.1 The sequence

| time | vS | board's roll / body's bank | roll rate | yaw rate toward the fall | lean the turn holds (atan v r / g) | bank past it | water's side force / what the lean needs | latch / cap / lean asked |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the release | 8.1 | 45° / 43° | −26 deg/s | +91 deg/s | 53° | 0° | 0.71 | on / 56° / 50° |
| **the entry** | 3.9 | **17° / 19°** | −14 | **+36** | 15° | **+10°** | 0.95 (deep 0.70) | on / 19° / 1° |
| fall − 0.5 s (n 5) | 3.0 | 24° / 23° | +75 | −5 | −1° | +27° | 0.49 | 4 of 5 on / 12° / 0° |
| fall − 0.25 s (n 10) | 2.3 | 36° / 34° | +86 | −3 | −1° | +31° | 0.21 | 3 of 10 on / 0° / 0° |
| fall − 0.1 s (n 12) | 2.1 | 60° / 62° | +156 | −6 | −2° | +46° | — | 5 of 12 on / 0° / 0° |

- **The board drops below 4 m/s only 0.38 s before the fall** (median; q10 0.10 s). The falls come 1.1 s after the release
  (median; 0.2–2.3 s), as his recorded wipe-out did (about 1 s after a 1.8 s turn).
- **At the entry the body still leans 19° into the turn**, with the board under it at 17°. The stick's lean is gone (1°
  asked). The board's turn, still 36 deg/s, holds about 15° of that lean.
- **Then the turn dies** (the yaw rate near 0 from 0.5 s before the fall). The water's side force falls from 0.95 of what
  the lean needs to 0.49 and 0.21. Board and body roll over together (roll − bank +1° to +5°) toward the turn's inside on
  11 of 13, at 80–150 deg/s in the last quarter second.
- **The lean cap and the latch do not tip him.** The lean asked is already about 0 at the entry; the latch drops (below 3
  m/s) only in the last quarter second.

### 4.2 The commands and the limits (frames below 4 m/s, from the entry to the fall)

| | 2 s turn (13 falls; 383 frames) | 1 s turn (8; 253) |
| --- | --- | --- |
| the ankle's command at its bound (range or the rail's bite, `aSat`): pooled / the median ride | **0.40 / 0.65** | 0.27 / 0.27 |
| the twist's raw command past its limit (`kRaw` against `kLimT`, 100 N·m or the feet's grip): pooled / median ride | 0.24 / 0.02 | 0.24 / 0.18 |
| the hip's swing at its range | 0.00 | 0.00 |
| the latch off (vW < 3 m/s), and the cap 0 (median ride) | 0.53 | 0.38 |

- **How long** (`explore/bound.py`, `out/bound.out`): on the 2 s turn's slow-end falls the ankle sits at its bound 0.10 s of
  the 0.38 s below 4 m/s (medians), and its last unbroken stretch before the fall is 0.10 s; from the release, 0.40 s of
  1.12 s. By ride it ranges from never (`big:s1:w11:compress:left`, which the breaking wave reaches first) to always (the
  rides that cross 4 m/s in the roll-over itself).
- The ankle runs out in the roll-over; the twist and the hip have room on most rides. (Registered P-B1, "the ankle within
  its range on ≥ 60 % of the frames": 59.5 % pooled, refuted by a hair; 35 % on the median ride.)

### 4.3 The water's roll moments (the last 0.5 s, toward the fall, N·m)

| | buoyancy | hull pressure | rails | fins | the rider (the coupling's residual) | total |
| --- | --- | --- | --- | --- | --- | --- |
| 2 s turn (13) | −0.8 | **−16.5** | 0.0 | −0.4 | **+21.2** | +0.1 |
| 1 s turn (8) | −1.7 | −15.6 | +0.1 | −0.3 | +21.9 | +0.1 |

The hull's pressure is the righting moment, not buoyancy (P-B3's buoyancy refuted; the rider as the tipping one held). The
water's side force at the entry is the hull's pressure too (+152 N of +133 N; the fins +9 N).

### 4.4 The lean at the entry decides the fall (`tools/entry.py`, `out/entry.out`)

*Every ride, any script, that goes below vS 4 m/s after the release while standing, with at least 1 s of the hold left (so
that "stays up" is not the ride's end); the fate while still below 4 m/s; |bank| at the entry.*

| \|bank\| at the entry | 2 s turn: balance falls / rides (other causes) | 1 s turn | together |
| --- | --- | --- | --- |
| under 5° | 2 / 5 (3) | 0 / 5 (4) | **2 / 10** |
| 5–10° | 4 / 5 (2) | 0 / 3 (2) | 4 / 8 |
| 10–20° | 4 / 4 (1) | 1 / 2 (2) | 5 / 6 |
| 20° or more | 7 / 7 (3) | 0 / 0 (11 wave) | **7 / 7** |

On the 1 s turn the rides that slow do it later, at the end of the wave, nearly upright, and most of them get their speed
back. On the 2 s turn they slow right after the release, still leaning.

### 4.5 The balance's picture there (`tools/picture.py`, `out/picture-*.out`)

*The predicted state (`kP`, "now") and the loop run forward (`kR`, 0.10–0.25 s ahead) against the rows; the registered
alignment (the predicted state matches the row one frame earlier: median 0.83° against 1.01° and 1.30° at 0 and +1 on `bl`'s
turns at speed). Bands on the same rides: below 4 m/s after the release, and 6–9 m/s. Persistence: the row now as the
guess.*

| median \|roll error\| | now | 0.10 s | 0.15 s | 0.20 s | 0.25 s (persistence) | toward the side the board rolls, 0.25 s |
| --- | --- | --- | --- | --- | --- | --- |
| 2 s turn, 6–9 m/s | 0.32° | 0.67° | 0.85° | 0.96° | 1.00° (0.87°) | −0.3° |
| 2 s turn, below 4 m/s | 2.53° | 5.41° | 7.72° | 10.56° | **13.20° (8.64°)** | **−13.1°** |
| 1 s turn, below 4 m/s | 2.16° | 4.31° | 5.44° | 6.55° | 7.49° (6.57°) | −7.5° |

- **Paired by ride** (33 rides with 10 frames or more in each band on the 2 s turn): the error below 4 m/s is 22 times the
  error at speed at 0.25 s (2 times or more on 31 of 33; P-B2 held). Much of that is the roll-over's own speed: against
  persistence the picture's skill drops from −0.10 at speed to −0.28 below 4 m/s.
- **The body's bank** reads the same way: 0.25 s ahead, 11.3° below 4 m/s against 0.9° at 6–9 m/s (`out/picture-bl.out`).
- **The picture does not see the roll-over coming.** 0.25 s ahead it puts the board 13° less far over than it goes. Below
  6 m/s the balance reads the water at 6 m/s (`plantFloor=6`), and its forward run holds the lean asked (0 there) and
  expects its own correction to work.

## 5. The counterexamples

- **By the brief's measure (standing below 4 m/s for 1 s or more):** on the 2 s turn 8 rides: the five `big:s3:w3` rides
  (a slow wave, the board in foam, then whitewater falls), two straight rides (`s1:w11:crouch:straight`, then a balance fall
  at 5.95 s; `s2:w16:none:straight`, then the wave's fall), and `big:s2:w6:compress:left` (1.00 s, then a fall at 5.32 s).
  On the 1 s turn 5: `big:s3:w3:compress:left` and `crouch:left` last 1.92 s below 4 m/s; three are the wave's (`s2:w12`,
  `s2:w16`).
- **What differs: they enter the slow speed upright.** All but one enter at |bank| under 10° (`big:s3:w3:compress:left` on
  the 1 s turn first dips below 4 m/s at 12.6°); on its long slow stretch from tS 3.1 it rides 1.5 s at 0–3° of roll in foam
  (void fraction 0.2–0.7) before tipping as the ride ends (`tools/trace.py`).
- **The wider set** (§4.4): rides that enter below 5° of bank fall 2 times in 10.

## 6. C: the bench's route (`tools/route.py`, `out/route.out`)

*The same seed, wave and script up at both releases: 32 deep pairs and 15 tall.*

| | 2 s turn | 1 s turn |
| --- | --- | --- |
| deep: balance falls after the release | **20 of 32** | **2 of 32** |
| deep: H at REL + 0.5 (median) | 60.8° | 16.6° |
| deep: slow below 4 m/s at some point (both / 2 s only / 1 s only / neither) | 13 / 5 / 1 / 13 | |
| deep: the slope's push, REL → REL + 1.5 (median) | +0.59 m/s | +1.27 m/s |
| tall: balance falls after the release | 11 of 15 | 4 of 15 |

- **Wave by wave:** on `s1:w11`, `s2:w6` and `s3:w7` every deep turn that lasts the 1 s turn falls the 2 s turn; on `s2:w15`
  both last (the 2 s turn reaches only 23–33° there). Within the 2 s turn every ride at H ≥ 60° half a second after the release
  falls (18 of 18), against 1 of 6 at 20–40° (`out/route.out`, the bins).
- **On 13 of the 32 deep pairs the board slows below 4 m/s on the 1 s turn too, but later and upright** (§4.4); only 2 of
  the 32 fall after that release.
- **So the 2 s full-stick script is a cause through what it leaves at the release:** the board at the foot of the wave
  heading along it, the body leaned 43° with the board at 45°, and a run-on of 38° in the next half second. The run-on is the
  balance's: the lean asked comes back at 1.4 rad/s (50° to 0 in 0.63 s) and the body follows 0.1–0.2 s behind it, then leans
  past it (`tools/release.py`, `out/release-bl.out`: on the 18 deep turns that slow, the body is 9° past the falling
  reference at +0.5 s and 15–18° at +0.6–0.7 s, while the yaw rate stays 56–71 deg/s for 0.4 s; on the 10 deep turns that
  keep their speed the body never reached the lean asked, 27° against 50° at the release).
- **It is not a bench artefact:** his recorded Compress turn was 90° in 1.8 s with a wipe-out about 1 s after.
- **C-top was not run.** Its registered condition (the climb as the main loss) was not met (addendum 1).

## 7. D-dry: the water off the standing body (addendum 1)

*`bl`'s address and drive with `KNOBS=bodyWater=0` (each body part's water and the reaching hand's, while the rider is
upright), seeds 1–3, the bundle from `9514542b`; against `bl` ride for ride (`tools/dry.py`, `out/dry.out`). Registered
in addendum 1 (`9514542b`, 07:30) before its run.*

### 7.1 The knob's controls

- **The new bundle at identity** (`bl-new`, seed 1) equals `bl`: 40,328 of 40,328 f, o, w and b rows, byte for byte on every
  line but the control row (its knob list now names `bodyWater`) and the done row's wall time (`out/samerows-blnew.out`).
- **`dry` against `bl`:** 124 of 162 rides are equal frame for frame up to the first frame with water on `bl`'s body
  (22,731 of 25,736 frames). The other 38 part sooner, for two reasons found in the rows:
  - the knob acts from the pop-up's landing on ("upright" covers the landing as well as standing), and on four waves
    (`s1:w8`, `s1:w13`, `s2:w5`, `s3:w6`: 36 rides) the body touched the water in the landing, so the stand itself differs
    (vW at the stand by up to 0.018 m/s; on `s2:w5` one frame later, by 0.0001 m/s);
  - on 2 rides the body touched the water inside a step and was dry again at its end (the `b` row prints the last
    substep's force).

  The registered control ("equal until the first standing frame with water on the body") is met on 124 rides and explained
  on the other 38. One of `bl`'s 13 slow-end rides is on a wave with a changed stand (`s3:w6:compress:right`).
- **The src change:** the switch-off quick report, `tsc -b` and the suites (§2.3).

### 7.2 The registered lines

| line (addendum 1) | predicted | result | |
| --- | --- | --- | --- |
| vS at REL + 0.5 on `bl`'s 13 slow-end falls, paired (11 up in both) | +1.0 m/s or more | **+0.49 m/s** (5.28 → 5.81; higher on 9) | **refuted** |
| turns below 4 m/s before a fall | 22 → 12–18 | 17 | held |
| deep balance falls after the release | 21 → 15–21 | 19 (`s3:w6:crouch:left`, `s3:w9:compress:left` no longer fall after it) | held |
| tall balance falls after the release | 11 ± 2 | 11 | held |
| the turn, deep, paired | +0 to +4° by REL | H by 3.0: mean +0.1°, median 0 (3 up, 9 down); by 2.5: +0.4°, 0 (10 up, 6 down) | held at its floor |
| the slow-end falls among the same rides; 8 or fewer read as "the body's drag matters" | — | **8 of 13** | the line is met by its letter; see below |

### 7.3 The reading

- **The 5 rides that left the slow-end group still fall by balance**, now before the board gets below 4 m/s
  (`s1:w6:compress:left` at 3.42 s, `s1:w6:crouch:left` 3.12, `s3:w6:compress:right` 3.62, `s2:w6:crouch:right` 4.02,
  `s3:w7:compress:right` 4.12). **All 13 still fall**, 0.08 s later (median; 8 later, 4 sooner, 1 the same).
- **So the registered rule's line is met by its letter, but its reading does not follow.** Dry, he falls as often and at
  about the same time. What the water on the body changes is how slow the board is when he goes over.
- **The budget's term overstated the body's water.** It was 1.28 m/s of the first half second; dry, the board keeps 0.49 m/s
  of it, and the body moves ahead of the board more instead (the rider's motion −1.02 m/s against −0.62; `out/dry.out` §3).
  The drag acted on the body first, and the board felt part of it.
- **The turn is unchanged.**
- **So the water on the deep body is real and costs the board about 0.5 m/s in the half second after the release, but it
  is not what tips him over. The lean is** (§4).

## 8. Prior attempts, and what is new here

- **The planing latch** (`PLANING_SPEED` 4, `PLANING_DROP` 3 m/s; the lean cap 0 below 3 m/s): known. Here the lean asked is
  already 0 when the board reaches 4 m/s, so the latch does not tip him.
- **3.4j–3.4l, 3.5o, 3.5v, 3.5w, 3.6a part 2: the balance's picture below 4–6 m/s.** Known to be out of range (the table's
  sign-turnover row; `plantFloor=6`; no slow-board picture passed its controls). **New:** the size of that error where these
  falls happen, against the rows: 13° of roll 0.25 s ahead, always short of the roll-over.
- **3.6p: the falls after the 1 s steer** (the run-on, "it climbs, loses its speed and rolls over with the rider at 2–5 m/s",
  read from the face's tilt and the along-deck force). **New:** on the 2 s turn the board does not climb; a full budget along
  the track; the water on the deep body (the budget's largest term; dry, 0.5 m/s and no fall); the lean at the slow entry
  as the decider.
- **3.8f: the slow end on Medium, his way** (straight Compress rides rolling over at 1–3 m/s by 8 s, braced 0.27 s sooner).
  **New:** the same roll-over after a turn starts with the turn's lean still on (19° at the entry against 6° on the straight
  rides here), so it comes 0.38 s after the 4 m/s line (the straight rides here: 0.64 s).
- **3.8g §16.2 item 5** (12 of 21 late falls after the board drops below 4 m/s): reproduced (12 deep of S). **A
  correction:** "the turns that fall and the turns that last have the same speed at the release, about 8 m/s" holds for falls
  against the rest; the rides that keep their speed are faster at the release (vS 9.9 against S's 8.1; deep 10.2 against
  8.3), because they turned less.
- **Nothing before measured** the wave frame along the track, the water's forces by part along it, or the water on the
  rider's body.

## 9. Which lever each finding points at, and whose it is

| finding | lever | whose |
| --- | --- | --- |
| The lean is still on when the board slows (§4) | How the lean comes back after the release, and how fast the body follows it (the lean asked's pace, the body past the falling reference, the catch of 3.6p) | **The surfer track's** (the lean; rule 10: a plan may shape the lean) |
| The ankle at its bound in the roll-over; the picture short of the roll-over by 13° at 0.25 s (§4.2, §4.5) | A picture of the slow board; the balance's design below 6 m/s (`plantFloor`) | The surfer track's (3.6a part 2's open question) |
| The run-on after the release (38° in 0.5 s) leaves the board along the wave's foot (§3.1, §6) | The same lean return; and the route itself | The surfer track's (the return); **his** (the stick's route: a 2 s full stick with no top turn) |
| The water on the deep body (40 % of the half second's loss in the budget; tall none; **dry, the board keeps 0.5 m/s and every fall stays**) (§3.3, §7) | The deep stance's body geometry (the parts' heights, the reaching hand) and the drag on a body part skimming the face. Not a fall lever | The surfer track's (the body) and **a question for the water-physics advisor** (is 100–300 N on a low hip or knee at 8 m/s in a 45–55° lean right?) |
| The hull's pressure drag doubles as the board comes off its rail (§3.2) | The hull's planing drag as it slows and flattens | **A question for the water-physics advisor** (the wave track's) |
| The slope gives nothing at the foot of the wave (§3.1) | Where the turn ends on the wave | His (the route); the bench's (the 2 s script reproduces his turn) |

## 10. For Vicente

- I looked at what happens after a long turn, like the one in your recording.
- The board does not climb the wave. After a 2 s turn it is at the bottom of the wave, going along it. There the water is
  almost flat, so nothing pushes it.
- It loses about 3 m/s in half a second: the board's own drag, the water on his low body when he leans far (in Compress
  and the tuck), and his body moving forward on the slowing board. Standing tall, the body does not touch the water.
- He falls because he is still leaning when the board gets slow. At 4 m/s he still leans about 20° into the turn. A slow
  board cannot hold that lean, so he and the board roll over together.
- When he gets slow standing nearly straight, he usually stays up (8 of 10 times).
- After a 1 s turn the same waves almost never throw him: he is upright again before the board slows.
- As a test only, I kept his body out of the water. The board kept a little more speed, but he fell just as often. So the
  touching water is not why he falls. The lean is.
- Nothing changed in the game you ride.

## 11. Predictions against results

| # | predicted | result | |
| --- | --- | --- | --- |
| P0 | the controls hold; the budget closes within 0.3 m/s | 103,965 / 103,965; 106,189 / 106,189; labels 162 / 162; residual +0.02 m/s | held |
| P-A1 | gravity the largest loss (≥ 50 %); the hull 20–40 %; rails and fins ≤ 20 % | the slope +0.06 m/s (a gain); the body's water 40 %, the hull 39 % (pressure 31, friction 8), rails and fins 2 % | **refuted** on gravity; the hull and the rails held |
| P-A2 | K's gravity term to REL + 1.5 ≥ −1 m/s | +0.64 m/s | held |
| P-A3 | S's track uphill on ≥ 70 % of its frames | 3 % | **refuted** |
| P-A4 | S climbs the face (+0.2) and falls behind the crest's pace | the height stays 0.04–0.18; the shoreward speed falls to 0.9 against the crest's 6.6 | the climb **refuted**, the pace held |
| P-A5 | left and right agree; deep and tall share it where tall slows | the same fate on 20 of 21 mirror pairs (the half second's loss within 0.5 m/s on 13); tall rarely slows (1 of 13 S), it falls at speed first | held; the second untestable |
| P-B1 | a joint roll-over toward the inside; the cap 0 below 3 m/s; the ankle within range ≥ 60 %; the twist at its limit ≤ 30 % | roll − bank +1° at −0.25 s (10 of 10 within 10°), inside 11 of 13; the cap 0 there but the lean asked already 0; **the ankle within range on 59.5 % (pooled)**; the twist past its limit on 24 % (pooled) | **the ankle refuted by a hair**; the rest held |
| P-B2 | the forward error at 0.25 s ≥ 2× at speed on ≥ 2/3 of paired rides | ×22, 31 of 33 (skill against persistence −0.10 → −0.28) | held |
| P-B3 | buoyancy the largest righting moment; the rider the tipping one | the hull's pressure −16.5 N·m against buoyancy −0.8; the rider +21.2 | buoyancy **refuted** |
| P-B4 | ≥ 3 rides up ≥ 1 s below 4 m/s, entering flatter | 8 and 5 (most then fall to whitewater or the wave); all but one enter under 10° of bank | held |
| P-C1 | the 1 s turn at H ≥ 60° on ≤ 3 deep turns; the slowing share rises with H; the 1 s turn's slow rides climb too | 0 deep turns; the balance falls rise with H (0 / 4 → 13 / 13), the slowing share does not; no climb on either bench | partly held |
| D-dry | vS at REL + 0.5 +1.0 m/s or more; below 4 m/s 12–18; deep falls 15–21; tall 9–13; turn +0 to +4°; the rule (8 or fewer slow-end falls) | +0.49 m/s; 17; 19; 11; +0.1° (median 0); 8 of 13, but all 13 still fall | **the speed refuted**; the counts held; the rule met by its letter, its reading not (§7.3) |

**The prediction that failed most:** I expected the board to climb the face and gravity to take the speed, as 3.6p read on
the 1 s turn. It sits at the flat foot of the wave instead. And the budget's largest term, the water on the deep body, cost
the board only 0.5 m/s and no fall when I took it away (§7).

## 12. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **In "What goes wrong in Compress and Crouch (measured)", the 3.8g item's last bullet ("After a 2 s turn, most falls come
   after the board slows…"):** replace "When you let go, the turns that fall and the turns that last have the same speed,
   about 8 m/s" with "When you let go, the turns that later slow and fall are at about 8 m/s, and the turns that keep their
   speed at about 10 m/s: they turned less (3.8h)". Then add a 3.8h item:
   "3.8h: the slow end after a 2 s turn. (The bots' turns on the big waves, with the braced legs.)
   - The board does not climb. After a 2 s turn it is at the foot of the wave, going along it, where the face is almost flat.
   - It loses about 3 m/s in the half second after you let go, to the board's own drag, to the water on the surfer's body
     (the low body touches the water when it leans far; standing tall it does not) and to the body moving ahead of the
     slowing board. With the body kept dry, as a test only, the board kept 0.5 m/s more and every fall stayed.
   - It falls because the lean is still on. At 4 m/s the body still leans about 19° into the turn, and the turn that held it
     stops. Board and body roll over together about 0.4 s later. Rides that reach 4 m/s nearly upright mostly stay up (8 of
     10).
   - On the same waves the 1 s turn falls after you let go 2 times in 32 deep turns, the 2 s turn 20 times."
2. **In "What is open":** "the slow end after the turn" is measured (3.8h): its open parts are the lean's return after the
   release, the deep body's water drag (real but small: about 0.5 m/s, and not what tips him over) and a picture of the slow board.
3. **If the coordinator wants it in the chain:** step 8's water forces could name the body's own water (`waterForces`: the
   parts' buoyancy and drag, and the reaching hand) as a force on the rider in deep leans.

## 13. What is his to decide

1. **Whether the 2 s full-stick turn with no top turn is a turn the surfer should survive.** It is close to his recorded
   turn. Rule 5 asks Compress not to fall at "the lower speed of getting positioning in a wave"; this slow end comes after a
   turn, at the foot of the wave, with the lean still on. Whether his bar covers it is his reading.
2. **Whether the deep body may touch the water in a deep lean** (the reaching hand is by design; the hips and legs dipping
   are the body model's geometry). D-dry shows it costs the board about 0.5 m/s and decides no fall, so it is a question of
   how it looks and feels, not of the falls.
3. His rulings still open (unchanged by this round): braced as a default, the ankle by height, the 0.25 s rule's reading,
   the damping's size.

## 14. What is not done

- **No design.** This round measures; the next round's design is the coordinator's.
- **C-top was not run** (its registered condition was not met).
- **The water-physics advisor was not consulted.** Two questions are ready (§9): the drag on a body part skimming the face
  in a deep lean, and the hull's pressure drag as a slowing board comes off its rail.
- **The 1 s turn's slow ends are few** (8 balance falls after slowing, 5 of them tall); its budget is read, not split further.
- **The picture's error is read against the rows with the lean asked held**; the forward run does not include the
  commands' later corrections (the registered measure; 3.8g's read-out has the same limit).
- **The probe is outside `tsc -b`** (it covers the src). Checked alone with the repo's options, the probe has no error of its
  own; the run reports 34 errors in two src files that need the WebGPU types the src include brings (`out/tsc-probe.out`).
- **The `b` row's rider water force is the last substep's** (the board's forces are the step's mean); the budget's residual
  (+0.02 m/s on the windows) bounds the effect.
- **`SurfZoneSimulation.test.ts` and the other long suites were not run**; the src change is one guarded knob.
- **D-dry's knob also acts in the landing** (the rider is "upright" from the landing), so on four waves the stand itself
  moved a little; a knob for the standing frames only would be cleaner. It was not rebuilt: the reading (all 13 still fall)
  does not hang on those waves (one slow-end ride is on them).
- **No D-dry on the 1 s turn,** and no full report for it (it is a diagnostic, not an arm).

## 15. Where everything is

- **This folder** (`docs/research/stability/after-turn/`): `BRIEF.md`; `REGISTRATION.md` (`99d67d92`; addendum 1
  `9514542b`); this README; `turn-probe.ts`; `tools/` (`rows.py` the loader, `samerows.py`, `samelabels.py`, `budget.py` the
  budget and the closure, `split.py` the groups' budgets, `slow.py` B, `entry.py` the entry lean, `picture.py`, `route.py`
  C, `reach.py` the wave frame and the body's water per ride, `release.py`, `timeline.py`, `trace.py` one ride's trace,
  `dry.py` D-dry against `bl`, `samequick.py` the quick report's control, `first.py`, `queue.py`, `read-all.sh`);
  `explore/` (`hbins.py`, `dip.py`, `mirror.py`, `groups.py`, `bound.py`); `out/` (every reader's output).
- **The code:** `src/physics/wobbleKnobs.ts` (`bodyWater`), `src/physics/AttachedRider.ts` (`waterForces`: the guarded knob),
  `src/physics/bodyWater.test.ts`.
- **The raw rows** (`<scratch>/38h/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/bl`, `runs/b1`, `runs/dry` (`big_s{1,2,3}.jsonl`, `.log`, `rides.jsonl`, `report.md`) and `runs/bl-new` (seed 1), with links to
  the reference runs (`braced-long38d`, `braced38a` and 3.8g's); `bin/` (`turn-probe.mjs` from `99d67d92`,
  `turn-probe-9514542b.mjs`, `stability-report.mjs`); `rep/` (the report's bundles from `9514542b`); `quick-off/` and
  `quick-off.out` (the switch-off quick report); `jobs-*.txt`, `queue-*.log`; `out/`.
- **Recompute:** `zsh tools/read-all.sh`; `REL=3.0 LIST=1 python3 -I tools/split.py <scratch>/38h/runs/bl`;
  `LEFT=1.0 python3 -I tools/entry.py <scratch>/38h/runs/bl:3.0:6 <scratch>/38h/runs/b1:2.0:5`.

## 16. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-02, 07:53–08:02 UTC. Every number here is from my own readers
(`review/`, run from `<scratch>/review38h/`) on the builder's raw rows (`<scratch>/38h/`). Canyon Big Hs 2.4 m Tp 14 s,
organic seeds 1–3, his address with the braced legs. `bl` is the 2 s turn (the release at tS 3.0), `b1` the 1 s turn (tS
2.0). vS is the `o` row's speed through the water along the heading; vW the `f` row's level speed through the water. Roll,
bank and heading are in the world frame.*

### 16.1 What I reproduced

- **The controls** (`rowcmp_g.py`, on every field the reference prints): `bl` = 3.8d's `braced-long`, 103,965 of 103,965;
  `b1` = 3.8a's `fix-braced`, 106,189 of 106,189. The labels 162 of 162 on each. `bl-new` = `bl` on seed 1, 40,328 of 40,328
  f, o, w and b lines byte for byte. The switch-off quick report 26 of 26 identical to `baseline-quick.json`. `tsc -b`
  clean; vitest by path (`bodyWater`, the gain lock, `edgeAhead`) 13 of 13 (07:59 UTC).
- **The builder's slip:** the placeholder file in the main checkout is gone, and the main checkout's `git status` shows only
  its usual untracked files.
- **The code:** the `bodyWater` knob is guarded. It is 1 by default, read by no address, and `wobbleOff` covers it. At 0 it
  skips the standing body's water and the reaching hand. It removes real forces, so it is a diagnostic only.
- **The groups** (`r38h.py`, `r38h4.py`; s1 w9 left out, as the builder does): S 13 (12 deep, 1 tall), K 15.
  - S at the release: H 53.5°, 82.6° half a second later; vS 8.1 m/s; the board's roll 45° toward the steer. K: vS 10.0
    m/s, roll 17°, H 30.8° half a second after the release.
  - S's height on the face is 0.12 at the release and 0.18 half a second later, on a face of 1.7°.
  - vW's change over the half second after the release: S −3.07 m/s, K −0.60 m/s.
  - The water on the rider's body along the level track, as a speed change over that half second: S −1.30 m/s (a mean of
    −305 N), K −0.08 m/s. *Corrected after the advisor's answer (`advisor-drag.md`, "The coordinator's check"): −305 N
    was the mean of per-ride means, with the roll-over's own frames in it. Pooled, without the last 0.25 s before the
    fall, the slow-end tuck rides meet −215 N and the Compress rides −38 N.*
- **B** (`r38h.py`, `r38h3.py`):
  - from the first frame below 4 m/s (the entry) to the fall, 0.38 s (median);
  - at the entry, toward the fall side, the bank 19.2° and the roll 17.0°; the lean asked 1.2°; the cap 19°;
  - the ankle at its bound on 0.42 of the 369 frames below 4 m/s from the entry to the fall (pooled), 0.65 on the median
    ride;
  - the entry table, read the builder's way (the fate while still below 4 m/s; other causes out of the denominator): 2 of
    10 under 5°, 4 of 8 at 5–10°, 5 of 6 at 10–20°, 7 of 7 at 20° or more.
- **C** (`r38h.py`): 33 deep pairs up at both releases (32 with s1 w9 out); balance falls after the release 21 on the 2 s
  turn against 2 on the 1 s turn; H half a second after the release 60.8° against 15.9°. On `bl`, every turn at H ≥ 60° half
  a second after the release falls (14 of 14 deep, 4 of 4 tall).
- **D-dry** (`dry_h.out`): all 13 slow-end rides still fall by balance, 0.08 s later (median). Deep balance falls after the
  release 21 → 19 (31 deep turns up at the release in `dry`, 33 in `bl`); tall 11 → 11.

### 16.2 Corrections and additions

1. **K is a speed group, not a lasting one.** K is the turns that keep vS ≥ 6 m/s to REL + 1.5 or to their fall. Of the 16
   such turns (s1 w9 included), 8 fall by balance within 1.5 s, at speed, from the edge, mostly tall. Only 8 (6 deep, 2
   tall) keep their speed and are still up at REL + 1.5. The budget's S-against-K comparison still holds as a comparison of
   speed.
2. **Three of the 13 slow-end falls cross 4 m/s inside the roll-over itself.** Their bank is 70° at the entry, and they fall
   0.05–0.10 s later (`s1:w6:compress:left`, `s1:w6:crouch:left`, `s3:w6:compress:right`). For these three, the slowing is
   part of the fall, not its cause. The other ten fall 0.27–1.28 s after the entry. Four of those ten enter nearly upright
   (7–10° of bank) and still fall, 0.67–1.28 s later. So the lean at the entry predicts the fall well. The 7 of 7 at 20° or
   more includes the three already going over: without them, 4 of 4.
3. **The turn rate at the entry is not a clean number.** The heading's rate and the course's rate differ widely on the same
   frames (for example +99 against +20 deg/s), because the slowing board skids and spins. So "36 deg/s, which holds about
   15° of the lean" depends on which rate is read. I would not quote "10° more than the turn holds".
4. **"95° from the fall line" is the track through the water** (the board's velocity less the water's flow). Over the ground,
   S's track at the release is 54° from the local fall line, whose direction is loose on a 1.7° face. It is 45° from the
   wave's travel at the release and 69° half a second later (K: 17° and 28°). The reading holds: S runs on along the wave's
   flat foot, and K heads down the face.
5. **The picture's error depends on the band.** The builder's 6–9 m/s band is every standing frame at that speed: the steady
   turn included, and the straight scripts too. There the roll error 0.25 s ahead is 1.0°. On the turns after the release
   only, I read 3.3° at 6–9 m/s and 17° below 4 m/s (a one-frame offset changes these by 0.3°). The picture is far worse below
   4 m/s either way, but "22 times" depends on the band: after the release it is about 5 times.
6. **D-dry's speed.** My paired vS half a second after the release, on the same 11 rides, is +0.71 m/s (5.56 → 6.27; vW
   +0.68), higher on 9 of 11. The builder reads +0.49. Either way it is below the registered +1.0, and every slow-end ride
   still falls.
7. **C, in context.** The 32 pairs are the deep turns that survive the 2 s steer. Over all 72 deep turns, the 2 s turn has 17
   balance falls inside the steer and 21 after; the 1 s turn has none inside and 15 after. So the 1 s turn's late falls (the
   edge, at speed) are mostly on waves where the 2 s turn already fell inside the steer.
8. **My 3.8g addition needs this round's correction** (§8). The turns that keep their speed were faster at the release (vS
   10.0 against 8.1 m/s), because they turned less. My "about 8 m/s, in falls and in rides that last" compared the falls with
   all the rest.
9. **Prior attempts on the lever the builder names**, the lean's return after the release:
   - 3.8d's `-body` and `-stick` (the lean asked never above the body's, or the extra lean taken out first) did not help
     without giving back the turn;
   - 3.8e's `keep`;
   - 3.6u and 3.6w: B's over-lean after the release, tamed only by a shorter stick;
   - 3.6p: the catch.

   All of them were on the 1 s turn, against falls at speed. None was designed for the slow end after a long turn. But the
   ankle sits at its bound on 40 % of the slow frames, and for 0.40 s of the 1.12 s from the release to the fall. So on a
   slowing board the body may not come up faster, whatever the lean asked does. That is open.

### 16.3 Verdict

- **The round answers its question.**
  - After a 2 s turn, the board ends at the flat foot of the wave and runs on along it. In the half second after the release
    it loses about 3 m/s, to the hull's pressure, the water on the deep body and the body moving on the board. The slope
    gives nothing.
  - Below 4 m/s, the rider falls if he still leans. The lean at the slow entry predicts the fall: 2 of 10 under 5°, every
    ride at 20° or more.
  - The water on the deep body is real in the game and large in the tuck: about 215 N along the track outside the
    roll-over, and about 40 N in Compress (corrected from "about 300 N"; see §16.1). It is not what tips him over: kept
    dry, every slow-end ride still falls. The water-physics advisor finds that a real surfer's legs would be dry there
    (`advisor-drag.md`).
  - The 2 s full-stick turn causes this through the lean and the run-on it leaves at the release. His recorded turn is the
    same kind.
- **No design and nothing served. The controls are clean.**

### 16.4 His to decide

- **Whether a long full turn into the flat foot of the wave, with no turn back up the face, is one the surfer should
  survive** (§13.1; how to read rule 5). It decides whether this slow end is a target.
- **Whether the deep body may touch the water in a deep lean** (§13.2). It costs the board 0.5–0.7 m/s and decides no fall.
  The water-physics advisor's answer (`advisor-drag.md`): only the trailing hand should touch. The legs' water comes from
  the standing legs not seeing the board's dry hollow. Its fix, the hollow for the standing legs plus a transom air path,
  changes the default physics, so it is his call. The hull's extra drag as the board slows is physical.
- His other rulings are unchanged: braced as a default, the ankle by height, the 0.25 s reading, the damping's size.
