# 3.8t: the reverse-turn candidate, in Compress only

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/reverse-deep` from `claude/reverse-check`
`6c26edca`. Brief: `BRIEF.md` (`ce7c9ec9`). Switch: `56a08e54`. Registration: `REGISTRATION.md`, pushed at 08:54 UTC
(`474373ff`), before any Canyon row. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 11:38 UTC. Every check passes by composition: 857,190 rows, every one equal to its reference.
> Nothing is served, and no default changes.

## 0. The answer

1. **`?reverseDip=sink-pace-compress` is V2 in Compress and today's rider everywhere else.** [M] On the reversal bench
   (Canyon Big seeds 1–5, b1 and b2, braced and dry), every Compress reversal row equals V2's (`sink-pace`, or `sink-pace`
   with `deckHollow=dry`). Every tall reversal, Crouch reversal and `compress:left` row equals the base's. 721,779 rows, 0
   differ, 0 missing.
2. **His way reversed equals V2d.** [M] Cd equals 3.8s's V2d rows on Medium and Big, on the 1 s and 2 s sticks: 135,411 rows,
   0 differ. His way holds Compress at every reversal, so this follows by composition.
3. **So the lines are V2's in Compress and the base's elsewhere.** [I, by composition] Compress keeps 3.8r's and 3.8s's
   numbers: V2d turns +15.1° (b1) and +20.7° (b2) further at +1.0 s on seeds 1–3. On held-out seeds 4–5 it turns +14.3° and
   +21.7° further. Its one held-out loss is on b2. On his way's 2 s stick his falls come sooner (rule 5, still his to read).
   Standing tall and in Crouch nothing changes. 3.8s's tall cost (b1 held-out falls 2 → 6, 3–4 lasting rides lost) is gone
   by construction.

## 1. The design (REGISTRATION.md §1)

- [M] `AttachedRiderOptions.reverseDip` takes a fourth value, `'sink-pace-compress'`. It sets V2's parts (the sink and the
  doubled pace) and a flag, `rdCompressOnly`. In `reverseDipStick`, a reversal with the flag on fires V2 only when
  `compress > 0 && crouch <= 0` on its frame. This is the condition 3.8r's `up-pace` already used for "Compress held".
  Any other reversal is counted (`rv.n`) and does nothing else: no sink and no doubled pace. A sink that is already running
  carries on as before.
- [M] Plumbing: the value in `reverseDipSwitch` (`PhysicalMode`), `RideSession` and `SurfZoneSimulation`. `main.ts` already
  pins `reverseDip` off online, and `scripts/stability-ride.ts`'s `RIDER_KEYS` already carries it. No motor, bound, gain or
  sense changes.

## 2. Composition, row for row (`tools/compose.py`; `out/compose-*.out`) [M]

Every f, o, w, b and r row is compared on every field except the read-outs (`rv`, `bf`). "Acted" counts the o rows with `rv.pc`
1 or `rv.sh` > 0.

| bench | legs | seeds | reference (Compress reversals / the rest) | rows | differ | gate acted on |
| --- | --- | --- | --- | --- | --- | --- |
| b1 | braced | 1–3 | 3.8r `sink-pace` / 3.8o `braced` | 132,122 | 0 | Compress reversals only |
| b1 | dry | 1–3 | 3.8r `dry-sink-pace` / 3.8o `dry` | 134,270 | 0 | Compress reversals only |
| b2 | braced | 1–3 | 3.8r `sink-pace` / 3.8o `braced` | 116,167 | 0 | Compress reversals only |
| b2 | dry | 1–3 | 3.8r `dry-sink-pace` / 3.8o `dry` | 119,366 | 0 | Compress reversals only |
| b1 | braced | 4–5 | 3.8s `V2` / `A0` | 61,073 | 0 | Compress reversals only |
| b1 | dry | 4–5 | 3.8s `V2d` / `A0d` | 57,382 | 0 | Compress reversals only |
| b2 | braced | 4–5 | 3.8s `V2` / `A0` | 52,482 | 0 | Compress reversals only |
| b2 | dry | 4–5 | 3.8s `V2d` / `A0d` | 48,917 | 0 | Compress reversals only |
| his way hw1 | dry | Medium 1–3 | 3.8s `V2d` (all) | 26,646 | 0 | every ride |
| his way hw1 | dry | Big 1–3 | 3.8s `V2d` | 48,458 | 0 | every ride |
| his way hw2 | dry | Medium 1–3 | 3.8s `V2d` | 23,521 | 0 | every ride |
| his way hw2 | dry | Big 1–3 | 3.8s `V2d` | 36,786 | 0 | every ride |

- [M] On tall and Crouch reversal rides the trigger counts the reversal (`rv.n` > 0 on 1,568–1,983 o rows per script on
  b1 seeds 1–3), but the gate never acts (0 rows). On Compress reversal rides it acts (837 and 897 rows on b1 braced).
- [M] The `twin` rides are the probe's own determinism control rows (`kind: control`), not compared here.

## 3. Controls

| control | result |
| --- | --- |
| C0: the touched suites by path | `stabilityGains`, `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`, `predictiveBalance`, `PhysicalMode`, `boardFirst`, `reverseDip`: 8 files, 373 passed, 8 expected fails (`it.fails`, as before; 3 more passing than 3.8r: this round's new tests) (`out/vitest-physics.out`). `SurfZoneRunner`, `SurfZoneSimulation`: 2 files, 152 passed (`out/vitest-wave.out`; 146 min under load, 08:55–11:21 UTC) |
| Unit test of the gate | `reverseDip.test.ts`'s 3.8t block. Compress reversal = `sink-pace` frame for frame and in the read-out. Tall and crouch reversals = today, frame for frame, with no sink or doubled pace on any frame. Straight, single-turn and Snap rides = today |
| `tsc -b` | clean |
| C1: the quick report, switch off | 26 of 26 identical to the braced baseline (`d5331fba`) on every field. 0 regressions, 0 improvements (`out/quick-cmp.out`) |
| C2: the quick report, switch on | 26 of 26 identical to the same baseline. 0 regressions, 0 improvements |
| b1, b2, m8 with the switch on | identical by construction (they contain no reversal). The unit test shows straight and single-turn rides unchanged, and 3.8r showed V2 itself identical there. Not re-run |
| C3: the Canyon byte check (bundle from `56a08e54`) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference, exactly (`out/byte-check.out`) |

Runs: 08:54–11:36 UTC, at most 3 game processes of mine, through one queue (`tools/queue.py`, `jobs.txt`; log
`<scratch>/38t/queue.log`).

## 4. The lines, by composition [I]

- **Compress:** V2's lines, as reported. 3.8r dry (seeds 1–3): b1 meets all four (falls 9 → 6, none lost). b2 meets all four
  (19 → 19). 3.8s held-out dry: b1 meets all four. b2 misses lines 3 and 4 by one ride. Braced V2: 3.8r misses line 4 on
  both turns.
- **Tall and Crouch:** the base's, with no change. Every line is paired 0.
- **His way:** V2d's (3.8s §4). It turns +15° to +32° further. On the 2 s stick, balance falls come 0.25 s or more sooner on
  14 of 62 rides, 8 of them below 5 m/s.

## 5. For Vicente

- The quick reverse turn now works only when you hold Compress as you flip the stick. Standing tall or crouched, a flip is
  exactly as today.
- In Compress it is the same turn you were offered before: about 15–20° further round one second after the flip.
- Standing tall, it used to cost rides. Now it does nothing there, so that cost is gone.
- To try it: `&deckHollow=dry&reverseDip=sink-pace-compress`. Nothing changes in the game unless you turn it on.

## 6. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The 3.8r item** (with 3.8s's addition): append "3.8t gates it to Compress (`?reverseDip=sink-pace-compress`). It fires
   only when Compress is held at the flip, so tall and Crouch flips are today's, row for row."
2. **"What is open":** after the 3.8s line, add "**3.8t** gated the reverse turn to Compress. In Compress it is V2, and
   elsewhere today's rider (checked row for row on 857,190 rows)."
3. **The options:** in the reverse-turn option, name the candidate for his ride as
   `&deckHollow=dry&reverseDip=sink-pace-compress`.
- No function or line the page names moves. No number it quotes is measured again.

## 7. What is his to decide

- The feel ride of `&deckHollow=dry&reverseDip=sink-pace-compress`.
- Whether his-way falls 0.3–1.3 s sooner after a long reversal count against rule 5. 3.8s's reading carries over unchanged.
- The dry legs' default (3.8j).

## 8. What is not done

- No new line was measured. The Compress numbers are 3.8r's and 3.8s's, and they carry over by row identity.
- No full stability report with the switch on.
- b1, b2 and m8 were not re-run with the switch on (identical by construction).
- An analog Compress (partly pressed) counts as held when its value is above 0. The benches press it fully.
- The causes 3.8s left open (his-way sooner falls, the D1 overlap) are not addressed.

## 9. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `tools/` (`compose.py` new; `queue.py`, `build.sh`
  and 3.8s's readers, with paths moved to 38t), `out/` (composition, quick comparison, byte check, suites).
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38t/`):
  `runs/r/{b1,b2}/{C,Cd}/big_s1-5.jsonl`, `runs/w/{hw1,hw2}/Cd/{med,big}_s1-3.jsonl`, `rep/quick-{off,on}/`, `byte/`, `bin/`,
  `logs/`, `queue.log`.

## The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 11:39 UTC. My own spot check on the raw rows
(`review/spot-coordinator.out`). I started no game process.*

- **Reproduced (b1, seed 1, the dry legs; every f, o, b and w row on every field but `rv` and `bf`):**
  - Compress reversals equal 3.8r's `dry-sink-pace`: 8,433 of 8,433 rows.
  - Tall reversals equal 3.8o's `dry`: 9,252 of 9,252.
  - Crouch reversals equal 3.8o's `dry`: 8,397 of 8,397.
  - So the gate is V2 where Compress is held at the reversal and today's ride elsewhere, as §2 reports over 721,779 rows.
- **Not re-run by me:** the full composition (§2), the quick reports, the byte check and the suites.
- **Verdict: accepted.**
  - `&deckHollow=dry&reverseDip=sink-pace-compress` keeps V2's Compress result (3.8r, and 3.8s's held-out waves).
  - It drops V2's cost standing tall by construction.
  - It replaces `sink-pace` as the reverse-turn candidate for his ride.
  - His to decide: the ride; whether his way's sooner falls after a long reversal count against rule 5; the dry legs' default.
