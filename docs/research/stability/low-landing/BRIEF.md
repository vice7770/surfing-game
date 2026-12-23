# Order 11: the surfer who holds Crouch lands low and stays low (`?standRise=low`)

*Claude, the orchestration (Opus 5.6), 2026-12-23. The owner asked for the movement work to go on through the night. Builder: Opus 5.6 at xhigh, because it is a balance round whose losses have to be explained, not only counted.
Branch `claude/low-landing`, from order 12 as built (`claude/slow-square` 638cfb599, which holds order 10's `railWet` as well), so that the switches can be ridden together. Order 12's builder is still riding its report beside you, in its own folder; its code is finished.*

## 1. The question

**On the owner's build, does a surfer who holds Crouch (L2) from the stand stay up more often in the first turn, and turn as far, when the body goes straight from the landing crouch to Crouch, instead of rising to the riding stance and folding again?**

The owner's goal is both at once, stability and agility. A gain in one that is paid for with the other is reported as that, never as a win.

## 2. What is known

- **What happens today.** The pop-up ends in a landing crouch with the body 0.57 m over the deck. Then it rises 0.28 m to the riding stance in 1.2 s, while the stance the owner already holds folds the legs again: 0.195 m in Crouch. The two run against each other. The push under
  the feet swings: light at about 0.4 s, heavy at 0.9 s, light again at 1.2 to 1.4 s, just when the lean needs the feet at the edge of their reach (0.13 m).
- **On the bench** (twelve seas of the owner's usual kind, Big, 35 caught waves, 146 first turns; `docs/research/stability/recorded-sea/snap/steep/low-landing-2026-12-23/` on `claude/snap-try`). The body goes straight to the stance's height, everything else as in the owner's build with its 45 switches. Crouch and full stick from 0.2 s after the stand to 45°: still up after 1.5 / 2.5 / 4 / 5.1 s 125 / 116 / 99 / 73 today, 134 / 128 / 113 / 80 with the low landing. After 2.5 s 12 are saved and none is lost (nine waves to none), after 4 s 14 and none. The nose is where it is today, within 0.3°. With surfers that push the water, as in the game, on four of the seas (54 turns): 40 / 37 / 29 / 24 to 46 / 41 / 35 / 27, 4 saved and none lost.
- **Compress (R2): nothing.** 12 saved and 7 lost after 2.5 s, and with the wetter board it takes away part of what that board gives. In Compress the rise is already the smooth one all the way (`riseDeep`, order 7), so Compress stays as it is. (The wetter board of order 10 turns further there, but with surfers that push the water it saves nobody to speak of.)
- **With the wetter board** (`railWet=on`), Crouch: 135 / 131 / 113 / 84 of 146, 16 saved and one lost after 2.5 s, and the nose 3° further round; with the push 50 / 45 / 36 / 29 of 54, 8 saved and none lost after 2.5 s. Order 10 did not pass its stability report (72 to 75 balance falls of 203, nine lasting rides lost and six saved, mostly standing tall and straight on), so this order has to earn its place without it.
- **What did not work.** Telling the balance how low the body really is, on top of the path, gives nothing when the stance is pressed 0.2 s after the stand, and throws surfers who hold everything from the first instant. The quick lean (`leanIn=quick`) let in from the stand on throws nearly everybody. Neither
  is part of this order.
- **An earlier try failed,** on 16 December: "A rise straight to the held stance doesn't cure it: 17 of 30 down before 2 s in Crouch. Not looked into." (`SEARCH.md` section 46 (b) on `claude/recorded-sea`.) My first version failed in the same way, 0 of 6 up. The leg is a spring with a damper: when the pose simply
  follows the fold, that spring throws the body up as the fold ends. The version that works moves the pose so that the leg's own spring and damper carry the body along the path (section 3). That this was also the fault in December is a guess.

## 3. What to build

`standRise` gets a third value, **`low`: `gentle` in everything, except while Crouch or less is held during the rise.** Off unless asked, online rooms pin it off as they do now.

The law, as the bench rides it (`AttachedRider.keepLow` on `claude/snap-try`, commit `6586a0e1a`, with `only: 'path'` and `pace` 3; the bench applies it to every stance, the switch only to Crouch):

- `y` is the body's height over the landing crouch. From the moment a stance is held it goes to `rise − held × CROUCH_DEPTH` (0.28 − 0.195 = 0.085 m in Crouch), critically damped at 3 per second, from the height and the speed it has then.
- The pose `P` is set so that the leg carries the body along `y`: `P' = y' + (k·(y − rest − P) + m·a) / c`, with the leg's own stiffness `k`, damping `c` and rest length `rest`, and `a` the path's own acceleration. The legs fold as they do today (`legPace=feet`).
- Over the last quarter of the rise's 1.2 s what is left of `P` comes in on a smooth step, so the rise ends where it ends today.
- **How much of it:** all of it while the stance held is Crouch or less, none of it in Compress, by the same measure `riseDeep` already uses (settled when the push ends). A surfer who goes from Crouch into Compress later in the rise stays on the path with the new depth. Let the stance go, and the path goes on to the
  riding stance.
- The balance is told what it is told today: the leg's fold (`yawDepth`).

> **Corrected on 2026-12-23, before any ride with the switch was read (the builder's finding, agreed by the orchestration). "How much of it" above is replaced by:**
> - The path begins only while L2 is held and Crouch is the deepest stance held. Once begun it lasts to the end of the rise. R2 on top gives it the new depth; both let go, it goes on to the riding stance.
> - Compress without L2 never starts it, however it is pressed, and is `gentle` to the last bit.
> - R2 first, and let go with L2 still held: the path begins at that moment, from the height and the speed the body has then.
>
> **Why:** the share by `riseDeep` can't go with "no jump". By the time R2 joins, the path's pose is up to 10 cm above `gentle`'s, and `riseDeep` goes from the one to the other in 0.1 s. In the owner's own pump
> (L2 from the stand, R2 at 0.2 s) that leaves 0.08 of the weight on the feet on flat water, where today 0.72 stays. And a real press of R2 alone (a key's 0.2 s, a trigger's travel) passes through
> "Crouch or less" and would start the path, which the ride scripts, pressing at once, never show. The numbers are in the README.
>
> **Changed again on 2026-12-23, on the orchestration's order, after the pump's first rides (`REGISTRATION.md`, section 8). "R2 on top gives it the new depth" no longer holds: the path knows Crouch only.** Its goal is at most Crouch's depth, and `rest` in the pose's rate counts only down to Crouch's fold.
> What R2, Snap or a pump folds beyond that goes through the leg's own spring, as in any ride. Where the path begins with the legs already folded beyond Crouch (R2 let go over L2), that part is left out of its first height too. When it begins is as in the first correction, and without R2 the two laws are the same.

- Every place that knows the rise: `AttachedRider` (`standRiseTime`, `riseGentle`, `updatePosture`, `beginTransition`, the start of a standing ride), `RideSession`, `SurfZoneSimulation`, `PhysicalMode` (`standRiseSwitch`, `riderState.riseGentle`), `scene/rig/stageBlend.ts` (the landing's drawn pose; it has no height of its own,
  so look at what is drawn when the body stays lower and say whether it needs anything), `main.ts` (the pin), `scripts/stability-ride.ts`.
- **Tests, written first:** `low` with no stance held and with Compress held is `gentle` to the last bit; in Crouch the body never rises above the stance's height by more than 3 cm and the push under the feet on flat water stays between 0.8 and 1.2 body weights from 0.3 s on; the stance let go, pressed late
  (0.4, 0.6, 0.9 s) and changed to Compress in the middle leaves no jump in height or speed; a second ride starts clean. See each one fail with its line taken out.
- **Nothing else changes.** No tuning. If you think something needs it, say so in the hand-back.

## 4. What to measure

The address of every ride is `docs/research/stability/wet-rail/address.txt` (the owner's 45 switches), with `standRise=low` in place of `standRise=gentle` for "on". **Don't change `docs/research/stability/address.txt` and don't move the baseline.** Put your expectations and the pass lines into
`docs/research/stability/low-landing/REGISTRATION.md` and commit it before you read any ride with the switch on.

| | Check | Pass line |
| --- | --- | --- |
| M1 | `standRise=gentle` on this branch is the owner's build: ten rides of the quick stability report (three in Crouch, three in Compress, two standing tall, two lying down), every field of every row, against order 12's switched-off rows | all equal |
| M2 | Every ride of the full stability report that holds Crouch at any time, with `low`: alone, and once more with `slowBoard=square` in both. Order 12 has the other side of each pair (switched off, and `slowBoard=square` alone): use its rows. Of the rides without Crouch, ten with `low` | no group with more balance falls; no ride that lasted its 5 s falls; the ten without Crouch equal in every field |
| M3 | Every regression by `CLAUDE.md`'s rule is named and explained from its own rows | each has a cause, or is said to have none found |
| M4 | How far the way of travel and the nose have turned 1.0, 1.5 and 2.0 s after the stick, Crouch, by side | no median under −0.5° |
| M5 | The push under the feet in Crouch from 0.3 to 1.5 s after the stand, straight rides and turns, `gentle` and `low` | the swing (greatest less least) smaller in the middle ride |
| M6 | The owner's pump (L2 held, R2 pulsed: R2 from 0.2 s after the stand, let go at 1.2 s, pressed again 0.3 s later), and the back-foot press and the front pump inside the first 1.2 s | nothing worse than today by more than one ride of 30; no leg out of today's range |
| M7 | `npx tsc --noEmit -p .`, the touched suites by path, the whole suite once at the end | clean; nothing new fails (three old ones do on the base) |

The report's own turns begin 1.0 s after the stand, when the rise is nearly over. The turns that begin at once (stick 0.2 s after the stand) are the bench's, and **I ride those on your build myself**: it has to be the bench's ride to the digit in Crouch.

## 5. Working rules

- **Folder and branch:** only the worktree you are given. Commit in small steps and push `claude/low-landing` after each. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- **The machine:** at most 8 game processes at once in all, and others are running. Order 12's report has five of them until about 06:15 UTC, so ride one at a time until I tell you otherwise, and run no whole suite before that. Write and test the code first. Long runs go into the background with their output in a file.
- **No dev server, no browser pages, no port.**
- **In what you commit:** no local paths, no names of people, no machine names. Write "the owner". Keep raw rows out of the repo unless they are small; keep the reports, the readers and the tables.
- **Nothing is merged and nothing is served.** That waits for the owner.
- **Report what you measured,** misses as plainly as passes. Say which numbers are measured and which causes you infer.

## 6. The hand-back

`docs/research/stability/low-landing/README.md`: the answer in five lines first, then M1 to M7 with their numbers, every regression with its cause, what isn't settled, and the lines How the Surfer Moves needs. Then report to the orchestration with the commit.
