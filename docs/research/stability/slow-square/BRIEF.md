# Order 12: on a slow board the surfer stands square to the water (`?slowBoard=square`)

*Claude, the orchestration (Opus 5.6), 2026-12-23. The owner asked for the movement work to go on through the night. Builder: Opus 5.6 at xhigh, because it is a balance round whose losses have to be explained, not only counted.
Branch `claude/slow-square`, from the end of order 10 (`claude/wet-rail`), so that both switches can be ridden together. (`claude/slow-board` is November's 3.6a part 2; leave it alone.)*

## 1. The question

**On the owner's build, does the surfer stay up longer on a slow board, and turn as far as today, when a small lean is answered at once instead of being left to grow?**

The owner's goal is both at once, stability and agility. A gain in one that is paid for with the other is reported as that, never as a win.

## 2. What is known

- **Most rides end this way.** After a turn the board glides on the flat in front of the wave, loses 1.2 to 1.5 m/s each second, and at some moment the surfer tips over. Until now these falls were counted as "the board stalled, out of speed" and nobody worked on them: 124 of 240 rides on the bench of December. But the board still has speed when it starts: **3.9 m/s through the
  water in the middle, 5.2 over the ground** (106 falls; a third of them at 4 m/s or more through the water). With the law below the surfer stays up until it has all but stopped: 1.3 m/s through the water, 3.4 over the ground.
- **What happens.** On a board at 4.5 to 6.5 m/s over the ground, with the stick centred, a lean of 3 to 12° doesn't come back. The feet answer it with 1 to 2 cm of the 13 they have, and 0.3 s later it has grown by 5°. When they do press at their edge the lean is past 30° and it is too late. Below 4° of lean the older balance has the command, above it the new one, and both do this.
- **What was ruled out as the cause:** the wave fading (it is as steep and high as before); the face's push missing from the aim when no lean is asked (let in, nothing changes); the plan's quick gains (nothing changes).
- **What cures it on the bench** (`squareTo` in `AttachedRider.ts` on `claude/snap-try`, commit `1738eae02`; the write-up is `docs/research/stability/recorded-sea/snap/steep/after-the-turn-2026-12-23/`). With the stick centred and the board slow, the lean asked is no longer upright. It is the water's own tilt across the board, less twice the lean the surfer has (once, looking 0.2 s ahead, in the final law of section 3). The same surfers and turns, rides up to 12 s:

| | turns | still up after 4 / 5 / 6 / 8 / 10 s | mean | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- |
| Big, the 8 waves where boards run out, Compress and Crouch: today | 72 | 59 / 30 / 19 / 12 / 11 | 5.91 s | |
| with the law | | 67 / 50 / 32 / 25 / 20 | 7.14 | 44 / 3 |
| Big, Compress, every caught wave of three seas, **surfers that push the water as in the game**: today | 39 | 32 / 17 / 14 / 11 / 8 | 6.04 | |
| with the law | | 32 / 27 / 19 / 16 / 12 | 7.05 | 26 / 2 |
| Medium, three stances, turns and straight: today | 264 | 184 / 109 / 44 / 27 / 14 | 5.07 | |
| with the law (his own lean as it is) | | 230 / 174 / 113 / 61 / 45 | 6.43 | 165 / 11 |
| Big, standing tall: today | 62 | 54 / 31 / 20 / 8 / 5 | 5.70 | |
| with the law (his own lean as it is) | | 58 / 36 / 26 / 19 / 16 | 6.83 | 25 / 1 |

  With the wetter board as well it is more than the two together (Compress, 40 turns on 9 waves, no push): today 5.89 s, this law 6.55, the wetter board 6.96, both 8.19. On Medium the nose is as far round 2 s after the stand and 6 to 8° less at 3 s, because the turn runs on less after the stick is let go.

- **It isn't tuned.** Acting from 7.5, 8.5 or 9.5 m/s down, with once, two or three times his own lean, half or all of the tilt, faster or slower: all of them last 7.0 to 7.6 s in the mean where today lasts 5.9. The one ordered here acts latest and costs the least turn.
- **With senses that arrive late it is as good:** his own lean as the balance believes it to be (which leaves out what surprised him in the last 0.1 s) 7.14 s, 0.1 s late 7.00, as it is 7.16, today 5.91 (72 turns).
- **What it does not do.** It doesn't steer and it doesn't hold a line. The board still slows, and once it has all but stopped the surfer falls. White water throws as many as before.

**Earlier rulings it touches, so say it as it is:**

- "The water's slope as a sense" is on the closed list. That was a sense inside the older balance's law. Here the tilt the new balance already feels goes into the lean asked, and only on a slow board with the stick centred.
- "Less lean on a slow board" is closed too. That took lean away from a turn the player asked for. Here the stick is centred.
- November's 3.6a part 2 (`claude/slow-board`) looked for a picture of the board under 5 m/s in the game's own ticks and found none that passes its controls. This law asks for no picture and changes no gain, only what the balance is asked for. December's 3.8f (`claude/slow-end`) measured why braced legs lose slow rides, on the older balance.
- The automatic held line (3.9t) stays closed. This holds the surfer up, not the board on a line. If you find that it holds the line, say so.

## 3. What to build

**`?slowBoard=square`**, off unless asked, online rooms pin it off. While the surfer stands, the lean both balances are asked for becomes the lean the stick asks plus `q`:

    want = s · c · ( clamp(T, ±10°) − ( L + 0.2 s · L' ) )        q goes to want with a time constant of 0.08 s

- `s`: 1 at 5 m/s and under, 0 at 6 m/s and over, straight in between, by the board's forward speed through the water as the new balance feels it (`speedFelt`).
- `c`: 1 with the stick centred, 0 from 0.3 of its way, straight in between. **And 0 from the stick being out until the turn is over:** until the lean he believes he has now (`estimate[2]`) has once been under 12°. Then it stays on until the stick is out again. On one tick the stick is looked at first, then the lean.
- **And 0 from the stand until the board has slowed or turned:** until the stick was out, or the speed felt was once 6 m/s or more. Then the lean has to be under 12° once, as above. Both start anew at every stand.
- `T`: the water's tilt across the board as the new balance feels it (`PlannedWaterBalance.tilt`), in the sign of the lean asked: square to the water.
- `L`: the surfer's own lean as the balance believes it (`estimate[2]`), and `L'` its rate (`estimate[3]`), the same sign.

*Changed on 2026-12-23 at about 05:24 UTC, after the first Medium seas of the game's own rides: the end of the turn comes first, and it acts from 6 m/s down, where it was 7.5. Without the wait the law stood the surfer up out of the lean the turn runs on with, and ended the turn. `med:s2:w5:none:left`:
the stick is let go at 2.0 s with 15 to 20° of lean at 5.4 m/s; the nose was at 7° after 4 s, where today it runs on to 67°. The orchestration's bench, Medium, 156 rides on 11 waves, no push, rides up to 12 s:*

| | mean | longer / shorter by 0.3 s | nose at 4 s, rides that last 6 s today | lose more than 10° |
| --- | --- | --- | --- | --- |
| today | 4.97 s | | | |
| the law without the wait (`sq1` in the tables of this round) | 6.46 | 100 / 11 | −6° | 8 of 28 |
| **the law as it is now** | 5.98 | 88 / 2 | 0° | 1 of 28 |

*Changed a second time at about 06:15 UTC, after three seas of the game's own rides: it is for a board that has slowed. On about half the boards it also acted in the first second, while they still sped up from the take-off, and a degree added there tipped over a first turn that lasts today
(`med:s2:w5:none:right`). The bench's tables here are from before that.*

*Compress alone: 5.66 s today, 7.14 (29 / 7) without the wait, 6.83 (33 / 1) now.*

*The law without the wait, of the same morning. The one ordered before it took twice his own lean, no rate, and eased in 0.2 s. It kept the surfer up as long but rocked him. On the same 72 turns (Big, the 8 waves where
boards run out, Compress and Crouch, no push, rides up to 12 s):*

| | mean | longer / shorter by 0.3 s | nose at 3 s | his lean turns back by 8° or more |
| --- | --- | --- | --- | --- |
| today | 5.91 s | | | 0.11 times a second |
| twice his lean, 0.2 s (the first) | 7.14 | 44 / 3 | −4.4° | 0.28 |
| **once, 0.2 s ahead, 0.08 s (the one kept, then with the wait)** | 7.26 | 45 / 2 | −2.6° | 0.05 |

*The tables of section 2 were ridden with the first one; the orchestration rides them again. On the bench this one is `squareTo: { share: 1, most: 10°, ease: 0.08, back: 1, ahead: 0.2, full: 6, none: 7.5,
own: 'felt' }`, commit `b237b6a41` on `claude/snap-try`; the changed one has `full: 5, none: 6, arm: 12°`.*

`T`, `L` and `L'` are taken as they stand when the tick begins, before this tick's senses come in; `s` uses the speed this tick will feel.

It goes into the lean handed to `predictor.tick` and nowhere else: not into `leanAsked`, not into the older balance's rail, not into what is drawn. The bench has it in `AttachedRider.humanBank`; `WaterPictureController.tick`, where the felt speed, the tilt and the belief live, may be the better home. Say which you took and why. My rides have to match yours to the digit, so
if the order of things within a tick differs from the bench's, tell me.

- **Not while Snap is held or still fading** (`snapping`, `snapLeft`), and not with `waterPicture` off (then there is no felt tilt, and the switch does nothing).
- **The back-foot press, the front pump and the quick way up:** ridden with it in M6. If one of them is worse, leave the law out while it acts and say so.
- **Tests, written first:** off, every ride is today's to the last bit; over 6 m/s, and with the stick past 0.3, it adds nothing, to the last bit; one for each edge of the wait; on flat water with no lean it adds nothing; the sign, on a tilt to either side and on a lean to either side; it fades in and out without a jump; Snap keeps its ride; a second ride starts clean. See each one fail with its line taken out.
- **Nothing else changes.** No tuning. If you think something needs it, say so in the hand-back.

## 4. What to measure

The address of every ride is `docs/research/stability/wet-rail/address.txt` (the owner's 45 switches), with `&slowBoard=square` for "on". **Don't change `docs/research/stability/address.txt` and don't move the baseline.** Put your expectations and the pass lines into `docs/research/stability/slow-square/REGISTRATION.md` and commit it before you read any ride with the switch on.

| | Check | Pass line |
| --- | --- | --- |
| M1 | The switch off on this branch is the owner's build: the quick stability report, every field of every ride | all equal |
| M2 | The full stability report with `slowBoard=square`, alone and together with `railWet=on`. The base and the wetter board alone are order 10's rows, if M1 holds for a Canyon sea as well | alone: no group with more balance falls, and no ride that lasted its 5 s falls. Together: the same, against today |
| M3 | Every regression by `CLAUDE.md`'s rule is named and explained from its own rows | each has a cause, or is said to have none found |
| M4 | The same rides on to 8 s (order 10 has the way to do it) | more up after 6 and 8 s, by stance and size |
| M5 | How far the way of travel and the nose have turned 1.0, 1.5 and 2.0 s after the stick, and the nose at 2.0, 2.5, 3.0, 3.5, 4 and 5 s after the stand, by stance and side. How often his lean turns back by 8° or more on a slow board with the stick centred, a second | turned: no median under −0.5° up to 2 s after the stick. The run-on, on the rides that last 6 s today: no stance and size with 8 or more of them loses more than 3° in the middle at 4 s. The rocking is reported, no line |
| M6 | On a slow board: the owner's pump (L2 held, R2 pulsed), the back-foot press, the front pump, and the new Snap (`snapFace=catch`, if this branch has it; if not, say so) | nothing worse than today by more than one ride of 30 |
| M7 | The late falls on a slow board: the board's speed **through the water** as the lean passes 12° for the last time, today and with the switch | reported |
| M8 | `npx tsc --noEmit -p .`, the touched suites by path, the whole suite once at the end | clean; nothing new fails (three old ones do on the base) |

**M2 and M3 are the answer.** Order 10's own losses are partly this kind (its README, L3, block C: "a stalled board tips over at the end of the five seconds, a little sooner"), so "together" may pass where the wetter board alone did not. If it misses, find out why with the rows; don't cure it in this round.

## 5. Working rules

- **Folder and branch:** only the worktree you are given. Commit in small steps and push `claude/slow-square` after each. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- **The machine:** at most 8 game processes at once in all, and others are running. Count them before a stability run (`pgrep -f "^node bench.mjs" | wc -l` and the ride processes) and take what is left, with `--jobs`. Two of the 8 belong to the foam builder. Long runs go into the background with their output in a file.
- **No dev server, no browser pages, no port.**
- **In what you commit:** no local paths, no names of people, no machine names. Write "the owner". Keep raw rows out of the repo unless they are small; keep the reports, the readers and the tables.
- **Nothing is merged and nothing is served.** That waits for the owner.
- **Report what you measured,** misses as plainly as passes. Say which numbers are measured and which causes you infer.

## 6. The hand-back

`docs/research/stability/slow-square/README.md`: the answer in five lines first, then M1 to M8 with their numbers, every regression with its cause, what isn't settled, and the lines How the Surfer Moves needs. Then report to the orchestration with the commit.
