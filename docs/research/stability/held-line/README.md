# 3.9q, phase 1: the held line and the S-line from a real catch

1. You fall in the first turn up the face when you start it fast (19 of 21 started faster than 10.7 m/s fell): your body
   tips into the turn two to three times faster than the board's rail follows, so the board cannot pull for that lean,
   and you keep tipping past the lean the stick asks until you fall inside. The water, fins and limits are not the cause.
2. On the held line across the face the board turns down in its first second because the test bots start leaning
   16–18° down the face, and the balance steers the board downhill to bring the body back over. That is the test's
   starting pose, not your ride. Starting them upright overshoots the line and doubles the Compress falls.
3. Three fixes are proposed behind one switch, off by default, none built: keep the rail up with the lean (your call,
   it overrides the balance's ankle), soften the ankle at high speed, or ask less lean at speed (safer, slower turn).
   Seen from behind, the game's trunk lies past flat into the turn in Compress; the one real turn read keeps it upright.

Round 3.9q (keeping speed out of turns), phase 1 only: probes and taps, no `src` change, no arm built. Branch
`claude/held-line` from 127e3c31 (his ride build 3f96de53 plus the brief). The registration (`REGISTRATION.md`) was
committed before any game row (29db9282, 10:40 UTC); its amendments A (10:42), the coordinator's amendment 1 (10:47),
B (10:58), C (11:06), D (11:56, the arms proposed), E (12:05), F (12:19) and the coordinator's 2 and 2b to 1c (recorded
12:33) each before the rows they govern. Every number below gives its input, sample, time and frame.

**Sea and rider, everywhere unless said**: the Canyon with `?barBreak=vb`, Big waves (H_s and T_p from his settings for
Big), seeds 1–3 (4–5 where said), 12 periods; his address (`?flows=three`, the braced legs and the rest of the ride
build); the new surfer. "Today's water" is the game's flow; "the right water" is `&flowW=kinematic` (3.9g's switch,
3.9j's `kin`).

## The cause

- **The up turn [M for the contrasts, I for the story].** On every first up turn of the S-lines from his catch (A0,
  seeds 1–5, 42 turns, 20 fall), the falls differ from the holds in the same three ways on seeds 1–3 (read after the
  rule) and, blind, on seeds 4–5: the body's lean comes in 2–3 times as fast (0.1–0.5 s), the rail lags it 3–4° more at
  the same lean (30–45°), and the turn starts 0.6–1.1 m/s faster through the water (pooled p50s). Nothing is at a limit: the pull
  per rail is the same in falls and holds, the fins run at about 4° of their 18° stall, the ankle almost never reaches
  its range. The story that fits: the rail, carried by an ankle that lets the deck stay flatter than the legs, falls
  behind a fast lean; the pull follows the rail, not the lean; the lean runs on past the ask (100–129 °/s at the end) and
  he falls inside. The balance's own forward run under-reads that lean on the falls. **Not needed for
  it**: the counter-steer at the turn's start (small at every speed) and the balance's speed table ending at 12 m/s (11
  of 15 falls pass it on seeds 1–3, none of 5 on seeds 4–5). Of the 42 turns, 19 of the 21 pressed at 10.72 m/s or more
  fall, 1 of the 21 slower.
- **The held line [M, on the bench].** The board's own yaw carries all of ψ's loss in the first second; the balance's
  hip twist drives it, steering the board away from the turn to bring the body over (a counter-steer, −58 to −74 N·m at
  0.5 s); and the body starts 15.7–17.9° down the face because the bench places the bots square to the deck (D7 names
  this by its registered rule: placed plumb, the own yaw reverses in all four cells; the estimator's start moves with
  it, not final). His ride does not start a line
  that way (1a), so this explains the bench's held line, not his.

## 1a. The S-line from a real catch [M]

**Input**: `sline-probe.ts` (3.9j's bench probe, organic mode), `hisway` and its two S-line drives (REGISTRATION §2.2:
his way through the stand, then from tS 0.5 s C1's controller toward ψ 50° on the open side, then 3.9j's triggers;
`hisway:sline1` straight until tS 1.0 s). A0 = his address; A1 = `&reverseDip=sink-pace-compress`. **Sample**: Big, seeds
1–3, 13–16 waves a seed, the catches that stood: 19 a drive and arm. **Time**: tS from the stand, to 8 s or the fall.
**Frame**: speeds over the ground (vG) and through the water under the board (vW), horizontal, m/s; ψ from straight down
the face (the fall line ±0.5 m), + toward the open side; the face's share = (η − trough) / H.

**Every catch rode the same open side** (dir −1: the breaking front on +t̂ at 5.5 m on every stand), and every stand
points down the face (ψ about −5° at the stand).

### `hisway:sline` (from tS 0.5 s), 19 rides an arm

| | A0 | A1 |
| --- | --- | --- |
| standing at tS 1 / 2 / 3 / 4 / 5 / 6 / 7 / 8 s | 18 / 13 / 9 / 7 / 3 / 1 / 1 / 0 | 18 / 13 / 9 / 4 / 2 / 1 / 0 / 0 |
| vG p50 of those standing, 1–8 s | 10.22 / 10.10 / 8.43 / 6.44 / 5.59 / 6.42 / 7.92 / – | 10.22 / 10.10 / 8.23 / 8.27 / 5.60 / 7.33 / – / – |
| vW p50 of those standing, 1–8 s | 9.22 / 10.20 / 8.42 / 5.77 / 5.22 / 5.84 / 6.05 / – | 9.22 / 10.20 / 8.32 / 7.69 / 5.48 / 6.57 / – / – |
| time above 0.3 of the face, of the 8 s (p50, p10–p90) | 0.16 (0.07–0.30) | 0.15 (0.07–0.30) |
| reached a first up turn | 15 of 19, at tS 1.30 s (0.81–2.86), ψ there 1.1° (−3.0 to 21.6) | the same 15 (A1 acts only on a reversal) |
| up turns (all) | 22, 11 cut by the fall; 1.15 s; heading 20.8° toward the crest (−13.9 to 53.9); vG kept 0.82, vW 0.86 | 21, 13 cut; 1.08 s; 21.3°; vG 0.86, vW 0.91 |
| down turns (all) | 11, 2 cut; 0.15 s (0.02–1.20); vG kept 0.99 | 8, 1 cut; 0.81 s; vG 0.94 |
| turn pairs (an up turn and its down turn, neither cut) | 9; vG kept 0.70 (0.65–0.85), vW 0.71 (0.62–0.90) | 7; vG 0.76 (0.72–0.86), vW 0.84 (0.70–0.90) |
| fell in an up turn or within 0.5 s after it | 12 of 15 | 13 of 15 |
| ends | balance: up turn 11, held line 4, released 2, down turn 2 | balance: up turn 13, held line 4, released 1, down turn 1 |

`hisway:sline1` (straight to 1.0 s): A0 reaches the up turn on 14 of 19 at tS 1.24 s, ψ −0.1°; 10 turn pairs keep 0.75
of vG (0.80 of vW); 12 of 14 fall in or just after an up turn. A1: 7 pairs, 0.74 / 0.80; 9 of 14. `hisway` (no drive)
on the same catches: 3 of 19 stand to 8 s; vG p50 of those standing 10.28 / 10.85 / 9.21 / 7.57 / 5.46 / 3.79 / 4.00 /
2.21 m/s at 1–8 s. The per-ride table (every turn's length, heading change and speed kept, both speeds at 1–8 s, the time
above 0.3, the end) is `out/sline.md`.

**V2 (descriptive in phase 1), A1 − A0 paired by seed and wave**: the median at tS 5 and 8 s is 0.00 m/s (most rides are
down in both by 3 s), the time above 0.3 the same; not met. On the 2 rides standing in both at 5 s, A1 is 1.63 m/s
slower (`sline`); on 3 (`sline1`), 0.20 m/s faster.

**What the drive did.** The C1 phase (tS 0.5 s to the first up turn, 0.85 s p50, the stick at full lock all of it) turns
the board up the face by 3.5° p50 of its own heading (−1.1 to 34.9) at about 10.3 m/s through the water: ψ goes from
−2.0° to +1.8°, the share falls below 0.2 and the up turn starts from straight down. Through the C1 phase the balance's
twist sits against the turn (the ride medians' p50 −11 N·m, −31 to −3; see 1b); the body is leaned 20.8° into the turn
by its end. In the first up turn the body keeps leaning in: at the last standing step of the 8 falls within 1.7 s of the
turn's start (0.67 s p50 after it), the lean from the world's vertical is 58.9° toward the turn against the board's roll
of 35.1° and an ask of 50°: **he falls to the inside, his body over the inside rail before the board carves under him**
(3.9l's picture, here from his own catch).

**Not final, the drive's own limits.** At a share under 0.2 the face under the board is nearly flat and its fall line can
swing round: in 1 of the traced rides (seed 1, wave 6) ψ went from +8° to −175° through the up turn while the heading
turned 35°, so the down turn's end (ψ ≤ its aim, §2.3) fired on its first step. Many of the 0.02 s down turns are this.
The turns' heading change and speed kept are the board's own and are not affected; the down turns' count is.

**The predictions**: P1a-1 (the first up turn on half the rides or more, at tS 1.5–3 s): reached on 15 of 19 but sooner,
at 1.30 s (missed on the time). P1a-2 (ψ there 15–35°): missed, 1.1°. P1a-3 (the up turn 15–40°, vG kept 0.85–0.95, 40 %
or more fall): 20.8° and 12 of 15 fall (met); vG kept 0.82 is below the range (missed). P1a-4 (under a quarter hold to 8 s; time above
0.3 under 0.3): 0 of 19 hold; 0.16: holds. P1a-5 (A1 − A0 within ±0.05, V2 not met): holds. P1a-6 (`sline1` reaches its up
turn 0.3 s later or not at all): missed, it reaches it 0.06 s sooner (1.24 against 1.30 s).

**Seeds 4–5** (F.3: fresh S-lines, A0 and A1, given beside seeds 1–3, not pooled; `out/sline-seeds45.md`), 7 rides an
arm stood: `hisway:sline`, A0: standing at tS 1–5 s 7 / 5 / 4 / 3 / 1, none at 6; the first up turn on 6 of 7 at tS 1.56 s
(1.11–1.86), ψ 3.4°; up turns 9 (3 cut by the fall), 1.20 s, heading 31.5° toward the crest, vG kept 0.87; turn pairs 4,
vG kept 0.75 (0.67–0.86), vW 0.74; fell in or just after an up turn on 4 of 6. A1: the same standing counts; turn pairs
4, vG kept 0.53 (0.43–0.81), its down turns keeping 0.65 of vG against A0's 0.89; fell 5 of 6. `hisway:sline1`, A0: the
first up turn on 7 of 7 at 1.63 s; turn pairs 8, vG kept 0.70 (0.31–0.80); 5 of 7 fall. A1: 6 pairs, 0.61; 5 of 7.
`hisway` (no drive): 1 of 7 stands to 8 s. V2 not met on either script (medians at tS 5 and 8 s 0.00 or −0.25 m/s).
The first up turn's controls on these seeds are in E1/F below.

## E1 and F. The first up turn taken apart: why he falls in it

**Input**: 1a's rows (`sline-probe.ts`, no new run for seeds 1–3), every first up turn (the first step of phase 1),
`tools/upturn.py`. **Sample**: A0, Big, `hisway:sline` (8 fall in it or within 0.5 s of its end, 7 hold) and
`hisway:sline1` (7 and 7), seeds 1–3; A1 is A0 on all 29 first up turns, row for row (it acts only on a reversal), so
it is not counted twice. **Time**: every 0.05 s from the turn's first step to its last standing step or its end.
**Frame**: leans from the world's vertical; the rail is the board's roll against the water's up; lag = lean − rail; the
yaw rate is the heading's over the trailing 0.1 s; the demand g·tan(lean)/v_W; G is the board's horizontal acceleration
over the ground across its velocity, in g; v_W through the water; all + toward the turn.

### What amendment E's rule said, and why it is void

The rule as registered named **W** (the pull short while the rail keeps with the lean) on 6 of the 8 `sline` falls and
6 of the 7 `sline1` falls, and on 6 of 7 and 7 of 7 holds, firing at t 0.00 s (p50). Its trailing 0.2 s window, over the
turn's first 0.2 s, read the yaw from **before the press**: it is void as a reading of the turn. The flaw is the rule's
window (mine), not the rows. With the window moved inside the turn and applied to the same rows (after reading, not a
result): R-rail 5 and W 3 on the `sline` falls, W 6 and R-rail 1 on its holds, so it still fires on the counter-steer dip
that starts every lean-in, in holds as in falls. Amendment F registered a corrected rule and contrasts before any row of
seeds 4 and 5 existed and applied them there blind (below).

### In substance it is not the water [M]

- The pull follows the rail: G/tan(rail) over 0.3–0.5 s, p50, is 1.23 (falls) and 0.99 (holds) on `sline`, 0.95 and 1.22
  on `sline1`. The pull is almost all the hull's pressure (490–540 N toward the turn's centre at 0.45–0.50 s, the falls'
  p50); the fins give −11 to +7 N and the rails about 0.
- The fins' attack (an estimate: the slip plus the yaw rate × 0.743 m / v_W; the rows carry no fin read) peaks at 3.7°
  (p50, falls) against their 18° stall; one turn reaches 20°, in its last 0.1 s as the board rolls over at 82°.
- The slip through the water peaks at 1.5° (p50, falls).
- Nothing sits at a bound: the roll ledger (about the board's long axis) balances at every sample, the water's righting
  against the rider's moment through the ankle, each up to about 120 N·m (total about 0); the ankle's command is at its
  range on 12 of 121 samples (falls, `sline`) and 0 of 123 (`sline1`), running at 5–10° of its 14.3°; the ankle's torque
  has no bound by default (`ankleLimit` off).
- The yaw rate rings at 0.20 s (falls, `sline`, 5 intervals) and 0.30 s (`sline1`, 8), against 0.35–0.38 s on the holds.

### What separates the falls from the holds, seeds 1–3 [M, read after the rule]

| A0, p50 | `sline` falls / holds | `sline1` falls / holds | pooled falls / holds |
| --- | --- | --- | --- |
| first up turns | 8 / 7 | 7 / 7 | 15 / 14 |
| the speed through the water at the first step, m/s | 11.41 / 10.17 | 11.22 / 10.33 | 11.37 / 10.28 |
| the lean's own rate at 0.1–0.5 s, °/s | 56 / 18 | 43 / 32 | 50 / 23 |
| the lag at a lean of 30–45° | 10.8 / 7.0° | 11.2 / 7.0° | 11.0 / 7.0° |
| the highest lean (the ask 50°) | 57.9 / 42.6° | 55.6 / 35.7° | 56.3 / 41.4° |
| G / tan(rail) at 0.3–0.5 s | 1.23 / 0.99 | 0.95 / 1.22 | 1.13 / 1.05 |

**How the 15 falls end** (the last standing sample): on 11 the lean has run past the ask, to 48–61°, at 100–129 °/s
(the ask's pace, `LEAN_IN_RATE`, is 80 °/s), with the rail 15–26° behind it and no longer coming in; on 2 the lean is at
its 70° bound with the rail at 62–82° (the board rolls over: seed 2 wave 15 `sline`, seed 3 wave 7 `sline1`); on 2 the
rail has gone flat (0–9°) under a lean of 32–37° (seed 3 wave 10, both scripts). A typical fall (seed 1, wave 5,
`sline`): the lean 21° at the press, 30° at 0.2 s, 42° at 0.4 s, 48° at 0.5 s, 57° at 0.6 s; the rail 14, 19, 30, 35, 34°;
the yaw rate 31, 15, 44, 36, 25 °/s against a demand of 19, 27, 40, 50, 70 °/s; G 0.40, 0.30, 0.77, 0.59, 0.11.

**The reading [I]**: on the faster rides the body leans in two to three times as fast; the rail, which the ankle carries
along behind the lean, lags it by about 11° instead of 7°; the pull follows the rail (G ≈ tan(rail)), so it falls ever
shorter of what the lean needs (tan(lean)); at the ask the body is still coming in at 70–85 °/s with nothing to stop it,
and it goes on past the ask until he falls to the inside: R-rail, then R-lean. The rail is held back by the lean's pace,
not by the water or a bound.

### Seeds 4–5, blind (amendment F)

**Input**: fresh S-lines (`sline-probe.ts`, 1a's bundle unchanged, `jobs7.txt`, A0 and A1 in one process a seed),
`tools/upturn.py --seeds 4,5 --from 0.2 --contrasts --mechanism`, the rule and the contrasts as registered at 12:19 UTC
before any row of these seeds existed. **Sample**: A0, Big, seeds 4 and 5, both scripts: 13 first up turns, 5 fall in
the turn or within 0.5 s of its end, 8 hold (`sline` 3 / 3, `sline1` 2 / 5); A1 equals A0 on all 13, row for row.
**Time and frame**: as above. Output: `out/upturn-F-seeds45.md`.

| A0, seeds 4–5, p50 | `sline` falls / holds | `sline1` falls / holds (falls under 3: description) | pooled falls / holds | the line | verdict |
| --- | --- | --- | --- | --- | --- |
| C1 the lean's rate 0.1–0.5 s, °/s | 35 / 20 | 48 / 17 | 42 / 17 | falls ≥ 1.5 × holds | holds |
| C2 the lag at a lean of 30–45° | 10.6 / 7.4° | 10.6 / 7.7° | 10.6 / 7.6° | + 2.5° or more | holds |
| C3 v_W at the first step, m/s | 10.85 / 10.26 | 11.02 / 10.31 | 10.85 / 10.29 | + 0.5 or more | holds |
| C4 the peak lean (the ask 50°) | 59.4 / 38.1° | 60.7 / 36.5° | 60.6 / 37.4° | falls over 50, holds under | holds |
| C5 the falls' ends, lean ≥ 45° and the rail ≥ 12° behind | 1 of 3 | 2 of 2 | 3 of 5 | 60 % or more | holds (at the line) |
| W in substance, G/tan(rail) at 0.3–0.5 s | 1.06 / 1.07 | 0.88 / 1.00 | 0.95 / 1.01 | falls under 0.8 and 0.15 under the holds | not named |

- **The contrast holds out of sample** (C1, C2 and C3 each hold, pooled) [M]. On these 13 turns the falls lean in
  2.5 times as fast, the rail lags 3.0° more at the same lean, and the falls start 0.56 m/s faster through the water.
  The story read on seeds 1–3 (the rail held back by the lean's pace, then the lean past the ask) stays **[I]**: the
  contrasts are its fingerprints, not its proof.
- **The rule's first give, the window inside the turn**: falls R-rail 3, W 1, none 1; holds W 7, R-rail 1. As known from
  seeds 1–3, it fires early in holds too (at 0.30 s p50), so it does not tell falls from holds; the contrasts do.
- **How the 5 falls end** (all five on seed 4, waves 3, 8 and 11; seed 5 has no fall in a first up turn): on 3 the lean
  has run past the ask to 59–61° at 104–120 °/s with the rail 18–23° behind (as 11 of 15 on seeds 1–3); on 1 (wave 8,
  `sline`) the lean reaches its 70° bound at 1.15 s with the rail at 60° (the board rolls over, as 2 of 15); on 1 (wave
  11, `sline`) he falls 0.10 s after the press, the lean already coming in at 127 °/s from 26° (the dip there is −73 °/s,
  −1.40 g at the press: the ride was going over before the turn began).
- **The mechanism, fresh rows (F.4)**: the falls start at 10.72–11.20 m/s through the water, the holds at 9.56–10.78
  (bins 9–10 m/s: 2 turns, 0 fall; 10–11: 9, 3; 11–12: 2, 2). **The balance is fed over 12 m/s on 0 of the 5 falls**
  (and 0 of 8 holds): the schedule's clamp, on 11 of 15 falls in seeds 1–3, **is not needed for the fall** [M on these
  rows]. The balance's forward run minus the lean reached at 0.25 s: falls +0.9° (p10 −8.6), holds +7.4° (p10 +1.7),
  the same direction as seeds 1–3 (−1.0 against +5.0): it under-reads the lean coming in on the falls against the holds.
  The dip, apart from the one fall above, is −20 to +19 °/s (p50 by bin +12, −7, −13), at most 0.38 g: small, as before.
- **The speed line moves**: seeds 1–3 put the falls above 11 m/s; seeds 4–5 put them from 10.7 m/s. Read together (42
  first up turns, after reading, no rule): 19 of the 21 pressed at 10.72 m/s or more through the water fall (the 2 holds
  at 10.78 and 11.61), against 1 of the 21 slower (at 10.13).

### The mechanism, rows only (F.4; seeds 1–3 read after the rule)

Every first up turn, A0, both scripts, by the speed through the water at the first step:

| v_W at the press | turns | falls | the lean's rate 0.1–0.5 s p50 | the counter-steer dip p50 | v·ω there | the balance's forward run minus the lean reached, 0.25 s ahead |
| --- | --- | --- | --- | --- | --- | --- |
| 9–10 m/s | 5 | 0 | 34 °/s | −9 °/s | −0.15 g | +3.1° |
| 10–11 m/s | 10 | 2 | 15 °/s | −2 °/s | −0.05 g | +6.0° |
| 11–12 m/s | 14 | 13 | 56 °/s | −4 °/s | −0.08 g | −1.9° |

- **On seeds 1–3 the falls are the turns pressed above 11 m/s through the water** (13 of 14 there fall; 2 of 15 below;
  seeds 4–5 move this line to about 10.7 m/s, above). The lean's rate is not a simple function of the speed (34 °/s at
  9–10 m/s with no fall); above 11 m/s it is highest.
- **The counter-steer dip is small at every speed**: the yaw rate most away from the turn over 0–0.3 s is −2 to −9 °/s
  (p50 of the bins), at most 0.15 g, and the heading lost away is 2.3° at most. It is not what drives the lean in.
- **The face under the board at the press**: 13.2° p50 (4.9–13.3) under the falls, 11.7° (4.8–13.4) under the holds,
  almost all of it along the heading (the board points straight down the face; the rise toward the turn is −1.1 to +3.6°).
- **The speed the balance is fed** is the speed through the water (`kSp` = v_W − 0.1 m/s). The schedule's speeds run 4–12
  m/s and `blend` clamps to them (`predictiveBalance.ts`, `SCHEDULE_SPEEDS`, `blend`): on 11 of the 15 falling turns the
  board passes 12 m/s through the water (12.02–12.57 at most, on 5–72 % of the turn's samples), so the balance designs on
  12 m/s there; on none of the 14 holds. (Seeds 4–5, fresh: on none of their 5 falls. The clamp is not needed for a fall.)
- **The balance's own forward run** (`PredictiveController.ahead`, read by the probe: its bank 0.10–0.25 s ahead with
  this tick's asks held) against the lean reached: it predicts **less** lean than he reaches in the falls (−1.0° at 0.25 s
  p50, −7.6 at p10) and **more** in the holds (+5.0°, +11.6 at p90). On the fall above (seed 1, wave 5), 0.50 s into the
  turn it predicts 48.7° at 0.25 s ahead, settling on the ask; he is at 57° 0.10 s later. Its picture of how fast the
  lean comes in is wrong in both directions, and wrong toward the fall above 11 m/s [M on these rows; why, I].

## 1b. The held line taken apart

**Input**: `held-probe.ts` (3.9j's bot probe, C2b's copy) with the read-only tap: C1's held line, ψ 50° and 60°, tall
and Compress, the controller's gain 2.5, 3 s from placement. **Sample**: Big, seeds 1–3, 44 bots a cell (11 waves × 4
places), A0 = his address. **Time**: t from placement, 1/60 s steps; "held" = every standing step from 0.5 s to the fall
or 3 s. **Frame**: the face's plane at the board (§3.3): ĉ across the heading, + up the face; moments about the face's
normal n̂ (amendment C.1), + toward the turn up the face (raises ψ); leans from the world's vertical, + into the turn;
the rail to the face about the heading, + the uphill rail into the face (`railH`, B.4). p50 (p10–p90).

### The cells (A0, today's water)

| | ψ 50 tall | ψ 60 tall | ψ 50 Compress | ψ 60 Compress |
| --- | --- | --- | --- | --- |
| held ψ p50 (3.9j's rule) | 31.3 | 37.5 | 27.6 | 32.2 |
| passes (3.9j's rule) | 0 | 0 | 1 | 11 |
| ends | balance 33, held 3 s 10 | balance 43, held 3 s 1 | held 3 s 29, balance 14 | held 3 s 25, balance 18 |
| ψ leaves the line (10° below the ask), t | 0.50 s (0.25–0.50) | 0.38 s (0.25–0.50) | 0.50 s (0.50–0.50) | 0.38 s (0.25–0.50) |
| at that moment: Δψ_H, the board's own yaw, the face's turn under it | −11.3, −11.6, +0.1 | −9.0, −10.2, −0.0 | −11.3, −11.7, +0.2 | −8.7, −10.0, −0.0 |
| labels (amendment A's order) | c 18, a 15, b 10 | b 21, c 18, a 3 | c 21, a 13, b 9 | b 22, c 13, a 7 |
| the board's own yaw 0 → 0.5 s | −11.9° (−14.6 to −11.1) | −13.1° | −12.0° | −13.2° |
| M⊥ over 0.25–0.5 s (bot means): the rider / the fins / the hull | −12.3 / +13.1 / ±1 N·m | −13.0 / +14.1 / ±1 | −7.6 / +8.0 / ±1 | −8.9 / +9.8 / ±1 |
| the stick at 0.5 / 1.0 s | 0.51 / 1.00 | 0.56 / 1.00 | 0.51 / 0.95 | 0.55 / 1.00 |
| lean asked at 0.5 / 1.0 s | 23.6 / 48.2° | 26.0 / 44.9 | 22.7 / 46.0 | 25.3 / 44.4 |
| lean reached at 0 / 0.5 / 1.0 s | −15.7 / −16.4 / +0.4° | −17.9 / −18.0 / −2.3 | −15.7 / −15.8 / −2.7 | −17.9 / −17.4 / −3.9 |
| the twist sent at 0.25 / 0.5 / 1.0 s (− against the turn; bound 100) | −31 / −64 / −84 N·m | −33 / −74 / −88 | −26 / −58 / −88 | −29 / −67 / −83 |
| the rail to the face at 0.5 / 1.0 s | −2.3 / +7.0° | −1.6 / +7.3 | −2.7 / +3.1 | −2.3 / +4.7 |
| the slip through the water at 0.5 s (+ down the face) | 2.1° | 1.9 | 3.8 | 4.0 |
| the speed through the water at 0.5 / 1.0 s | 5.95 / 7.58 m/s | 5.71 / 6.86 | 6.01 / 7.40 | 5.71 / 6.83 |

**The right water (`kin`, D3), the same cells**: the board's own yaw over 0–0.5 s is larger, −19.7 / −21.9 / −18.2 /
−20.6°; the rider's M⊥ over 0.25–0.5 s −15.2 / −16.7 / −11.5 / −13.0 N·m; ψ leaves the line at 0.25–0.50 s with the
own yaw carrying all of it (−18.3, −8.0, −17.2, −15.8 of Δψ_H −18.3, −8.9, −17.6, −17.2; the face's turn ±0.1). The
board rolls onto its downhill rail first (the rail to the face −6.9 to −9.4° at 0.5 s, −10° at 1.0 s tall) and the hull's
force across is −90 to −126 N (down the face) at 0.5 s; the lean reached at 1.0 s is −14.0 / −19.7 / −2.4 / −8.4°
against an ask of 30–40°. The twist is at its bound by 1.0 s in the tall cells (−99 N·m).

The full tables, every term at 0 / 0.25 / 0.5 / 1.0 / 2.0 s, at the exit and over the held seconds, with the
world-up ledgers beside the face-normal ones, are `out/held-A0-today.md` and `out/held-A0-kin.md`.


### What turns the board down: the cause on the held line

**[M] The board's own yaw carries all of ψ's loss in the first second.** Over 0 → 1.0 s, A0, today's water, seeds 1–3,
the bots standing at 1.0 s (42–43 of 44 a cell): the board's own yaw −27.8 / −29.4 / −21.1 / −23.9° (ψ 50 tall, ψ 60 tall,
ψ 50 Compress, ψ 60 Compress); ψ_H at 1.0 s 22.2 / 31.1 / 28.3 / 35.4°; the face's own turn under the board ±0.2°; the
slip through the water at 1.0 s 0.4–1.2°.

**[M] Not the water.** About the face's normal over 0.25–0.5 s the fins resist the downhill yaw (+8.0 to +14.1 N·m), the
hull gives ±1; the rider's moment turns the board down (−7.6 to −13.0 N·m). That moment is the balance's hip twist sent
**against the stick**: −58 to −74 N·m at 0.5 s and −83 to −88 at 1.0 s, against its bound of 100. The predictor asks no
twist on his pad (`rotate` is 0), so the balance uses the twist freely as its lean actuator: to bring the lean over, it
steers the board away from the turn, as a bicycle counter-steers.

**Why the balance counter-steers: the start lean ([I] before D7; [M] after it, on the bench).** The held-line bots
are placed with their legs square to the deck, so the body starts 15.7–17.9° down the face from the world's vertical (the lean "reached" at 0 s, − = away from the turn).
Over 0–0.5 s the board turns about as that lean demands (−15° demanded against −12° turned, p50 across cells), and the
counter-steer then brings the lean over: at 0.75–1.0 s, −13 to −14° turned against −2.7 to −4.1° demanded (tall).
D7 tests it: **named [M]** by its registered rule (below). Placed plumb (`--start-lean plumb`, the game's own
`posture: 'plumb'`), the bots start at 0.2–0.3° and the board's own yaw over 0–0.5 s turns **toward** the line, +2.5 to
+4.2° against A0's −11.9 to −13.2°, in all four cells; placed half-way, they start at −8.0 to −8.7° and it is −5.9 to
−7.0°, between, in all four. The twist sent at 0.5 s turns over with it: +20.7 to +53.6 N·m (toward the turn) on plumb,
−19.3 to −24.6 on half, against −58.1 to −73.8. So the counter-steer that turns the board down is the balance bringing a
body that starts 16–18° down the face back over. **The start lean is the bench's, not his ride's**: the held-line bots
are placed across the face with their legs square to the deck; his own ride reaches a line from the catch (1a: the
stand points down the face, and the first up turn starts with the body leaned 21° **into** the turn). Plumb is no fix
on the bench either: ψ_H at 1.0 s rises 21–52° and overshoots the ask at ψ 60 (79.0 and 87.2°, then −0.0 and −88.1° at
2.0 s on the 17 and 33 bots still up), and the Compress cells' balance falls double (14 → 27, 18 → 37; the rides that
held the 3 s 29 → 13 and 25 → 6). Readers `tools/d7read.py` (the registered naming), `tools/diag.py`, `tools/fixedt.py`; output `out/diag-D7.md`,
`out/diag-D7-cells.md`, `out/fixedt-D7.txt`.

**The diagnostics** (each probe-only, registered before its rows; A0 → the variant, today's water, seeds 1–3, 44 bots a
cell; the held ψ is 3.9j's pooled measure; "ψ_H at 1.0 s" is the fixed-time check on the bots still standing, added after
reading because the pooled measure loses the bots that turned down and fell: said so):

| | what | held ψ p50 change (ψ 50 tall / 60 tall / 50 C / 60 C) | ψ_H at 1.0 s, standing (n of 44) | the registered test | named? |
| --- | --- | --- | --- | --- | --- |
| D1 | his forward trim held (+1) | +0.2 / −3.5 / +0.6 / +0.5 | 22.5 / 31.5 / 28.0 / 35.6 (42–43) | a rise of 5° | no [M] |
| D2 | the stance 15 cm forward (`&stanceFwd=15`) | −0.2 / −2.7 / +4.8 / +6.3 | 22.1 / 30.7 / 26.1 / 33.1 (23–35) | a rise of 10° | no [M] |
| D3 | the right water (`&flowW=kinematic`) | see above | – | description | – |
| D4 | the line's controller at full lock from 2.3° (`--gain 25`) | +0.5 / −1.6 / +5.5 / +2.0 | 30.1 / 38.3 / 33.1 / 41.2 (41–43) | a rise of 5° | only ψ 50 Compress, by +5.5 [M] |
| D5 | the stance 0.30 m forward (`--stance-move 0.30`; his place +0.027 to +0.030 m, the dose check passed) | +5.3 / +10.1 / +4.0 / +9.6 | 25.3 / 32.5 / 29.9 / 36.0 (19–29) | a rise of 10° | only ψ 60 tall, by +10.1, from survivors [M] |
| D6 | the counter-steer removed (the twist toward the turn clamped to 0) | −7.2 / −7.1 / −0.9 / −1.4 | 13.5 / 23.3 / 22.5 / 30.7 (32–34) | the own yaw 0–0.5 s halved in 3 of 4 cells | no: cut by 23–37 % [M] |
| D7 | the start lean (plumb; half) | plumb +10.4 / +28.2 / +11.0 / +23.5; half +4.1 / +5.0 / −0.1 / +2.2 | plumb 56.0 / 79.0 / 48.9 / 87.2 (35–44); half 34.9 / 46.0 / 26.3 / 37.7 (42–43) | the own yaw 0–0.5 s halved in 3 of 4 (plumb), half between | **yes [M]**: plumb halves it in 4 of 4 (it reverses, +2.5 to +4.2°), half between in 4 of 4 |

- **D2 and D5 cost falls.** D2: in the Compress cells the balance falls go from 14 to 36 (ψ 50) and from 18 to 38 (ψ 60),
  and the rides that held the 3 s from 29 to 4 and from 25 to 1, which agrees with 3.9b. D5: balance falls 33 → 36,
  43 → 42, 14 → 35, 18 → 39, with "lost board" ends on 2–9 bots a cell, and the rides that held the 3 s from 10, 1, 29,
  25 to 1, 0, 0, 1.
- **D4 and D5 named cells only through the pooled measure.** D4's ψ 50 Compress +5.5 comes with balance falls 14 → 29; at
  1.0 s, with every bot up, D4 holds ψ_H 4.8–7.9° higher in all four cells (the line's controller is weak, but the yaw
  is the same: −12.2 to −14.6° over 0–0.5 s). D5's +10.1 comes from the survivors: at 1.0 s, with 19–29 of 44 up, ψ_H is
  0.6–3.1° above A0's.
- **D6** clamps the counter-steer (17 417 clamps) but the own yaw over 0–0.5 s falls only from −11.9 to −13.2° to −7.5 to
  −10.2°; the body falls further away from the turn (−23 to −27° at 0.5 s), ψ_H at 1.0 s is lower in every cell, and the
  balance falls before 1.2 s rise in three cells (18, 9, 10 against 11, 5, 3) and drop in ψ 60 tall (13 against 19).

### His place on the line, by the speed through the water (the coordinator's ask)

A0, all four cells, every standing step from 0.5 s, 3 seeds; `Ch` his centre of mass from the board's middle, + forward,
m, at the step's end. 3.8y's band: its still-water lab's B (G ≥ 0.9) at 30° and 40° rails, read at the nearest whole m/s
through the water (B.2; the coordinator accepted this reading at 11:00 UTC).

| m/s through the water | steps (today) | `Ch` p50 (p10–p90), today | band, 30° rail | band, 40° rail | today's p50 against it (30° / 40°) | `Ch` p50, right water | right water against it (30° / 40°) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 94 | −0.204 (−0.269 to −0.184) | −0.20 to 0.00 | none | behind 0.00 / – | −0.136 | in / – |
| 6 | 3169 | −0.248 (−0.257 to −0.216) | −0.15 to +0.05 | −0.25 to −0.05 | behind 0.10 / in | −0.167 | behind 0.02 / in |
| 7 | 3826 | −0.248 (−0.257 to −0.197) | −0.10 to +0.05 | −0.15 to 0.00 | behind 0.15 / behind 0.10 | −0.233 | behind 0.13 / behind 0.08 |
| 8 | 2741 | −0.248 (−0.258 to −0.184) | −0.05 to +0.05 | −0.10 to +0.05 | behind 0.20 / behind 0.15 | −0.266 | behind 0.22 / behind 0.17 |
| 9 | 2308 | −0.238 (−0.260 to −0.191) | +0.05 only | −0.05 to +0.05 | behind 0.29 / behind 0.19 | −0.277 | behind 0.33 / behind 0.23 |
| 10 | 2042 | −0.224 (−0.252 to −0.199) | none | +0.05 only | – / behind 0.27 | −0.275 | – / behind 0.32 |
| 11 | 1307 | −0.217 (−0.234 to −0.202) | none | none | – | −0.278 | – |

(4 m/s: 84 steps today, no band; 12 m/s: 58 steps, no band.) He stands 0.10–0.29 m behind the band at every speed the
line holds above 6 m/s, in it only at 6 m/s on a 40° rail.

## 1c. The body through the turns (the coordinator's amendment 1)

**Input**: 1a's `hisway:sline` rides again with the read-only body tap (`sline-probe.ts`, `BODY=on`; the rows equal 1a's,
below), the drawn body as the page draws it (`PosedBody.update` on `surfer1.glb`'s skeleton, measured by the stance
gauge), `tools/body.py` and `tools/bodylean.py`. **Sample**: A0 and A1, Big, seeds 1–3, 19 rides an arm; A0 22 up turns
(all on the toes side), 11 down turns. **Time**: every 1/60 s standing; each turn at the stick's start, at the board's
peak yaw rate toward the turn, and at its end. **Frame**: the gauge's, on the deck (knee flexion from straight, the hips
over the deck, the trunk from the deck's normal, the twists 0 toward the toes); the leans from the world's vertical, +
toward the turn. The wave track's real-surfer turn numbers failed their own check (the coordinator, 12:24), so there is no
real turn to set this beside; the table is the game's side only.

**A0's up turns**, p50 (p10..p90), at the stick's start / the peak yaw rate / the end:

| | start | peak | end |
| --- | --- | --- | --- |
| the peak's time after the stick's start | – | 0.73 s (0.23..1.16) | turn length 1.14 s |
| yaw rate toward the turn, °/s (raw: − is toward these turns) | −20.0 | −52.7 (−110.3..−39.6) | −29.1 |
| front knee flexion | 110.3° | 119.6° (112.4..127.5) | 124.3° |
| hips over the deck | 0.466 m (2.17 head lengths) | 0.442 m (2.05) | 0.422 m (1.96) |
| trunk toward the toes (from the deck's normal) | 77.7° | 69.1° | 59.4° |
| head yaw on the deck | 74.9° | 58.0° | 52.0° |
| board roll | −12.1° | −33.1° | −34.2° |

**The drawn lean beside the physics' bank** (the coordinator's 12:24 addition), A0's up turns, + toward the turn:

| | the drawn body's lean (feet to neck) | the drawn trunk's tilt | the physics' bank |
| --- | --- | --- | --- |
| at the stick's start | 46.7° (17.3..62.4) | 81.8° | 18.3° (−18.7..27.4) |
| at +0.5 s | 60.1° | 99.2° | 26.0° |
| mean rate over 0.1–0.5 s, all 21 standing past 0.5 s | 31 °/s (−52..72) | 3 °/s | 17 °/s (−6..63) |
| the same, the 12 that fall | 36 °/s | 2 °/s | 51 °/s |
| the same, the 9 that hold | 7 °/s | 3 °/s | 13 °/s |

A camera behind him sees a body leaned about 47° into the turn at the press where the physics' body is at 18°: the drawn
trunk is folded far over his toes (Compress), and on a toes-side turn that fold reads as lean. Its rate over 0.1–0.5 s
is the physics' within a factor of 2 on the falls (36 against 51 °/s) but not on the holds. The per-turn rows are
`out/bodylean.md`.

**The order of movement** (A0's up turns, the first crossing from the stick's start): the arms 0.05 s (22 of 22; first
in 16), the shoulders' chest yaw 0.08 s (21; first in 6), the trunk's lean 0.12 s (21; toward the toes 16), the head
0.17 s (21; toward the turn 17), the hips 0.31 s (16; toward the turn 13; never first). A1 is the same within 0.02 s.

**Not readable: the chest's yaw.** With the trunk folded 45–89° toward the toes (p10–p90 at the stick's start), the
chest's facing points nearly into the deck and its direction on the deck swings through ±180° within a ride (seed 1,
wave 6: −178 to +179°). The twist (chest − hips) and the shoulders' crossing are therefore not readable on these turns:
`stanceGauge`'s `chestTwist` is ill-conditioned in a deep fold [M on the rows; a gauge limit, not the body].

**1c's predictions** (1c.5): the hips and shoulders before the head and the arms: missed (the arms lead, the hips come
last). The twist within ±10°: cannot be judged (above). The front knee 40–70° at the peak: missed, 119.6° (his Compress
is deeper than the held depth assumed). The drawn hips' height and the physics' leg length together (over 0.8 in each
ride): 0.82 p50 (0.64..0.90), met in about half the rides. The peak yaw rate 0.2–0.6 s after the stick: missed, 0.73 s
(the counter-steer and the lean-in come first).

**A reader fix, after the first reading (said so)**: the body files' meta row carries no ride direction (it is written
before the S-line has one), and `body.py` took +1; the S-lines are −1, so the first reading put every up turn's "peak"
on the turn's far side (0.17 s). It now takes the direction from the rows (1c7ac6c2); the peak and its time above are
from the fixed reader. The movement order did not depend on it.

### The leans a camera behind him would see (the coordinator's amendments 2 and 2b) [M]

**Input**: 1a's `hisway:sline` rides a third time with the body tap extended (`body-measure.ts`: `bL`, `tL`, `bR`, `bF`,
and the physics' `pL`; probe-only), the run `b2/A0` (`jobs8.txt`, `sline-body2.mjs`), read by `tools/bodyrate.py` as
registered at 12:33 UTC before any of these rows existed. **Sample**: A0, Big, `hisway:sline`, seeds 1–3: 22 up turns (13
fall in the turn or within 0.5 s of its end, 9 hold; all on the toes side) and 11 down turns (3 fall, 8 hold). **Time**:
every 1/60 s standing, and the same series taken at 30 fps (every second frame from the press) and 25 fps (interpolated
at the press + k/25 s). **Frame**: the plane square to the board's level heading (a camera straight behind): + toward
the turn; the body lean from the feet's midpoint (both ankles and both toe bases) to the shoulders' midpoint, the trunk
lean from the hips' midpoint to the shoulders' midpoint, the board roll rail to rail from the level; beside them the
physics' line (its feet to its torso point) and bank (`o.bank`), and the gauge's lean and trunk tilt. Rates in °/s;
p50 (p10–p90). Output: `out/bodyrate-s123.md` (every turn's row is there).

**The controls first**: the ride's rows equal 1a's row for row on every seed run (`control.py same`: s1 21 012, s2
31 255, s3 27 118, s4 17 771 rows, the `control` and `done` rows aside); every key of the first body run's rows is equal
in this run's (3 732 rows, 19 files, seeds 1–3), which only adds `bL`, `tL`, `bR`, `bF`, `pL`. The key check's first
pass also compared the `variant` key, which names the run (`b2/A0` against `bd/A0`) and differed only there; it is set
aside as the `control` row's name is (said so). Output: `out/control-1c-b2.out`.

**Up turns, 60 Hz** (the falls' peak is cut at the fall):

| | falls (13) | holds (9) |
| --- | --- | --- |
| body lean: onset found | 11 of 13 | 9 of 9 |
| its baseline / peak | 11.8° / 71.4° (17.7–81.3) | 11.5° / 64.2° (54.6–72.0) |
| its time to the peak from the onset / from the press | 0.95 s / 0.62 s | 0.80 s / 1.43 s |
| its 10–90 % rise time, and 0.8 (peak − baseline) over it | 0.72 s, 64 °/s (47–105) | 0.59 s, 52 °/s (20–92) |
| the steepest rise over 0.1 / 0.2 / 0.3 / 0.5 s: body lean | 85 / 81 / 75 / 68 | 86 / 85 / 78 / 63 |
| the same: board roll | 75 / 66 / 58 / 47 | 88 / 73 / 63 / 51 |
| the same: the physics' bank | 100 / 85 / 74 / 64 | 71 / 64 / 53 / 40 |
| the same: the trunk lean | 107 / 100 / 88 / 64 | 105 / 98 / 91 / 79 |
| peaks: body lean / board roll / the physics' bank / the gauge's lean | 71.4 / 38.9 / 56.8 / 75.9° | 64.2 / 38.4 / 44.8 / 69.8° |
| the trunk lean's peak (hips to shoulders) / the gauge's trunk tilt | 102.0 / 110.8° | 98.5 / 106.9° |
| the body line fore-aft at the press / at the peak (+ toward the nose) | 8.0 / 12.6° | −1.0 / −0.3° |

- **The onset is not tied to the press.** On 10 of the 20 up turns with an onset it comes 0.07–0.72 s before the up
  turn's stick (on first up turns, inside the C1 drive, whose stick is at full lock from tS 0.5 s); on the other 10 it
  comes 0.07–1.50 s after it (the later up turns, and first ones pressed late). A reader of footage sees no stick, so only
  the time from the onset compares with footage.
- **From behind, the drawn body leans in at the same speed whether he falls or holds**: the steepest 0.2 s rise is
  81 against 85 °/s, close to the ask's pace (`LEAN_IN_RATE`, 80 °/s). The physics' bank is what differs (85 against
  64 °/s over 0.2 s), as E1 and F found on the physics' lean.
- **The board roll peaks at about 39° in both**; the body lean passes it by 32° in the falls and 26° in the holds.
- **The trunk lean passes the horizontal** (98–102° at its peak): the drawn trunk is folded over his toes (78° from the
  deck's normal at the press, 79° on the samples where the body lean is past 50°, the deck rolled 29° there), and on a
  toes-side turn that fold reads from behind as the trunk lying into the turn past flat. It is the drawn Compress, not a
  measuring fault: the angle is well defined (the body line's fore-aft part is 4–13°). The only real turn read from
  behind (the wave track's clip 12 S8, 30.26–31.14 s, 24 fps, one turn, feet hidden) keeps the trunk within about 5° of
  vertical while the board banks under it; no number is taken from it.
- **The three frame rates agree**: every steepest rise at 30 and 25 fps is within 5 °/s of 60 Hz's (the 0.3 s windows at
  25 fps run 2–9 °/s lower: the window is 0.32 s there), and every peak within 1°.
- **The body line leans toward the nose in the falls** (8.0° at the press, 12.6° at the peak) and not in the holds (−1.0,
  −0.3°) [M, read after; no rule].
- **Down turns** (the unwinding of the up turn's lean): the onset rule finds an onset on 1 of 3 falls and 4 of 8 holds,
  from a baseline of −63° (the body still leaned into the up turn); the body lean's peak toward the new side is −6.4°
  p50 on the holds: on half of them it does not cross to the new side within the window.

**Seeds 4–5** (the same run and reader, given apart, not pooled; their rows were read after seeds 1–3's: said so; seed 5's
ride rows equal 1a's, 16 562 rows; `out/bodyrate-s45.md`): 9 up turns (4 fall, 5 hold) and 6 down turns. At 60 Hz, falls
/ holds: the steepest 0.2 s rise of the body lean 78 / 71 °/s, of the physics' bank 87 / 38, of the board roll 94 / 59;
the peaks: body lean 65.8 / 59.9°, board roll 49.8 / 31.5°, the physics' bank 57.8 / 40.3°, the trunk lean 100.4 /
100.2°; the body line fore-aft at the press 9.2 / 3.3°, at the peak −4.9 / −2.7°. So again the drawn body leans in at
about the ask's pace either way, the physics' bank is what differs, and the trunk lies past flat into the turn in both;
unlike seeds 1–3, the board roll rises faster and higher in the falls, and the body line's nose-ward lean at the peak
does not recur (only at the press).

**What this gives a footage reader** (for board-camera or water-level footage later): from behind, at 25 fps, this
game's body lean rises at 70–85 °/s over its steepest 0.2 s (60, 30 and 25 fps alike) and peaks at 60–71° 0.8–1.4 s
after its onset; the trunk from behind is past horizontal. The wave track's five clips gave no readable lean speed (the coordinator, 13:00),
so there is nothing yet to set beside it.

## The controls

| control | what it compares | result |
| --- | --- | --- |
| 1b (§5.1), first, before any reading | A0 with the tap, today's water s1–s3 and the right water s1–s3, against 3.9j's A0 files (`turn-round`, 56641373), zero tolerance, `control.py bots` | **EQUAL** on all six: 24 of 25 keys (the wall clock aside); added only the tap's `tap`, `tapMeta`, `taps` and C2b's `sstart` = `released` (3.9j's drive unchanged, B.1); 60 / 48 / 68 bots and 15 / 12 / 17 S-lines a water |
| 1a (§5.2) | `hisway` rows of the S-line probe against 3.9j's `hisway` rows, A0 and A1, s1–s3, zero tolerance, `control.py hw`; and each S-line's rows before its drive starts against the same wave's `hisway` rows | **EQUAL** on all six files (for example A1 s2: 12 781 rows); the S-lines' rows before tS 0.5 s (`sline`) and 1.0 s (`sline1`) equal `hisway`'s, every one |
| 1c's still frame (1c.4) | `scripts/stance-report.ts`'s reading of `trim` and `compress-frontside`, Regular, `surfer1`, against the 1c tap's own measuring function on the same final drawn state | **passes**: 17 measures each, all equal |
| 1c's rows (1c.4) | 1a's run with and without the body tap, row for row, `control.py same` | **EQUAL** on all six files (A0 s1–s3: 21 012 / 31 255 / 27 118 rows; A1: 20 448 / 29 743 / 26 374), the `control` and `done` rows aside |
| D5c (B.3) | `--stance-move 0.15` against D2's `&stanceFwd=15`, seed 1, row for row, `control.py rows` | **EQUAL**, 23 keys, after one fix: the first run differed only on `search`, the address string, which B.3 sets aside with the address's own keys but the control had not listed; added (9133096e) and rerun |
| D6 (C.2) | D6's S-lines (untouched by its clamp) against A0's, each seed, `control.py sea` | **EQUAL** on all three (14 keys; 15 / 12 / 17 S-lines) |
| D7 (amendment E) | D7's S-lines against A0's, each seed and start, `control.py sea` | **EQUAL** on all six (D7p s1–s3, D7h s1–s3; 14 keys; 15 / 12 / 17 S-lines) |
| E1 / F (amendment F) | A1 against A0 on every first up turn (in the reader) | **equal** on all 29 (seeds 1–3); **equal** on all 13 (seeds 4–5) |
| F (F.3) | seeds 4–5: each S-line's rows before its drive against the same wave's `hisway` rows (`control.py hw` with the file against itself, so its first half is trivially equal: said so) | **EQUAL** on all four files (A0 and A1, s4 and s5): `sline` before tS 0.5 s 600 / 450 rows a file, `sline1` before tS 1.0 s 1 200 / 900, every one equal to the same wave's `hisway` row |
| D7's dose | the lean at placement (`reach` at 0 s) | plumb, seed 1: 0.2° p50 (0.0 to 0.4), 60 bots, against A0's −15.7 to −17.9°; half, seeds 1 / 2 / 3: −8.7 / −8.4 / −8.0° p50 (60 / 48 / 68 bots) against A0's −17.4 / −16.8 / −15.9°, about half (120 / 96 / 136 substitutions); plumb 0.2 / 0.3 / 0.2° |
| 1c's second run (amendments 2 / 2b) | `b2/A0` against 1a's A0 rows, seeds 1–5, `control.py same`; and every key of the first body run's rows in the new run's (`tools/bodykeys.py`, seeds 1–3) | **EQUAL** on all five (21 012 / 31 255 / 27 118 / 17 771 / 16 562 rows, the `control` and `done` rows aside); every key equal (3 732 rows, 19 files; added only `bF`, `bL`, `bR`, `pL`, `tL`), the `variant` key, which names the run, set aside after a first pass differed only there (said so) |

## The predictions, scored

1a's are scored in its section and 1c's in its own; the rest:

- **P1b-1** (Δψ_H over the first second −10 to −25°; the own yaw ≥ 70 % of it, the face's turn ≤ 30 %): the size missed in
  the tall cells (ψ_H 50 → 22.2, 60 → 31.1: −27.8, −28.9) and met in Compress (−21.7, −24.6); the shares met (the own
  yaw about all of it, the face ±0.2°).
- **P1b-2** ((a) on most bots; the fins the largest downhill term; the rider's moment toward the turn): missed. The
  exit labels in amendment A's order are mostly (c) and (b) ((a) on 3–15 of 44), because (c), the lean not delivered,
  fires first while the lean is still coming over; the fins resist the downhill yaw and the rider's moment drives it.
- **P1b-3** (the slip through the water 2–8° p50 at full lock): met at 0.5 s (1.9–4.0°), under it at 1.0 s (0.4–1.2°).
- **P1b-4** (the lean within 70 % at full lock on most bots; the nearest limit the margin): missed. The lean reached is
  −16 to −18° (away from the turn) at 0.5 s against an ask of 23–26°, and about 0 at 1.0 s against 44–48°; the nearest
  limit at the exit is the knee (42 of 44 in ψ 50 tall).
- **P1b-5** (full lock on 40–80 % of the held seconds): not read as a share; the stick is 0.51–0.56 at 0.5 s and
  0.95–1.00 at 1.0 s.
- **P1b-6** (`Ch` −0.22 to −0.26 m, behind the band at every speed of the line): met at 6–11 m/s through the water
  (−0.217 to −0.248), behind the band everywhere but 6 m/s on a 40° rail.
- **P1b-7** (the rail to the face 10–25°): missed, −2.7 to −1.6° at 0.5 s and +3.1 to +7.3° at 1.0 s: the board sits
  about level to the face.
- **D1**: the held ψ at ψ 60 Compress within 3° (+0.5) and the fins' downhill moment down less than 15 % (−3.5 → −3.5):
  met.
- **D2**: the held ψ at ψ 60 Compress up 3–8° (+6.3): met; the fins' downhill moment down 10–30 %: missed, it rose
  (−3.5 → −5.4); the tall cells fall more on balance: ψ 50 tall 33 → 38, ψ 60 tall 43 → 36, half met.
- **D3**: the yaw story the same: met (the own yaw carries all of Δψ_H, larger, −18.2 to −21.9° over 0–0.5 s); the slip
  through the water about today's, not smaller (2.7–3.3° at 0.25–0.5 s); the held ψ and the passes were not re-read here.
- **D4**: the held ψ within ±3° of gain 2.5's in every cell: missed in ψ 50 Compress (+5.5); the full-lock share not read.
- **D5**: `Ch` +0.01 to +0.05 m: met (+0.027 to +0.030); the held ψ at ψ 60 Compress up 3–10°: met (+9.6); the fins'
  downhill moment down 15–40 %: missed (it reverses sign in Compress, −3.7 → +1.3 and −3.5 → +0.4, and grows in the tall
  cells); the tall cells fall more on balance: ψ 50 tall 33 → 36, ψ 60 tall 43 → 42, about even; a few nose-in falls:
  none, "lost board" ends instead (2–9 a cell); the passes up by at most 5: met (they fell, 11 → 1 at ψ 60 Compress).
- **D6**: the own yaw over 0–0.5 s halved: missed (−23 to −37 %); the rider's moment ≥ −3 N·m: met (+1.6 to +5.5);
  ψ_H within 10° of the ask to 1.0 s on most tall bots: missed; the held ψ up 10° or more: missed (it fell 0.9–7.2°); the
  passes within 5: met (−6 at ψ 60 Compress aside); fewer early balance falls in the tall cells: one of two.
- **D7**: `plumb` halves the own yaw over 0–0.5 s in 3 of 4 cells or more: met, 4 of 4 (−11.9 to −13.2 → +2.5 to
  +4.2°); ψ_H at 1.0 s 8° or more higher: met, +33.8 / +47.9 / +20.6 / +51.8° (an overshoot at ψ 60); the twist at 0.5 s
  under 40 N·m against the turn: met (it is toward the turn, +20.7 to +53.6); `half` between on the own yaw: met, 4 of 4.
  Against it, more early balance falls on `plumb`: mixed (before 1.2 s: 1 / 9 / 0 / 9 against 11 / 19 / 5 / 3; standing at
  1.0 s 43 / 35 / 44 / 37 against 43 / 42 / 42 / 42; by 3 s the Compress cells' balance falls double, 14 → 27 and
  18 → 37); the side of those falls was not read.
- **E1**: no numeric prediction was registered; its rule's result is above (void).
- **F**: no numeric prediction beyond the registered lines; C1, C2 and C3 hold pooled, so the contrast holds out of
  sample; C4 holds; C5 holds at its line (3 of 5); W is not named. The by-script groups: `sline` (3 / 3) C1–C4 hold, C5
  not (1 of 3); `sline1` has 2 falls (description only).

## The arms proposed for phase 2 (none built; amendment D's replaced)

**Where the rail's lag comes from** (rows only, A0, both scripts, seeds 1–3, every sample at a lean of 30–45°; the ankle
law `HUMAN_ANKLE_STIFFNESS` 800 N·m/rad, its damping left out, so about): the lag is 11.0° in the falls and 7.0° in the
holds. The ankle's spring giving under the water's righting (|ankle torque| / 800) is 6.4° against 5.3° (the righting 92
against 78 N·m, at 12.1 against 10.2 m/s through the water). The rest, the ankle's commanded set and its lag behind a
fast lean, is 4.6° against 1.6°. So about three quarters of the extra lag in the falls is the balance's own ankle command
holding the deck flatter than the legs, and a quarter is the harder water [M on the rows, by that law].

**The earlier rails that failed at the exit** (read for this: 3.8m `railWet`, `claude/rail-wet` 8ab92260,
`docs/research/stability/rail-wet/README.md`; 3.9b `stanceFwd`, `docs/research/stability/stance-forward/README.md`; 3.8z
`carveTrim`, `claude/carve-forward` 454109a2, `docs/research/stability/carve-forward/README.md`):

- **None of them was a rail that follows the lean.** `railWet` softened the hull's righting; `stanceFwd` and `carveTrim`
  moved his weight forward. Each made the rail deeper, and each lost rides **after the release**, on the 1 s Big turns
  (b1, 8–10 m/s, Compress balance falls of 36):
  - `railWet` 9 → 11 (Crouch 6 → 13), the lost rides falling 2.37–4.82 s after a release at 2.0 s;
  - `stanceFwd` 9 → 12 / 15 / 20 at 5 / 10 / 15 cm, 11, 14 and 16 of them after the release;
  - `carveTrim` S15 9 → 10, 9 after the release, the rail +7.5° deeper at tS 2.5 and +11° at 2.75.
- **Their readings** ([I] in each): a deeper rail kept when he lets go turns the exit into a carve he isn't leaning for.
- **Their gap in the steer** was about 3° (body against board, b1 Compress pooled; the 3.8m table). The 10–14° lag
  measured here is at 11–12 m/s, a speed those benches barely reach.

**The switch**: `?upTurn=` (`AttachedRider` option `upTurn`), off by default and pinned off in the online rooms. It has
three values; each is described below with its predictions against today.

The predictions use these samples and measures:
- **1a**: the S-line from his catch, seeds 1–3, then 4–5.
- **The bench**: the work order's measures (S1–S4, G1, V1, V2) on `vb` Big, seeds 1–3, then 4–5.
- **First up turns that fall**: A0 has 15 of 29 on seeds 1–3 (`sline` and `sline1` pooled), 13 of the 14 pressed above
  11 m/s through the water; 5 of 13 on seeds 4–5, pressed at 10.72–11.20 m/s.
- **Seeds 4–5 are no longer unseen for A0**: amendment F read A0's S-lines there (at the coordinator's ask), and these
  predictions were revised after reading them (said so). No arm has a row on any seed. If a held-out pair is wanted for
  the arms, seeds 6–7 would be one (the coordinator's call).

| arm | what it does | falls | the turn | its risk | his call? |
| --- | --- | --- | --- | --- | --- |
| `rail` | While the stick is held and the lean comes in toward the turn faster than 20 °/s, the ankle's command may not roll the deck more than 2° flatter than its value when that lean-in began, within the ankle's existing range (it runs at 5–10° of 14.3°). It lets go when the lean stops coming in, so no depth is held at the release. | First up turns that fall: 15 → 9 or fewer of 29 (seeds 1–3), 5 → 3 or fewer of 13 (4–5). The lag at a lean of 30–45°: 11.0 → 8° or less in the falls. S1: no more than today's 18, with the risk named. S2 and S3: the exit check below. **The trunk** (the coordinator's ask): from behind, it leans less only as far as the body lean stops sooner: the body lean's peak on the falling up turns 71 → 64° or less, the board roll's peak 39 → 45° or more, the trunk lean's peak within ±5° of today's 98–102°. The arm rolls the board up with the lean; it does not change how far the drawn trunk folds over his toes (78–79° from the deck), which is what lays it past flat. S8, the one real turn read from behind, keeps its trunk near vertical; the arm does not aim there, and no number is taken from it. | The lean's rate on the 11–12 m/s turns: 56 → 40 °/s or less. The up turn's heading change: ≥ today's 20.8°. Turn pairs: speed kept ≥ 0.70. G1: +0 to +3°. V1: no lower. | It is the earlier rounds' risk: a deeper rail at the release. Its exit check: the rail at the release + 0.25 s within 2° of today's on b1. A miss there is the earlier failure again. | It's not a new motor and it widens no bound. It does override the balance's ankle command outside its model, so I'd put it to him. |
| `speed` | Scales the ankle's authority to flatten the deck against the lean: 1 up to 10 m/s through the water, falling linearly to 0.3 at 12 m/s, at all times. Below 10 m/s the rows are today's. | First up turns that fall: 13 of 14 above 11 m/s → 8 or fewer (seeds 1–3); on seeds 4–5, 5 of 13 at 10.7–11.2 m/s (k 0.58–0.75 there) → 3 or fewer; those below 10 m/s unchanged. S1 within ±1 of today's (the 1 s turns run at 8–10 m/s). The trunk: as `rail`, it leans less only through the body lean's lower peak. | The lean's rate above 11 m/s: 56 → 35 °/s or less. The up turn reaches the ask later (+0.1 to +0.2 s). The heading change: ≥ today's because more stay up. The held line (6–8 m/s): identical. | At 12 m/s the ankle has less to catch a lean that goes the wrong way: more falls to the outside. | It narrows a bound; no new motor. |
| `ceiling` | The comparison: the lean asked ≤ L(v), 50° up to 9 m/s through the water, falling linearly to 42° at 12 m/s (amendment D). | First up turns that fall: 15 → 11 or fewer. | **It trades turn for stability**: the up turn's heading change −3 to −6° and its yaw rate lower above 11 m/s. That is against his complaint that the turn is too slow. | The falls the ask doesn't reach, because the lean overshoots it by 6–11°. | No new motor; it lowers an ask. |

- **`pace` is dropped from the set.** It is the ask's own pace scaled with speed. The ask was already full at the press on
  7 of the 15 falls (and on 5 of the 14 holds). The fast lean comes after the ask is reached, so `pace` acts before the
  part that fails.
- **The schedule past 12 m/s.** The balance's designs end at 12 m/s, and 11 of the 15 falling turns on seeds 1–3 pass
  it, but **none of the 5 on seeds 4–5 does** (10.72–11.20 m/s): the clamp is not needed for the fall, so extending
  `SCHEDULE_SPEEDS` would not reach those. It would mean measuring the plant past 12 m/s and solving new designs, which
  widens a table's bound: his call, and not proposed.
- **Not scaled: the twist.** The other lean actuator, the hip twist (the counter-steer), is left alone: its dip at the
  up turn's start is small at every speed (≤ 0.15 g and ≤ 2.3° of heading on seeds 1–3; ≤ 0.38 g on 4–5 but for one
  ride already going over), so scaling it would act on a part that does not fail.
- **The held line.** No arm here acts on its cause, and none is proposed for it: D7 names the start lean [M], and that
  lean is the held-line bench's placement (legs square to the deck across a 16–18° face), not his ride's. Placing the
  bots plumb raises the held ψ 10–28° but overshoots at ψ 60 and doubles the Compress cells' balance falls. Whether the
  held-line bench (G4's line) should place its bots another way is a bench decision for him and the coordinator. Each arm
  predicts the held ψ within ±3° of today's.

## Not final

- **D7 does not separate the start lean from the estimator's start.** The balance's estimator starts at 0 at placement
  while the true bank is about −17°; plumb removes both at once, half halves both. The naming stands as registered; which
  of the two drives the counter-steer is not read.
- **The held line from a ride.** D7's start lean is the bench's placement. A line his ride reaches after a turn was not
  measured, so whether it loses ψ the same way is open.
- **The held ψ's survivors.** 3.9j's pooled held ψ drops the bots that turned down and fell; D4's and D5's named cells
  come through it (the fixed-time check at 1.0 s is given beside every row).
- **The up turn's story is [I]**: the contrasts are measured on 42 turns and hold out of sample; the chain from the
  ankle's command to the fall is read, not tested. No single speed separates falls from holds (a hold at 10.78 m/s, a
  fall at 10.72).
- **Why the balance's forward run under-reads the lean** on the falls is not read.
- **Seeds 4–5 are no longer unseen for A0**: amendment F read them. No arm has a row on any seed.
- **The rail to the face** is read about the heading in the face's plane (`railH`, B.4); the board's own frame (`railF`)
  reads 17.3° on a level board there. P1b-7 used `railH`.
- **The world-up ledger** is printed beside the face-normal one (C.1); the registered reading is the face-normal one.
- **The fins' attack is an estimate** (the slip plus the yaw rate × 0.743 m / v_W); the rows carry no fin read.
- **The ankle split of the lag** (the spring's give against the command's set) uses the stiffness alone, 800 N·m/rad,
  and leaves out the damping.
- **The fall line jumps** at a share under 0.2 (the face nearly flat): it cut some down turns to one step (seed 1, wave 6:
  ψ +8° to −175°). The turns' own heading change and speed kept are not affected; the down turns' count is.
- **The drawn chest's yaw is unreadable** in a deep fold (`chestTwist` swings ±180°): the twist and the shoulders'
  crossing are not given.
- **The trunk lean from behind past horizontal** is the drawn Compress fold over the toes (78–79° from the deck). S8, the
  only real turn read from behind, is one turn with the feet hidden; no number is taken from it.
- **D7's extra early falls**: which side they fall to was not read.
- **HSM line 437's reading** ("the board first swings the wrong way, because its fins resist the fast roll", 3.9l) is not
  re-tested here; on these first up turns the wrong-way dip is small (≤ 0.15 g on seeds 1–3).
- **The 1c run** was rerun from the worktree root after the first start could not find the GLB (a relative path); the
  rerun's rows equal 1a's.

## The edits How the Surfer Moves needs (on `claude/ride-everything`, read at e57d4fec, version 71; line numbers in the HTML)

1. **Line 1129, "3.8y measured where the game's surfer stands in a deep turn…"**: add his place on the held line by the
   speed through the water: 0.10–0.29 m behind 3.8y's band at every speed the line holds above 6 m/s (1b, the table).
2. **Line 1138, "Asked to hold a line 50° or 60° across the face…"**: add the cause: the board's own yaw carries the
   loss; the balance's hip twist counter-steers (−58 to −74 N·m at 0.5 s) to bring over a body the bench starts 16–18°
   down the face; placed plumb the yaw reverses (D7, [M] on the bench), but the line overshoots and the Compress falls
   double. It is the bench's start, not his ride's.
3. **Line 1139, "The S-line … could not be read…"**: now measured from his catch (1a): turn pairs keep 0.70–0.75 of the
   speed over the ground; of the rides that reach an up turn, 12 of 15 fall in or within 0.5 s after one (`sline`,
   seeds 1–3; `sline1` 12 of 14), 9 of 13 on seeds 4–5 (both scripts).
4. **Line 1145, "But the board first swings the wrong way, because its fins resist the fast roll"**: to check; on the S-
   lines' first up turns the wrong-way dip is −2 to −9 °/s (p50 by speed), at most 0.15 g, and the fins run at about 4°
   of their 18° stall.
5. **Line 572 (the steady turn's note, "the twist asked is 0")**: add that the balance still sends twist freely, as its
   lean actuator: on the held line −58 to −74 N·m against the stick at 0.5 s.
6. **Add the up-turn fall mechanism** (E1/F): the fast lean, the rail 3–4° further behind at the same lean, the pull
   following the rail, the lean past the ask; [M] contrasts on 42 turns, out of sample on seeds 4–5; the story [I].
7. **Add 1c's picture from behind**: the drawn body leans in at about 80 °/s either way, and in Compress the trunk lies
   past flat into a toes-side turn.
