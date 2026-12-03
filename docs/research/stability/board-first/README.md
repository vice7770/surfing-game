# 3.8p: the board-first reversal

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/board-first` from `claude/reverse-turn`
`f62bb603`. Brief: `BRIEF.md` (`525646bb`) and the coordinator's note of about 02:00 UTC. Registration: `REGISTRATION.md`,
pushed at 02:12 UTC (`a937cb5d`), before any Canyon row. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 04:35 UTC. **Reviewed** by the coordinator (§15): reproduced; accepted. Measured. Nothing passes; nothing is served; the switch stays off by default and
> pinned off online. Rule 9 by identity on the standard benches: b1, b2 and m8 row for row as 3.8l's braced rows, and the quick report 26 of 26 identical to the braced baseline with the switch off and with each arm. Controls all met (§7).

## 0. The answer

1. **No arm passes the reversal bench in Compress, on either turn length.** [M] Against braced on the same 36 Compress
   reversal rides, every arm misses at least two of the four lines on b1 (the 1 s turn) and on b2 (the 2 s turn) (§3).
2. **R1, the hips, turns the board the new way for about 0.1 s, then it swings back further the old way.** [M] In the
   window the hips' reaction puts +15 to +17 N·m on the board the new way and the yaw rate is 18–19°/s less the old way
   (window A). Then the fins turn the board back toward its course (−17 N·m, window B), his body leans 3–8° further into the
   old side (on b2 the stance point's pull that held his lean goes from −133 to +29 N·m in window B), and the rider's term
   drives the board the old way harder than braced (window C: −48 against −27 N·m on b1, −125 against −74 on b2). Compress, paired: heading at +0.5 s −6.4° (b1) and −4.6° (b2); at +1.0 s −2.7° and −0.8°; balance falls
   9 → 13 and 19 → 20; 4 and 1 lasting rides lost (§3, §4).
3. **R2, the feet, throws him over the outside of the new turn within 0.2 s.** [M] Compress b1: balance falls 9 → 18, lasting
   15 → 4; 16 of the 18 falls come within 0.3 s of the reversal (median 0.18 s), every one with his body on the old side. The
   guard (his lean over the deck under 14°) almost never stopped the feet: he and the deck went over together (§3, §5).
4. **R3 adds the doubled pace: the few rides still up at +1.0 s point further the new way, but most fall.** [M] Compress b1:
   heading at +1.0 s +19.4° on the 6 rides up (of 28), falls 9 → 20, lasting 15 → 2 (§3).
5. **Why** [M/I]: the old turn holds his lean (3.8o). Take the board's turn away first, as these arms do, and nothing holds
   his lean: he falls further into the old side, and that lean turns the board back the old way (R1) or carries him off
   (R2, R3). On these benches the board cannot lead while he is still leaned 20–40° into the old turn. Real surfers in the
   footage reverse under a body that is folded low, not leaned (V10) (§6).

## 1. The design (REGISTRATION.md §2)

- **`?boardFirst=hips|feet|pace`**, off by default, pinned off online, carried by `scripts/stability-ride.ts`.
  `AttachedRiderOptions.boardFirst`; the trigger `AttachedRider.boardFirstStick` and the window
  `AttachedRider.boardFirstTick` (`src/physics/AttachedRider.ts`, step 3.8p); the held commands
  `PredictiveController.held` (`src/physics/predictiveBalance.ts`, NaN unless the window is open).
- **The trigger:** the stick past its deadband on one side, then on the other, with at most 0.25 s inside the deadband
  between, Snap not held. A release to centre, a single turn and a straight ride never make one.
- **The window:** from the reversal's first control tick until the board's yaw rate, as the rider feels it (0.1 s late), has
  turned the new way, or 0.3 s, or the stick leaves the new side, or Snap.
- **R1 `hips`:** the hips' twist command held at its present limit (min(100 N·m, the feet's grip)) the way whose reaction
  yaws the board the new way. **R2 `feet`:** R1, and the ankle's rest command at its 0.25 rad bound toward the old side, so
  the ankle rolls the deck toward the new rail, while the body's felt lean over the deck the old way is under 0.25 rad (the
  guard). **R3 `pace`:** R2, and the lean asked's pace doubled for the reversal (3.8o's W1).
- **The signs** [M] (REGISTRATION.md §2.2): the hips' joint puts its torque on the board and the opposite on the upper body;
  the controller's twist command "+ for a left turn" (3.8o's label) pushes the board to the right. So at a reversal from a
  left turn, today's command, which stays "the old way" in 3.8o's label, already pushes the board a little **the new way**;
  R1 drives it to its limit.
- **Rules:** no force added, no new motor, both commands inside today's limits (rule 2); the balance shapes the twist and the
  feet, his stick sets the turn and opens the window (rule 10); the stance is his (rule 12); the dip (rule 13) is 3.8n's and is
  left out.

## 2. The benches and the read

- **The reversal bench** [M]: his address with the braced legs, Canyon Big (Hs 2.4 m, Tp 14 s), seeds 1–3, `PERIODS=12`;
  `<stance>:rev` and `:revR` for tall, Compress and Crouch (36 rides per stance and arm); b1 (the stick 1 s one way, then
  1 s the other, hold 5 s) and b2 (2 s and 2 s, hold 6 s). Probe `board-probe.ts` (bundle `38p/bin/board-probe.mjs` from
  `a937cb5d`), one process per seed, the three arms as variants on the same water; run 02:12–02:41 UTC.
- **Braced** is 3.8o's rows: control C1 shows this round's switch-off rows equal to them, every row (§7).
- **The read** (`tools/design.py`; outputs `out/design-<bench>-<arm>.out`): 3.8o's per-ride events and signs (t_rev the last
  frame with the first stick; + the new way); paired arm − braced on the same seed, wave and script; the report's own fall
  labels; the falls by side (the body's bank at the last standing frame: the old side is the old turn's inside, the new
  turn's outside). The ledgers: `tools/reverse.py` (3.8o's) on each arm, `out/ledger-*.out`; the fall times:
  `tools/falltimes.py`, `out/falltimes.out`.
- **Read with care** [M]: the heading at +1.0 s and the crossings are over the rides still up then, so an arm that drops
  rides early is read on its survivors (the n beside each). The most old-way gain is read up to the fall, so a ride that
  falls at 0.2 s has had little time to go the old way: [I] R2's and R3's "old-way gain shrinks" is mostly that.

## 3. Each arm against braced, per stance

*Paired medians, arm − braced (n rides with both; up, down). Falls: balance falls within the hold, the report's labels, of
the 36 reversal rides; lasting to the hold. Side: balance falls from t_rev on, old side / new side.*

### 3.1 b1, the 1 s turn

| stance | arm | balance falls | lasting (lost) | side | yaw rate 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 9 | 15 | 8 / 1 | 0.43 s | −13.0° | −16.2° | −17.5° | |
| | **R1 hips** | **13** | 11 (4) | 11 / 2 | −0.27 s (25) | −6.4° (22; 2, 20) | **−2.7°** (18; 3, 15) | −3.3° (28) | ✗ ✗ ✗ ✗ |
| | R2 feet | 18 | 4 (11) | 18 / 0 | −0.28 s (25) | −1.0° (9) | −1.9° (7) | +7.2° (28) | ✗ ✓ ✗ ✗ |
| | R3 pace | 20 | 2 (13) | 16 / 4 | −0.32 s (25) | −4.7° (9) | +19.4° (6) | +11.2° (28) | ✓ ✓ ✗ ✗ |
| tall | braced | 14 | 8 | 11 / 3 | 0.47 s | −22.1° | −35.1° | −28.6° | |
| | R1 | 15 | 7 (2) | 13 / 2 | −0.25 s | −2.7° (20) | −4.1° (16) | −2.1° | ✗ ✗ ✗ ✗ |
| | R2 | 20 | 2 (7) | 19 / 1 | −0.42 s | −6.2° (8) | −17.0° (6) | +11.5° | ✗ ✓ ✗ ✗ |
| | R3 | 21 | 1 (7) | 16 / 5 | −0.42 s | −10.2° (8) | −0.7° (8) | +20.3° | ✗ ✓ ✗ ✗ |
| Crouch | braced | 5 | 19 | 5 / 0 | 0.45 s | −11.7° | −12.2° | −14.5° | |
| | R1 | 12 | 10 (9) | 12 / 0 | −0.21 s | −1.6° (21) | −1.7° (19) | −3.0° | ✗ ✗ ✗ ✗ |
| | R2 | 17 | 5 (14) | 16 / 1 | −0.38 s | −6.1° (13) | −6.4° (10) | +1.1° | ✗ ✓ ✗ ✗ |
| | R3 | 17 | 5 (14) | 14 / 3 | −0.38 s | −12.2° (13) | +3.1° (7) | +1.3° | ✓ ✓ ✗ ✗ |

### 3.2 b2, the 2 s turn

| stance | arm | balance falls | lasting (lost) | side | yaw rate 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 19 | 3 | 7 / 3 | 0.58 s | −31.7° | −20.5° | −33.2° | |
| | **R1 hips** | **20** | 2 (1) | 7 / 4 | 0.00 s (13) | −4.6° (13; 2, 11) | **−0.8°** (10; 3, 7) | −0.4° (16) | ✗ ✗ ✗ ✗ |
| | R2 feet | 22 | 0 (3) | 13 / 0 | −0.42 s (13) | −0.8° (5) | −0.5° (3) | +11.8° (16) | ✗ ✓ ✗ ✗ |
| | R3 pace | 22 | 0 (3) | 12 / 1 | −0.42 s (13) | −1.8° (6) | +3.2° (2) | +5.7° (16) | ✓ ✓ ✗ ✗ |
| tall | braced | 21 | 1 | 10 / 2 | 0.65 s | −29.0° | −36.7° | −27.0° | |
| | R1 | 20 | 2 (0) | 9 / 2 | 0.00 s (7) | −1.8° (6) | +1.3° (6; 3, 3) | +2.3° (15) | ✓ ✓ ✓ ✓ |
| | R2 | 22 | 0 (1) | 12 / 1 | −0.48 s (7) | +5.0° (1) | +21.4° (1) | +23.0° | ✓ ✓ ✗ ✗ |
| | R3 | 22 | 0 (1) | 12 / 1 | −0.48 s (7) | +0.9° (1) | +51.2° (1) | +25.9° | ✓ ✓ ✗ ✗ |
| Crouch | braced | 19 | 3 | 9 / 2 | 0.42 s | −16.2° | −10.6° | −10.6° | |
| | R1 | 19 | 3 (0) | 9 / 2 | 0.00 s (11) | −3.3° (12) | −0.8° (8) | −1.9° | ✗ ✗ ✓ ✓ |
| | R2 | 21 | 1 (2) | 12 / 1 | −0.17 s (15) | −0.4° (5) | −0.7° (3) | +2.5° | ✗ ✓ ✗ ✗ |
| | R3 | 21 | 1 (2) | 12 / 1 | −0.17 s (15) | −0.4° (5) | +1.5° (4) | +2.5° | ✓ ✓ ✗ ✗ |

- **The only arm and stance that meets all four lines is R1 standing tall on b2** [M], on 6 rides with a heading at +1.0 s
  (3 up, 3 down, median +1.3°). Tall is not the brief's first stance, the sample is small, and R1 tall fails all four on b1.
- **Compress, first** [M]: R1 is the arm nearest braced (one fall more and one lasting ride lost on b2), but it turns the
  board less the new way, not more: the heading at +0.5 s is 4.6–6.4° further the old way on both turns, 20 of 22 and 11 of
  13 rides down. Its yaw rate crosses zero sooner on b1 (−0.27 s; the window's kick) but reaches 20°/s the new way no sooner
  (−0.01 s b1, 0.00 b2), and the bank and the rail cross when braced's do (paired +0.00 to +0.03 s).
- **The window** [M] (the `o` row's `bf`): it opened on every ride up at the reversal (28 of 36 on b1, 15–17 on b2). On b1
  it shut after 8 ticks (0.13 s, median) on the felt yaw rate in 26–27 of 28 rides; on b2 Compress the cap (0.3 s) shut 10 of
  16. R2's feet drove for the whole window on the median ride (8 of 8 ticks on b1, 9–11 on b2).
- **The commands** [M] (Compress, windows A [0, 0.1) and B [0.1, 0.25) s; the hips' command toward the board's new yaw):
  braced +13 and +12 N·m (b1), +17 and +19 (b2), never at the limit; R1 +86 N·m in A, at the limit on 0.83 of its frames, and
  on b2 +100 in B too. The ankle's command in the R2 rows is read on the rides that stay up past the window plus 0.25 s
  (n 10 of 28 on b1), so it describes the survivors.

## 4. R1: what turns the board back (the ledgers, Compress)

*`out/ledger-b1-hips.out`, `out/ledger-b2-hips.out` against `out/ledger-b1-braced.out`, `out/ledger-b2-braced.out`
(3.8o's rows read by the same reader). Each ride's window mean, then the median over rides; + the new way. Windows from
t_rev: A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5), D [0.5, 1.0) s.* [M]

| quantity | bench | A braced / R1 | B braced / R1 | C braced / R1 |
| --- | --- | --- | --- | --- |
| yaw rate, °/s | b1 | −25.4 / **−7.8** | −29.4 / −24.9 | −27.0 / **−39.4** |
| | b2 | −52.8 / **−33.6** | −69.5 / −38.8 | −59.7 / **−116.5** |
| yaw ledger: the hips' reaction (`jTw`/h), N·m | b1 | −6.6 / **+15.3** | −0.9 / −6.3 | +0.6 / −2.4 |
| | b2 | −0.6 / **+17.4** | +0.3 / +19.4 | +1.1 / −9.1 |
| yaw ledger: the fins, N·m | b1 | +6.8 / −2.4 | +4.7 / **−17.3** | +9.3 / +30.8 |
| | b2 | +6.8 / +0.9 | +3.9 / **−17.2** | +10.1 / +26.1 |
| yaw ledger: the rider (feet and coupling), N·m | b1 | −33.0 / −18.6 | −30.4 / −21.8 | −26.7 / **−47.6** |
| | b2 | −79.5 / −64.9 | −94.4 / −45.6 | −74.2 / **−125.4** |
| yaw ledger: the hull's pressure, N·m | b1 | +27.0 / +26.6 | +26.8 / +33.5 | +17.3 / +25.3 |
| | b2 | +70.3 / +67.8 | +90.2 / +78.6 | +38.0 / +53.4 |
| the body's bank, ° | b1 | −24.6 / −24.7 | −23.5 / −26.4 | −16.4 / −21.8 |
| | b2 | −41.5 / −41.6 | −36.8 / −37.5 | −26.2 / **−34.6** |
| the body's bank rate, °/s | b1 | −22.3 / −30.2 | −1.5 / **−38.2** | +29.0 / +35.9 |
| | b2 | −4.2 / −7.3 | +14.0 / −2.1 | +38.5 / +41.9 |
| the body's bank row: the coupling, N·m | b1 | −151.8 / −170.8 | −94.9 / −114.6 | −95.9 / −86.7 |
| | b2 | −158.5 / −181.1 | −132.7 / **+29.2** | −85.7 / −58.6 |

**Reading** (each step [M] from the rows; the chain [I]):
1. **The hips do turn the board** in window A: their reaction is +15 to +17 N·m the new way, and the old turn slows by
   18–19°/s.
2. **The fins turn it back** in window B (−17 N·m against +4 to +5): the board has yawed off its course, and the fins
   weathercock it back. The hips cannot turn the course; only the water can, and the water answers the board's heading
   against its course by turning the heading back.
3. **His lean loses its support.** His body is still leaned 24–42° the old way. The old turn's pull on the stance point held
   it (3.8o §4 reading 2). With the board's turn checked, his body keeps leaning in: in B the bank rate is −38°/s against
   −2 (b1), and on b2 the coupling's hold goes from −133 to +29 N·m. By C he leans 5–8° further the old way.
4. **His lean turns the board the old way.** In C the rider's term is −48 N·m against −27 (b1) and −125 against −74 (b2),
   and the yaw rate runs −39 against −27°/s (b1), −116 against −60 (b2). The upper body's spin from the window comes back
   to the board too (the hips' reaction −6 to −9 N·m in B–C). The heading ends up further the old way.

So R1 trades a 0.1 s new-way kick for a harder old-way swing [M], because the body is still in the old lean [I].

## 5. R2 and R3: over the outside rail

- **The falls come in the window** [M] (`out/falltimes.out`; balance falls from t_rev on, s after it): Compress b1 braced
  9 falls at a median 0.57 s (4 within 0.3 s); R2 18 at 0.18 s (16 within 0.3 s); R3 20 at 0.18 s (16). b2: braced 10 at
  1.24 s (1 within 0.3 s); R2 13 at 0.25 s (9); R3 13 at 0.25 s (8). Tall and Crouch the same way (0.17–0.37 s).
- **All toward the old side** [M]: Compress R2 b1 18 of 18, b2 13 of 13 with the body's bank the old way at the last
  standing frame (braced 8 of 9 and 7 of 10). The old side is the new turn's outside: these are 3.6j A's outside-rail falls.
- **The guard did not hold them** [M/I]: the feet drove for the whole window on the median ride, so the felt lean over the
  deck stayed under 14° while he went over. [I] The ankle's push rolls the deck toward the new rail and leans the body the
  old way by the same reaction; with the old turn checked by the hips at the same time, nothing holds the body, and body and
  deck go over together, so the angle between them, which the guard reads, stays small.
- **R3's heading gain is the survivors'** [M]: on b1 Compress 6 of the 28 rides up at the reversal are up at +1.0 s, and they
  point +19° further the new way than braced; 20 of 36 fall.

## 6. Against the footage, and what is left

- The footage (`38o-ref/direction-changes.md`, video time): in V10 the top turn takes 0.17 s under a body that "does not
  change at all: laid forward over the deck, legs down", folded low. [I] That body is not leaned 20–40° into the old turn.
  The game's reversal starts from a full rail and a full lean (Compress: the body's bank 22–42° the old way just before and after t_rev, §4 and 3.8o §4), and from there the
  board cannot be turned first: the lean must come off first, and the lean comes off only at the ask's pace (3.8o).
- [I] So a board-first reversal in this model needs the body out of its lean before the board reverses: a body that lets
  the lean go (unweights, folds) faster than the ask's 1.4 rad/s, without the feet pushing the board the old way to do it
  (3.8o's W2 showed that cost). That is the pace and the posture, not the hips or the feet. Rule 13's dip (3.8n) is the
  nearest piece: sinking at the reversal lowers the centre of mass and shortens the lever the lean hangs on; it would join at
  this round's trigger.

## 6b. The dry bench (`&deckHollow=dry`, against 3.8o's dry rows)

*`out/design-b1|b2-dry-<arm>.out`; run 03:07–03:37 UTC.* [M] The same picture; nothing passes in any stance.

| Compress | balance falls | lasting (lost) | side | H +0.5 | H +1.0 | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- |
| b1 dry braced | 9 | 15 | 7 / 2 | −12.4° | −15.2° | |
| b1 R1 | 14 | 9 (6) | 11 / 3 | −5.7° (22) | −4.6° (17) | ✗ ✗ ✗ ✗ |
| b1 R2 | 19 | 3 (12) | 19 / 0 | −1.3° (9) | −0.9° (7) | ✗ ✓ ✗ ✗ |
| b1 R3 | 19 | 4 (12) | 16 / 3 | −2.4° (9) | +12.5° (7) | ✓ ✓ ✗ ✗ |
| b2 dry braced | 19 | 3 | 4 / 6 | −29.8° | −18.6° | |
| b2 R1 | 20 | 2 (1) | 6 / 5 | −5.1° (14) | −3.0° (12) | ✗ ✗ ✗ ✗ |
| b2 R2 | 22 | 0 (3) | 13 / 0 | −0.4° (4) | −0.5° (2) | ✗ ✓ ✗ ✗ |
| b2 R3 | 22 | 0 (3) | 13 / 0 | −3.4° (4) | +19.1° (3) | ✓ ✓ ✗ ✗ |

Tall and Crouch (in the outputs): R1 adds 0–4 balance falls and loses 0–6 lasting rides; R2 and R3 add 2–12 falls, almost
all toward the old side.


## 7. Controls

| control | result |
| --- | --- |
| C0: `tsc -b` | clean (02:11 and 03:13 UTC) |
| C0: the touched suites by path | `stabilityGains` (the gain lock), `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`: 7 files, 364 passed, 8 expected fails (`it.fails`, as before) (`38p/vitest-physics.out`); `SurfZoneRunner`, `SurfZoneSimulation`: 2 files, 152 passed (`38p/vitest-wave.out`; 93 min under load) |
| The unit test `boardFirst.test.ts` | off: 16 flat-water rides (4 stances × straight, a turn, a reversal each side) frame for frame as at `525646bb`; on: straight, single turn and every Snap ride frame for frame, nothing opens; a reversal is today's to the reversed stick, then the window opens on its first tick, holds the hips at the limit the new way, shuts by the cap; the hips' sign on both sides; a press after more than 0.25 s centred is not a reversal |
| C1: the switch off = 3.8o, seed 1, b1 and b2 | every f, o, w, b and r row equal: 36,964 and 32,092 rows (`out/controls-s1.out`) |
| C2: each arm's reversal rides = braced to t_rev, and its `compress:left` whole, every seed, braced and dry | 24 checks, 784,566 rows, all equal; `bf.n` 0 on every `compress:left` row (`out/controls-c2.out`) |
| C3: the quick report, switch off, against the braced baseline | 26 of 26 rides identical on every baseline field (`tools/quickcmp.py`); the report: 0 regressions, 0 improvements; run 03:37–03:52 UTC (`38p/rep/quick-off.out`) |
| C4: the Canyon byte check | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference, exactly (`38p/byte/byte.out`) |
| The trigger never fires without a reversal | `bf.n` 0 on every row of `compress:left` (C2) and of the standard benches (§8) |

## 8. Rule 9 on the standard benches

- **b1, b2 and m8 with `boardFirst=pace`** (every part of the design; before the trigger the three arms run the same code,
  C2) against 3.8l's braced rows, every f, o, w and b row of every script and seed: b1 141,556 of 141,556 rows equal, b2
  138,578 of 138,578, m8 12,305 of 12,305; the row counts match both ways; `bf.n` 0 on every row (`out/std-identity.out`).
  Run 02:38–03:12 UTC.
- **The quick report**, each arm against the braced baseline: `hips`, `feet` and `pace` each 26 of 26 rides identical on every baseline field, 0 regressions (`out/quick-cmp.out`; run 03:47–04:35 UTC, one job each). The full report was not owed (nothing differs).
- So rule 9's four lines are met by identity on the standard benches: no ride there changes, because none of them reverses
  the stick. The design's own lines (§3) are what it fails.


## 9. Prior attempts and what is new

- **3.6j, "A. Turn first, the lean follows"** (`claude/turn-first`): the stick asked for rail, the ankles put the board on
  it, and the balance stopped aiming yaw and slip. Straight deep rides fell 18 of 36 against 2; without that term the board
  came round 16–55° less; the full version went outward, 41 of 47 falls during the steer over the outside rail; its ankle
  target ±14° is the ankle's rest range. *New here:* today's balance and its lean aim stay; the hips and the feet act only in
  a window at a reversal, and the feet stop at that same 14° of lean over the deck (R2's guard).
- **3.6l, "A2. The feet steer"** (`claude/lean-speed`, Codex's design): the stick as an ankle-rest offset with no lean
  target. It leaned slower (0.39–0.81× by +0.5 s) and ran away where its steady turn was an impossible lean; "the ankle's
  rest is a poor handle on the lean". *New here:* the ankle's rest is used for 0.3 s at most, only at a reversal, beside the
  lean target.
- **3.8o** measured the reversal and its what-ifs W1 (the pace ×2) and W2 (a step). *New here:* R3 is W1 with the hips and
  the feet; R1 and R2 leave the pace as it is.
- **3.8k** let the hips go (command 0) for 0.3 s after a release and failed rule 9's line 2. *New here:* the hips are driven
  to their limit, the other way round, at a reversal only.

## 10. For Vicente

- You said the surfer is very slow to reverse a turn. 3.8o found why: when you push the stick the other way, the game first
  brings his lean back, at a fixed pace, and only then does the board follow.
- This round tried the other way round, as real surfers do it: turn the board first, with his hips and feet, the moment you
  reverse. Three test switches, only in the bots' rides on the big waves.
- **Hips only:** the board turns the new way for about a tenth of a second. Then it swings back the old way, harder than
  today. After half a second it points 4–6° more the old way than today, and a few more rides fall.
- **Hips and feet:** he falls over the outside of the new turn, about 0.2 s after you reverse. In Compress, half of the
  rides fall (18 of 36, today 9).
- **Hips, feet and a faster lean:** the few rides that stay up turn further the new way, but most fall.
- Why: when you reverse, he is still leaning 20–40° into the old turn. The old turn is what holds him up in that lean. If the
  board stops turning first, nothing holds him, and he falls further into the old side. His lean then turns the board back,
  or he goes over.
- In your videos the surfer reverses with his body folded low over the board, not leaning. So the next step I suggest is
  about his body, not the board: let him come out of the lean (lower, folded) faster when you reverse. The dip round (3.8n)
  is the nearest piece.
- Nothing changed in your game. The switch is off.

## 11. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The 3.8o item** ("3.8o: the reverse turn"), the third bullet: replace "His hips keep twisting the old way, with most of
   their strength unused, and his feet do almost nothing." with "His hips keep the twist of the old turn, with most of their
   strength unused; that twist pushes the board a little the new way (3.8p measured the sign), and his feet do almost
   nothing."
2. **Step 6, the balance controller** (`PredictiveController.tick()`): add "A test switch, off unless asked:
   `?boardFirst=hips|feet|pace` (3.8p, on `claude/board-first`; `AttachedRider.boardFirstStick` and `boardFirstTick`, through
   `PredictiveController.held`). When you reverse the stick, for up to 0.3 s the hips' twist command is held at its limit the
   way that turns the board the new way; `feet` also holds the ankles' command at its bound so the deck rolls toward the new
   rail; `pace` also doubles the lean's pace for the reversal."
3. **Add a 3.8p item after 3.8o's:** "3.8p: turn the board first when you reverse (the bots' reversals on the big waves, with
   the braced legs). Hips only: the board turns the new way for about 0.1 s, then swings back harder the old way; half a
   second after you reverse it points 4–6° more the old way, and Compress falls 9 → 13 (1 s turn). With the feet too he goes
   over the outside of the new turn within about 0.2 s: Compress falls 9 → 18. With the faster lean too, the few rides still
   up turn further, but 20 of 36 fall. Why: he is still leaning 20–40° into the old turn, and the old turn holds that lean;
   turn the board first and nothing holds him. No switch passes; nothing changes."
4. **"What is open"**: replace "**Running: 3.8p,** the board-first reversal: when you reverse, the hips and feet turn the
   board the new way at once, within their present strength, while the lean follows." with "**3.8p** tried turning the board
   first when you reverse (the hips, the feet, and a faster lean): the board cannot lead while he is still leaning into the
   old turn; he falls into the old side, and the board swings back or he goes over. Nothing passes."
5. **The measured problems** (the 3.8o line added there): append "Turning the board first with the hips or feet makes it
   worse (3.8p): the old lean is held by the old turn."
6. **The options:** replace "A reverse turn that starts with the board (3.8o's suggestion, not built): …" with "A reverse
   turn that starts with the board (3.8p, built as `?boardFirst`, measured): it fails; the board can lead only once the body
   is out of its lean. Next candidate: the body leaves the lean faster at a reversal (folded and lower), with 3.8n's dip."
- Line numbers: the new code is in `AttachedRider.ts` (constants at 433–444; the option at 1756–1770; the trigger and the
  window `boardFirstStick` / `boardFirstTick` after `edgeLean`'s block) and `predictiveBalance.ts` (`held`, beside
  `planned`; read in `tick` after the planned part). They are on `claude/board-first` only; no function the page names moves
  on `claude/ride-everything`.

## 12. What is his to decide

- Nothing: no arm passes, so nothing is offered for his ride, and no default, bound, motor or baseline changes.
- If he wants a feel of R1 (hips only) despite rule 9, it is `&boardFirst=hips` on his address; it is not recommended.

## 13. What is not done

- His way reversed (`hisway:rev`) was not ridden (3.8o's C4: equal to Compress at the table's digits).
- No pace-only arm with the hips (R1 + the pace without the feet); 3.8o's W1 is the pace alone.
- The window's end and cap were not swept (0.3 s registered; R1 shut on the felt yaw rate at 0.13 s on b1).
- The keyboard's 0.2 s ramp: the benches flick the stick (a step), so the trigger's 0.25 s was never near its limit.
- Deviations from the registration, logistics only: the arms' quick reports ran with one job each (the coordinator's new
  cap of 4 of mine arrived while the switch-off report ran), and from 3.8q's start my processes were counted with 3.8q's,
  not 3.8n's (`out/quick*.log`).
- The full stability report was not run: every standard bench and the quick report are identical, so rule 9 needs no more
  (REGISTRATION.md §5).

## 14. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `board-probe.ts`, `jobs-main.txt`, `jobs-std.txt`, `jobs-dry.txt`, `tools/`
  (3.8o's readers with `o.bf` renamed in `ride.py`; `design.py`, `same.py`, `falltimes.py`, `read_all.sh`), `out/` (copies
  of the reader outputs).
- The code: `src/physics/AttachedRider.ts`, `src/physics/predictiveBalance.ts`, the plumbing (`PhysicalMode.ts`,
  `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `RideSession.ts`, `main.ts`, `scripts/stability-ride.ts`), the test
  `src/physics/boardFirst.test.ts`.
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38p/`):
  `runs/b1|b2/<arm>/big_s1-3.jsonl` (the reversal bench; `braced` seed 1 only, the control), `runs/b1|b2/dry-<arm>/`,
  `runs/std/b1|b2|m8/pace/`, `bin/` (bundles, `built.txt`), `rep/` (the report's bundles and runs), `byte/`, `explore/`
  (the flat-water rides before the registration), `logs/`, `queue.log`, `out/`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 04:38 UTC. My own readers on the raw rows (`<scratch>/38p/`,
`<scratch>/38o/`), with their outputs in `review/`. I started no game process.*

### 15.1 Reproduced

- **The sign** (`review/sign-3.8o.out`):
  - The code sets the hips' active torque to the controller's command negated (`this.heldTwist = -u[1]`,
    `AttachedRider.ts:4740`).
  - On 3.8o's braced Compress reversal rides (b2, 7,003 frames), the command `kSent[1]` and the joint's torque on the board
    `jTw` correlate at r = −0.37 and share a sign on only 32 % of frames.
  - Around the reversal (tS 2.75–3.25) the command reads +20.9 N·m on the left-first rides, so its active torque pushes the
    board the new way. The joint's total torque (with the twist spring) does not.
  - So §1's correction of my 3.8o review holds; I record it there.
- **Compress reversal rides, my count** (`review/r38p.out`; balance falls within the hold, of 36; the new-way heading paired with
  3.8o's braced rows):

  | bench | arm | balance falls | lasting | new-way heading at +0.5 s | at +1.0 s |
  | --- | --- | --- | --- | --- | --- |
  | b1 | braced | 21 | 15 | — | — |
  | b1 | hips | 25 | 11 | −5.1° (22 pairs; 2 up) | −2.7° (18; 3 up) |
  | b1 | feet | 32 | 4 | −1.1° (9) | −1.6° (7) |
  | b1 | pace | 34 | 2 | −4.9° (9) | +19.7° (6; 6 up) |
  | b2 | braced | 33 | 3 | — | — |
  | b2 | hips | 34 | 2 | −4.7° (13) | −0.9° (10) |

  - These agree with §3's lasting counts, 15 → 11, 4 and 2, and with its +1.0 s figures. My fall counts cover the whole hold,
    §3's a narrower window, and both rise.
  - The dry arms show the same picture.

### 15.2 Not re-run by me

- The ledgers of §4, the fall sides of §5, the controls of §7, and the identity of the standard benches in §8. These are the
  builder's.

### 15.3 Readings of my own

1. **The board cannot lead while the old turn holds his lean.** That is the round's answer, and the dynamics agree: pushing the
   board's yaw the new way first leans his body further into the old turn, and that lean turns the board back.
2. **The footage points at the body, not the board.** In V10 the top turn happens under a body folded low over the deck. In
   video read 31 the turns change during the tall beat, between the lows. So the reversal needs the body to leave its lean
   quickly, unloaded. A quick sink (unloading downward) or a rise (unloading upward) are the two candidates. Rule 12 keeps him
   low, so the sink comes first.

### 15.4 Verdict

- **I accept the builder's verdict:** no arm passes, and nothing is served. The switch stays unmerged and off by default.
- **Next (3.8r, under rule 8 and his "dont wait for my feedback"):** the reversal through the body. At the stick's reversal, a
  quick sink unloads the board and lowers his centre of mass, with the lean's pace doubled for the reversal. An up-unloading
  variant runs beside it as a diagnostic, because of rule 12.
