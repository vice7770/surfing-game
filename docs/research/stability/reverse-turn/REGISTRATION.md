# 3.8o registration: the reverse turn (rail to rail in Compress)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03, written 00:36–00:41 UTC and pushed at 00:41 UTC (`49a95573`), before any Canyon row of this round. Brief:
`BRIEF.md`. Branch `claude/reverse-turn` from `claude/pitch-ledger` `426bdc0e`. A measurement round: nothing in `src`
changes for the benches below, nothing changes in the game by default, nothing is served.*

## 1. The question

When the stick reverses after a full turn, how long does each part of the surfer and board take to answer (Compress first,
then tall and Crouch), and what holds the board on its old rail and its old turn? Answered in physics terms (rule 2).

## 2. The instrument

`reverse-probe.ts`: 3.8l's `pitch-probe.ts` with three read-only changes (its header):
1. **Drives.** `<stance>:rev` is 3.6j's, unchanged: the steer +1 (the board's left) from TURN_AT = 1.0 s for TURN_FOR,
   then −1 for TURN_FOR, then 0. `<stance>:revR` is its mirror (right first). `hisway:rev` / `hisway:revR`: his way
   (Compress from 0.2 s, the trim +1 from the stand released at vW ≥ 4.4 m/s) with the same reversals. The stick is a step
   (the probe's default `step` shape), as a pad flicked through centre; the keys' 0.2 s ramp is not used.
2. **An `r` row** after each `b` row: the bank ledger's roll views (`bankLedger`, steps 3.3l and 3.4i), exact through the
   standing solve's A⁻¹: `own` the body's lean acceleration by source, `dk` the deck's roll acceleration by source (the
   board's roll through the pair's solve), `bm` the moments on the body's bank row about the stance point, `brd` the moments
   on the board's rows about the roll axis, their totals, the body row's own-inertia and coupling terms, the closure.
3. **The `p` row only with `PITCH=on`** (off here; the pitch ledger itself stays on, as 3.8l's, so every other row is
   computed as 3.8l's).

Every other row is 3.8l's: `f` (stick, yaw rate, course, reserve, the fall's markers), `o` (heading `hdg`, `ask`, `bank`,
`bankRate`, `roll`, `rail`, the balance's reference and prediction, `aSat`), `w` (the closed yaw ledger `y*`, the roll
ledger `q*`, the twist joint, `jTw`/`sH`, the ankle torque `aT`, the swing), `b` (the balance's tick: `kLean`, `kTw`,
`kSent`, `kRaw`, `kLimA`, `kLimT` = the hips' ±100 N·m).

## 3. The benches

- **His address with the braced legs**, `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`
  (`braced`), and the same with `&deckHollow=dry` (`dry`).
- **Canyon Big** (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12`, the probe's organic drive (a rider placed prone at
  the lineup for every wave it detects, per script).
- **b2**: TURN_FOR 2.0 s, hold 6 s (the stick reverses at tS 3.0, centred at 5.0). **b1**: TURN_FOR 1.0 s, hold 5 s
  (reverses at 2.0, centred at 3.0). These are 3.8l's b2 and b1, so its `:left`/`:right` rides on the same waves are the
  release-only comparators.
- **Scripts** (each rides every wave, braced and dry, in one process per seed and bench; `jobs-main.txt`):
  `none:rev`, `none:revR`, `compress:rev`, `compress:revR`, `crouch:rev`, `crouch:revR`, `hisway:rev`, `hisway:revR`,
  `compress:left` (the control ride shared with 3.8l), `twin`. Six processes, `tools/queue.py` (at most 4 of mine, none
  started while 6 surfer-track or 8 machine-wide game processes run).

## 4. The read (`tools/reverse.py`, `tools/ride.py`; tests `tools/test_readers.py`)

**Signs.** Every quantity is read **toward the new turn** (+ the new way, − the old way): × s_new = −s1, s1 = +1 left first,
−1 right first, for the rider's signs (`ask`, `bank`, `bankRate`, `roll`, `rail`, `kLean`), the world yaw rate (`f.yaw`)
and heading (`hdg`, the board's forward axis; `crs`, the velocity), the yaw ledger, the bank ledger and the balance's
commands (`kSent`, `kRaw`, model's sign); the roll ledger (+ about board +z) × s1. Checked on 3.8l's b1 `compress:left` and
`:right` (tS 1.3–1.9): ask +45/−44°, bank +17/−14°, yaw +15/−16°/s, `kSent[1]` +18/−18 N·m, `qRid` −38/+36 N·m.

**The reversal instant t_rev** is the tS of the last frame whose stick is still the first turn's (the next frame carries
the reversed stick). Times are tS − t_rev, in steps of 1/60 s. An event is the first standing frame at or after t_rev
whose condition holds; 0 = it already held at t_rev; a ride that falls or ends first is "not reached" (counted; the
median is over the rides that reach it, with a censored median beside it when more than half reach it).

**4.1 The events** (medians and quartiles by stance and side, and both sides pooled, with counts):
1. the balance's lean ask crossing zero: `o.ask` (the lean asked of the body) and `b.kLean` (the lean the balance's tick
   is given);
2. the hips' twist command (`kSent[1]`) crossing zero, and reaching its limit the new way (within 0.5 N·m of `kLimT`);
3. the body's bank rate turning the new way (`bankRate` > 0), and the body's bank crossing zero;
4. the board's rail (`rail`, the roll against the local water) and roll (`roll`, against the vertical) crossing zero;
5. the yaw rate crossing zero (the old turn stops) and reaching 10°/s and 20°/s the new way;
6. the heading change the new way by t_rev + 0.25, + 0.5 and + 1.0 s (`hdg`; the course `crs` beside it);
7. how far the heading, the rail and the bank go on the old way after t_rev (the old-way excursion within 1.0 s for the
   heading, 0.5 s for the rail and bank, less the value at t_rev);
8. the state at t_rev: vS, yaw rate, rail, bank, ask.

**4.2 The falls**: the report's own labels (`scripts/stability-report.ts` `measure`, reimplemented in `tools/ride.py`; it
reproduces 3.8k's report labels on its b1 braced rows, 162 of 162 rides). Balance falls before t_rev, during the reversal
(t_rev to the stick's centring), after; wave; whitewater; lasting to the hold.

**4.3 The release-only comparison**: paired against 3.8l's `:left`/`:right` ride on the same wave and arm (the first
turn identical, then the stick centred instead of reversed): H at +0.25/+0.5/+1.0 and the yaw rate's zero crossing,
reversal − release.

**4.4 The ledgers over windows from t_rev**: pre [−0.25, 0), A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5), D [0.5, 1.0); per
ride the window's mean over standing frames (frames within 0.25 s of a fall left out; a window needs half its frames),
then the median over rides by stance, both sides pooled, new-way signs:
- the balance and body: ask, kLean, its reference and prediction (`rBank`, `pBank`), bank, bank rate, rail, roll, yaw
  rate, vS; the ankle's command and bound (`kSent[0]`, `kLimA`, `aSat`), the hips' command, raw command and limit
  (`kSent[1]`, `kRaw[1]`, `kLimT`, the share of frames at the limit), the ankle torque `aT`, the swing torque;
- **what holds the old rail**: the roll ledger board-alone (pressure, buoyancy, rails, fins, added mass, radiation,
  friction, the rider's residual, I·Δω), and the pair view: the moment by source on the pair's rows about the roll axis
  (`brd`: the water's righting, the rider's weight line, the carry, the ankle, the swing, the twist) and the deck's roll
  acceleration by source through A⁻¹ (`dk`, exact); the body's bank row (`bm`: gravity, the ankle, the swing, the carry;
  its own-inertia and coupling terms) and the body's lean acceleration by source (`own`);
- **what holds the old turn**: the closed yaw ledger board-alone (pressure, buoyancy, fins, rails, added mass,
  radiation, friction, the rider's residual, the twist joint's reaction on the board `jTw/sH`, I·Δω).
- **Which route the reversal takes** (added at the coordinator's note, before any row): whether the board's roll toward
  the new rail is driven first by the body's lean (the weight line `gravity` and `carry` in `dk`) or by the feet and hips
  acting on a body that keeps its posture (`ankle`, `twist`, `swing`), from the sign and order of the `dk` entries in
  windows A–C.

## 5. Controls

- **C1, identity of the shared ride**: this round's `compress:left` f, o, w, b rows equal 3.8l's row for row on 3.8l's
  fields, every arm and seed (`tools/samerows.py`).
- **C2, the prefix**: each `:rev`/`:revR` ride's f, o, w, b rows up to t_rev equal 3.8l's `:left`/`:right` ride's on the
  same wave (the drives differ only after the stick reverses).
- **C3, the bank ledger's closure**: `cl` (the attribution against the solve) under 10⁻⁹ rad/s on every frame read.
- `src` is unchanged for these benches, so no byte check and no quick report is owed by them; a what-if that adds a knob
  to `src` brings the byte check and the switch-off quick report (26 of 26 against `claude/braced-baseline`) with it.

## 6. The what-ifs (at most two; registered as an amendment before their rows)

Chosen from what §4.4 shows. Each is a probe-only knob, identity by default, a diagnosis and never a design: no default,
motor, bound, gain, weight or sense changes in the game. Candidates named by the brief: the hips' twist limit, the
balance's brake on its own lean, `railWet` (3.8m's switch, ported only if needed).

## 7. Predictions (before any row)

From what is known (3.6l: the balance aims at the finished lean and brakes its own; 3.8e: the board answers the lean
0.2–0.25 s later; 3.6v: the turn runs at the rider's limits about 0.1 s after any kick; 3.8k/3.8m: the run-on keeps turning
the old way after a release; 3.8k: the hips' command swings to ±100 N·m after a release). Compress, b2 (the full turn),
both sides pooled, medians:
- P1. The ask crosses zero within 0.05 s (the stick sets the lean asked at once).
- P2. The hips' command crosses zero within 0.1 s and reaches its new-way limit (100 N·m) within 0.2 s; it sits at a limit
  for more than half of windows A–C.
- P3. The body's bank rate turns the new way at 0.10–0.25 s (the balance's 0.1 s delay plus the muscles); the bank
  crosses zero at 0.35–0.7 s.
- P4. The rail crosses zero 0.15–0.3 s after the bank (the board follows the body), at 0.5–1.0 s; before that the rail goes
  further onto the old rail (old-way excursion below −1°) on more than half the rides (the board pushed out from under the
  body to start its lean back, 3.6l's "wrong way first").
- P5. The yaw rate crosses zero at 0.4–1.0 s; 20°/s the new way is reached by fewer than half the rides within 1.0 s.
- P6. The heading the new way by +0.5 s is ≤ 0 (still turning the old way) and by +1.0 s under 10°; against the release
  only, the reversal gains under 5° by +1.0 s.
- P7. What holds the old rail through A–B: the body's lean (its weight line, `gravity` in `dk` and `brd`, toward the old
  side) against the water's righting; the feet's ankle and the hips push the new way but are at their bounds. What holds
  the old turn through A–C: the hull's pressure and fins on the old rail (the yaw ledger's pressure term the old way once
  the rider's yaw input reverses).
- P8. Tall reverses faster than Compress, and Crouch slowest, on the bank and rail crossings (the deeper stance's lower
  ankle authority per lean, 3.8c).
- P9. `dry` against braced: the same response times within 0.05 s (the legs' water is not on the roll path).
- P10. Balance falls during or after the reversal on at least a third of the Compress b2 rides that stood through t_rev.
