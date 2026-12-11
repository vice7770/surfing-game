# 3.9h: the climb back up the face after a turn (registration)

*Surfer-track builder, Claude Fable 5.2, xhigh effort, 2026-12-11. Branch `claude/climb-back`, from `claude/held-line`
`31718979`. The work order is [BRIEF.md](BRIEF.md) (`605d9292`). Written from about 16:48 UTC, while the coordinator's
HOLD was in force: no game process, bundle, `tsc` or `vitest` had run for this round, and no row had been read for it.
What was seen before it is in §11.*

**The owner's question** (BRIEF §2). After the first turn takes him down to the lower face, can the rider turn back up
the face, climb to where the wave drives the board, and keep his speed past 5 s and 8 s, without more falls or a slower
turn? If he cannot, what stops the climb: the rider, the board or the water?

**Where the climb has to get to** (3.9q phase 8, read there after its rows): 2–6 m ahead of the crest, about 0.35–0.8 of
the face. There the water rises about 2.2 m/s on 17–20° for the whole ride. Below, this is **the band**.

## 1. The address, the sea and the harness

- **His address**, as 3.9q:
  `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb`.
- **The sea:** the Canyon, Big, `vb`, 12 periods, 8 s a ride (rule 16). Seeds 1–5; seeds 6–7 are held out (§8).
- **His way:** every drive stands as `hisway` does (Compress from 0.2 s after the stand, the trim forward from the stand
  and released at 4.4 m/s through the water).
- **The probes** (no `src` change in phase 1):
  - `climb-probe.ts`, a copy of 3.9q's `../held-line/sline-probe.ts` with the climb drive of §2.2 and its `c` row added.
    Every other script and row is the original's.
  - `climb-held.ts`, a copy of 3.9q's `../held-line/held-probe.ts` (3.9j's bot probe) with `--climb 1` (§2.3) and
    `facePicture` in its rider keys. With `--climb 0` it is the original.
- **The queue:** `tools/queue.py`, 3.9q's with the round's folder from the environment (`R39H`).
  - It starts nothing while `<scratch>/39h/HOLD` exists.
  - It reads `<scratch>/39h/caps` ("MINE LIMIT", now "2 8") before every start.
  - At most 2 game processes are mine at any time.
- **Runs, bundles and logs** go under `<scratch>/39h/`. Reader outputs quoted in the README go in `out/`.

## 2. Phase 1: the drives

### 2.1 The S-lines from his catch (3.9q's, unchanged)

`hisway:sline` and `hisway:sline1`, with `hisway` beside them as the straight ride. From tS 0.5 s (`sline`) or 1.0 s
(`sline1`) the stick steers toward the open side, aiming 50° from the fall line. The first step below 0.2 of the face
is labelled the up turn's start. The stick turns back above 0.6 of the face or 1.2 s later.

**A fact about this drive that the readings must carry.** The stick is already at full lock toward the open side from
tS 0.5 or 1.0 s, because the aim is 50° and the board points down the face. So the "up turn's start" is a label on a
turn already asked for, and not a new stick movement. 3.9q phase 8 measured it: the board turns 6.7–8.3° in the first
second of that lock.

**These drives cannot show a climb.** Their up turn is cut 1.2 s after the label, after about 21° of heading. 3.9q
phase 7 read 0 of 42 first up turns climbing 0.1 of the face or more. So a climb drive is registered now (BRIEF §5
allows one when the S-lines never reach a climb's start).

### 2.2 The climb drive from his catch: `hisway:climb` and `hisway:climb1` (new, probe-only)

A test rider's stick. Nothing holds, pushes or turns the board but the game's own rider.

- **Until the S-line's up turn ends, it is the S-line.** `climb` is `sline` and `climb1` is `sline1`: the same open
  side, the same straight run, the same aim, the same label below 0.2 of the face, and the stick at full lock toward
  the open side for the 1.2 s after it. This gives the control of §9.2.
- **Then it keeps turning: the climb.** With d the wave's travel (the wave frame's direction, read before the step) and
  θ the board's heading from d toward the open side:
  - stick = clamp(2.5 × (Θ − θ), −1, 1) toward the open side, with Θ = 85°;
  - so it stays at full lock until the board is within 23° of lying along the crest, then holds that heading.
  - Θ is inside the measured bottom turns' 69–92° of heading (Shormann and in het Panhuis 2020).
- **The turn down starts by the wave's clock.** The climb ends, and the turn down begins, on the first step that meets
  any of these (read from the label on):
  - **T1, the lead:** the wave frame is valid, the crest gains on the board by more than 0.5 m/s (the crest's speed less
    the board's shoreward speed over the ground), and at that rate the board is within 0.9 s of being 4 m ahead of the
    crest. 0.9 s is the median time today's Compress board takes to turn back after a reversal (3.9j's rb1, A0);
  - **T2:** the board is above 0.6 of the face (the S-line's rule);
  - **T3:** 4.0 s have passed since the label. This is a time-out: the climb did not come.
- **The turn down, then the line.** stick = clamp(2.5 × ((k + shift) − θ), −1, 1) toward the open side, where:
  - k is the keep-pace heading (cos k = (c − the flow along d) / the speed through the water, c the crest's speed), read
    each step, as 3.9q's `keepPace`;
  - shift is 0 while the board is 2–6 m ahead of the crest, −10° under 2 m (run ahead) and +10° over 6 m (let the
    crest come), as 3.9q phase 9's band.
- **It climbs again** on the first step below 0.2 of the face and more than 6 m ahead of the crest, at least 1.0 s
  after a turn down began.
- **To 8 s or a fall.**
- **Its row** (`c`, each standing step, read only): the phase, the stick, θ and the two courses (through the water, over
  the ground), k, the shift, the metres ahead of the crest, the wave frame's height on the face, the crest's speed, the
  closing speed, T1's time, the S-line's share and face height, and which of T1–T3 fired.

The numbers above (Θ 85°, 0.9 s, 4 m, 4.0 s, ±10°, 1.0 s) are fixed here, before any row. They are not tuned on rows.
If the dose check of §9.3 fails, the drive is re-dosed once, by a dated amendment written before its rows.

### 2.3 The held start, on both waters (3.9j's C2b, with the climb)

3.9g's right water (`&flowW=kinematic`) breaks the catch, so it can only be read from a held start.
- `climb-held.ts --rule vb --size big --sstart held --climb 1`, seeds 1–3, on today's water and on
  `--extra '&flowW=kinematic'`.
- The rider is placed as C2b placed him: 50° from the fall line, Compress, 5 m/s, C1's controller until the first step
  below 0.2 of the face. From that step the drive is §2.2's (1.2 s of full lock, the climb, T1–T3, the turn down, the
  line). Each S-line rider gets a wave frame of his own for it.
- Its samples add §2.2's `c` fields, the rail, the body's bank, the lean asked and the legs' load.

## 3. The arms

- **A0:** his address.
- **P2:** his address with `&facePicture=on` (3.9q phase 22's switch, off by default). It removes some first-turn
  falls, so it may let more climbs start.
- **Others only by a dated amendment, before their rows.** One is named now as a candidate, not registered:
  `&reverseDip=sink-pace-compress` (A1), because the turn down is a reversal in Compress and A1 turns back about 0.3 s
  sooner. I will propose it only if the climb drive reaches its turn down standing on 10 rides or more in A0.

Both arms ride in one process a seed, on the same waves, with all five scripts (`hisway`, `hisway:sline`,
`hisway:sline1`, `hisway:climb`, `hisway:climb1`). Each rider reads the water and never pushes it.

## 4. Phase 1: what is read

**Frames and signs.** tS is seconds from the first standing step. tU is seconds from an up turn's label. Speeds are
through the water at the board (vW) and over the ground (vG), horizontal, m/s. θ is the heading from the wave's travel,
+ toward the open side. The height on the face is given two ways: the S-line's share (the solver's surface ±8 m along
the fall line) and the metres ahead of the crest with the wave frame's height. In metres, the height is the share
times the face's height.

**Per up turn** (every up turn; the first of each ride is the main sample):
- **the place over time:** the share, the height in metres and the metres ahead of the crest, at tU 0, 0.5, 1.0, 1.2,
  2.0, 3.0 and at each event below;
- **the turn:** θ and both courses at the same times; the heading change by 0.5, 1.0, 1.2 and 2.0 s; the yaw and roll
  rates; the radius (vW over the yaw rate) by the rail, in the bins 20–25, 25–30, 30–35, 35–40 and 40° or more;
- **the board:** the rail on the water and the roll from the world's level; the legs' load over the weight (the rider's
  mean contact force along the board's up);
- **the rider:** the lean asked, the body's bank from the vertical, and its lean from the force line (the leg line
  against the mean contact force over 0.2 s, in the plane across the heading); the ankle's command, raw and sent, and
  whether it is at its range; the reserve and what limits it;
- **the speeds:** vW and vG;
- **the budget by term** along the path, as 3.9q phase 7's (`../held-line/tools/stallread.py`): gravity, the hull's
  pressure, friction, the fins, the water on the body, the rest, and the sum against the measured change;
- **the yaw's sources** from the board's yaw ledger (the water's parts against the rider's), for the weathervane;
- **how it ends.**

**The events of a climb** (from the label, standing):
- **t_k:** the first step the course over the ground is at or past the keep-pace heading (the crest stops losing
  ground);
- **the farthest point:** the most metres ahead of the crest, and when;
- **t_band:** the first step back within 6 m of the crest after the farthest point;
- **a climb reached:** the first step at or above 0.3 of the face, having been below 0.2, with vW at 6 m/s or more,
  standing, within 4 s of the label;
- **the turn down:** which of T1–T3 fired; then the time until the board's yaw turns the new way for 0.1 s (3.9j's G3
  measure, `../held-line/tools/turnback.py`'s rule).

**The ends, in this order:** fell in the turn before t_k; fell between t_k and the band; fell on the band before the
turn down; fell in the turn down or within 0.5 s of it; fell on the line after it; stalled (a balance fall under 6 m/s);
timed out and rode on; stood 8 s. A fall is to the inside or the outside by the body's bank on its last row, and by the
face (toward it or toward the beach).

**The bins:** vW at the label (7–9, 9–11, 11–13 m/s) by the share there (under 0.1, 0.1–0.2). Later up turns are
binned the same way and marked.

**A0 against P2:** every measure above side by side, paired by seed, wave and script.

**The S-lines** are read with the same reader up to their 1.2 s cut, and with 3.9q's `sline.py` as before.

## 5. Phase 1: the rule that names what limits the climb

Named by term, with rows, in three steps. Steps 1 and 2 are measured. Step 3 is a replay and is labelled inferred.

1. **The time ledger.** From the stick's full lock to t_k, split as 3.9q phase 8 split the first 15°: the stick to the
   lean asked, the ask to the body's bank, the bank to the heading (now to the keep-pace heading). The first two parts
   are the rider's; the third is the board's and the water's.
2. **The distance and speed ledgers.** The metres the board runs ahead of the crest until t_k, the metres it wins back
   by t_band, and the speed lost over each stretch, by the budget's terms.
3. **The replay** [I]. A point on the wave's travel line: the gap g ahead of the crest, the speed v, the heading θ.
   dg/dt = v cos θ − c, with each first up turn's own start (g, v, θ, c) and its own measured yaw rate and measured
   change of speed. It runs until g is 6 m after the farthest point (arrived), v is under 6 m/s (stalled) or 4 s. Then
   it is run again with one thing changed at a time:
   - **the rider's delay removed:** the measured heading moved earlier by step 1's two rider parts;
   - **a real carve:** from the step the rail first reaches 30°, the yaw rate is v / 4.0 m (the measured bottom turn's
     radius) instead of the measured one;
   - **no fall:** a turn that fell runs on at the median yaw rate and loss of the turns that stood, at the same tU;
   - **a straight board's drag:** the measured change of speed replaced by 3.9q phase 7's table at the foot for a board
     not turning (−1.57, −1.65, −1.72 and −1.86 m/s² at 11–13, 9–11, 7–9 and 6–7 m/s);
   - **the right water:** not replayed. It is read from §2.3's two waters directly.

   **What limits the climb** is the one change that most raises the share of first up turns arriving at 8 m/s or more.
   Every change is ranked, and the pairs are given too. If no single change brings a quarter of them there, the answer
   is "no one term", and the best pair is named.

**Checked against the real thing:** the replay's own arrivals with nothing changed are set against the climb drive's
measured arrivals. If it calls fewer than two thirds of the rides right (arrived, stalled or neither), step 3 is not
used and steps 1 and 2 answer alone.

**Whose side each answer is on** (BRIEF §5):
- the rider's delay or the fall: the rider's own movement;
- a real carve or a straight board's drag: the board's;
- the right water, the weathervane, the face's flow at the foot: the water's.

## 6. Predictions (written before any row of this round)

Probabilities are mine. A0, seeds 1–5, unless said. 3.9q's A0 had 42 first up turns on the two S-lines; the climb
drives ride the same waves.

| # | Prediction | Probability |
|---|---|---|
| 1 | The controls of §9.1 and §9.2 pass at the first try | 0.75 |
| 2 | In the first 1.2 s the climb drives fall as the S-lines do (by construction): 19–22 of about 42 in A0 | 0.9 |
| 3 | Held past 1.2 s, more fall before the band: 28–38 of about 42 first climbs end in a fall before t_band | 0.55 |
| 4 | Of the climbs standing at 1.2 s, the course passes keep-pace within 4 s on 60 % or more | 0.6 |
| 5 | t_k is 1.6–2.6 s after the label (p50 of those that reach it) | 0.5 |
| 6 | The board is 6–8.5 m ahead of the crest at the label (p50) and 9–13 m at the farthest point | 0.6 |
| 7 | Climbs reached (0.3 of the face at 6 m/s or more, within 4 s): 2–10 of about 42 | 0.45 |
| 7a | … 0 or 1 | 0.3 |
| 7b | … more than 10 | 0.25 |
| 8 | Those that reach the band arrive at vW 5.5–7.5 m/s (p50) | 0.55 |
| 9 | T3 (the time-out) ends more climbs than T1 among those standing at the climb's end | 0.4 |
| 10 | Of the rides that reach the turn down standing, more than half fall in it or within 0.5 s, most toward the face | 0.55 |
| 11 | No climb-drive ride stays at 6 m/s or more through tS 8 | 0.7 |
| 12 | C1, climb drive against S-line, paired: the time above 0.3 over tS 2–8 has a median difference of 0.00 | 0.6 |
| 13 | V1, the same pairing: vW at tS 5 has a median difference of 0.00 (a fallen ride counts 0) | 0.6 |
| 14 | P2: 5–12 fewer first climbs fall before t_band than A0's | 0.5 |
| 15 | P2: t_k comes 0.1–0.4 s later than A0's (paired, both standing) | 0.5 |
| 16 | P2: at least 3 more climbs reached than A0 | 0.4 |
| 17 | The held start on the right water reaches more climbs than on today's (of 44 lines each) | 0.65 |
| 18 | The replay calls two thirds or more of the rides right | 0.6 |
| 19 | The rule of §5 names "a real carve" | 0.4 |
| 19a | … "the rider's delay removed" | 0.2 |
| 19b | … "no fall" | 0.15 |
| 19c | … "no one term" | 0.2 |
| 19d | … "a straight board's drag" | 0.05 |
| 20 | Phase 1 ends in a stop with options (the limit is not the rider's alone, or the fix needs his choice) | 0.7 |
| 21 | A rider-side switch is built in phase 2 and passes §7 on seeds 1–5 | 0.1 |

**Why I expect this.** 3.9q phase 8 found the first 15° of heading takes about 1.3 s at full lock, half of it the
rider's lean and half the rail's small size, while the board runs from 7.8 to 10.6 m/s and to the foot. The board then
outruns the crest by about 4 m/s until its course passes 45–52°. On a rail of 30–40° the game's carve is 9.5–12.5 m
wide, so a quarter turn carries the board that far again toward the beach, and the foot takes about 1.7 m/s each
second meanwhile. So I expect the boards that stay up to reach the band late and slow. The November face-hold study
(§8) found its riders fell toward the face when they turned back down, so I expect the turn down to be the next fall.

## 7. The lines (BRIEF §6, tightened where said)

The order of judging: stability and agility first, then speed. Each line is an arm against A0 on the same seeds, waves
and scripts. Seeds 1–5 first.

**The benches** (phase 2; phase 1 reads the first three for A0 and P2):
- **1a:** `hisway`, `hisway:sline`, `hisway:sline1`, seeds 1–5;
- **the climb drives:** `hisway:climb`, `hisway:climb1`, seeds 1–5;
- **the held start:** §2.3, seeds 1–3, both waters;
- **hw:** `hisway`, `hisway:left`, `hisway:right`, `hisway:rev`, `hisway:revR`, seeds 1–3, 8 s;
- **rb1:** the 1 s reversal in the four stances, seeds 1–3, 5 s (3.9q amendment J's job lines).

**Stability**
- **S1:** balance falls by tS 8 are no more than A0's on 1a, on hw and on the climb drives, each bench counted alone.
- **S2:** falls in the first up turn (in it or within 0.5 s of its end, or in the drive before it: 3.9q's L1 count)
  are no more than A0's, on 1a and on the climb drives. On the climb drives the count is also given to t_band.
- **S3:** the stability report.
  - The quick report after each `src` change; the full report before the hand-back.
  - With the switch off, both equal the baselines exactly, in every field.
  - With it on, every regression is listed and explained, by CLAUDE.md's wording: a ride that lasted its hold and now
    falls; a balance fall 0.25 s or more sooner; a lowest reserve down by more than 0.10.
  - **Tightened:** the same three rules are also read ride by ride on hw and on 1a, as 3.9q's `regress.py` did.

**Agility**
- **G1:** the first up turn's heading change by 1.2 s (every pair, the last standing step if sooner, median; 3.9q's
  L6, `../held-line/tools/p5lines.py`) drops by at most 2°. Read on 1a and on the climb drives.
- **G2:** the turn back is not slower: 3.9j's G3 measure, the paired median time from the reversal until the board
  turns the new way, on rb1's Compress rides and on hw's `rev` and `revR`, is not above A0's by more than 1/60 s.
  **Tightened:** it is also read at the climb drives' turn down, where both arms reach it.

**The climb and the speed**
- **C1:** on the climb drives, the time above 0.3 of the face over tS 2–8 (paired median, a ride that falls
  counts only the time it stood) is higher than A0's, and more first climbs are "reached" (§4).
  **Tightened:** the same must hold with the band as the ruler (the time 2–6 m ahead of the crest with a valid wave
  frame), because 3.9q phase 8 found the share misreads boards far ahead of the crest late in a ride.
- **V1:** on the climb drives, the paired vG and vW at tS 5 and at tS 8 (a fallen ride counts 0) are higher than A0's
  on the median, and fewer rides stall (balance falls under 6 m/s by tS 8).
  **Tightened:** a median difference of exactly 0.00 does not count as higher.

**Pass:** S1–S3 and G1–G2 are met, and C1 and V1 are better. An arm that passes only by trading one line for another
is reported as that trade, with both numbers.

**The held-out seeds.** An arm that passes on seeds 1–5 runs again on seeds 6–7, with its predictions written and
committed first. It is reported as passing only if every line holds there too.

## 8. Phase 2: the fix or the options

**Stop after phase 1 and hand back the options** if §5 puts the limit on the board's or the water's side, or names no
one term, or if the fix needs a design choice. Each option goes back with what it would cost and a picture. These are
Vicente's calls.

**If the limit is the rider's own movement** and a physical change follows:
- The option is named in a dated amendment before any `src` line is written for it. The amendment gives the lines
  changed, the physical reason, the predictions per line of §7, and how the option differs from each prior attempt
  below.
- It is a `devParam` switch, off by default and pinned off online, routed as `?hipLead` is: `PhysicalMode.ts`
  (`hipLeadSwitch` at :1607, spread into `surfZoneConfigFor` at :653), `SurfZoneConfig`, `AttachedRiderOptions`.
- Every default path stays byte-unchanged (§9.5).
- No hidden force, no scripted path, nothing that holds him on the face, nothing that takes the turn from the stick or
  holds the board's turn back in the middle of a turn.

**Prior attempts that an option must not rebuild.** Found in the reading for this round; the first group I read myself,
the second comes from two read-only sweeps and is not all re-checked.

*Read by me:*
- **The November face-hold study** (`docs/research/face-hold-2026-11-10/`, the old rider, a 20° test face): five routes
  to carve up a moving face and back, none shipped. Its do-not-retry list: capping the lean by rail room; a neutral
  lean from the water's or the board's acceleration; keeping the feet's catch on a reversal; a lean that may only lead
  the turn's pull; a palm brace. Its failing step each time: the board comes back round before the body has crossed to
  the shore side. More speed (8–12 m/s) and a milder climb fell as often.
- **3.5s, the hold of the line** (`docs/research/new-rider/3.5/hold-line.md`): a heading hold inside the balance's
  reference. Verdict there: not for his address; every ride ended turning back up the face at 4–5.5 m/s.
- **3.9q phases 2, 3, 5 and 22:** `?upTurn`, the rail cap, the measured rail rows and `?facePicture`. Each traded
  first-turn falls for turn along one line.
- **3.9q phases 17–21:** a lean asked of the balance or the ankle toward the face. None held a bank.
- **The legs' rise** (`AttachedRider.prepareLeg`): letting Compress go, the legs rise no faster than the stance's
  spring can catch the body (`projectionCatch`: about 0.6 m/s on the new rider's knees, by its formula). An extension
  through a turn meets this first.

*From the sweeps:*
- **Unloading upward at a turn** (3.8r's V3, Compress let go at the reversal): the board swung 7.4° further the old way
  and falls went from 9 to 16. "Unloading down is the lever, not up."
- **A sink at the turn's entry** (3.8u), **a dip by hand** (3.8d; his word: "it does increase but also makes it more
  unstable because of the quick stance change"), **the knees sinking with the load** (`?carveFlex`, the old rider).
- **A faster or staged lean:** 3.2L, the September lean-in study, 3.6b, 3.6i, 3.6l, 3.8o, 3.8p, 3.8u, 3.8v, 3.9j's A2
  and 3.9l's hip throw (his word: "spins out of control").
- **The rider's weight along the board in a turn:** 3.8z `?carveTrim`, 3.9b `?stanceFwd`, 3.9d `?carveRelease`.
- **A pump for speed:** 3.9o and 3.9p. The push alone gives about +0.2 m/s; the legs' press nets a loss.
- **A speed source with no reaction:** `CARVE_CARRY`, removed for the new rider by ruling 29; and lowering the drag,
  which the advisor called another `CARVE_CARRY`.

What he liked and is kept as a switch: 3.8t's reversal sink with the doubled pace (`?reverseDip=sink-pace-compress`,
A1; "turn looks much faster and stable, good direction", 12-10).

## 9. The controls (pass or fail)

1. **A0 and P2 are 3.9q's.** On the new bundle, every row of `hisway`, `hisway:sline` and `hisway:sline1` equals 3.9q's
   on the same seed: A0 against phase 2's `sl/A0` (seeds 1–5), P2 against phase 22's `sl/P2`. Byte for byte, the
   wall-clock fields and the rows the new probe adds left out, as 3.9q's `p22ctl.py` compared.
2. **The climb drive is the S-line until the S-line turns back.** On each wave and arm, every `f`, `o`, `w`, `b`, `r`
   and `lc` row of `hisway:climb` (`climb1`) before the step `hisway:sline` (`sline1`) starts its first down turn equals
   that S-line's row.
3. **The dose** (A0, the first climbs standing 1.2 s after the label):
   - on at least half, the heading reaches 62° from the wave's travel (the stick leaves full lock) or T1 fires first;
   - T1–T3 each fire only when their own condition holds on that step's `c` row (checked on every ride).
   - If T3 ends most climbs, that is a result, not a failed dose.
4. **The held start is C2b's.** `climb-held.ts --climb 0` gives 3.9j's C2b files key for key on A0, both waters, seeds
   1–3 (the wall clock aside). With `--climb 1`, every sample before the first trigger equals the `--climb 0` file's.
5. **The switch off is today's game** (phase 2): with the option absent, every row of every bench equals A0's byte for
   byte, and the stability report equals the baselines.
6. **The tests** (phase 2): the option's own test, then the whole suite before the hand-back, one process at a time.

A failed control stops the lines it anchors until it is explained.

## 10. The order of work

1. This registration, committed and pushed before any row.
2. While the HOLD stands: nothing runs.
3. When it lifts: the probes, tools and jobs committed; the bundles built once from a clean tree; one smoke run of one
   seed to see that the drive runs as written (disclosed, not scored, not used to tune).
4. Phase 1's runs: seeds 1–5 from his catch (5 processes, 2 at a time), then the held start (12 processes).
5. The controls, then the readings of §4, then §5's rule.
6. The stop with options, or phase 2 by amendment.

## 11. Seen before this registration (disclosed)

- **No run, build or row of this round.** The HOLD was in force from the dispatch.
- **Read:** the brief; CLAUDE.md; 3.9q's README (the plain list, phases 1a, 7 and 8 in full, phase 22's first-turn
  bench) and its registration's N.4; 3.9j's README (part C, C2b); the November face-hold study; 3.5s's verdict; the
  advisor's 3.2r, 3.2s, step 5e and 3.9f answers in the water-physics consult log; the probes' drive code; the legs'
  code in `AttachedRider.ts`; the switch pattern in `PhysicalMode.ts`.
- **Two read-only sweeps by subagents** (no process started): the studies, the November folders and the stability
  READMEs; and the consult log, How the Surfer Moves version 95, the handoff, the movement map and clip 41's review.
- **Numbers already published that the predictions lean on:** 3.9q phase 7's line over time (the board 7.2 m ahead of
  the crest at tS 1.5 and 9.6 m at tS 2, at 10.4–10.7 m/s); phase 8's split of the first second and its carve radii;
  phase 1's 19 of 21 fast first turns falling (20 by the coordinator's count); phase 22's 21 → 13 of 43 with P2; C2b's
  +24° and +42° in 1.2 s.
- **Not read:** any 3.9q or 3.9j row file with a new reader. The S-lines' rows of 3.9q are on disk; this round's
  reader will first see them after this commit.

## 12. Amendments

Dated, and committed before the rows they govern.

### Amendment A (2026-12-11, about 19:07 UTC; before any build, run or row of this round)

**A.1 Round 3.9r changed nothing this round stands on.** The owner chose "Snap first" at about 16:31 UTC, so 3.9r
took the movement slot first. Its phase 1 is done (`claude/fast-snap` 261f6275) and built nothing:
`git diff 31718979 261f6275 -- src scripts` is empty (checked at 18:51 UTC). So the base revision, §9.1's reference
rows and every prediction of §6 stand as written. The coordinator lifted the hold at about 18:50 UTC.

**A.2 Seen since the registration (disclosed).** 3.9r's README and `out/d1-chain.md`, read after §6 was committed and
before any row of this round. I checked each of these against its file:
- On flat water the board's heading turns about as fast as a banked turn at the body's lean, g tan(lean) / V (the
  quarter-second windows of `out/d1-chain.md` agree within about 20°/s). At the lean's full 50° that is 96, 71 and
  59°/s at 7.0, 9.4 and 11.4 m/s.
- The lean asked comes in at `LEAN_IN_RATE` 1.4 rad/s (`AttachedRider.ts:778`), and the body's lean trails it: about
  10° at +0.5 s on its D1 rows, when 40° is asked.
- On the new rider the old twist rotor rests (`twistStep` sets the twist asked and returns, `AttachedRider.ts:6126`).
- Its D3 (from a real catch, 9.5 m/s): a turn back pressed out of an up turn keeps turning the old way (−26° at
  +0.5 s with Snap, −29° without), and the lean passes zero 0.89 s after the press with Snap, 0.86 s without (9 of 17
  plain turn backs never cross).

No number of this registration is changed by them. T1's lead of 0.9 s was taken from 3.9j's rb1, and 3.9r's D3
gives the same time from another bench. No prediction is changed: they were written before I read these.

**A.3 The climb drive's details, fixed before its code runs.**
- T1–T3 are read from the label on and written in the `c` row. They act from the step the S-line's up turn ends, and
  not before, so §9.2's control holds. T3's 4.0 s count from the label.
- On a later climb (§2.2's "it climbs again") the triggers act from the step after the one that starts it.
- The crest's speed and k are held at their last readable values through gaps, as 3.9q's `placedStick` holds them. If
  no k was ever readable, the turn down aims 50° from the wave's travel (the S-line's angle). The shift is 0 when the
  metres ahead cannot be read.
- The `c` row carries the values the drive read before the step.
- With `BODYROW=on` the probe also writes 3.9q phase 17's `bd` row (the body's place) on S-line and climb rides, for
  §4's lean from the force line. Read only.

**A.4 The held start rides both arms in one process.** §2.3 and §10 planned 12 processes. Instead each seed and water
is one process (6 in all), with `--arms 'A0=;P2=&facePicture=on'`:
- each arm's rider options are built from the address plus the arm's extra, as the S-line probe builds its variants
  (the process stops if any key outside the rider's differs from the base);
- on each crest, each arm rides an S-line rider and a climb rider, both placed as C2b placed its S-line rider, each
  with a wave frame of his own. Riders read the water and never push it;
- the original S-line rider of 3.9j's probe stays as it was. §9.4's control is read on it (equal to C2b's files), and
  A0's new S-line rider must equal it sample for sample (a check of the new stepping code).

**A.5 Control §9.1's rows.** Compared: every row kind 3.9q's files hold (`stand`, `weights`, `sd`, `f`, `o`, `w`, `b`,
`r`, `s`, `lc` and the closing rows), in order, on `hisway`, `hisway:sline` and `hisway:sline1`. Left out: the
wall-clock fields, and this round's new `c` and `bd` rows. 3.9q's A0 reference was made with `BODY=on` (its body
tap writes to files of its own); this round's runs do not set it.

### Amendment B (2026-12-11, about 19:20 UTC; after the smoke run, before any registered run or row)

**B.1 The smoke run (disclosed; not scored, nothing tuned on it).** Bundles built from a4565b28 at 19:11:33 UTC. One
seed outside both sets, seed 8, 4 periods: `jobs-smoke.txt` (the catch probe with both arms and the five scripts; the
held probe on today's water with both arms). It ran 19:11:38–19:18:36 UTC.
- What I saw of it: the probes run and write their rows; §9.2's control passes on its 16 climb rides; §9.3's dose
  reads 7 of 12; the held probe's new S-line rider equals the original on its 3 crests, and each climb rider equals
  its S-line rider until the climb takes the stick.
- I read one climb ride's rows frame by frame (A0, wave 1) to check the drive's logic, and the reader's tables on the
  smoke's 16 first up turns to check the reader. On that one ride the board turned to 82° before T1 fired, then lost
  its speed through the water while the stick was reversed, and came off near the crest.
- No number of the drive, no line and no prediction is changed after it.

**B.2 Reading details fixed now** (the readers are committed with this amendment, before any registered row):
- **The time ledger (§5.1)** is split as 3.9q phase 8's `turnsplit.py` did, with t_k in place of its t15: t0 is the
  first standing frame whose stick's lean (`o.want`) is at full lock toward the open side (it comes before the label);
  part 1 runs to the lean asked at half its full 50°; part 2 from there to the body's bank at half of its value at
  t_k; part 3 from there to t_k.
- **The body's bank from the vertical** is the `o` row's `bank`, as in the earlier rounds. The leg line's tilt (the
  `bd` row) is given beside it, and is what the lean from the force line is measured with.
- **The replay (§5.3)** is run on the climb drives' first climbs. v is the speed through the water, θ the heading
  from the wave's travel, and the crest's speed is taken less the flow along the travel at the label
  (dg/dt = v cos θ − (c − flow)), both held at their values at the label. A ride whose measured rows end (a fall)
  before the replay ends counts as "neither" unless the "no fall" change is on. In the "real carve" change the heading
  stops at the drive's own aim, 85°.
- **A measured arrival**, for the replay's check: the first of these within 4 s of the label, standing: back within
  6 m of the crest after the farthest point (arrived); vW under 6 m/s (stalled); else neither.

### Amendment C (2026-12-11, about 19:31 UTC; phase 1's runs are going, no row of this round has been read)

**C.1 The S-lines' rows of 3.9q were read with this round's reader** (about 19:25 UTC; `tools/climbread.py` as
committed in b5b78881, on `<scratch>/39q/runs/p2/sl/A0` and `p22/sl/P2`, seeds 1–5). These are the rows control 1
compares this round's S-lines against. §11 said the reader would first see them after the registration. Every reader
(`climbread.py`, `lines.py`, `controls.py` in b5b78881; `replay.py`, `heldread.py` in 438558df) was committed before
that read. What it showed, on first up turns in A0:
- the board is 7.1 m ahead of the crest at the label, at 10.7 m/s through the water, heading along the wave's travel
  (θ 0.2°), with the stick at full lock for 0.60 s already;
- 24 of 42 reach t_k (p50 2.12 s after the stick's full lock; the rider's two parts 0.73 s of it);
- in every bin of the rail, the board's yaw rate is close to a level banked turn's at that rail and speed,
  g tan(rail) / vW: 22.8 against 21.8 °/s at 20–25°, 37.1 against 33.0 at 30–35°, 68 against 51 at 40° or more.
One reader column was corrected after that read (de54de58: the banked turn's reference used the bin's middle rail).

**C.2 The replay (§5.3), before it sees a row.**
- **A correction.** "The rider's delay removed" is "the measured heading moved earlier". `replay.py` read the yaw
  rate later but started from the label's heading. It now starts from the heading the ride had that much later, as
  §5.3's words say. The place at the label stays the ride's own; the replay does not move the turn up the face.
- **An addition, reported beside "a real carve".** §5.3's 4.0 m is the radius of Forsyth et al. 2024's surfers'
  bottom turn (1.9 rad/s at 7.3 m/s, a pull of 1.41 g; `docs/research/bottom-turn-entry-study.md`). The game's board
  is at 10.7 m/s at the label. There v / 4.0 m is 153 °/s and a pull of 2.9 g. So a second carve is replayed:
  **the real pull**, the yaw rate 1.41 g / v from the step the rail first reaches 30°, the heading stopping at 85°.
- **The rule is unchanged:** the four registered changes are ranked as written. If "a real carve" leads and "the
  real pull" does not reach a quarter, both are reported, and the answer is worded as "a carve tighter than a real
  surfer's at this speed".

### Amendment D (2026-12-11, about 20:22 UTC; after phase 1's rows from his catch were read, before any row of the drives it adds)

**D.1 Where phase 1 stands** (his catch, seeds 1–5; the held start's runs are still going and unread but for seed 1 on
today's water). Controls 1–3 pass. On A0's 42 first climbs:
- no board comes back within 6 m of the crest at 6 m/s or more; 15 come back, at a median 5.0 m/s;
- the board leaves the crest's 6 m 1.25 s after standing; its course keeps pace with the wave 2.20 s after the stick's
  full lock (p50, 23 rides);
- §5's rule, as registered, names "the rider's delay removed" (12 of 42 arrive at 8 m/s or more; no other single
  change brings more than 1). A check added after the read moves the speed's change with the heading: then 2 of 42.

**D.2 Why two drives are added.** The two registered starts already differ by when the stick begins: `hisway:climb`
from tS 0.5 and `hisway:climb1` from tS 1.0. Half a second sooner, the boards that come back are at 5.2 against 3.9 m/s
(7 and 8 rides). When the stick begins is the player's own lever, and the earliest start is not yet measured. So:
- `hisway:sline0` and `hisway:climb0`: `hisway:sline` and `hisway:climb` with the S-line's controller from tS 0, the
  first standing step. Nothing else changes. Probe-only: the parser gains two names.
- They ride with `hisway:sline` and `hisway:climb` in one process a seed (seeds 1–5, A0 and P2), from a new bundle
  (`bin/climb-probe-d.mjs`).

**D.3 Controls.** In the new files, every row of `hisway:sline` and `hisway:climb` equals phase 1's file on the same
seed and arm (the wall-clock fields aside; `controls.py c1` with those two scripts). §9.2 holds for `hisway:climb0`
against `hisway:sline0`. T1–T3 as §9.3.

**D.4 What is read:** `hisway:climb0` against `hisway:climb`, paired by seed, wave and arm: tS at t_k; the farthest
point; boards back within 6 m of the crest, and of those at 6 and at 8 m/s or more; falls before the band; §7's S1,
S2, G1, C1 and V1 with `hisway:climb` as the base. It is a dose of the stick's timing, not an arm: no line can make it
a candidate, because it changes no code.

**D.5 Predictions** (A0, `hisway:climb0` against `hisway:climb`, about 21 pairs):

| # | Prediction | Probability |
|---|---|---|
| D1 | t_k comes 0.2–0.45 s sooner in tS (paired median, both reach it) | 0.6 |
| D2 | The farthest point is 0.5–1.5 m nearer the crest (paired median) | 0.55 |
| D3 | Boards back within 6 m arrive at 5.8–7.2 m/s (p50; `hisway:climb`'s is 5.2) | 0.5 |
| D4 | At least 3 come back within 6 m at 6 m/s or more (`hisway:climb`: 0) | 0.5 |
| D4a | … at least 1 at 8 m/s or more | 0.15 |
| D5 | Falls before the band are no more than `hisway:climb`'s | 0.6 |
| D6 | No `hisway:climb0` ride stands 8 s | 0.75 |
| D7 | C1 (by the band) and V1 (vW at tS 5) keep a paired median of 0.00 | 0.7 |

**D.6 A1 is not proposed.** §3 named `&reverseDip=sink-pace-compress` as a candidate if 10 A0 climbs reached the turn
down standing; 21 did. But the boards reach the turn down at a median 6.7 m/s, 9.4 m ahead of the crest, and none is
back on the band at 6 m/s. A quicker turn back down has nothing to keep, so it is not run.

