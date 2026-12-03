# 3.8r: the reverse turn through the body (a quick sink at the reversal)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/reverse-dip` from `claude/board-first`
`e1d8c603`. Brief: `BRIEF.md` (`5eb6ce45`). Registration: `REGISTRATION.md`, pushed at 04:50 UTC (`75f2fd3b`, with the
switch), before any Canyon row. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** running (05:49 UTC): the reversal bench braced, C1–C4 and the standard b1 and b2 read; m8, the dry bench and the arms' quick reports still running.

## 0. The answer

1. **V1, the sink alone, meets all four lines in Compress on the 1 s turn, but not on the 2 s turn.** [M] b1 (36 Compress
   reversal rides, paired with braced): heading at +1.0 s +1.7° (20 pairs; 19 up, 1 down), the old-way gain 0.9° smaller,
   balance falls 9 → 8, lasting 15 → 16 (none lost, one gained). b2: heading +2.2° (11; 9 up), old-way gain 2.3° smaller,
   but balance falls 19 → 20 and one lasting ride lost (it falls 1.6 s after the reversal). Tall meets all four on both
   turns; Crouch, the tuck, has no rung below and is braced's row for row. The gain is small: the body and the rail cross
   0.02 s sooner (§3).
2. **V2, the sink with the doubled pace, turns the board far more, but loses lasting rides.** [M] Compress heading at
   +1.0 s +16.4° (b1, 19 of 19 up) and +16.5° (b2, 11 of 11 up); the bank and the rail cross 0.24–0.35 s sooner. But
   balance falls 9 → 10 on b1 and 19 → 19 on b2, and 3 lasting rides lost on b1 (2 gained), 1 on b2 (2 gained). It misses
   line 4 on both turns and line 3 on b1.
3. **The sink makes the doubled pace better, not worse.** [M] Against 3.8o's W1 (the pace alone, its rows; a read not
   registered): V2 − W1 at +1.0 s +1.8° (b1) and +4.7° (b2), balance falls 12 → 10 and 20 → 19, two lasting rides gained
   on each turn and none lost. V2's three lost b1 rides are exactly W1's three (§4).
4. **V3, unloading upward (a diagnostic), is the wrong lever.** [M] The let-go first pushes him up and loads the legs
   (+400 N at 0.1–0.25 s), then unloads them (−300 N at 0.25–0.5 s); the board turns 7.4° further the old way by +0.5 s,
   and Compress falls 9 → 16 with 10 lasting rides lost on b1. Unloading down is the lever, not up (§3, §5).
5. **The unloading is real but small** [M]: the half-rung sink lowers the legs 4 cm by 0.25 s and 7 cm by 0.5 s and takes
   85–117 N (about 10–14 %) off the leg's force in 0.1–0.25 s after the reversal, then loads 50–60 N more in 0.25–0.5 s.
   [I] That is a short, light unweighting; the lean asked's pace, not the body's weight, still sets when the body comes
   over (V1's crossings move 0.02 s).

## 1. The design (REGISTRATION.md §2)

- **`?reverseDip=sink|sink-pace|up-pace`**, off by default, pinned off online, carried by `scripts/stability-ride.ts`.
  `AttachedRiderOptions.reverseDip`; the trigger and clocks `AttachedRider.reverseDipStick` (3.8p's trigger, its own
  state); the sink in `prepareLeg` (3.8n's and 3.8q's lines, fired by the reversal); the let-go in `compressAsked`; the
  read-out `reverseDipProbe`.
- **V1 `sink`:** at the reversal the legs' target sinks toward half the gap to the next rung (tall 0 → 0.15 m, Compress
  0.30 → 0.375 m; the tuck has none), holds 0.7 s or until the stick leaves the new side, returns over 0.6 s, never above
  the stance held. **V2 `sink-pace`:** V1 and the lean asked's pace × 2 for the reversal. **V3 `up-pace`** (a diagnostic,
  rule 12): Compress let go 0.25 s from the reversal, then pressed again, with the pace × 2; standing tall or in the tuck it
  is the pace alone.
- **Rules:** no force, motor or bound added (rule 2); his stick fires it (rule 10); V1 and V2 only deepen (rule 12, checked
  on every frame by the unit test); rule 13's entry dip is not on these benches.
- **The read-out on the bench** [M] (`o.rv`): a reversal was seen on every ride up at t_rev (28 of 28 per stance on b1,
  15–17 on b2); the sink ran on every tall and Compress ride with V1 and V2 (lows 0.15 and 0.375 m) and on no Crouch ride;
  Compress was let go on every Compress ride with V3 (15 frames, 0.25 s); the pace was doubled on 26–28 of 28 rides (60
  frames median on b1).

## 2. The benches and the read

- **The reversal bench** [M]: his address with the braced legs, Canyon Big (Hs 2.4 m, Tp 14 s), seeds 1–3, `PERIODS=12`;
  `<stance>:rev` and `:revR` for tall, Compress and Crouch (36 rides per stance and arm); b1 (the stick 1 s one way, then
  1 s the other, hold 5 s) and b2 (2 s and 2 s, hold 6 s). Probe `dip-probe.ts` (bundle `38r/bin/dip-probe.mjs` from
  `75f2fd3b`), one process per seed, the three arms as variants on the same water; run 04:50–05:20 UTC.
- **Braced** is 3.8o's rows: control C1 shows this round's switch-off rows equal to them, every row (§7).
- **The read** (`tools/design.py`; outputs `out/design-<bench>-<arm>.out`): 3.8o's per-ride events and signs (t_rev the last
  frame with the first stick; + the new way); paired arm − braced on the same seed, wave and script; balance falls are the
  report's own `balance` labels within the hold (3.8p's count; every cause is in the outputs too); falls by side (the body's
  bank at the last standing frame); the legs (the leg's depth `−lr` and force `lf`) in windows from t_rev. Fall times:
  `out/falltimes.out`; the rides an arm changes: `tools/lost.py`.
- **Read with care** [M]: the heading at +1.0 s is over the rides still up in both (n beside it); on b2 most Compress rides
  have fallen by then (11 pairs).

## 3. Each arm against braced, per stance

*Paired medians, arm − braced (pairs; up, down). Balance falls within the hold of the 36 reversal rides; lasting to the
hold (lost, gained). Side: balance falls from t_rev on, old side / new side. Lines: 1 heading +1.0 s > 0; 2 old-way gain
smaller; 3 balance falls ≤ braced; 4 no lasting ride lost.*

### 3.1 b1, the 1 s turn

| stance | arm | balance falls | lasting (lost, gained) | side | bank 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 9 | 15 | 8 / 1 | 0.87 s | −13.0° | −16.2° | −17.5° | |
| | **V1 sink** | **8** | **16 (0, 1)** | 7 / 1 | −0.02 s | +1.3° (23; 15, 8) | **+1.7°** (20; 19, 1) | +0.9° | **✓ ✓ ✓ ✓** |
| | V2 sink-pace | 10 | 14 (3, 2) | 4 / 6 | −0.35 s | +0.8° (23) | **+16.4°** (19; 19, 0) | +1.5° | ✓ ✓ ✗ ✗ |
| | V3 up-pace | 16 | 6 (10, 1) | 6 / 10 | −0.30 s | −7.4° (20; 0, 20) | +15.9° (17) | −6.1° | ✓ ✗ ✗ ✗ |
| tall | braced | 14 | 8 | 11 / 3 | 0.89 s | −22.1° | −35.1° | −28.6° | |
| | V1 | 12 | 10 (0, 2) | 9 / 3 | | +2.4° | +5.5° (19; 17, 2) | +2.7° | ✓ ✓ ✓ ✓ |
| | V2 | 13 | 9 (3, 4) | 6 / 7 | | +0.9° | +23.5° (18; 18, 0) | +3.3° | ✓ ✓ ✓ ✗ |
| | V3 (the pace alone) | 17 | 5 (5, 2) | 4 / 13 | | −1.3° | +20.0° (13) | +0.5° | ✓ ✓ ✗ ✗ |
| Crouch | braced | 5 | 19 | 5 / 0 | | −11.7° | −12.2° | −14.5° | |
| | V1 (no rung: braced's rows) | 5 | 19 (0, 0) | 5 / 0 | | 0.0° | 0.0° | 0.0° | ✗ ✗ ✓ ✓ |
| | V2 = V3 (the pace alone) | 8 | 15 (4, 0) | 4 / 4 | | −0.8° | +8.7° (22; 20, 2) | +0.3° | ✓ ✓ ✗ ✗ |

### 3.2 b2, the 2 s turn

| stance | arm | balance falls | lasting (lost, gained) | side | bank 0 | H +0.5 | H +1.0 | old-way gain | lines 1 2 3 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | braced | 19 | 3 | 7 / 3 | 0.76 s | −31.7° | −20.5° | −33.2° | |
| | **V1 sink** | **20** | 2 (1, 0) | 5 / 6 | −0.02 s | +2.1° (12; 11, 1) | **+2.2°** (11; 9, 2) | +2.3° | ✓ ✓ ✗ ✗ |
| | V2 sink-pace | 19 | 4 (1, 2) | 4 / 6 | −0.24 s | +1.1° (12) | **+16.5°** (11; 11, 0) | +2.1° | ✓ ✓ ✓ ✗ |
| | V3 up-pace | 20 | 2 (1, 0) | 5 / 6 | | −6.8° (13; 1, 12) | −0.3° (10; 5, 5) | −8.7° | ✗ ✗ ✗ ✗ |
| tall | braced | 21 | 1 | 10 / 2 | | −29.0° | −36.7° | −27.0° | |
| | V1 | 20 | 2 (0, 1) | 10 / 1 | | +0.7° | +3.6° (6; 6, 0) | +1.6° | ✓ ✓ ✓ ✓ |
| | V2 | 21 | 1 (0, 0) | 7 / 5 | | −1.5° | +26.6° (4; 4, 0) | +0.3° | ✓ ✓ ✓ ✓ |
| | V3 (the pace alone) | 22 | 0 (1, 0) | 7 / 6 | | −3.5° | +19.4° (3) | −0.1° | ✓ ✗ ✗ ✗ |
| Crouch | braced | 19 | 3 | 9 / 2 | | −16.2° | −10.6° | −10.6° | |
| | V1 (braced's rows) | 19 | 3 (0, 0) | 9 / 2 | | 0.0° | 0.0° | 0.0° | ✗ ✗ ✓ ✓ |
| | V2 = V3 (the pace alone) | 19 | 3 (0, 0) | 8 / 3 | | −0.6° | +7.6° (10; 8, 2) | −0.1° | ✓ ✗ ✓ ✓ |

- **Compress, first** [M]: no arm meets all four lines on both turns. V1 meets them on b1 and misses lines 3 and 4 on b2 by
  one ride each; V2 misses line 4 on both (and 3 on b1).
- **What V1 changes in Compress** [M] (`tools/lost.py`): on b1 three rides change: one balance fall becomes lasting (s3 w6
  `:rev`), one balance fall comes 0.30 s sooner, one wave fall 0.32 s sooner. On b2 four: the lost ride (s3 w9 `:rev`) falls
  1.60 s after the reversal, after the sink has returned (0.7 + 0.6 s); two balance falls come 0.50–0.58 s sooner, one 0.33 s
  later. [I] With one ride as the null-change floor (3.6h), V1's b2 misses are at that floor; its b1 pass is one ride above it.
- **The crossings** [M] (Compress, paired): V1 moves the yaw rate's zero, the bank's and the rail's by −0.02 s on both turns;
  V2 moves the bank by −0.35 s (b1) and −0.24 s (b2), the rail by −0.32 and −0.23 s, the yaw rate's 20°/s the new way by
  −0.28 s on b1, as 3.8o's W1 did. V2 turns 1.0–1.6° further the old way by +0.25 s (W1's "wrong way first").
- **Fall sides** [M]: braced falls are mostly to the old side (Compress 8 / 1 on b1); V2 and V3 shift them to the new side
  (4 / 6, 6 / 10): with the faster pace he goes over into the new turn more often than off the old one.

## 4. V2 against the pace alone (3.8o's W1; a supplementary read, not registered)

*`out/design-b1-w1.out`, `out/design-b1-sink-pace-vs-w1.out` and the b2 pair; W1 is 3.8o's what-if (the lean pace × 2
while the stick is reversed, its rows `38o/runs/w1/`). Compress.* [M]

| bench | W1 − braced: falls, lasting (lost), H +1.0 | V2 − braced: falls, lasting (lost), H +1.0 | V2 − W1 paired: H +0.5, H +1.0, falls, lasting (lost, gained) |
| --- | --- | --- | --- |
| b1 | 9 → 12, 15 → 12 (3), +13.2° (20) | 9 → 10, 15 → 14 (3), +16.4° (19) | +1.4° (23; 19 up), +1.8° (20; 15 up), 12 → 10, 12 → 14 (0, 2) |
| b2 | 19 → 20, 3 → 2 (1), +8.8° (9) | 19 → 19, 3 → 4 (1), +16.5° (11) | +3.0° (12; 12 up), +4.7° (10; 9 up), 20 → 19, 2 → 4 (0, 2) |

- [M] The rides V2 loses against braced are the rides W1 loses (b1: s3 w6 `:revR`, s3 w7 `:rev` and `:revR`; b2: s3 w9
  `:rev`, which V1 loses too). The sink adds no loss of its own to the pace and saves two rides on each turn.
- [I] So the sink helps the faster lean: lowered and briefly unloaded, the body comes over with less cost. What is left is
  the doubled pace's own cost on three or four waves.

## 5. The legs through the reversal (the unloading)

*Compress, the leg's depth below the riding stance and the leg's force on the body (the feet's load through the leg), each
ride's window mean, then the median; paired arm − braced. Windows from t_rev.* [M]

| arm | bench | A [0, 0.1) | B [0.1, 0.25) | C [0.25, 0.5) | D [0.5, 1.0) | lowest force in [0, 0.5) |
| --- | --- | --- | --- | --- | --- | --- |
| braced | b1 | 0.307 m, 832 N | 0.307 m, 828 N | 0.304 m, 755 N | 0.303 m, 704 N | 715 N |
| V1 | b1 | +0.007 m, −55 N | +0.040 m, **−107 N** | +0.066 m, +61 N | +0.071 m, +10 N | −43 N |
| V2 | b1 | +0.007 m, −51 N | +0.040 m, −84 N | +0.066 m, +48 N | +0.073 m, +7 N | −25 N |
| V3 | b1 | −0.018 m, +157 N | −0.126 m, **+397 N** | −0.186 m, **−302 N** | −0.039 m, −52 N | −422 N |
| V1 | b2 | +0.007 m, −47 N | +0.041 m, −117 N | +0.067 m, +51 N | +0.065 m, +12 N | −6 N |
| V3 | b2 | −0.019 m, +131 N | −0.146 m, +470 N | −0.213 m, −224 N | −0.073 m, −75 N | −461 N |

- The sink unloads the feet by 10–14 % for about 0.15 s, then loads them as the legs stop (C). The let-go does the opposite
  first: the legs push him up (+400 N, the board pressed into the water as he rises) and only then unload, 0.25–0.5 s in,
  after the lean asked has started to come over.
- [I] The up-unloading lands at the wrong time and is bought with a push that loads the board's old rail; that, not the
  unloading, is the most plausible reason the board turns 7° further the old way by +0.5 s.

## 6. The dry bench (`&deckHollow=dry`, against 3.8o's dry rows)

DRY_SECTION

## 7. Controls

| control | result |
| --- | --- |
| C0: `tsc -b` | clean (04:48 UTC) |
| C0: the touched suites by path | `stabilityGains` (the gain lock), `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`: 8 files, 370 passed, 8 expected fails (`it.fails`, as before) (`38r/vitest-physics.out`); WAVE_SUITES |
| The unit test `reverseDip.test.ts` | off: 16 flat-water rides (4 stances × straight, a turn, a reversal each side) frame for frame as at `525646bb`; on, each arm: straight, single turn and every Snap ride frame for frame, nothing fires; a reversal is today's to the reversed stick; the sink's low (0.15 m tall, 0.375 m Compress), the legs' target never above the stance held on any frame; the tuck untouched by `sink`; the let-go only in Compress, 0.25 s; the doubled pace only with `sink-pace` and `up-pace`; the sink returns and ends; a press after more than 0.25 s centred is not a reversal |
| C1: the switch off = 3.8o, seed 1, b1 and b2 | every f, o, w, b and r row equal: 36,964 and 32,092 rows (`out/controls-c1.out`) |
| C2: each arm's reversal rides = braced to t_rev, and its `compress:left` whole, every seed | REV_C2 (`out/controls-c2.out`) |
| C3: the quick report, switch off, against the braced baseline | QUICK_OFF |
| C4: the Canyon byte check | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference, exactly (`out/byte-check.out`; bundle from `75f2fd3b`) |
| The trigger never fires without a reversal | `rv.n` 0 on every row of `compress:left` (C2) and of the standard benches (§8) |

## 8. Rule 9 on the standard benches

STD_SECTION

## 9. Predictions against results

- P1 (V1): the legs sink 6.6–7.1 cm by 0.25–1.0 s ✓; the lowest leg force in [0, 0.5) s lower than braced's (−43 N b1) ✓;
  the heading at +1.0 s within 3° (+1.7°, +2.2°) ✓; the old-way gain within 2° (+0.9° b1 ✓, +2.3° b2 ✗, just over); falls
  within ±2 (8 vs 9, 20 vs 19) ✓.
- P2 (V2): heading at +1.0 s +5 to +15° — measured +16.4° and +16.5°, just above the band ✗; balance falls at least
  braced's on b1 (10 vs 9) ✓.
- P3 (V3): more balance falls than V2 in Compress on b1 (16 vs 10) ✓.
- P4: no arm passes all four lines in Compress on both b1 and b2 ✓ (V1 passes b1 only).
- P5: P5_RESULT

## 10. Against the footage, and what is left

- [I] The footage (`38o-ref/direction-changes.md`): V10's top turn happens under a body folded low; V31's direction changes
  sit between the lows. A sink at the reversal is the game's nearest move. On these benches it is mildly good on its own
  (V1) and makes the doubled pace cheaper (V2 against W1), but it does not turn the board much by itself: the lean asked's
  pace still sets when the body comes over, and the half rung's unloading lasts about 0.15 s and takes off 10–14 % of the load.
- [M] What is left, from these rows: V2 is the reversal's fastest arm, with braced's fall count on b2 and one more on b1.
  Its b1 losses are W1's: seed 3 wave 6 `:revR` (6.95 m/s at the reversal; falls 0.70 s after it) and wave 7 `:rev` and
  `:revR` (10.2–10.5 m/s; fall 1.22–1.25 s after it); on b2, seed 3 wave 9 `:rev` (8.5 m/s), which V1 and W1 lose too.
  [I] Why those waves fall with the faster lean was not read here; it is the next question if V2 is pursued.
- Not tried (each would be a new value): the sink started later (at the lean asked's crossing), a deeper sink (the full rung,
  3.8q's E1/D2 depth, which cost the moment at turn entry), a pace less than × 2.

## 11. For Vicente

- You said the reverse turn in Compress is far too slow. This round tried it through his body: when you push the stick the
  other way, he sinks a little lower (about 7 cm), which takes some weight off the board for a moment.
- **The sink alone:** the reverse turn gets a little quicker (about 2° more turned after one second) and he falls no more
  on the short turn (8 falls against 9). On the long turn one more ride falls. Small, but in the right direction.
- **The sink with a faster lean:** the board turns much quicker the new way (about 16° more after one second), and it is
  better than the faster lean alone (fewer falls, two more rides that last). But three rides that last today fall on the
  short turn.
- **Letting Compress go (standing up a moment):** worse. He pushes up first, the board turns the old way, and many more
  rides fall. So unloading down is right; unloading up is not.
- Nothing changed in your game. The switch is off.

## 12. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

EDITS_SECTION

## 13. What is his to decide

DECIDE_SECTION

## 14. What is not done

NOTDONE_SECTION

## 15. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `README.md`, `dip-probe.ts`, `jobs.txt`, `explore/flat.test.ts` (with
  `vitest.probe.config.ts`), `tools/` (3.8p's readers; `design.py` rewritten for the legs and the read-out; `lost.py`;
  `queue.py` with command jobs; `build.sh`; `read_all.sh`), `out/` (copies of the reader outputs).
- The code: `src/physics/AttachedRider.ts` (the constants after `BOARD_FIRST_DELAY`; the option after `boardFirst`; the
  state after `boardFirstProbe`; `reverseDipStick` and `reverseDipReset` before `flowRelease`; the lines in
  `compressAsked`, the lean pace in `prepareBank`, `prepareLeg`), the plumbing (`PhysicalMode.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `RideSession.ts`, `main.ts`, `scripts/stability-ride.ts`), the test `src/physics/reverseDip.test.ts`.
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38r/`):
  `runs/b1|b2/<arm>/big_s1-3.jsonl` (the reversal bench; `braced` seed 1 only, the control), `runs/b1|b2/dry-<arm>/`,
  `runs/std/b1|b2|m8/<arm>/`, `bin/`, `rep/` (the quick reports), `byte/`, `explore/`, `logs/`, `queue.log`, `out/`.
