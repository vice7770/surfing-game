# Order 8: weight on the back foot, a press on X, R5 and Q (`?backFoot=press`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 05:15 UTC. Model and effort: **Opus, high**. The rule is fixed and ridden on the bench. The work is a port into the rider and the balance with an exact check against the bench, and a button with its rules on the controller, the keyboard and the saved layouts. Branch `claude/back-foot`, which starts from order 7's accepted head.
Orders 1 to 7 stay in force except where this one says otherwise.*

**It starts when order 7 is accepted, not before**: the way out of the press is order 7's way up. The owner settled what the action is on 2026-12-17 ([The movements the game is missing](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/research/movement-gaps.md), section 5). Their game doesn't change by it: the switch is off unless the address asks for it.

**Every other value keeps every number it has.** Without `?backFoot=press` nothing here runs, and no button does anything new. Without a planned balance (`waterPicture=plan` or `face`) the button does nothing either: nobody has ridden it there.

## 1. Why, and what it gives

The owner wants one action in place of the held Snap: the weight goes to the back foot, and the board's angle and speed decide what comes of it. The evidence is in [measured/README.md](../recorded-sea/measured/README.md), section 32. In short, for a press of 0.4 s at the order to turn back, 831 starts, three quarters of them on recordings it had never seen:

| | nose round in the first second, stick alone → pressed | up two seconds later |
| --- | --- | --- |
| Compress | 19 → 28° | 195 → 190 of 277 |
| Crouch | 17 → 34° | 178 → 181 of 277 |
| standing tall | 11 → 23° | 172 → 174 of 277 |

The turn begins about 0.3 s sooner and goes no further. It isn't a Snap, and a straight press hardly slows the surfer. Half a second is safe; held a whole second it throws a quarter to a half of the rides, and the owner knows ("held too long it may throw the surfer").

## 2. What to build

**Part A, the rider.** The bench's definition is `footStep` and the lines that read it in [press.ts](../recorded-sea/press.ts), with the patches [presshook.py](../recorded-sea/measured/presshook.py), [pressbody.py](../recorded-sea/measured/pressbody.py) and [pressplace.py](../recorded-sea/measured/pressplace.py). Leave out what only the bench needs (`ease`, `cheap`, `pressLean`, the curves, `over`, `late` as options). In one place, at the start of the step, after order 7's:

```
kept over the steps:  down, t (s since the press), spent, went, turned, share, began, path {x, v, a, goal, from, takes, c[6]}, last (s since it was last on)

down now and not before:  t = 0; went = turned = false; share = 1
held  = down and t < 1 s                       // a second at most; then the button has to be let go before it counts again
over  = min(1, |steer|),  side = sign(steer),  lean = bank.angle toward that side, deg
can   = over > 0.05 ?  lean ≥ 2  :  |lean| ≤ 12
if not went and (held or t < 0.4) and can:     went = true; began = t; share = clamp((40 − |lean|)/30, 0, 1)
goal  = went and (held or t < began + 0.35) ?  −0.15·share  :  0        // m, − toward the tail; the same wherever the stick is (section 5, note 7)
if trim < 0: goal = min(0, goal − trim)                              // trim: where the right stick has the weight, m (− back, 0.063 at most); held back it adds nothing
if over > 0.05: turned = true
if |goal − path.goal| > 0.02:                  a quintic from (x, v, a) to the goal at rest, in 0.35 s going back, in 0.42 s coming home if turned, else 0.6
on    = held or path.goal < 0 or |x| > 0.005
```

While it is **on**:
1. `standingBody.goPlace = x`, `goPace = v` (pressbody.py): the surfer takes the middle of the body there on purpose, counted from where the right stick has it. A stick held back adds nothing to the press (the line with `trim`), because on top of it up to 7 of 62 more fall; one held forward takes its own way off it.
2. The picture's place is half of the way from the middle of the feet to where the body really is, along the board (pressplace.py). The second set of designs, 0.30 m further back, is made where the first one is: never on the first press. Say what it costs in time and memory.
3. The plan's quick prices on the board's yaw rate, its slide, the twist and the trunk's yaw rate are 0.06 of theirs; the gains that hold the ride to the plan keep their own.
4. The lean asked follows the stick three times as fast. Its most is 32° in Compress and the stance's own up to Crouch, in between in proportion to the depth asked (the bench ran 32° at full Compress and 36° at 0.82 of it).
5. With the stick let go while it is on, or within a second after, and the lean over 4° (0.07 rad), order 7's quick way up runs whatever the stance, and the stance stays as it is asked.

It starts only while the surfer stands, on the new body. A fall, the air, the pop-up, Snap (R1 stays as it is until the owner has tried this) and the front pump end it or keep it from starting, and the weight comes home.

**Part B, the button.** An action `backFoot`, "Back foot", wired the way `frontPump` is (shown on the Controls screen and alive only with the switch), but held, not pressed once:
- pad: X (2) and R5 (20); keyboard: Q. With the switch on, Q presses the back foot and no longer Snap; R1 keeps Snap. With the switch off both are as they are.
- X is today the "Party wave!" call, alive always. While the press is live, a button or key that is also the back foot's makes no call as long as the surfer stands. **The call's other key, 3, goes on calling**: the owner settled this for X alone. `Controls` calls for the pad in `poll()` and for the keys in `keyDown()`, so the two can be told apart. `overlap()` gets one exception, for this pair of actions, so that X can be bound to both.
  Online the press is off and X calls as it does today, standing too; so the rule goes by whether the press is live, not by the address alone.
- The saved layout: a save from before gets X and R5 for it where they are free by the rule above, through the table of moves in `Settings.ts`. A save made with the switch on has to load with it off, and the other way round, without losing a button the player chose.
- The whole way of the input: the ride's request, the worker, the replay, the online pin (off online, as `frontPump`), the touch page untouched.
- Help: "Standing: hold it for up to half a second to start a turn sooner, with the stick toward the turn".

Bench fields for the rows: `foot` (on, the place asked in cm).

## 3. The checks

The base of all of them is `&waterPicture=face&legPace=feet&comeUp=quick&foamLayer=steady&standRise=gentle&balanceKnees=off`, on the recorded seas of `BENCH.md`.

| | Check | It passes if |
| --- | --- | --- |
| C0 | The switch off | every row of the quick stability run is the baseline's |
| C1 | The port against the bench, every field: a press in `press.ts` that gives the game's own button (add `button: [from, to]`), for every press in `press-turn.json` and `press-straight.json`, and for those with the right stick held in `press-trim.json` and `press-trim-straight.json` (the ids with `bs` and `fx`), on the straight, held wave of Big 4 and 1 and on Big 6 | every `press` row equals the rule's in the bench's bundle |
| C2 | The switch on and the button never pressed | T1, T2, C, U and P on Big 4 and 10 are the base's in every row |
| C3 | Left and right | as in order 1 |
| C4 | Pressed at bad moments: 0.1 and 0.2 s after the stand, while still leaning to the old side, in the whitewater, in the air and at a landing, during Snap and the front pump, five times a second, with L2 or R2 pressed or let go in the middle of it, with the right stick full forward and full back | no NaN, no place kept after a fall, no body past the feet; the falls against the same ride without the press, counted, not judged |
| C5 | The owner's pump (L2 held, R2 pulsed) with a press in each pulse | counted, not judged |
| C6 | The cost | no frame over the base's at the first press, at all four graphics settings' physics |
| C7 | The buttons | unit tests: X calls "Party wave!" lying down and waiting, and not while standing; R5 and Q; a press held for three seconds counts for one; old saves with X moved, R5 used, Q moved; the row on the Controls screen only with the switch |

**Then the full stability report** with the switch on and the button never pressed: it has to be the base's.

**If a check fails, stop there and say so.** Don't tune anything: a number that does not pass comes back to me.

## 4. Hand back once

The answer first: what passed, what did not, the counts, and the living docs' edits with the line numbers that moved (How the Surfer Moves, the movements the game is missing). House rules are order 6's. Push to `claude/back-foot`.

## 5. Notes from the surfer track's coordinator, before the build

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-17, 06:53 UTC. I read the order against the code of order 7's accepted head (43aae5e1) and against `press.ts` before handing it over. Where a note and the text above differ, the note counts.*

**What holds.** Part A is `footStep` with its `stay`, step by step, and its numbers are those of the press files. `trim` is the game's own expression for the right stick's place (`AttachedRider.ts`, `TRIM_PRESSURE`), in the bench too.

**Where the order and the code part:**

1. **C1's definition is another program than section 32's.** Those rides were made on order 6's head, before the gentle rise stays gentle under Compress (d1bfbb0c), so in Compress they can't equal yours. The definition is the finished code with `comeup.py`, `comeplan.py`, `presshook.py`, `pressbody.py` and `pressplace.py`, in this order. Its rides of the four press files are there already. On Big 4 and 1 of the straight wave, 47 starts with a reserve of 0.25 or more, up two seconds after the order with the stick alone, held 0.4 and 0.6 s: Compress 40, 42, 41, Crouch 39, 38, 38, standing tall 36, 38, 32. The nose is 30, 32 and 23° round after a second with the 0.4 s press, and 21, 18 and 12° without it.
   **Your branch is the right base:** with `?comeUp=quick` in place of the patches and no press, the same 153 copies are the definition's in every number. `sea-probe.ts` is merged already; its note 24 is the press, note 25 order 7's `CLIP_THEN`.
2. **One way up, with a second way in.** In the bench one line behind `comeUpStep` (`presshook.py`) sets `comingUp` while the press is on and for a second after, with the stick free and the lean over 4°. No legs are kept for it, and the stance stays as it is asked. The text doesn't say how it ends: with a stance held, with that second or at 4°, whichever comes first, because `comeUpStep` sees a stance asked; standing tall, when the stick steers. Port it as it is there. Without a press order 7's rides stay its own in every number.
   **The press needs `?comeUp=quick` too.** Without it, or without a planned balance, the button does nothing: nobody has ridden that.
3. **A tap shorter than a step.** The button is held, so the request carries a state, and a press let go between two steps would be lost: in `Controls` (a key counts only while it's down), in `SurfZoneHost.pendingPress` and in `WorkerSurfZone`, where `frontPump` is kept for this reason. Keep the press until a step has carried it. The rule does the rest: a press let go before it could start still makes the move within 0.4 s.
4. **X changes its meaning with the stage.**
   - A press made lying down was the call. Held through the pop-up it isn't a press of the back foot, as with Compress (`compressStale`).
   - A press of the back foot still held when the surfer falls isn't a call. `poll()` fires what is new against the frame before, so a call that comes alive with X down would fire.
5. **Q without moving a saved layout.** Nothing has to go into the table of moves: `backFoot` is new to every save, so `sanitizeBindings` gives it X and R5 where they're free, once `overlap()` has its exception. Snap holds Q in every save, though. If the switch moved Q, a save made with it on could leave Snap without a key when it's off. So let the rule for X count for Q too: both actions hold Q in the table, and while the press is live, a key or button of the back foot's does nothing else as long as the surfer stands. Then no save changes with the switch. While the switch is on, the Controls screen shows Q for the back foot alone, and a player who binds Snap to a key of the back foot's gets it as today (the two swap). If that turns out worse in the code, do it your way and say why.
6. **The base of the stability report is there:** order 7's full run with the package (`&comeUp=quick` on). You only ride the one with `&backFoot=press`.

7. **A straight press takes 0.15 m, not 0.30** (2026-12-17, 07:16 UTC; the orchestration's decision, [measured/README.md](../recorded-sea/measured/README.md), section 32). Sections 1 and 2 above are changed for it. At 0.30 m the press throws surfers whose board already points along the wave: after climbs of 60 to 80°, held 0.4 s, 45, 39 and 34 of 77 are up two seconds later in Compress, Crouch and standing tall, against 58, 58 and 46 with nothing pressed. With 0.15 m it's 54, 54 and 46, and 52, 53 and 39 held for a second. ([SEARCH.md](https://github.com/vice7770/surfing-game/blob/claude/recorded-sea/docs/research/stability/recorded-sea/SEARCH.md), section 53.)
   With one distance, the line that kept the weight where it was when the stick was let go in a turn has nothing left to do, so it's gone from the rule. `press.ts` here has the new rule as it stands; `"free": 0.3` in a press gives the old one.

**One check more:**

| | Check | It passes if |
| --- | --- | --- |
| C8 | Unit tests for note 2: the stick let go during the press, 0.5 and 1.1 s after it, with Compress held | the quick way up in the first two, not in the third |
