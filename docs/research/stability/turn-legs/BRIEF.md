# Order 13: legs that take their time while the surfer turns (`?legPace=turn`)

*Claude, the orchestration (Opus 5.6), 2026-12-23. The owner this morning: "continue with the slower legs and the foam work". Builder: Opus 5.6 at xhigh, because it is a balance round whose losses have to be explained, not only counted.
Branch `claude/turn-legs`, from order 11 as built (`claude/low-landing`), which holds order 12's `slowBoard` and order 10's `railWet` as well, so that the switches can be ridden together.*

## 1. The question

**On the owner's build, when R2 is pressed or let go around a turn, do more surfers stay up, and do they turn as far and ride as fast, when the legs move at half their pace for as long as the stick is out?**

The owner's goal is both at once, stability and agility. A gain in one that is paid for with the other is reported as that, never as a win. The owner's own pump is L2 held and R2 pulsed, so this is what they do all the time.

## 2. What is known

- **How the legs move today.** The leg's rest length goes to the depth asked, critically damped at `LEG_FREQUENCY` 12 rad/s. From Compress to Crouch (10.5 cm) nine tenths of the way take 0.32 s. The body hangs on a spring of its own (20 kN/m, damping ratio 0.35), and a move that quick leaves it swinging: the push under the feet goes up first and is at
  its lowest 0.3 to 0.4 s later. Worked out for a leg on its spring alone (10.5 cm, flat water, no rule for the feet):

  | the legs' pace | let go: least push | greatest | pressed: least | greatest |
  | --- | --- | --- | --- | --- |
  | 12 rad/s, today | 0.55 of the weight after 0.25 s | 1.60 | 0.44 after 0.08 s | 1.44 |
  | 8 | 0.76 | 1.36 | 0.64 | 1.24 |
  | **6** | **0.87 after 0.31 s** | **1.24** | **0.76 after 0.09 s** | **1.13** |
  | 4 | 0.95 | 1.13 | 0.87 | 1.05 |

  The game's own limits (`legPace=feet`, `CROUCH_HOLD`, the catch) come on top. If its flat-water numbers lie elsewhere, say so and correct the test's bounds; don't tune the law to them.
- **What December built.** `legPace=feet` (order 6, section 30 of `measured/README.md` on `claude/measured-answer`, the consult log of 2026-12-16 and 17) lets the legs fold and rise only as fast as the feet can spare. It looks at what the feet need now, in the middle of a hard turn. It can't see a lean that is still coming.
- **What is left.** R2 let go at 1.0 s, just as the stick goes over: the push is 1.34 of the weight at 1.1 s and 0.74 at 1.4 s, with the lean at 17° and growing (the middle of 54 turns). R2 pressed at 0.8 s, 0.2 s before the stick: 0.67 at 0.9 s and 0.81 at 1.4 s.
- **What the bench gives** (`claude/snap-try`, `AttachedRider.turnLegs`; L2 from 0.2 s, full stick from 1.0 to 2.0 s, both sides; Big waves of the owner's usual kind, six seas, 21 waves, 44 surfers on caught waves; up after four seconds):

  | R2, 88 turns each | today | legs at 6 rad/s | saved / lost | the nose against today, 0.5, 1.0, 1.5, 2.0 s after the stick |
  | --- | --- | --- | --- | --- |
  | pulsed, as the owner does | 36 | **52** | 19 / 3 | +0.4, +3.1, +2.3, +2.9° |
  | let go as the stick goes over | 44 | **54** | 11 / 1 | +0.1, +1.2, +1.3, +1.5° |
  | let go 0.2 s after it | 52 | **58** | 11 / 5 | +0.4, +3.2, +2.7, +2.7° |
  | let go 0.6 s after it | 48 | **55** | 9 / 2 | 0.0, −0.3, −2.1, **−6.4°** |
  | pressed as the stick goes over | 53 | **57** | 5 / 1 | 0.0, +0.4, +0.3, +0.5° |
  | all 440 | 233 | **276** | 55 / 12 | 0.0, +1.0, +1.2, +0.9° |

  By wave 11 are better, 3 worse by one turn each, 7 the same. The speed over the ground is today's within 0.02 m/s. A turn begun at once (0.2 s after the stand) gains nothing from it alone (44 of 80, today 45); with the low landing it is 48, the low landing by itself 45.
- **Why the nose comes less far in the fourth row, and it isn't the legs' pace itself.** `comeUpStep` counts a stance as let go for as long as the legs still come up from it (`comeTop`). At 12 rad/s that is about 0.3 s, at 6 about 0.65 s. So with slower legs R2 let go 0.4 s before the stick starts the quick way up as the stick is let go, and today it doesn't: the lean is 8° in place of 23° at 2.4 s. The bench's slower arm shows the same in the third row (4 rad/s, about 1 s: −6.9° at 3 s). The law below therefore keeps today's window.
- **Still being ridden on the bench:** standing tall, Medium, a second turn at 3.5 s the other way, R2 let go after the turn. You get the tables as they come. They can change for which stance the law holds; they don't change the law.
- **What did not work before, so don't rebuild it:** a slower rise only while the feet are near their edge (`LEG_RISE`, December); the press made softer by time (`SOFT`); a universal slow rise (Codex: it would save the surfer by taking the pump away); a push of the legs at the light moment; softer legs (the spring).

## 3. What to build

`legPace` gets a second value, **`turn`: `feet` in everything, except that the legs' pace is 6 rad/s in place of `LEG_FREQUENCY` while the stick is out.** Off unless asked; online rooms pin it as they pin `feet`.

The law, as the bench rides it (`AttachedRider.turnLegs` on `claude/snap-try`, `{ pace: 6, both: true }`):

- **When:** standing, the new surfer (`freeBody`), the stick past `STEER_DEADBAND`, and no Snap, dip, carve flex or front pump under way. Both ways, folding and rising.
- **What:** `LEG_FREQUENCY` in the legs' acceleration becomes 6. Every limit after it (acceleration, speed, the catch, `CROUCH_HOLD`, the feet's rule) stays.
- **The stick back in the middle:** 12 again at once, from the pace the legs have then.
- **The quick way up keeps today's window:** a stance counts as let go (`comeTop`) for as long as legs at 12 rad/s would still come up from it, however slow the real ones are. The bench did not do this. So ride the fourth row in both forms, once with the window kept and once with it growing, and say what each does to the falls and to the nose.
- **Tests, written first:** with the stick centred `turn` is `feet` to the last bit, pumping included; a let-go of R2 with the stick out takes 0.65 s for nine tenths of the way and the push on flat water stays between 0.80 and 1.30 of the weight (between 0.70 and 1.20 for a press); the stick let go in the middle of a rise leaves no jump in height or speed; R2 let go 0.4 s before the stick starts no quick way up that today's game doesn't start, and 0.2 s before it still does; Snap, the front pump and the dips are untouched; a second ride starts clean. See each one fail with its line taken out.
- **Nothing else changes.** No tuning. If you think something needs it, say so in the hand-back.

## 4. What to measure

The address is `docs/research/stability/wet-rail/address.txt` (the owner's 45 switches), with `legPace=turn` in place of `legPace=feet` for "on". **Don't change `docs/research/stability/address.txt` and don't move the baseline.** Put your expectations and the pass lines into `docs/research/stability/turn-legs/REGISTRATION.md` and commit it before you read any ride with the switch on.

| | Check | Pass line |
| --- | --- | --- |
| M1 | `legPace=feet` on this branch is the owner's build: ten rides of the quick stability report, every field of every row, against order 12's switched-off rows | all equal |
| M2 | The owner's pump and single presses, on the three Big seas of order 11 (30 turns a row), stick from 1.0 s and from 0.2 s: `gentle` with `feet` and `turn`, `standRise=low` with `feet` and `turn`. Order 11 has the `feet` side of most rows: use its rows | no row with more than one ride in 30 more down at 5 s; fewer down over all rows |
| M3 | The full stability report with `turn`: every ride whose stance or stick moves while the stick is out; of the others ten, equal in every field | no group with more balance falls; no ride that lasted its 5 s falls |
| M4 | A turn in the middle of the ride (from 3.5 s, the other way) with R2 let go and pressed in it, and the pump going straight | as M2; straight on every field equal |
| M5 | The turn: way of travel and nose 0.5, 1.0, 1.5 and 2.0 s after the stick, and the speed over the ground 1, 2 and 3 s after | no median under −0.5°, no median speed more than 0.1 m/s lower |
| M6 | The pump still works: how far the legs have come up and gone down in each pulse, with the stick out and centred | in numbers; no line |
| M7 | With `slowBoard=square` in both; the back foot, the front pump and Compress let up, with the stick out | nothing worse by more than one ride of 30 |
| M8 | Type check, the touched suites by path, the whole suite once at the end | clean; nothing new fails (three old ones do on the base) |

**Every regression by `CLAUDE.md`'s rule is named and explained from its own rows.**

## 5. Working rules

- **Folder and branch:** only the worktree you are given. Commit in small steps and push `claude/turn-legs` after each. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- **The machine:** at most 8 game processes at once in all, and others may be running; ask before you start more than four. Long runs go into the background with their output in a file.
- **No dev server, no browser pages, no port.**
- **In what you commit:** no local paths, no names of people, no machine names. Write "the owner". Keep raw rows out of the repo unless they are small; keep the reports, the readers and the tables.
- **Nothing is merged and nothing is served.** That waits for the owner.
- **Report what you measured,** misses as plainly as passes. Say which numbers are measured and which causes you infer.

## 6. The hand-back

`docs/research/stability/turn-legs/README.md`: the answer in five lines first, then M1 to M8 with their numbers, every regression with its cause, what isn't settled, and the lines How the Surfer Moves needs. Then report to the orchestration with the commit.
