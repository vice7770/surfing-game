# Order 10: water climbs the tilted board (`?railWet=on`), with the balance of today

*Claude, the orchestration (Opus 5.6), 2026-12-23. The owner asked for the movement work to go on through the night. Builder: Opus 5.6 at xhigh, because this is a
turn-and-balance round whose losses have to be explained, not only counted. Branch `claude/wet-rail`, from the owner's build `3358c96f6`.*

## 1. The question

**On the owner's build, does `?railWet=on` keep more surfers up in their turns and turn the board further, without throwing surfers who stay up today?**

The owner's goal is both at once, stability and agility. A gain in one that is paid for with the other is reported as that, never as a win.

## 2. What is known

- **Why the first turn falls.** At 10 to 12 m/s the feet have to press 10.5 to 11.5 cm out from the middle of the board to hold it over, and the sole ends at 13. Any bump then needs more than a
  foot can give. The evidence is on `claude/snap-try`, in `docs/research/stability/recorded-sea/snap/steep/first-turn-2026-12-23/README.md`.
- **What `railWet` does.** Real water climbs the tilted bottom of a board; the game's didn't. With it the hull rights itself less when tilted, so the feet need 0.5 to 2 cm less. The water-physics advisor's
  reading of 2 December is `docs/research/water-physics/board-roll-stiffness.md` on `claude/rail-wet`.
- **On the bench** (four seas, the same surfer on both boards, stick at 0.2 s until 45° round, R2 held): up after 2.5 s 46 → 54 of 70, none lost; after 4 s 37 → 46, one lost; the nose 4° further round 1.5 s after the
  stick, in 48 pairs of 48. Standing tall: 48 → 49, 3 saved and 2 lost, 2° further round. With the steep part, on the first two seas: R2 20 → 26 of 38, none lost; standing tall 27 → 25, 1 saved and 3 lost.
- **It was tried before, in round 3.8m** (`claude/rail-wet` `8ab92260`, `docs/research/stability/rail-wet/README.md`), with the old balance. The switch alone turned further (+6° on a 1 s turn, +14.5° on a 2 s one) and
  fell more (Compress 11 against 9 of 36, Crouch 13 against 6), nearly all in the second after the stick was let go. The body went over further than the board could hold. With the balance's own tables measured again
  (`railPlant=wet`) that got worse. The owner rode the switch alone on 3 December and noticed no difference.
- **What is different now:** the balance. `waterPicture=face` plans how far the body leans, no further than the feet can press, and `leanIn=quick` and `comeUp=quick` came after it too. Whether that is enough after the stick is let go is
  the main thing to find out.

## 3. What to build

1. **`?railWet=on`, off by default.** The board's half is already in this branch (`hullForces.ts` `RAIL_WET`, `BoardBody.ts` `railWet`, `liftWetting`). What is missing is the way in: `RideSession`, `SurfZoneSimulation`, `SurfZoneRunner`,
   `PhysicalMode` (`railWetSwitch`), the online pin in `main.ts`, and the key in `scripts/stability-ride.ts`. Copy the shape of `leanIn` (commit `a34d4d742`), and take the words and the tests that still fit from `claude/rail-wet`.
2. **Don't bring `railPlant`.** The balance keeps the picture it has.
3. **Tests, written first:** only `on` turns it on; online rooms pin it off; a standing surfer's ride changes with it; a paddling surfer's and a free board's ride stay the same to the last bit. See each one fail with its line taken out.
4. **Nothing else changes.** No tuning of `RAIL_WET`, of the balance or of the feet. If you think something needs it, say so in the hand-back.

## 4. What to measure

The address of every ride is the owner's of today, `docs/research/stability/wet-rail/address.txt` (45 switches): pass it with `--address`. **Don't change `docs/research/stability/address.txt` and don't move the baseline**; that is the owner's word only.
Put your expectations and the pass lines into `REGISTRATION.md`, and commit it, before you read any ride with the switch on.

| | Check | Pass line |
| --- | --- | --- |
| L1 | The switch off is the owner's build: the quick stability report from this branch and from `3358c96f6`, every field of every ride | all equal |
| L2 | The full stability report, off and on | no group with more balance falls; no ride that lasted its 5 s falls |
| L3 | Every regression by `CLAUDE.md`'s rule (a lasting ride that falls, a balance fall 0.25 s or more sooner, a lowest reserve down by more than 0.10) is named and explained from its own rows | each has a cause, or is said to have none found |
| L4 | How far the board's way of travel and its nose have turned 1.0, 1.5 and 2.0 s after the stick, the same ride off and on, by stance and side | further round, or the same |
| L5 | After the stick is let go: the lean asked, the body's lean, the board's roll and the place of the feet for the next 1.5 s, off and on | the body doesn't go past what the board holds, as it did in December |
| L6 | The swing: the turning rate's swing in deep turns (board 25° over or more), by speed, off and on | no more often over 60°/s |
| L7 | Speed 1 and 2 s after the turn, and the straight rides | no slower by more than 0.2 m/s; straight rides the same |
| L8 | `npx tsc --noEmit -p .`, the touched suites by path, and the whole suite once at the end | clean; nothing new fails (three old ones do on the base: two planing-speed cues of the peeling wave, one kept uniform) |

**L2 and L3 are the answer.** If L2 misses, don't try to cure it in this round: find out why, with the rows, and say what would have to change.

## 5. Working rules

- **Folder and branch:** only the worktree you are given. Commit in small steps and push `claude/wet-rail` after each, so nothing is lost if the machine restarts. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- **The machine:** at most 8 game processes at once in all, and others are running. Before a stability run count them (`pgrep -f "node bench.mjs" | wc -l` and the ride processes) and take what is left, with `--jobs`. Two of the 8 belong to the foam
  builder. Run the off and the on report side by side when there is room, or split each with `--only`, `--out` and `--reuse`. Long runs go into the background with their output in a file.
- **No dev server, no browser pages, no port.** The stability report needs none.
- **In what you commit:** no local paths, no names of people, no machine names. Write "the owner". Keep raw rows out of the repo unless they are small; keep the reports, the readers and the tables.
- **Nothing is merged and nothing is served.** That waits for the owner.
- **Report what you measured,** misses as plainly as passes. Say which numbers are measured and which causes you infer.

## 6. The hand-back

`docs/research/stability/wet-rail/README.md`: the answer in five lines first, then L1 to L8 with their numbers, every regression with its cause, what isn't settled, and the lines How the Surfer Moves needs. Then report to the orchestration with the commit.
