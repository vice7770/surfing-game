# 3.8f registration: the runs, the predictions and the verdict rule

*Builder: Claude Opus 5.5, high effort, 2026-12-02, written about 00:27–00:45 UTC. Branch `claude/slow-end`, from
`ed4762c1` (the brief) on `claude/lean-metres` `a5f71279`. Committed and pushed before any of this round's rows exist.
The reference rows read so far are only the earlier rounds' (3.8d's `38d/full-off/`, 3.8a's `38a/full-on/`), and only
for the press frame of each his-way ride (§2.3), which the brief's labels already name.*

## 1. The question (the brief's, unchanged)

Is braced's loss at the slow end of his way a real weakness of the braced legs, or luck at the edge? If it is real, what
carries the surfer over there, and does the damping's size (`?legTwistDamp=0.5|1`) move it? Nothing is designed.

## 2. The runs

### 2.1 The address and the knobs

- **His address:** `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` +
  `&cueLater=on&plantFloor=6&flows=three`, as the brief gives it.
- **The four rider variants** (the variant's switches appended to his address, each parsed through the game's own
  `surfZoneConfigFor`, and its rider options taken from that config exactly as `stability-ride.ts` takes them):
  - `today`: nothing more;
  - `braced`: `&legTwist=braced`;
  - `bd05`: `&legTwist=braced&legTwistDamp=0.5`;
  - `bd1`: `&legTwist=braced&legTwistDamp=1`.
- **The knob:** `ankleGain` (`src/physics/wobbleKnobs.ts`, a probe-only knob, read by no address), 1, 0.99 or 1.01 for a
  whole process, as the null floor of 2026-11-27 set it.
- **The press nudge:** his way's Compress press starts on frame N after the stand today (`C_AT` 0.2 s; N is 12 or 13,
  the floating-point clock decides which). The nudged scripts press on frame N − 1 (`~e`, one frame earlier) or N + 1
  (`~l`, one frame later), N read per seed and wave from the reference rows of the same variant (§2.3). The trim and
  every other input are his way's.
- **Every process prints** its address, every variant's address and the switches each built (asked against built), the
  knobs, the press table and the scripts. A variant whose built switches are not the asked ones, or whose sea config
  differs from the base address's, stops the process.

### 2.2 The probe

`slow-probe.ts` (this folder): `scripts/stability-ride.ts`'s organic mode with only these changes, all read-only or
input-side:
1. several rider variants in one process: each script is `variant/script`, and its `RideSession` gets that variant's
   options (the sea is one, and riders read the water and never push it: the stability README §3's inertness controls);
2. the `ankleGain` knob from `KNOBS`;
3. the press nudge (`~e`, `~l`) from the press table;
4. a long hold on his-way scripts (suffix `^`): they ride to 8 s after the stand instead of 5. A marker row (`h5`) is
   written on the frame the 5 s hold would have ended; the 5 s labels are read from the rows up to that marker, so
   they are the report's;
5. read-only `o` and `w` rows (3.8d's probe's fields: the twist, the bank, the roll and rail, the capture point, the
   leg, the ankle) on the his-way riders and on Big's `none:left`; no ledger flag is set.

**Labels:** each variant's rows are split into the stability report's file layout and labelled by the report's own
code (`stability-report.mjs --mode full --only med|big:s3 --reuse`), from the bundle of this commit.

### 2.3 The processes

At most 2 at once, a new one only while fewer than 8 game processes run on the machine.

| group | `ankleGain` | sea | riders |
| --- | --- | --- | --- |
| G1 | 1 | Medium s1, s2, s3 | `today` and `braced`: `hisway^`, `hisway~e^`, `hisway~l^`, `none:left`, `none:right`, `twin`; `bd05` and `bd1`: `hisway^`, `none:left`, `none:right` |
| G1 | 1 | Big s3 | `today`, `braced`: `none:left`, `twin`; `bd05`, `bd1`: `none:left` |
| G2 | 0.99 | Medium s1–s3 | `today`, `braced`: `hisway^`, `none:left`, `none:right`, `twin` |
| G2 | 0.99 | Big s3 | `today`, `braced`: `none:left`, `twin` |
| G3 | 1.01 | as G2 | as G2 |

12 processes. Canyon Medium is `physicalSettingsFor('canyon', { swell: 'medium' … })`, Big is the Surf screen's Big
(Hs 2.4 m, Tp 14 s); organic seeds, `PERIODS=12`, the stability report's drive and hold.

**The press table** (N, frames after the stand, his way's first frame with the stance input on): from 3.8d's switch-off
full report (`38d/full-off/`, whose 227 ride lines equal `baseline-full.json`) for `today`, and from 3.8a's switch-on
full report (`38a/full-on/`) for `braced`. `bd05` and `bd1` are not nudged.

**The conditional run (Q3):** if a damping size recovers the Medium rides (§4.3), Big seeds 1–3 with that size: the
scripts `compress:left`, `compress:right`, `crouch:left`, `crouch:right`, `twin` (the 36 Compress and Crouch turns), the
falls and the heading change by tS 2.5 paired against `braced` (3.8a's `38a/runs/fix-braced/` rows, the same address
with `&flows=three`).

## 3. The controls (Q4)

1. **Today's rows:** G1's `today/hisway^`, `today/none:left`, `today/none:right` on Medium against `38d/full-off/`
   (= `baseline-full.json`'s labels): every `f` row up to the 5 s marker equal in every field the report writes
   (the `ps`/`fl` fields of `flows=three` aside), and the labels equal ride for ride. Big s3 `none:left` the same.
2. **Braced's rows:** G1's `braced/…` against 3.8a's `38a/full-on/` the same way.
3. **The twin:** `today/twin` and `braced/twin` rows equal (else each variant's wave labels use its own twin).
4. **The knob's identity:** G1 prints `ankleGain` 1 and `wobbleOff()` true.
5. **The press table:** on G1, `today/hisway^` and `braced/hisway^` first press on frame N of the table (else the
   table is wrong and the nudged rows are thrown away).

If control 1 or 2 fails, nothing is read from the nudged rows until the cause is found.

## 4. The verdict rules

### 4.1 Per ride

For a ride (seed, wave, script), its **nudges** are the ones that apply: `ankleGain` 0.99 and 1.01, and for his way
also the press one frame earlier and later (Big's `none:left` has no press, so it has two). A **pair** is (today,
braced) under one nudge. A pair **splits** when today lasts its 5 s hold and braced does not (a fall of any cause, or no
stand).

- **real:** the pair splits under the base and under every nudge.
- **mixed:** the pair splits under the base and under all nudges but one.
- **edge:** the pair splits under the base and under at most all nudges but two (with Big's two nudges: under neither).

For the two reserve drops (`med:s1:w10:hisway`, `med:s2:w2:hisway`) the same words read on the lowest reserve: a pair
**splits** when braced's lowest reserve is below today's by more than 0.10 (the report's own line) or braced falls while
today lasts.

### 4.2 Is braced worse at the slow end overall? (the pooled reading)

Beside the four named rides, over every Medium his-way ride that stands in both (13 per variant and nudge):
- **the 5 s lasts and balance falls,** pooled over the base and the four nudges (65 ride-runs each), today against braced;
- **the long hold:** on the `hisway^` riders, the time of each fall up to 8 s, paired by (seed, wave, nudge) between
  today and braced; the median of braced − today over the pairs where at least one falls, and how many fall sooner.

**Braced is called systematically worse at the slow end** if both hold: (a) braced has more pooled balance falls at
5 s than today by at least 5 (of 65); (b) in the long hold braced falls sooner on more pairs than later, with a median
difference of −0.25 s or less. Either alone is reported as "partly"; neither, "not shown".

### 4.3 The damping's size

A size **recovers the Medium rides** when, in G1, both `med:s1:w6:hisway` and `med:s2:w11:hisway` last 5 s under it,
and its Medium balance falls are at most today's 14 with his way's 0. Each size is reported with its Medium balance
falls and his-way falls against today's 14 and 0, and Big s3 `none:left`.

## 5. The trace (Q2 item 3)

On the base riders (G1, `today` against `braced`), for `med:s1:w6:hisway`, `med:s2:w11:hisway`, `med:s1:w10:hisway`,
`med:s2:w2:hisway` and Big's `s3:w6:none:left`:
- **where the rows part:** the first tS at which any `f`-row field differs between the two riders, and the first tS at
  which the bank, the board's roll or the heading differ by more than 1°;
- **the twist:** its angle and torque (`w` `twA`, `twT`; `o` `twAct`), and the braced legs' added stiffness, read
  every 0.25 s;
- **the speed through the water** (`f` `vW`) every 0.25 s;
- **which limit empties:** the reserve's three terms (`mg` margin, `kn` knees, `gr` grip) and `lim`, at the lowest
  frame and over the last second;
- **how the fall goes:** the capture point (`w` `cPA`, `cSA`, `cM`, `cHalf`, `bey`), the bank and roll, the rail, the
  heading, over the last 1.5 s, toward which side.

## 6. Predictions (before any row)

1. **Controls 1–5 hold** (the probe changes no physics; `flows=three` was frame-identical to the plain address on Big in
   3.6z and 3.8a).
2. **`ankleGain` nudges:** today lasts both Medium rides under 0.99 and 1.01 (the null floor's finding); braced falls
   both under both.
3. **Press nudges:** larger than the gain nudges (the rows part at the press, tS 0.15–0.35, in 3.8a), so at least one of
   the 8 (ride, press nudge, variant) results flips: either today falls or braced lasts on at least one.
4. **Verdicts:** `med:s1:w6:hisway` and `med:s2:w11:hisway` are **mixed or edge** (not both real);
   `big:s3:w6:none:left` is **real** under its two gain nudges (every body change tipped it in 3.8a–3.8d); of the two
   reserve drops, `med:s1:w10:hisway` (0.377 → 0.130) is **real** and `med:s2:w2:hisway` (0.149 → 0.034) **edge**.
5. **The pooled reading (§4.2):** braced is **partly** worse: more pooled balance falls (by 3–8 of 65), and in the long
   hold today also goes over on most of the waves where braced falls by 8 s, within 1 s of braced (median braced −
   today between −0.6 and 0 s).
6. **The long hold:** today's `med:s1:w6:hisway` and `med:s2:w11:hisway` (lowest reserve 0.000 at 5 s) fall before 8 s.
7. **The trace:** the rows part at the press (tS 0.18–0.25); the braced twist stays nearer its centre than today's
   (smaller |`twA`|); both slow to 1–3.5 m/s through the water by tS 4; today's lowest reserve 0.000 is the grip term
   (`gr`), while braced's falls end on the margin (the capture point beyond the feet across); the fall is a slow
   topple, the board and the body rolling over together, as 3.8c traced on Big s3 w3.
8. **The damping's size:** neither 0.5 nor 1 recovers the Medium rides (Compress's twist damping only moves 13.6 →
   12.8 → 12 N·m·s/rad); Medium balance falls 15–17 under each; so the conditional Big run does not happen.
