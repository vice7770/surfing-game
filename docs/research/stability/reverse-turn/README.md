# 3.8o: the reverse turn (rail to rail in Compress)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/reverse-turn` from `claude/pitch-ledger`
`426bdc0e`. Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (pushed 00:41 UTC, `49a95573`, before any Canyon row);
amendment A1 (the what-ifs) pushed 00:55 UTC (`8d99bdbc`), before any of its rows. A measurement round: nothing in `src`
changes, nothing changes in the game, nothing is served. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 01:44 UTC; measured only. **Reviewed** by the coordinator (§15): reproduced; accepted. The reversal's first 0.58 s are a release; the lean asked's pace (1.4 rad/s) sets when the body and the rail come over. Doubling that pace for the reversal turns the board 9–13° more the new way by +1.0 s, but more rides fall; making it a step whips the board the old way first and doubles the falls. Nothing changes in the game.

## 0. The answer in five lines

1. **For its first 0.58 s a reversal is a release.** [M] Every row of every reversal ride (f, o, w, b) equals the same
   wave's release-only ride (3.8l's `:left`/`:right`, stick centred at the same instant) until the lean asked nears zero:
   median 0.583 s after the stick reverses, every stance, both arms, both turn lengths (`out/split.out`). The reversed
   stick changes nothing the body or board feel until then.
2. **Why: the lean asked runs at its pace.** [M] The ask leaves the old side at LEAN_IN_RATE (1.4 rad/s = 80°/s,
   `AttachedRider.leanPace`), the same rate whether the stick goes to centre or to the other side, so it crosses zero at
   0.633 s in every ride that reaches it (50° / 80°/s = 0.625 s, plus a frame). The balance's reference is the ask itself
   (`rBank` = `kLean` on every window).
3. **Meanwhile the old turn grows.** [M] In Compress after the 2 s turn the yaw rate goes from −54 to −69°/s (the old
   way) 0.1–0.25 s after the stick, the board rolls 4° further onto its old rail, and the heading goes a further 33° the
   old way (median) before it turns; at +1.0 s the board still points 20° the old way of where it was when the stick
   reversed. After the 1 s turn: 17.5° further the old way, −16° at +1.0 s.
4. **What holds the old rail is the body's own lean, through the ankle.** [M] From 0.25 s before to 0.25 s after the reversal (b2) the deck's
   roll acceleration from the ankle is −216 to −279 rad/s² (onto the old rail) against the hull's pressure +71 to +193; the
   ankle's command is about 0 (not at its bound): it is the ankle's spring holding a body that is still leaned 40° in.
   **What holds the old turn is the rider's coupling:** the yaw ledger's rider term −62 → −94 N·m (the old way) against the
   hull's pressure +53 → +90 and the fins +4 to +7; the hips' twist reaction is about 0, and the hips' command stays the
   old way (−17 to −40 N·m), never near its ±100 N·m limit.
5. **Which route:** [M/I] the game's reversal is body first: the board comes off its rail with the body's lean, not before
   it (the rail crosses zero −0.04 to +0.05 s from the bank, every stance and arm but tall b2's five rides). Real surfers in the footage reverse the board under a body
   that keeps its posture (V10). The what-ifs (§5): the bank and rail crossings move one for one with the ask (×2 pace: 0.2–0.3 s sooner; a step: 0.4–0.6 s sooner), but the old turn's stop barely moves, the board turns harder the old way first, and the falls rise (a step: Compress b1 lasting 15 → 3 of 36).

## 1. The instrument and the benches

- **The probe** (`reverse-probe.ts`): 3.8l's `pitch-probe.ts` plus `<stance>:revR` (the right-first mirror of 3.6j's
  `:rev`), `hisway:rev`/`revR`, a read-only `r` row (the bank ledger's roll views, exact through the standing solve), the
  `p` row off; amendment A1 adds the what-if knob (§5). Bundles `38o/bin/reverse-probe.mjs` (from `49a95573`) and
  `reverse-probe-w.mjs` (from `8d99bdbc`).
- **Benches** [M]: his address with the braced legs (`braced`) and with `&deckHollow=dry` (`dry`); Canyon Big (Hs 2.4 m,
  Tp 14 s), organic seeds 1–3, `PERIODS=12`. **b2**: the stick +1 (or −1) from tS 1.0 for 2 s, reversed for 2 s, hold 6 s;
  **b1**: 1 s and 1 s, hold 5 s. Scripts: tall, Compress, Crouch and his way, each left-first and right-first; 18 rides
  stood per script and arm (6 waves × 3 seeds). Run 00:41–01:22 UTC, six processes (`38o/queue-main.log`).
- **Readers** (`tools/`): `ride.py` (rows and the report's own fall labels; it reproduces 3.8k's report labels on 162 of
  162 rides, `test_readers.py`), `reverse.py` (events, windows, the release comparison), `table.py`, `split.py`,
  `fates.py`, `whatif.py`, `samerows.py`, `checks.py`. Outputs in `38o/out/`.
- **Timing datum** [M]: t_rev is the last frame with the first stick; the next frame carries the reversed stick (t_rev =
  tS 2.983 or 3.000 on b2, by the frame clock's rounding). Every time is s after t_rev; "new way" signs (+ toward the new
  turn).

## 2. The controls

| control | result |
| --- | --- |
| C1: this round's `compress:left` f, o, w, b rows = 3.8l's, on 3.8l's fields | **all equal**: b2 braced 13,329 / 13,329, dry 13,996; b1 braced 14,990, dry 15,601 (`out/controls-main.out`) |
| C2: each reversal's rows up to t_rev = 3.8l's `:left`/`:right` on the same wave (all but the script's name) | **all equal**: b2 braced 64,720, dry 64,707; b1 braced 48,916, dry 49,171 |
| C3: the bank ledger's closure on every r row | max 1.3 × 10⁻¹⁴ rad/s (b2 braced; 7–9 × 10⁻¹⁵ elsewhere), the partition 3.6 × 10⁻¹⁵ N·m·s, the residual against the game's solve 0; 1,385–2,265 rows per bench had a substep solved apart |
| C4: his way = Compress | on 14 of the 18 stood waves row for row; on 4 waves (the slow ones, where the trim is held) they differ; the reversal tables of the two are identical to the printed digit, so his way is not listed separately below |
| `src` | unchanged by this round, so no byte check and no quick report are owed (REGISTRATION §5) |
| C5 (A1): the what-ifs' `compress:left` and prefixes = 3.8l's | **all equal** on every what-if variant: C1 13,329 (b2) and 14,990 (b1); C2 64,720 and 48,916 (`out/controls-whatif.out`); the knob acts only after t_rev (§5) |

## 3. The response times

### 3.1 Medians, both sides pooled [M]

`tools/table.py`; each cell is the median over the rides that reach the event (reached / up at t_rev). Balance falls are
the report's labels: before the reversal / during the reversed stick / after it; "lasting" to the hold.

**b2, the 2 s turn** (the full turn; `out/table-b2.out`):

| arm | stance | stood / up at t_rev | balance falls; lasting | ask 0 | hips' cmd 0 | bank rate + | yaw rate 0 | yaw rate 20°/s new | bank 0 | rail 0 | H +0.5 | H +1.0 | H old-way extra | rail old-way extra |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| braced | tall | 36 / 15 | 9 / 10 / 2; 1 | 0.63 (6/15) | 0.00 (15/15) | 0.00 (10/15) | 0.65 (7/15) | 0.93 (7/15) | 0.88 (4/15) | 0.40 (5/15) | −29.0° | −36.7° | −27.0° | −14.2° |
| braced | **Compress** | 36 / 16 | 9 / 7 / 3; 3 | **0.63 (13/16)** | 0.17 (15/16) | 0.03 (12/16) | **0.58 (14/16)** | **0.67 (13/16)** | 0.76 (10/16) | **0.72 (10/16)** | **−31.7°** | **−20.5°** | **−33.2°** | −4.2° |
| braced | Crouch | 36 / 17 | 8 / 11 / 0; 3 | 0.63 (11/17) | 0.02 (16/17) | 0.00 (12/17) | 0.42 (15/17) | 0.55 (15/17) | 0.65 (7/17) | 0.70 (7/17) | −16.2° | −10.6° | −10.5° | −1.7° |
| dry | tall | 36 / 14 | 10 / 8 / 1; 3 | 0.63 (8/14) | 0.03 (14/14) | 0.10 (11/14) | 0.45 (7/14) | 0.43 (6/14) | 0.89 (6/14) | 0.91 (6/14) | −19.6° | −22.3° | −29.9° | −5.4° |
| dry | Compress | 36 / 18 | 9 / 6 / 4; 3 | 0.63 (15/18) | 0.35 (18/18) | 0.08 (14/18) | 0.49 (16/18) | 0.52 (15/18) | 0.72 (14/18) | 0.68 (13/18) | −29.8° | −18.6° | −32.0° | −5.8° |
| dry | Crouch | 36 / 17 | 10 / 10 / 0; 2 | 0.63 (13/17) | 0.07 (17/17) | 0.08 (10/17) | 0.48 (13/17) | 0.52 (12/17) | 0.70 (10/17) | 0.70 (10/17) | −29.0° | −12.8° | −21.5° | −6.2° |

**b1, the 1 s turn** (`out/table-b1.out`):

| arm | stance | stood / up at t_rev | balance falls; lasting | ask 0 | hips' cmd 0 | bank rate + | yaw rate 0 | yaw rate 20°/s new | bank 0 | rail 0 | H +0.5 | H +1.0 | H old-way extra | rail old-way extra |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| braced | tall | 36 / 28 | 0 / 6 / 8; 8 | 0.63 (23/28) | 0.13 (27/28) | 0.18 (25/28) | 0.47 (27/28) | 0.67 (25/28) | 0.89 (24/28) | 0.93 (24/28) | −22.1° | −35.1° | −28.6° | −10.2° |
| braced | **Compress** | 36 / 28 | 0 / 7 / 2; 15 | **0.63 (23/28)** | 0.23 (26/28) | 0.18 (23/28) | **0.43 (25/28)** | **0.93 (25/28)** | 0.87 (21/28) | **0.88 (23/28)** | **−13.0°** | **−16.2°** | **−17.5°** | −5.9° |
| braced | Crouch | 36 / 28 | 0 / 4 / 1; 19 | 0.63 (24/28) | 0.08 (22/28) | 0.18 (23/28) | 0.45 (25/28) | 0.93 (25/28) | 0.80 (23/28) | 0.83 (23/28) | −11.7° | −12.2° | −14.5° | −5.2° |
| dry | tall | 36 / 28 | 0 / 6 / 3; 14 | 0.63 (25/28) | 0.12 (27/28) | 0.22 (24/28) | 0.42 (25/28) | 0.58 (24/28) | 0.90 (22/28) | 0.94 (24/28) | −18.4° | −23.1° | −26.3° | −5.6° |
| dry | Compress | 36 / 29 | 0 / 7 / 2; 15 | 0.63 (24/29) | 0.20 (26/29) | 0.15 (25/29) | 0.40 (27/29) | 0.93 (27/29) | 0.85 (22/29) | 0.87 (24/29) | −12.4° | −15.2° | −17.0° | −5.9° |
| dry | Crouch | 36 / 28 | 0 / 7 / 2; 15 | 0.63 (23/28) | 0.10 (22/28) | 0.12 (21/28) | 0.42 (23/28) | 0.95 (23/28) | 0.82 (20/28) | 0.83 (21/28) | −12.0° | −5.5° | −11.1° | −3.4° |

- **By side** [M] (`out/table-b*.out`, the L-first and R-first rows): left-first and right-first agree within 0.1 s on
  every crossing in Compress (b1: yaw rate 0 at 0.48 / 0.42 s, rail 0 at 0.90 / 0.87 s; b2 within 0.05 s on the rides that
  reach them); H at +1.0 s −17.4 / −15.4° (b1). The wave makes no side-to-side difference here larger than the spread.
- **Quartiles and "already"** are in `out/rev-*.out`. Some rides have the yaw rate already the new way at t_rev (4 of 16
  Compress on b2, 5 of 28 on b1): their first turn had died before the stick reversed (the run-on and the wave); the
  median includes them as 0.
- **Rides not reaching an event** fell first or were still on the old side at the hold; the censored medians (unreached
  counted as later) are in `out/rev-*.out` and move the Compress crossings by 0.02–0.18 s.

### 3.2 Reading the times [M unless marked]

- **The ask** crosses zero at 0.633 s in every ride that reaches it, every stance and arm: it is LEAN_IN_RATE across the
  50° from the old ask to zero. (`kLean`, the lean the balance's tick is given, 0.650 s: one control tick later.)
- **The body's bank rate** turns the new way at 0.03–0.18 s (median), as the ask starts down: the body answers at once.
  But the bank itself crosses zero only at 0.65–0.90 s, at or after the ask (0.633 s): the body follows the ask, 0.0–0.27 s
  behind it.
- **The yaw rate** crosses zero at 0.40–0.65 s, before the ask does; it then needs another 0.0–0.5 s to reach 20°/s the new
  way (0.43–0.95 s). In the 0.1–0.4 s before it crosses, it first grows the old way (Compress b2: −54 → −69°/s in window B).
- **The rail** crosses zero at 0.68–0.94 s (tall b2: 0.40 s on the 5 of 15 rides that reach it), at or just after the bank (Compress b2 0.72 vs 0.76; b1 0.88 vs 0.87): the
  board comes off its old rail with the body, not before it.
- **The heading** at +1.0 s is still the old way of where it was at the reversal in every stance and arm (−5.5 to −36.7°):
  the board has gone 10–33° further the old way and has only begun to come back.
- **Stances (P8)**: tall is not faster than Compress here: its old turn is the hardest (yaw rate −68°/s at t_rev on b2, the
  rail −46°) and its heading goes furthest the old way (H +1.0 −35 to −37° braced). Crouch's old turn is the weakest after
  the 1 s turn (H old-way extra −14.5°) and its yaw rate crosses soonest on b2 (0.42 s). [I] The stance sets how much old
  turn there is to undo more than how fast it is undone.
- **dry against braced (P9)**: within 0.1 s on every Compress crossing (b1: yaw 0.40 vs 0.43, rail 0.87 vs 0.88); the legs'
  water is not on the reversal's path.

### 3.3 The reversal against the release [M]

`out/split.out`: on every reversal ride, the first frame after t_rev at which any f, o, w, b field (but the stick, its
readout `o.want` and the script's name) differs from 3.8l's release-only ride on the same wave:

| bench | tall | Compress | Crouch |
| --- | --- | --- | --- |
| b2 braced | 0.583 s (6 rides; 9 fell first) | 0.583 s [0.183–0.583] (12; 4) | 0.583 s [0.333–0.583] (10; 7) |
| b2 dry | 0.583 s (10; 4) | 0.583 s [0.233–0.583] (15; 3) | 0.583 s [0.300–0.583] (12; 5) |
| b1 braced | 0.583 s (21; 7) | 0.583 s [0.150–0.583] (24; 4) | 0.583 s (24; 4) |
| b1 dry | 0.583 s (23; 5) | 0.583 s [0.133–0.583] (23; 6) | 0.583 s (24; 4) |

The first fields to differ include `o.ask` in all but 4 of 204 rides. The earlier splits are rides whose ask at t_rev was under
50° (the ask's speed cap) so it reached zero sooner. **So the paired heading change, reversal − release, is 0.00° at +0.25
and +0.5 s on every stance and arm, and 0.0 to −6.2° at +1.0 s** (the reversal turns *less* the new way by +1.0 s than
letting go: tall −6.2° b2 / −3.8° b1, Compress 0.0° / −0.6°, Crouch −1.4° / −0.3°; `out/rev-*.out` §"Against the
release"). [I] Once the ask passes zero, the new lean's first move pushes the board out the old way (3.6l's "wrong way first").

### 3.4 The falls [M]

`out/fates.out`: each reversal ride up at t_rev against its release-only ride (release fate → reversal fate).
- **b2 Compress braced:** balance → balance 10 (the same fall, 0.00–0.23 s later with the reversal, one 1.18 s later),
  balance → lasting 1, lasting → lasting 2, other 3. **b1 Compress braced:** balance → balance 8, balance → lasting 1,
  lasting → balance 1, lasting → lasting 14, other 4.
- So the falls during and after the reversal are almost all falls the release has too, at the same time: after the 2 s turn
  most rides fall whatever the stick does (3.8h's and 3.8l's slow end); the reversal neither causes nor saves more than one
  or two per stance and bench. P10's "at least a third" holds on b2 (10 of 16 up at t_rev) but they are the release's falls.

## 4. What holds the old rail and the old turn

`tools/reverse.py` §ledgers (`out/rev-*.out`): per ride the window's mean, then the median over rides; + toward the new
turn. Windows from t_rev: pre [−0.25, 0), A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5), D [0.5, 1.0).

**Compress, b2 braced** (n 15 / 14 / 13 / 13 / 11 rides per window) [M]:

| quantity | pre | A | B | C | D |
| --- | --- | --- | --- | --- | --- |
| ask (= the balance's reference `rBank`), ° | −50.0 | −46.7 | −36.6 | −20.6 | +9.4 |
| the body's bank, ° | −39.9 | −41.5 | −36.8 | −26.2 | −1.3 |
| bank rate, °/s | −12.7 | −4.2 | +14.0 | +38.5 | +49.7 |
| rail, ° | −32.9 | −37.9 | −41.8 | −25.9 | −2.9 |
| yaw rate, °/s | −54.0 | −52.8 | −69.5 | −59.7 | +5.4 |
| the ankle's command (rad) / at its 0.25 bound (share) | −0.02 / 0 | −0.08 / 0 | −0.06 / 0 | 0.01 / 0.07 | 0.03 / 0 |
| the hips' command, N·m / at ±100 (share) | −24.6 / 0 | −17.4 / 0 | −18.7 / 0 | −31.3 / 0 | −39.8 / 0 |
| **deck roll acc. by source** (rad/s², exact): the ankle | −279 | −229 | −216 | −54 | −8 |
| · the hull's pressure | +165 | +193 | +71 | +51 | −8 |
| · the leg | +64 | +27 | +2 | +10 | +1 |
| · the fins / pitch / gravity | +5 / +10 / −3 | +6 / +6 / −4 | +4 / +6 / −3 | +6 / +5 / −1 | +6 / +2 / 0 |
| · total | +1.7 | +0.9 | +3.1 | +5.6 | −2.1 |
| roll ledger, board alone (N·m): the hull's pressure / the rider | +66 / −75 | +59 / −63 | +62 / −70 | +22 / −13 | +2 / −4 |
| the body's bank row (N·m about the stance point): gravity / the ankle / the coupling | −249 / +66 / −170 | −257 / +54 / −158 | −235 / +68 / −133 | −177 / +10 / −86 | −14 / +6 / −42 |
| **yaw ledger, board alone** (N·m): the rider | −62 | −79 | −94 | −74 | −14 |
| · the hull's pressure | +53 | +70 | +90 | +38 | 0 |
| · the fins / friction | +5 / −2 | +7 / −1 | +4 / −1 | +10 / −1 | +15 / 0 |
| · the hips' twist reaction (`jTw`/h) | +0.1 | −0.6 | +0.3 | +1.1 | −8.8 |

**Compress, b1 braced** (n 28 / 24 / 24 / 22 / 20) [M], the same rows in short: ask −50 / −47 / −37 / −21 / +9; bank −21.6 /
−24.6 / −23.5 / −16.4 / −6.3°; rail −15.4 / −20.3 / −21.7 / −16.4 / −5.3°; yaw rate −23 / −25 / −29 / −27 / −5°/s; deck
roll acc. from the ankle −111 / −153 / −137 / −81 / −9 and from the pressure −3 / +12 / +26 / +2 / −9 and the leg +96 / +109
/ +111 / +74 / +18 rad/s²; yaw ledger rider −22 / −33 / −30 / −27 / −14 N·m against the pressure +17 / +27 / +27 / +17 /
+6 and the fins +7 / +7 / +5 / +9 / +8; the hips' command −26 / −13 / −12 / −19 / −14 N·m, never at its limit.

Tall and Crouch (`out/rev-*.out`) read the same way; tall's ankle sits at its bound on half the frames of pre and A on b2
(0.53 / 0.50), Compress's and Crouch's almost never. The hips' command's share of frames at its ±100 N·m limit has a median of 0 on every window of every stance and arm but
one (b2 dry Compress, C 0.17 and D 0.15). Crouch's ankle reaches its bound in C on b2 braced (0.70). [M]

**Reading** (each step [M] from the rows above, the chain [I]):
1. **The old rail is held by the body's lean.** The body is still banked 37–42° the old way through A–B (b2). The ankle's
   torque on the body (+54 to +68 N·m, holding it from falling further in) has its reaction on the deck, and that is the
   largest roll source on the board: −216 to −279 rad/s² onto the old rail, against the hull's righting (+71 to +193). The
   ankle's own command is about 0 and far from its 0.25 rad bound: this is the ankle's spring carrying a leaned body, not the
   balance pushing. The rail goes 4° further over (−33 → −42°) while the ask comes down.
2. **The body's lean is held by the turn.** The body's bank row: its weight (−235 to −257 N·m) is carried by the coupling,
   the stance point accelerating toward the turn's centre (−133 to −170), and the ankle (+54 to +68). While the board turns,
   the turn's pull keeps him leaned. [I] To stand up he must first lose the turn, and the turn is kept by the rail he is
   leaning on: a loop.
3. **The old turn is driven by the rider through the feet, not the hips.** The yaw ledger's rider term grows from −62 to
   −94 N·m the old way in A–B (the body's lean pushing the board's rail across at the feet), against the hull's pressure
   (+53 → +90) and the fins (+4 to +7); the hips' twist reaction is about 0. The yaw rate grows 15°/s the old way.
4. **The balance does not use what it has.** The hips' command stays the old way (−17 to −40 N·m) through the whole
   reversal, a fifth to two fifths of its ±100 N·m; the ankle's command is about 0. [I] Both follow the reference, and the
   reference is the ask, which is still on the old side until 0.63 s. So neither the hips' limit (the brief's first
   candidate) nor the ankle's bound binds: they are not asked.
5. **Then the body comes back and the board follows.** From C the bank rate is +38 to +50°/s, the ankle's pull onto the old
   rail falls to −54 and then −8, and the rail crosses with the bank (0.72 vs 0.76 s). The new turn starts after.

**Which route** [M/I]: the game's reversal is the body first, the board after. The footage (below) shows the other route:
the board reverses under a body that keeps its posture, the feet and hips driving the board.

## 5. The what-ifs (amendment A1)

*Measured. Bundle `reverse-probe-w.mjs` from `8d99bdbc`, run 01:14–01:42 UTC (`38o/queue-whatif.log`), braced only, b2 and
b1, seeds 1–3, tall, Compress and Crouch, both sides. While the stick is reversed the lean pace is ×2 (**W1**, the ask at
2.8 rad/s) or unbounded (**W2**, the ask an eased step). Paired ride by ride against braced (`tools/whatif.py`,
`out/whatif-*.out`): what-if − braced, median [quartiles] (n). Falls: balance before / during / after; lasting, of 36.*

**Compress:**

| | b2 W1 | b2 W2 | b1 W1 | b1 W2 |
| --- | --- | --- | --- | --- |
| ask crosses zero | −0.32 s (13) | −0.58 s (13) | −0.32 s (23) | −0.58 s (23) |
| bank crosses zero | −0.22 [−0.25, −0.13] (10) | −0.43 [−0.55, −0.32] (10) | −0.32 [−0.33, −0.32] (21) | −0.63 [−0.65, −0.62] (21) |
| rail crosses zero | −0.18 [−0.28, −0.08] (10) | −0.51 (4) | −0.30 [−0.33, −0.25] (23) | −0.58 [−0.62, −0.43] (14) |
| yaw rate crosses zero | 0.00 (13) | 0.00 [−0.33, 0.00] (7) | −0.02 [−0.17, 0.00] (25) | −0.18 [−0.37, 0.00] (18) |
| yaw rate 20°/s the new way | 0.00 [−0.12, 0.00] (11) | 0.00 [−0.97, 0.00] (7) | −0.28 [−0.30, −0.02] (25) | −0.58 [−0.67, 0.00] (15) |
| H +0.25 s | −1.1° [−1.4, −0.7] (14) | **−8.1°** [−11.3, −5.3] (14) | −1.5° [−1.6, −1.2] (24) | **−11.0°** [−12.5, −10.1] (23) |
| H +1.0 s | **+8.8°** [7.8, 11.2] (9) | +20.1° (4) | **+13.2°** [8.7, 15.7] (20, all up) | +3.7° (3) |
| balance falls; lasting (braced → what-if) | 9/7/3; 3 → 9/10/1; 2 | 9/7/3; 3 → 9/11/1; 1 | 0/7/2; 15 → 0/6/6; 12 | 0/7/2; 15 → **0/18/2; 3** |

**Tall and Crouch** (`out/whatif-*.out`): W1 moves their bank and rail crossings by 0.0–0.32 s and H +1.0 by +7.6 to +20.0°;
balance falls during and after go 6/8 → 11/6 (tall b1) and 4/1 → 4/4 (Crouch b1). W2: tall b1 6/8 → 22/0 with no ride
lasting (8 before), Crouch b1 4/1 → 6/6, lasting 19 → 10.

**The ledgers with the step** (W2, Compress b1, window B [0.1, 0.25) s, against braced) [M]: the body's bank rate +123°/s
(braced −1.5), the yaw rate **−101°/s the old way** (braced −29), the hips' command +38 N·m (the new way; braced −12); by
C the bank and rail are on the new side, and only 8 of 28 rides are still up for that window's read (12 in B).

**Readings:**
- **The ask's pace is what holds the body and the rail** [M]: their crossings move with the ask's, one for one (W1: the ask
  −0.32 s, the bank −0.32 s and the rail −0.30 s on b1). By the registered rule (more than two thirds), the ask's pace is the
  main hold-up of the rail change.
- **It is not what stops the old turn** [M]: the yaw rate's zero crossing moves by 0.00–0.02 s with W1 and 0.00–0.18 s
  with W2 (under a third of the ask's shift). The old turn dies on its own clock, the release's run-on.
- **A faster body costs the board the old way first, and falls** [M]: W1 turns the heading 1.1–1.5° more the old way by
  +0.25 s, W2 8–11°, with the yaw rate at −101°/s in B; W2 brings Compress b1 from 15 lasting rides to 3. [I] To swing the
  body back fast, the feet must push the board under it, toward the old rail and the old turn (3.6l's "wrong way first",
  here on Canyon). W1's heading gain at +1.0 s (+9 to +13°) comes with 3 more balance falls on b1 Compress (9 → 12) and one
  on b2.

## 6. Against the footage (video time)

The coordinator's compilation (`38o-ref/direction-changes.md`, its sources by ref and line; I read it, I did not read the
clips). All footage times are **video time**: only one clip has a measured slow-motion factor and it times no turn.

| | real surfers (video time) | the game, Compress, b1 braced [M] |
| --- | --- | --- |
| one turn's end to the next turn's start | about 0.4–0.5 s (V10 30.50 → ~30.95; V14 12.48 → 12.98; V15 0.57–0.66 s) | the yaw rate crosses zero 0.43 s after the stick, but reaches 20°/s the new way at 0.93 s; the heading is still −16° at +1.0 s |
| a top turn (board round) | 0.17 s (V10 30.95 → 31.12) | not reached: the heading is still the old way at +1.0 s |
| bottom turn to top turn chain | 0.84–1.10 s (V10 0.88, V14 0.84, V11 1.10) | a reversal alone takes about 0.9 s to reach 20°/s the new way |
| the body through the change | V10: "the body does not change at all" through the top turn; feet planted, hips over the rear foot | the body's lean comes back first (bank rate turns at 0.18 s, bank crosses at 0.87 s), the rail at 0.88 s |
| "0.1 s" | no read times a reversal at 0.1 s; arm leads of 0.04–0.30 s before the rail bites are the closest | the body's bank rate answers in 0.03–0.18 s; nothing else does |

[I] The footage's route and the game's differ: in the footage the board's turn reverses first and the body's lean is carried
over by the new turn; in the game the body's lean must come back first (paced by the ask) before the board leaves its rail.

## 7. What a faster reversal would need, in physics terms

1. **Today's first 0.58 s are paced by the reference, not by the body** [M]. The lean asked moves at LEAN_IN_RATE,
   1.4 rad/s, whatever the stick asks; it was derived for leaning in from upright (g d / h² over half a bottom turn's set-up,
   rulings 29p/29q). On a reversal it is applied across 100°, so the body and the rail cannot come over before about 0.63 s
   and the first 0.58 s are a release.
2. **But the body-first route cannot simply go faster** [M + I]. The body's lean is held by the turn (§4 reading 2). To bring
   it back the feet must push the board out under it: the ankle's reaction rolls the deck toward the old rail (−110 to −280
   rad/s²) and the rider's coupling turns the board the old way. Faster, the push is bigger (W2: −101°/s the old way) and the
   falls double. [I] This is the inverted pendulum's wrong way first: any reversal that starts with the body has it.
3. **The other route is the board first** [I; footage V10, and §4's readings 3–4]. Reverse the board's turn under a body that
   keeps its posture, then let the new turn's pull carry the body over:
   - **the hips' twist** can yaw the board the new way with up to 100 N·m (a limb's torque with its reaction on the body,
     rule 2). Today its command stays the old way through the reversal (−17 to −40 N·m in Compress). The old turn it would
     have to stop is driven by the rider's term, −30 N·m (b1) to −94 N·m (b2), against the hull's pressure +27 to +90 N·m
     [M; board-alone moments, not a solve];
   - **the feet** can roll the deck off its old rail: the ankle's command is about 0 of its 0.25 rad today; its reaction
     would tip the body further in, which the new turn's pull then takes;
   - by rule 10 a plan may shape the lean and twist the surfer goes for, so the balance could send the twist and the feet
     the new way at the stick's reversal while the lean asked keeps its pace.
   None of this was tested here; it is what the ledgers say has room, and where the footage says the motion comes from.
4. **The yardstick** [M, video time]: real surfers' turn-to-turn gaps are 0.4–0.5 s and bottom-to-top chains 0.84–1.10 s;
   the game's Compress reversal reaches 20°/s the new way at 0.67–0.93 s and still points 16–20° the old way at +1.0 s.

## 8. Predictions against results

| registered | result |
| --- | --- |
| P1 the ask crosses zero within 0.05 s | **wrong**: 0.633 s in every ride; the ask is paced at LEAN_IN_RATE (I had read it as easing only) |
| P2 the hips' command crosses zero within 0.1 s, reaches 100 N·m within 0.2 s, at a limit > half of A–C | **wrong**: crosses at 0.17 s (Compress b2) but goes back the old way; at its limit on no window |
| P3 bank rate turns at 0.10–0.25 s; bank crosses at 0.35–0.7 s | rate **held** (0.03–0.18 s); the bank **later** (0.76 s b2, 0.87 s b1) |
| P4 the rail crosses 0.15–0.3 s after the bank, at 0.5–1.0 s; further onto the old rail first on > half | time **held** (0.72 / 0.88 s); lag **wrong** (−0.04 to +0.01 s: with the bank); further over **held** (Compress −4.2° b2, −5.9° b1 median) |
| P5 yaw rate crosses at 0.4–1.0 s; 20°/s new by fewer than half within 1.0 s | crossing **held** (0.58 / 0.43 s); 20°/s **wrong**: most reach it (13/16 at 0.67 s b2, 25/28 at 0.93 s b1) |
| P6 H +0.5 ≤ 0, H +1.0 under 10°; the reversal gains under 5° on the release | **held**, more so: H +1.0 is still the old way (−20.5 / −16.2°) and the reversal gains nothing (0.0 / −0.6°) |
| P7 the body's weight line holds the old rail; ankle and hips push the new way but at their bounds; the hull's pressure and fins hold the old turn | **half**: the body's lean holds the rail (through the ankle's spring) **held**; ankle and hips at their bounds **wrong** (not asked; the hips push the old way); the old turn is driven by the rider and **resisted** by the pressure and fins (**wrong** way round) |
| P8 tall fastest, Crouch slowest | **wrong**: tall has the most old turn to undo; Crouch's yaw rate crosses soonest on b2 |
| P9 dry = braced within 0.05 s | **held** within 0.1 s (0.03 s on the yaw crossing, b1) |
| P10 balance falls during/after on ≥ a third of Compress b2 | **held** (10 of 16), but they are the release's own falls (§3.4) |
| A1 W1: ask 0.25–0.35 s sooner; yaw rate, rail, bank 0.1–0.3 s sooner; H +1.0 5–15° more; old-way excursion no smaller | ask **held** (0.32); bank and rail **held** (0.18–0.32); yaw rate **wrong** (0.00–0.02); H +1.0 **held** (+8.8 / +13.2°); excursion **held** (no smaller: H at +0.25 −1.1 / −1.5° more the old way) |
| A1 W2: ask within 0.1 s; crossings 0.2–0.45 s sooner, each by less than the ask; old-way excursion larger; falls up | ask **held** (0.05 s); bank and rail **more** than predicted (0.43–0.63 s, as much as the ask); yaw rate **held** (0.0–0.18); excursion **held** (H +0.25 −8 to −11°, yaw rate −101°/s); falls **held** (Compress b1 lasting 15 → 3) |
| A1's rule | the rail's and bank's crossings move by more than two thirds of the ask's: **the ask's pace is the main hold-up of the rail change**; the yaw rate's by less than a third: **not of the old turn's stop** |

## 9. Prior attempts and what is new

- **3.6l (the lean's pace)** measured, on the balance's own picture only, what the ask as a step (R1) and at twice
  LEAN_IN_RATE (R2) do to the turn's *entry*: θ(+0.5 s) ×1.9–2.5 and ×1.6–1.8, with the board's wrong-way yaw 26–50 and
  9–20°/s worse. Nothing was built. *New here:* the same two pieces on Canyon, only after the stick reverses (W1, W2).
- **Rulings 29p/29q (3.2L)** set LEAN_IN_RATE to 1.4 rad/s from g d / h² over half a bottom turn's set-up, for leaning in
  from upright. *New here:* on a reversal the same rate is applied across 100° (one rail's ask to the other's), so the
  first 0.58 s are a release.
- **3.8k / 3.8m** (the release, the run-on): the run-on is turn (rule 9 line 2); 3.8k's hips release cut it and failed.
  *New here:* the reversal's first 0.58 s are that same run-on, row for row.
- **3.8k's hips at ±100 N·m after a release:** not seen here in any window of the reversal (Compress, Crouch, tall; its
  share at the limit has a median of 0 on every window but b2 dry Compress C/D, 0.17/0.15): the hips' command stays the old
  way at −17 to −40 N·m in Compress.
- **3.6j's `:rev` drive** existed and never ran (3.8h's C-top was conditional). *New here:* the reversal measured, both
  sides, both arms, with the exact roll attribution.

## 10. For Vicente

- You were right: the surfer answers a reverse turn very slowly. I measured it in Compress on the Canyon's big waves, after
  a 1 s and a 2 s turn.
- For 0.6 s after you push the stick the other way, the game does exactly what it does when you let go. Nothing in the
  surfer or the board is different. The lean the surfer aims for comes back at its fixed pace (80° per second), and it has
  50° to come back before it even reaches upright.
- Meanwhile the board keeps turning the old way. It goes 17–33° further that way. One second after you reverse it still
  points 16–20° the old way.
- What keeps it there is his own lean. He is still leaning about 25–40° into the old turn, his ankles hold that lean, and that
  pushes the board onto its old rail. The turn's pull keeps him leaning, and his lean keeps the turn.
- His hips do not help. They keep twisting the old way, at an eighth to two fifths of their strength.
- I tried two test switches, only in the test rides. With the lean coming back twice as fast, the board points 9–13° more
  the new way after 1 s, but a few more rides fall. With the lean jumping at once, the board first whips the old way and
  many more rides fall (in Compress, 3 of 36 rides last instead of 15).
- In your videos real surfers do it the other way round. The board turns first, under a body that keeps its shape, with the
  feet and hips. In the game the body has to come back first, and the board follows it.
- So the next step I suggest is to test that other way: when you reverse, let the hips and feet turn the board first. This
  is a test idea only. Nothing in your game changed.

## 11. The edits How the Surfer Moves needs

- **Step 5e (the stick, `prepareBank()`):** after "It is eased in at no more than 1.4 rad/s (LEAN_IN_RATE), giving
  leanAsked", add: "The same pace applies when you reverse the stick. From one full lean (50°) to the other is 100°, so the
  lean asked crosses upright 0.63 s after you reverse, and for those 0.63 s the surfer and board move exactly as if you had
  let go of the stick (3.8o, measured on Canyon Big, every stance)."
- **The measured problems:** add "A reverse turn is slow (3.8o): after a full turn in Compress, the board keeps turning the
  old way for 0.4–0.6 s and goes 17–33° further that way; at 1 s after you reverse it still points 16–20° the old way. The
  body's lean holds the board on its old rail through the ankle; the hips keep twisting the old way; neither is at its
  limit."
- **The options:** add "A reverse turn that starts with the board (3.8o's suggestion, not built): at the stick's reversal the hips' twist and the feet act the new way at once while the lean keeps its pace. Faster lean alone (3.8o's W1/W2): the rail comes over 0.3–0.6 s sooner but the board turns the old way first and more rides fall."
- No line numbers move (no `src` change).

## 12. What is his to decide

- Nothing this round needs his decision: no design was built and nothing is served.
- If the coordinator opens a round on the board-first reversal, the hips' and feet's commands are the balance's own
  (rule 10); whether a design that changes them is ready for his ride is rule 9's, then his.

## 13. What is not done

- Medium waves, his way held to 8 s, and the keyboard's 0.2 s stick ramp were not run (the stick here is a step, as a pad
  flicked through centre).
- No pair-view yaw attribution exists (the bank ledger reads roll and pitch only); the old turn's yaw is read board-alone
  (the rider's term is a residual: the feet's push and the body's coupling together).
- The footage comparison is against video time and a compiled reading, not new footage reads.

## 14. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md` (with amendment A1), `reverse-probe.ts`, `jobs-main.txt`,
  `jobs-whatif.txt`, `tools/`, `out/` (copies of the reader outputs).
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38o/`):
  `runs/b2|b1/braced|dry/big_s1-3.jsonl` (main), `runs/w1|w2/b2|b1/` (the what-ifs), `bin/` (bundles, `built.txt`),
  `logs/`, `queue-main.log`, `queue-whatif.log`, `out/`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 01:48 UTC. My own readers on the raw rows
(`<scratch>/38o/`, 3.8l's `<scratch>/38l/`), saved with their outputs in `review/`. I started no game process.*

### 15.1 Reproduced

- **A reversal is a release, to about 0.57 s** (`review/r38o.py`, `r38o.out`).
  - I compared each `:rev` ride with 3.8l's release-only ride on the same seed and wave. I left out `want`, the stick's own echo,
    which differs from the reversal's first frame. The first o-row field to differ is the lean asked (`ask`).
  - It differs at a median 0.567 s after the stick reverses, on every bench and stance I read: b2 4, 3 and 4 rides; b1 12, 11
    and 12. A few b1 rides part sooner (at the least 0.00–0.28 s after the reversal).
  - `LEAN_IN_RATE` is 1.4 (`AttachedRider.ts:658`).
- **Compress after the reversal** (`:rev` and `:revR` pooled; my own crossing definitions, with the yaw rate a centred 0.05 s
  difference of `hdg`):

  | bench | yaw rate turns | bank crosses zero | rail crosses zero | heading at +1.0 s, old way | most old-way gain |
  | --- | --- | --- | --- | --- | --- |
  | b1 braced | 0.50 s | 0.85 s | 0.88 s | +15.2° | +17.0° |
  | b2 braced | 0.52 s | 0.75 s | 0.72 s | +18.7° | +32.4° |

  - The dry legs are within 0.04–0.13 s.
  - These agree with §3 within 0.07 s on the yaw crossing and within 0.02 s elsewhere.
- **The what-ifs' falls** (`review/whatif_falls.out`; my count: balance falls within the hold, on the 36 Compress reversal rides):
  - the 1 s turn: 21, 23 and 33 (base, twice the pace, a step), with 15, 12 and 3 lasting;
  - the 2 s turn: 33, 34 and 35, with 3, 2 and 1 lasting.
  - The step's 15 → 3 reproduces. The README's "9 → 12" counts a narrower window than mine; both rise.

### 15.2 Not re-run by me

- The roll and yaw ledgers' attributions (§4), C3's closure, and the f, w and b rows of C1 and C2. I compared only o rows.

### 15.3 Readings of my own

1. **Much of the reversal benches' falling is the release's.** On b1, 21 of the 36 Compress reversal rides fall within the hold,
   and until the ask crosses zero the reversal is the release.
2. **The answer to his question, in one line:** the slow reverse is the design's logic, not a physical limit.
   - The lean asked has a fixed pace, which treats a reversal as a release.
   - The board's route is body first.
   - The hips keep most of their twist unused, pointed the old way, and the ankle's own command is near zero (§4).

### 15.4 Verdict

- **Accepted.** Nothing changes in the game.
- **Next, under rule 10:** a design round on a board-first reversal. At the stick's reversal the hips and the feet act the new
  way, within their present limits, while the lean keeps its pace. It is judged on this round's reversal bench, with rule 9 on
  the standard benches.

### 15.5 A correction to this review (the coordinator, 2026-12-03, from 04:38 UTC, after 3.8p)

- §15.3's "the hips keep most of their twist unused, pointed the old way" is wrong about the direction. The text above stands
  as written; this note corrects it.
- The controller's twist command is labelled "+ for a left turn", but the code puts its negative on the board
  (`heldTwist = -u[1]`, `AttachedRider.ts:4740`; 3.8p §1 and §15.1).
- So at a reversal from a left turn, the command, which reads +21 N·m (the old way in §4's label), pushes the board the **new**
  way. The twist spring wound up by the old turn holds the joint's total torque the old way.
- Most of the hips' strength is still unused. 3.8p drove the command to its limit, and the reversal got slower, not faster.
