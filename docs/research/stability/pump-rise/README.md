# Letting go of Compress ends the push (`?dipEnd=release`): not good enough

*Claude Opus 5.5 (builder), 2026-12-15. Branch `claude/pump-rise`. The order: [BRIEF.md](BRIEF.md). The lines, fixed before the
rides: [REGISTRATION.md](REGISTRATION.md).*

**No, the legs don't come up far or fast enough, and it costs balance.** With L2 held, the second pump now reaches both
stances on 18 of 27 rides instead of 2. But the rise is still slow and stops short of Crouch, and the balance bar falls lower
on the way up. The board turns back as quickly as before, and falls hardly change. R1 and R3 are missed, so the switch is not
offered. It stays off.

![The legs' fold through both pumps, L2 held](pump.svg)

## The lines

The owner's address of 18:50 UTC, Big on the Canyon, seeds 1 to 5, 27 rides a side on the same waves. Medians, second pump
unless it says otherwise.

| Line | Asked | L2 held: today, switch | R2 alone: today, switch | |
| --- | --- | --- | --- | --- |
| R1: R2 let go to 90 % of the way up | 0.40 s at most | 0.55, **0.48 s** | 0.58, **0.55 s** | miss |
| R1: the legs' least fold | 0.21 m with L2, 0.06 without | 0.259, **0.243 m** | 0.181, **0.160 m** | miss |
| R1: both stances reached | 18 of 27 | 2, **18** | - | pass, just |
| R2: the board turns back, first pump | 0.03 s later at most | 0.37, 0.37 s | 0.38, 0.38 s | pass |
| R2: the same, second pump | 0.03 s later at most | 0.38, 0.38 s | 0.40, 0.38 s | pass |
| R3: falls, usual stand | today's + 1 | 8, 7 | 10, 9 | pass |
| R3: falls, from along the wave | today's + 1 | 21, 22 | 26, 27 | pass |
| R3: median lowest reserve, usual stand | no lower | 0.100, **0.068** | 0.035, **0.000** | miss |
| R4: switch off, against the first score's rows | equal | 40,026 of 40,026 rows | | pass |
| R4: the pumps before 2.05 s, switch on | equal | 12,110 of 12,110 rows | | pass |
| R4: the moves that never let R2 go | equal | | | not run |
| R5: the quick stability report | equal | | | not run |

- **Not run:** the verdict was already settled, and the coordinator asked for the machine back. A unit test shows on flat water
  that the switch does nothing while R2 stays held, with no push running, or under Snap.
- **The numbers** are in [out/lines.txt](out/lines.txt). `tools/recount.mjs` shares no code and gives the same
  ([out/recount.txt](out/recount.txt)), and so does the coordinator's own count.
- **The speed after both pumps** doesn't change: 34.9 and 35.2 km/h with L2 held.
- **The feet** carry a least 0.49 of the body's weight after the let-go, against 0.75 today (median, L2 held).

## The form

The push is let out over 0.15 s, chosen on flat water by the order's own rule. Ended at once, the feet went light where
today's do not, and the bar fell lower. The table is in the registration. That costs about 0.1 s of the rise.

## Why the second rise is still slow

The coordinator's reading was that it starts deeper and so has further to go, at about the same speed. **That is about half
of it.** [out/why.txt](out/why.txt), L2 held, medians of the rides that reach the second press:

| | First rise | Second, with the switch | Second, no quicker turn back at all |
| --- | --- | --- | --- |
| Fold when R2 is let go | 0.296 m | 0.373 m | 0.297 m |
| Way up | 0.100 m | 0.131 m | 0.095 m |
| Quickest, for a moment | 0.44 m/s | 0.43 m/s | 0.43 m/s |
| From 0.30 to 0.25 m | 0.12 s | **0.26 s** | 0.13 s |
| Where it stops | 0.196 m | **0.243 m** | 0.203 m |
| Body's lean at the let-go | 0° | 10° | 3° |
| Lowest bar during the rise | 0.35 | 0.10 (today 0.155) | 0.24 |

- **Further to go:** it needs 0.27 s just to come up to Compress, where the first rise starts.
- **Then it is held back.** Over the same stretch it takes twice as long, and it stops 0.05 m short of Crouch.
- **What holds it is probably the balance itself.** When the balance is strained it bends the knees under the stance held, and
  lets them back up over 0.6 s (`humanBalance.ts`, `strategies`). On flat water, with the push let out and 0.195 m asked, the
  knees still held the legs at 0.23 to 0.27 m ([out/flat-knees.txt](out/flat-knees.txt)). The wave rows don't carry the knees,
  so on the wave this is inferred.
- **It is the push, not the second pump.** Without the push the second rise is as good as the first. With it, the body is
  already 10° over and the bar is down to 0.22 when R2 is let go.

**How quick could it be within the reserve? No quicker than today at the start.** The bar is lowest 0.1 s after the let-go,
just as the legs start up. Even this gentle form takes 0.047 off it there, on the middle ride; 18 of 23 rides lose more than
0.02. From 0.3 s on there is room (0.6 and more). So the legs would have to wait about 0.15 s and then climb 0.16 m in the
0.25 s left: 0.65 m/s, against the 0.44 they reach. **From the push's depth, R1 and R3 can't both be met by changing how the
push ends.**

## The one next form, not built

**End the push sooner, whether or not R2 is let go:** its low held 0.3 s instead of 0.7 s, then let out over 0.15 s. The legs
would be on their way back to Compress when R2 goes up, and the rise would start from nearly where the first one does.

- **What it may give** (an estimate): a start near 0.33 m instead of 0.373. That is worth about 0.1 s, so about 0.40 s up. It
  may still miss the line.
- **What it costs:** it changes every quicker turn back in Compress, not only the pump. The body comes over about 0.22 s after
  the press and is still leaning in at 0.3 s, so the legs would rise while the bar is falling. The push also helps the faster
  lean: in 3.8r, taking it away cost two lasting rides on each turn (`../reverse-dip/README.md` §4). So the hard reversals
  would have to be measured again, not only the pump.
- **My advice:** only after the round on the balance's lean (`claude/felt-lean`). If the balance is less strained at the
  let-go, the knees hold less and the bar has room. This switch may then pass as it is, and the same run repeats in about 95
  minutes.

## What is unsure

- The knees on the wave, as above.
- The switch let go very early, 0.1 to 0.2 s into the push, makes some flat rides fall at 11 and 13 m/s that today stand. The
  wave pump doesn't do that, and a player might.
- Bots ride a fixed script. Nobody has felt this.

## Edits for How the Surfer Moves

- **At the quicker turn back (3.8r) and the note on the owner's pump (L2 held, R2 pulsed):** letting go of R2 doesn't end the
  push. The second pump's rise ends at 0.26 m, not Crouch's 0.195, and reaches both stances on 2 of 27 rides.
- **A switch, off and not offered:** `?dipEnd=release`, `AttachedRider.reverseDipRelease`, called at the end of
  `reverseDipStick`. It lets the push out over 0.15 s when R2 goes: 18 of 27, but 0.48 s up, 0.243 m, and the lowest bar
  0.100 to 0.068.
- **At the balance's knees:** after the push they probably hold the legs about 0.05 m under the stance asked.

## Repeat it

`python3 -I tools/run.py --out <folder>`, then `tools/read.py <folder> --saved <the first score's folder>`,
`node tools/recount.mjs <folder>` and `tools/why.py <folder> <the first score's folder>`. Unit tests:
`npx vitest run dipEnd bothHeld reverseDip PhysicalMode --reporter=dot`, 168 of 168. The branch merges with
`claude/late-press` without a conflict.
