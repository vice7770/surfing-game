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

The turn begins about 0.3 s sooner and goes no further. It isn't a Snap, and a straight press doesn't brake the board. Half a second is safe; held a whole second it throws a quarter to a half of the rides, and the owner knows ("held too long it may throw the surfer").

## 2. What to build

**Part A, the rider.** The bench's definition is `footStep` and the lines that read it in [press.ts](../recorded-sea/press.ts), with the patches [presshook.py](../recorded-sea/measured/presshook.py), [pressbody.py](../recorded-sea/measured/pressbody.py) and [pressplace.py](../recorded-sea/measured/pressplace.py). Leave out what only the bench needs (`ease`, `cheap`, `pressLean`, the curves, `over`, `late` as options). In one place, at the start of the step, after order 7's:

```
kept over the steps:  down, t (s since the press), spent, went, turned, share, began, path {x, v, a, goal, from, takes, c[6]}, last (s since it was last on)

down now and not before:  t = 0; went = turned = false; share = 1
held  = down and t < 1 s                       // a second at most; then the button has to be let go before it counts again
over  = min(1, |steer|),  side = sign(steer),  lean = bank.angle toward that side, deg
can   = over > 0.05 ?  lean ≥ 2  :  |lean| ≤ 12
if not went and (held or t < 0.4) and can:     went = true; began = t; share = clamp((40 − |lean|)/30, 0, 1)
goal  = went and (held or t < began + 0.35) ?  share · (0.30·(over − 1) − 0.15·over)  :  0        // m, − toward the tail
if trim < 0: goal = min(0, goal − trim)                              // trim: where the right stick has the weight, m (− back, 0.063 at most); held back it adds nothing
if over > 0.05: turned = true
else if turned and goal < 0 and |lean| > 12:   goal = path.goal                                    // the stick let go in a turn: no further back yet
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
