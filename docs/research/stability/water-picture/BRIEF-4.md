# Order 4: the new balance standing tall, a slower rise after the pop-up, and the pump's knees

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-16, 08:13 UTC. Model and effort: **Opus, high**. The three designs are fixed and ridden on the bench. The work is three small switches, an exact check against the bench, and the stability report with every regression explained. Branch `claude/water-picture`,
on from 068f8fc51. Orders [1](BRIEF.md), [2](BRIEF-2.md) and [3](BRIEF-3.md) stay in force except where this one says otherwise.*

**`?waterPicture=on` and `=quick` are being offered to Vicente as they are. No number of theirs may change in this order.** Everything here is new and off by default.

## 1. Why

The evidence is in [SEARCH.md](../recorded-sea/SEARCH.md) on `claude/recorded-sea` 2aba53fd2, sections 33, 34 and 35. All of it is on Vicente's whole address, on recorded seas.

| | today | with it |
| --- | --- | --- |
| **The new balance standing tall, in turns.** 288 turns and climbs on seven Big seas: balance falls | 92 | 33 |
| … the 1 s turn, 1.5 s after the stick | 30° | 40° |
| **The rise after the pop-up in 1.2 s instead of 0.8.** A surfer who steers from 0.1 s after the stand without a stance held, on the 44 of 56 waves that carry the board, 176 rides: falls within 2 s | 117 (105 with the new balance alone) | 16 |
| … the middle ride | 1.0 s (1.4) | 6.0 s |
| **The knees let go with Compress.** Vicente's pump (L2 held, R2 pulsed twice), 52 rides: the second pump reaches both stances | 3 | 44 |

The slower rise was ridden in Compress, Crouch and Snap and on Medium and Practice too, 853 rides against the same balance without it: falls before 2 s and balance falls 253 → 209, the turn level.

The rise is the old complaint "the surfer stands 1 second in the board, falls down". Thrown up 0.28 m in 0.8 s, the body arrives light, the board springs up under feet that carry nothing, and a surfer who is leaning then is gone 0.2 s later.

## 2. What to build

[policy.ts](../recorded-sea/policy.ts) is the definition; its fields are named below. Bring the folder up to date first, in a commit of its own: `git checkout origin/claude/recorded-sea -- docs/research/stability/recorded-sea` (its probe passes `waterPicture`, `standRise` and `kneeEnd` on to the surfer already; I built it against your branch, no type error in the folder).

### A. `?waterPicture=tall` (`tall`, and `capBy` from 35)

`on`, and standing tall too, in a turn alone. The law for a surfer standing tall is already in `waterLaw.ts`. Two differences from `on`:

1. **The most lean asked by the depth** is 35° standing, 40° in Crouch, 45° in Compress, straight between: `35 + 5 · part(depth, 0, 0.195) + 5 · part(depth, 0.195, 0.3)`. The limit by the speed stays.
2. **A second share, for the turn.** Each tick, after Snap's factor and the straight rider's factor (order 3's `now` is used, so compute this inside `besideStraight` or beside it):

```
go     = round > 0 ? now : part(|lean asked| in degrees, 4, 12)     // the lean asked before any limit; it begins with the stick, not with a body that leans
calm   = go > 0 ? 0 : calm + 1/60
round  = calm < 1 ? max(round, go) : max(round − 1/(60 · 0.5), go)
fast   = part(pace, 6.5, 8)                                         // order 3's followed speed
inside = round === 0 ? 0 : max(inside, fast)                        // what has come in stays until the turn is over, however slow the board gets
share  = max(share, round · (1 − carve) · inside)
```

All three start at 0 and go back to 0 in `reset()`. Sums in this order, so that the rides come out equal number for number. With `on` and `quick` none of it runs.

### B. `?standRise=slow` (`settle: 1.2`)

The body rises from the landing crouch to the riding stance over 1.2 s instead of `SETTLE_TIME`, 0.8 s, on the same minimum-jerk path. It is the one call of `beginTransition('standing', …)` after the landing. `SETTLE_TIME` keeps its value; a second constant beside it has the 1.2 with its reason. It asks for no balance. Its comment says that it belongs with the new one: with today's balance it costs 12 more early falls on 390 Compress rides (8 of them on the 120 where the surfer steers the whole time).

**The drawn body has to follow.** `stagePoses.ts` reads `SETTLE_TIME` for `TAKE_OFF.settle`, and `stageBlend.ts` lets the landing's pose go over it. With the switch the drawing takes the rider's own time. Look for anything else that counts those 0.8 s (the online state, the readouts) and say what you found. (`BeachRunRig.ts` has a `SETTLE_TIME` of its own, for the walk on the beach: leave it.)

### C. `?kneeEnd=release` (`kneeFree: 0.15`)

The balance bends the knees by itself when the body swings past the feet's edge (`HumanBalance.strategies`), and that bend comes back over `KNEE_RETURN_TIME`, 0.6 s. With the switch, **once Compress is let go and until it is pressed again, at most `KNEE_RETURN_TIME` long, it comes back over 0.15 s.** A bend the balance asks for anew counts as always, at its own pace.

- **What counts as letting go.** Compress is read as the player holds it (`compress`, not `compressAsked`: Snap is not letting go of it). A mark follows it by steps of a tenth: more than 0.1 under the mark it is let go, the 0.6 s start (again) and the mark goes there; more than 0.1 over the mark it is pressed, the time ends at once and the mark goes there. So a real trigger's way down counts as one release, and a finger that shakes on a held trigger as none.
- **The way back.** The time runs down by the substep. While some is left and the bend is on its way back, the factor is `exp(−h / 0.15)` in place of `exp(−h / 0.6)`, toward what the balance asks.

Pass the time into `strategies` rather than undoing its sum, if the rides still come out equal; if they do not to the last digit, say how far off.

**Not built:** `?dipEnd=release` of `claude/pump-rise`. With the new balance it makes R2 alone worse (3 balance falls become 10 of 52), and together with C it throws 51 of 52.

Each switch goes the whole way as `waterPicture` does: the address, the session, the runner, the online pin, `main.ts`'s list, `scripts/stability-ride.ts`'s print-back.

## 3. The checks

| | Check | It passes if |
| --- | --- | --- |
| C0 | Switches off, and `on` and `quick` | the quick stability run's rows are the baseline's; `on` and `quick` give their own rows of order 3 on Big sea 4 (T1, T2, C, S, U, Q, J), every field |
| C1 | Each port against the bench, every field | the rows named in `BENCH.md`, order 4: `tall` alone, `tall` + `standRise`, `on` + `kneeEnd`, and all three together |
| C2 | Left and right | as in order 1, for `tall` and for the three together |
| C3 | Nothing breaks | as in order 3, standing tall too, and Compress let go and pressed every 0.1 to 1 s |
| C4 | The drawn body | a test that the landing's pose has gone when the physics' rise is over, with the switch and without |

Unit tests: the second share's way in by the stick and its one-second wait, a body that leans without the stick (no share), the speed gate and its keep, `reset()` in a turn; the rise's two times; the knees' way back with and without a press in the middle, a trigger that shakes by 0.05, one that comes up over five frames, Snap pressed while Compress is held, and a bend asked anew while they go back.

**If they pass, commit, push and go straight on:**

1. **The full stability report with all three** (`&waterPicture=tall&standRise=slow&kneeEnd=release`) against the baseline. The slower rise changes every ride from its first second on, so single rides will move both ways by chance. Give **the counts both ways** (worse and better by the report's rule, by stance and by sea), then each regression: the ride, what it was and is, the reason in a line, and whether `on` alone has it too (order 3's rows are in `wp1/`).
2. **The quick run** with the three together.
3. **The physics folder's suite**, `PhysicalMode`, and the rig's tests that read the take-off.

Then hand back once, the answer first: what passed, what did not, the cost a step, the counts, and the living docs' edits with the line numbers that moved. **If a check fails, stop there and say so.** Don't tune anything: a number that does not pass comes back to me.

## 4. House rules

- **Write only in your worktree and the scratch folder** (`BENCH.md` says where). Never in the main checkout, never a branch switch, a reset or a stash there.
- **Commits:** only your own files by name, never `git add -A`, never `node_modules`. The privacy grep of `BENCH.md` before every commit must print 0. Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Push to `claude/water-picture` after fetching and checking that it is an ancestor. No pull request, no merge.
- **Every game goes through the queue;** `BENCH.md` has the commands. The track has six places and the machine eight, other sessions ride too. Stop only programs you started, by their process id.
- **No server, no browser.** Times come from `date -u`, never ahead of the clock. Committed text says `<scratch>`, "the surfer", "Vicente" or "the owner", and never a local path.
