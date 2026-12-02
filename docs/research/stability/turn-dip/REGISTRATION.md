# 3.8n registration: three dip designs, the benches, and my predictions

*The builder (Claude Opus 5.5), round 3.8n, 2026-12-02, written 22:30–22:39 UTC and pushed at 22:39 (`cd6d089c`), before any Canyon row. Branch
`claude/turn-dip`; the build is this commit. Brief: `BRIEF.md`.*

## 0. What I had seen before writing this (disclosed)

- **3.8d's rows** of `?turnDip=on` (`<scratch>/38d/runs/D`) and its README §5: Compress +2.0° by tS 2.5 against braced
  (21 pairs), 5 balance falls (0 inside, 5 after) against 9, one ride lost (`big:s3:w3:compress:right`, whitewater at tS
  1.50, inside the stance change).
- **The bases agree:** 3.8l's `b1/braced` rows equal 3.8a's `fix-braced` rows (3.8d's reference) on every shared field of
  the `f` and `o` rows, seed 1, the three Compress scripts: 6,862 of 6,862 (`tools/samerows.py`, run 22:37).
- **Flat-water development runs** (`explore/flat.test.ts`, 3.8c's drive: 8.5 or 9 m/s, the stance from 0.2 s, the stick
  1.0 s → 1.0 + 1.0 or + 0.3 s; one ride per arm and stance; every ride falls by tS 2.1–2.7 on this drive, as off does):
  - the legs' descent at their own pace: tall → Compress 0.004 → 0.27 m by 0.5 s and 0.293 m by 0.6 s after the onset;
    Compress → tuck 0.298 → 0.424 m by 0.3 s and 0.446 m by 0.5 s;
  - the return lags the target by 2–5 cm (the catch);
  - the heading by tS 2.0 (1 s stick): tall off 26.9°, `sink` 42.5°; Compress off 29.7°, `sink` 36.6°, `on` 22.1°;
    `sink-lean`'s k is 1.00–1.04 there (the board is at 5–6 m/s, where the moment ratio is about 1).
  - I read no Canyon row and no test-wave ride of any arm.

## 1. The designs (one switch, `?turnDip=…`, off by default, pinned off online)

| arm | value | what it does |
| --- | --- | --- |
| A0 | (none) | braced, his address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced` |
| D1 | `on` | 3.8d's port as it was (the code is on this branch unchanged): as the stick leaves its deadband with Compress held (not the crouch, not Snap), Compress is let go for 0.25 s, then pressed again |
| D2 | `sink` | the clip's dip (below) |
| D3 | `sink-lean` | D2, and while the dip is alive the lean the balance is asked keeps the moment of the stance held |

**D2, `sink`** (`AttachedRider.dipStep`, `prepareLeg`):
- **Trigger:** the stick leaving its deadband (|steer| > 0.05), from any stance with a rung below it, never under Snap
  (Snap held ends a dip at once). A new onset during the return starts it again. Never on a straight ride.
- **The low:** the next rung below the stance held at the onset, latched: tall (0 m) → Compress's 0.30 m; Compress
  (0.30 m) → the tuck's 0.45 m. **Crouch** with `deepen=on` is already the tuck (0.45 m), the ladder's last rung and the
  plant's last row, so it has no rung below: **the crouch is left exactly as it is** (no dip).
- **The timeline:** the target is the low from the onset until 0.7 s (`TURN_DIP_LOW`) or until the stick comes back
  inside its deadband, whichever is first; then it eases back to the stance held over 0.6 s (`TURN_DIP_RETURN`, a
  smoothstep). The target is never shallower than the stance held (rule 12), and it follows the stance held live (let go
  of Compress mid-dip and the return goes to tall).
- **The legs:** the target is what the legs' own motors already follow. The descent uses Compress's existing leg rules
  (the load-paced descent and no crouch hold: the dip is a compress under the turn's load); the rise is caught as letting
  Compress go is (`projectionCatch`); the dip is alive until its return is over and the legs are within 5 mm of the stance
  held (`TURN_DIP_HOME`). The stance's room (`stanceRoom`) is keyed on the dip's depth, and the balance's plant reads the
  depth the legs reach (`yawDepth`) through its existing four rungs (`stanceDeep` ships on; nothing on his address turns it
  off). No force, motor, bound, gain, weight or sense is added or changed.
- **Why these numbers:** the clip (video read 31): tall to low about 0.4 s, the low up to about 0.4 s, low to tall about
  0.8 s through the turn. The legs' own pace gives the descent (0.3–0.6 s, §0); TURN_DIP_LOW = 0.7 s leaves about 0.1–0.4 s
  at the low; the 0.6 s return plus the catch's lag gives about 0.7–0.8 s back.

**D3, `sink-lean`** (`AttachedRider.dipLeanAsk`, rule 10): while the dip is alive and the legs are below the stance held,
k = `momentRatio(speed, the legs' depth) / momentRatio(speed, the stance held's depth)`, clamped to [1, 2.5]; the lean
sent to the balance is lean + (k − 1) × lean, the added part moving at most the lean's own pace per tick, within the larger
of the speed's cap and the lean. Otherwise k = 1 and the lean is untouched, bit for bit. **Why this variant and not a speed
gate:** the brief's question is "turn sharper and lean in"; 3.8d §1.1 measured that the balance asks a deeper stance for
11 % (Compress) to 20 % (tuck) less moment for the same lean, so the dip by itself is expected to cost moment just when the
turn starts; D3 is the dip without that cost. A speed gate would leave the Big benches nearly as D2 (their speeds at the
onset are mostly 6–10 m/s); it stays the named follow-up if D2 or D3 loses slow rides (rule 5).

## 2. The benches as run

- **The probe:** 3.8l's `pitch-probe.ts`, unchanged (it already carries `turnDip` in `RIDER_KEYS`, the `o` row's `dep` (the
  target, m), `yd` (the legs' depth, m) and `dC` (the dip's clock, s; shared by all three designs)), bundled from this
  commit. One process per sea and seed, the arms as its variants (one water, each rider its own twin).
- **Canyon Big** (Hs 2.4 m, Tp 14 s), organic seeds 1–3, the bench scripts (tall, Compress and Crouch, left, right and
  straight, and the twin): `b1` (stick tS 1.0–2.0, REL 2.0, hold 5) and `b2` (stick 1.0–3.0, REL 3.0, hold 6) for D1, D2,
  D3; A0 = 3.8l's `b1/braced` and `b2/braced` rows, standing in once my control (A0 rerun in my build on seed 1, both
  benches) equals them row for row.
- **Canyon Medium, his way (m8):** 3.8l's `m8` ran the `hisway` script, which never steers (its `st` is 0 on every row), so
  it cannot carry a dip. Here m8 is `hisway:left` and `hisway:right` (Compress from tS 0.2, the trim at +1 from the stand
  released at 4.4 m/s, the steer ±1 from tS 1.0 for 1 s, REL 2.0, held to 8 s), plus `hisway` and the twin; seeds 1–3;
  A0 run here for every seed (the steered rows are new), and its `hisway` rows checked against 3.8l's.
- **Labels:** the report's own cause rule (`stability-report.mjs --mode full --only big|med --reuse`, each folder with its
  own `--extra`), as 3.8k's `label.sh`.
- **The full report** (`npm run report:stability`'s bundles, `--mode full`) for D2 in any case and for every arm that
  meets rule 9's lines 1 and 2 on b1; the switch off: the quick (26) and the full (227) reports against the braced baseline.

## 3. Measures and readers

Paired with A0 on the same ride (both up at the times read), medians with the pair count and up/down:
- balance falls by stance, inside the steer (before REL) and after; on b2 the falls after the release;
- H, the heading toward the steer from tS 1.0 (`o.hdg`), by tS 2.5 (b1, rule 9's line 2) and 3.0 (b2); the run-on
  H(REL + 0.5) − H(REL);
- the dip per stance: the target and the legs' depth against time from the onset (descent to 90 % of the way, the time at
  the low, the return to within 1 cm), the low's place against the turn (the time of the largest yaw rate inside the
  steer), and the hips' height as a share of the straight leg, (0.78 − depth) / 0.88, against the clip's 45–55 % at the
  turn's low (video read 31) — an inference (the leg's rest stands in for the hip; the spring's sag is not counted);
- the lean: the body's bank and the board's rail (`o.bank`, `o.rail`, toward the steer) as medians over the steer and
  over REL → REL + 0.5;
- the speed: vS at REL + 0.5 and REL + 1.5.
Reader: `tools/dip_bench.py` (3.8k's `bench.py` extended).

## 4. Rule 9 against braced (b1, the 36 Big Compress turns), and the controls

1. at most 9 balance falls; 2. the paired H by tS 2.5, median ≥ 0; 3. no ride that lasts with braced falls (the bench, and
the full report against the baseline); 4. no report group with more balance falls than the baseline. Both goals (falls and
turn) reported for every arm and stance.

Controls: the switch off — the quick report 26 of 26 and the full 227 of 227 identical to the braced baseline
(`d5331fba`), the Canyon byte check at the reference (`a367d938f15fa934` / `9e5831f80e38abd9`), `tsc -b`, the touched
suites by path (the gain lock among them); D1 against 3.8d's `D` rows; the trigger (the straight and crouch rides of every
arm, and the Snap rides of the full report, identical to A0's).

## 5. Predictions

- **D1** reproduces 3.8d's `D` rows on every shared `f` and `o` field (the bases agree, §0): Compress 5 balance falls
  (0 / 5), +2.0° by tS 2.5 against braced (21 pairs), `big:s3:w3:compress:right` lost at tS 1.50. Tall, crouch and every
  straight ride identical to A0.
- **D2, b1:** the low reached (90 %) at onset + 0.45–0.6 s for tall and + 0.3–0.4 s for Compress; the hips at the low 53–56 %
  (tall's dip) and 37–39 % (Compress's), so tall's dip lands in the clip's band and Compress's below it; the low before the
  turn's largest yaw rate. Compress: H by tS 2.5 +0 to +4° against braced; balance falls 7–12; tall: H −3 to +5°, balance
  falls 10–14; the run-on within ±2°; the bank during the steer +1 to +4° (the lower body leans further for its moment);
  vS within ±0.3 m/s. Rides lost against A0 inside the stance change: 0–2. Crouch identical to A0.
- **D3, b1:** as D2 with k 1.05–1.15 at the low; H +0.5 to +2° over D2; the falls within ±2 of D2's.
- **b2:** the same signs; the falls after the release within ±3 of A0's per stance.
- **m8 (his way, steered, Medium):** the dip fires at 5–7 m/s; balance falls by 8 s within ±1 of A0's for D1, D2 and D3;
  no ride that lasts with A0 falls below 4 m/s in D2 or D3.
- **Rule 9:** my expectation is that no arm passes all four lines. D1 meets lines 1 and 2 against braced (5 falls, +2.0°)
  and misses line 3 (the one lost ride). D2 and D3: lines 1 and 2 possible, line 3 the risk.

## Note 1 (23:37 UTC, after every bench row was read): the coordinator's m8 correction

The coordinator wrote (about 23:35): the m8 bench's `hisway` script sends no steer, so the brief's "His way (m8: Compress
held, the steer, the trim release) now gets the dip too" is wrong as written; m8 is the straight-ride control (the dip must
leave it row-identical to braced), and his way with a steer is a registered extra bench if wanted. **This registration
already did both before any Canyon row** (§2: "3.8l's `m8` ran the `hisway` script, which never steers … Here m8 is
`hisway:left` and `hisway:right` … plus `hisway`"), so no amendment to the rows is needed. Read so: **m8's unsteered `hisway`
is the straight-ride control** (every arm's rows equal braced's: 12,305 of 12,305 f, o, w and b rows for each of D1, D2 and
D3, `out/samerows-m8-straight.out`; and braced's equal 3.8l's, 6,159 of 6,159), and **`hisway:left|right` is the extra
bench, his way steered** (README §6).
