# 3.9g: the kinematic upward flow (`?flowW=kinematic`)

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 17:56 UTC. Branch `claude/flow-fix` from
`claude/speed-budget` `411e1b93`. Switch `c13296a7`; registration `94d506a4` (17:22, before any row). Rows 17:22–17:52.*

[M] measured, [I] inferred. km/h = m/s × 3.6. Today = his address with `&legTwist=braced&deckHollow=dry` (T = 3.9f's rows,
D = 3.9c's). K = the same with `&flowW=kinematic`. Outputs in `out/`; reader `tools/phases.py kin|speed|adv`, `tools/qcmp.py`.

## 0. The answers

1. **The switch does what the advisor said** [M]. At the board, K's upward flow is today's plus `ub·sl` to within
   +0.026 m/s (q25–q75 +0.023 to +0.031) on every bench and phase read. It takes 0.57–0.60 m/s off at the stand on Big
   (0.53 Medium), 0.43–0.46 over tS 0–1.
2. **The pressure on the wave now matches the lab** [M, 2 rides per bench]. Dp ÷ (L tan axis) at the stand goes from 0.41
   (Big) / 0.60 (Medium) to 1.14 / 1.12, and over tS 0–1 from 0.30 / 0.57 to 0.93 / 0.98 (lab 1.00). The pressure's
   shortfall on the face was the upward flow, as the advisor proposed.
3. **But with it the bot almost never catches a wave** [M]. Big b1: stands on 2 of 42 waves per script (today 18); Medium
   m8: 2 of 35 (today 13). The take-off window opens on 14 Big waves (today 26) and 15 Medium (21); the cue (3.6 m/s
   through the water) then comes on 2 of them. Every K stand falls by balance within 0.6–1.2 s, on every script. At the
   stand the board is slower through the water: 15.1 km/h against 18.9 (Big), 11.7 against 15.9 (Medium).
4. **The speed budget cannot be read** [M]: no K ride reaches tS 1. There is nothing to compare at tS 1–5.
5. **Rule 9 on b1 fails** [M]. Line 3: all 89 rides that last in D are lost in K (none caught). Lines 1–2 cannot be judged:
   4 of 36 Compress turns stand, all 4 fall. Full report not run (gate `skip`, as registered).
6. **Quick report** [M], against 3.9c's `quick-D`: every test-wave catch (13) now ends by the wave at 0.50–0.52 s (today
   10 balance falls and 3 lasting). The placed test-wave rides keep 13 balance falls: 5 sooner (1.3–3.5 s sooner), 5 later
   (straight rides 2.0 → 4.9 s). 10 regressions by CLAUDE.md's rule (the report itself counts 11 against its braced baseline).
7. [I] The old surplus upward flow was paying for the catch. Removing 0.5–0.6 m/s of upward flow on the face takes
   6–7° of attack off the paddling board. That loses the face's free drive, so the board does not reach the cue's 3.6 m/s.
   The catch, the cue's speed gate and the pop-up were tuned on the old flow. Not traced: the probe writes no rows before the cue.

## 1. Controls [M]

| control | result |
| --- | --- |
| C1 off = today | 3.9f's b1 seed 1 T job from this build: 45,928 of 45,928 rows equal (wall-time fields aside) |
| unit tests | `PhysicalSurfWater.test.ts`: still water 0 both ways; a uniform current over a sloping surface on a flat bed 0 at every height (today −0.1 m/s); a uniform current up a 1 in 10 bed 0.1 m/s at every height (today 0 at the bed); off identical. `PhysicalMode.test.ts`: the switch parses, reaches every spot's config, online pins it off. 166 of 166 pass; `tsc` clean |

## 2. The checks (`out/kin.out`, `out/adv.out`; K medians over rides)

| bench | phase | w[1] − w0y | ub·sl | residual | w0y → w[1] | Dp ÷ (L tan axis) T → K |
| --- | --- | --- | --- | --- | --- | --- |
| Big | stand | −0.571 | −0.596 | +0.026 | +1.31 → +0.74 | 0.41 → 1.14 |
| Big | tS 0–1 | −0.432 | −0.458 | +0.027 | +1.04 → +0.61 | 0.30 → 0.93 |
| Medium | stand | −0.515 | −0.530 | +0.015 | +1.32 → +0.80 | 0.60 → 1.12 |
| Medium | tS 0–1 | −0.414 | −0.441 | +0.026 | +1.02 → +0.61 | 0.57 → 0.98 |

- The residual is the bed term and the board's 0.10–0.14 m below the surface (the shallow and bore weight) [I]. Regime at
  the board: bore 0.6–1.0, the rest profile.
- T's ratios are 3.9f's (18 and 13 rides); K's come from 2 rides per bench.

## 3. The catch (sx rows, one script; every script is the same)

| bench | waves | take-off window | cue | stood | K stands falling within 1.2 s |
| --- | --- | --- | --- | --- | --- |
| Big b1, T / D | 42 | 26 | 18 | 18 | |
| Big b1, K | 42 | 14 | 2 | 2 | 2 of 2 (0.63–1.2 s) |
| Medium m8, T | 35 | 21 | 14 | 13 | |
| Medium m8, K | 35 | 15 | 2 | 2 | 2 of 2 (0.58–0.77 s) |

## 4. For Vicente

- The water under the board was rising too fast. The fix makes it right, and the pressure under the board now matches a real board.
- But the surfer can no longer catch waves. Out of 42 big waves he stands up on 2; today he stands on 18.
- He is slower when he stands: about 15 km/h through the water instead of 19 on big waves, and 12 instead of 16 on medium.
- The few times he stands, he falls within about a second.
- So the wrong water was helping him catch the wave. Fixing it alone breaks the take-off. It is not ready for you to ride.

## 5. What is not done

- The budget by phase and the speed at tS 1–5 (no K ride lasts to tS 1).
- Rule 9 by the report's label rule (counts here are from the probe's summaries); the full report (gate skipped).
- The catch's mechanism is inferred, not traced (no rows before the cue).
- Options for the coordinator [I], not built: (a) the switch only once standing and planing (like `?railWet`), so the catch
  stays today's and the ride gets the right flow; (b) re-tune the catch (cue speed gate, paddling, pop-up) on the right flow;
  (c) ask the water-physics advisor whether a real paddler's catch needs a drive the game lacks on its 17° face.

## 6. Edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

- In the speed section, add a switch entry for `?flowW=kinematic`. It is off by default and not accepted. It fixes the
  upward flow (−0.5 to −0.6 m/s at the stand), and the pressure ratio on the face goes to 0.93–1.14. It also breaks the
  take-off: 2 stands in 42 waves against 18.
- `PhysicalSurfWater.sampleAt`'s `flowY` line (now the `else` branch) moved by about 10 lines. No other function the page names moved.

## 7. Where everything is

- This folder: `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/`, `out/`.
- Scratch `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39g/`:
  `runs/{b1,m8}/K/`, `runs/ctl/`, `runs/b1/D` (link to 3.9c's), `quick-K/`, `bin/`, `rep/` (built from `c13296a7`), `queue.log`, `gate-full`.

## 8. The coordinator's review

*Claude Opus 5.5, coordinator of the surfer track, 2026-12-04, about 18:12 UTC. My readers, run on the raw rows:
`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39g-review/`
`r39g.py`, `r39g2.py` and `r39g3.py`.*

**Accepted as a measurement.** The switch is right, it stays off, and it is not ready to ride. The next step is his choice
(§5's a, b or c).

### What I checked

1. **The catch** [M], from the summary rows:
   - Big b1, K: on every script, 42 waves, 2 cues and 2 stands, none lasting. Both stands are seed 2's waves 11 and 12. All 24
     (12 scripts × 2) fall by balance 0.63–1.20 s after the stand.
   - Big b1, D: 18 stands of 42 on every script, 5–11 of them lasting.
   - Medium m8: K stands on 2 of 35 on every script (seed 2 wave 11, seed 3 wave 5) and falls 0.58–0.77 s after. T stands on 13
     of 35, with 14 cues.
   - The scripts act only after the stand, so the take-off is the same on every script. "2 of 42" is two waves out of 42, on
     all scripts at once.
   - This confirms §0.3 and §3.
2. **Rule 9 line 3** [M]: 89 b1 rides last in D, and K loses all 89. Of K's 84 Compress turns, 4 stand and all 4 fall, so
   line 1 cannot be judged. This confirms §0.5.
3. **The flow check** [M], on K's s rows:
   - Over tS 0–1, the residual `w[1] − w0y − ub·sl` has a median of +0.027 m/s (q25–q75 +0.023 to +0.032) on Big and +0.028 on
     Medium (1,119 and 414 rows).
   - At the stand's own instant (the row nearest the stand time), `w[1] − w0y` is −0.47 m/s on Big and −0.46 on Medium. §2's
     "stand" phase is the 1.2 s pop-up, from the pop to the stand (`phases.py` lines 86–89), where it is −0.57 and −0.52.
   - So the upward flow is 0.46–0.57 m/s lower around the stand. The gap from §0.1's "0.57–0.60" is the window, not an error.
     The residual agrees within 0.005 m/s.
4. **C1** [M]: 45,925 of 45,925 rows equal, leaving out the run's control, build and done rows. This confirms §1.
5. **The quick report** [M], my own comparison under CLAUDE.md's rule: 10 regressions on 9 rides, and 5 later falls. The 13
   test-wave catches all end by the wave at 0.50–0.52 s; today 10 fall by balance and 3 last. This confirms §0.6.
6. **Not re-derived:** the pressure ratio Dp ÷ (L tan axis), read through 3.9f's tool on 2 rides per bench. [I] It moves the
   way the advisor predicted, but two rides are thin. Its firm number waits for a version that rides.

### What it means [I]

- The fix is physically right. On a wave moving at speed c, the surface rises at (c − u) × slope, not c × slope. The current u
  is strongest near the crest, where the board catches, so the old flow overstated the rise most there.
- The take-off, the cue's 3.6 m/s gate and the pop-up were tuned on the old flow. Neither the advisor's predictions
  (registration §4) nor my brief foresaw the catch.
- The quick report's regressions are explained by the catch breaking: the 3 lasting catches now end by the wave. On the placed
  rides the falls move both ways (5 sooner, 5 later). That part is not traced.

### The next step (his)

- **(a), recommended:** the corrected flow only once he is standing and planing, like `?railWet`, so the catch stays as today.
  - Blend it in over a registered time after the stand. A 0.5 m/s step in one frame would itself jolt the board.
  - Then read the speed budget at tS 1–5, which 3.9g could not.
- **(b):** re-tune the catch (the cue's gate, the paddling, the pop-up) on the corrected water. This is bigger, and it touches
  parts he has ridden and accepted.
- **(c):** ask the water-physics advisor first what a real catch gets from the face.

§6's page edits go onto `claude/ride-everything` as a switch, because it is off by default and not accepted.
