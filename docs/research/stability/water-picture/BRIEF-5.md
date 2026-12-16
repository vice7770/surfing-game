# Order 5: the planned way into the lean, no faster than his feet can press

*Claude, the orchestration (Opus 5.5), 2026-12-16, 13:15 UTC. Model and effort: **Opus, high**. The design is fixed and ridden on the bench. The work is a careful port, an exact check against the bench, and the stability report with every regression explained. Branch `claude/planned-lean`, which starts as
`claude/foam-steps` 151acdee0 with `claude/water-picture` 41c1294e7 merged in and this bench beside it. Orders [1](BRIEF.md) to [4](BRIEF-4.md) stay in force except where this one says otherwise. Corrected at 13:31 UTC after Codex read it against the bench: what changed is marked **[Codex]**, and nothing the bench rides has changed.*

**`?waterPicture=on`, `=quick` and `=tall`, `?standRise=slow` and `?kneeEnd=release` keep every number they have. `on` is being offered to the owner as it is.** Everything here is new and off by default.

## 1. Why

`on` takes most of the falls away. What is left of the owner's complaint is the pace: a turn at speed takes two seconds to come, and the board has lost its speed by then. The evidence is in [measured/README.md](../recorded-sea/measured/README.md), sections 8 to 21. In short:

- **The early falls have one cause:** the body goes into the lean faster than the feet can press the rail, his weight reaches the edge of his soles (0.13 m) and the board is left behind.
- **`plan` leans him in along a planned movement** that the picture says he can do, and stops going deeper while his weight presses near that edge.
- He knows at once what he does himself. **What surprises him still reaches him 0.1 s late** (ruling 29, point 2). That needs the steady foam layer, `?foamLayer=steady`: without it the foam's jumps throw him on two waves.

All on the owner's whole address with `&foamLayer=steady`, on recorded seas, Compress held:

| | today | `on` | `plan` |
| --- | --- | --- | --- |
| turns and climbs, six Big sets, 208 rides: up after 8 s / falls within 2 s / off balance later, at under 100° of turn [and past it] / out of speed | 9 / 0 / 32 [+20] / 147 | 23 / 0 / 18 [+6] / 161 | 27 / 1 / 9 [+10] / 160 |
| … heading 1.5 s and 2 s after the stick | 17°, 37° | 27°, 43° | **36°, 55°** |
| steering all the time, 51 rides: up after 8 s / within 2 s | 5 / 5 | 32 / 7 | 35 / 2 |
| Crouch, 72 turns and climbs: time up; heading after 1.5 s | 5.0 s; 20° | 5.7 s; 32° | 5.8 s; 34° |
| standing tall, 48: time up; off balance later | 4.7 s; 15 [+8] | the same | 6.1 s; 1 [+4] |
| the owner's pump (Crouch held, Compress pulsed twice), 22 rides: the second pump reaches both stances | 1 | 0 | **20** |

## 2. What to build

[curved.ts](../recorded-sea/curved.ts) and [policy.ts](../recorded-sea/policy.ts) are the definition, with the arm `R2p1f` of [measured/arms-now.json](../recorded-sea/measured/arms-now.json). The bench's other fields are attempts that did not stay. Everything below is already on this branch's bench, and I rode it here against my own: 24 of 24 rides equal.

### A. `?waterPicture=plan`

`tall` (order 4, part A) and these six changes, in the water's balance only. Today's balance beside it keeps its senses, its delay and its numbers.

1. **The speed comes late.** Keep the last seven speeds, one a tick on every tick. The water's balance and its limit by the speed take the oldest of them, so 6 ticks late once seven are there. Only the speed: the share (Snap, straight, the turn), today's balance, the lean asked, the schedule's rail and the depth are of now **[Codex]**.
2. **The limit by the speed** is 38° at 8.5 m/s and under, 45° at 10.5 and over, in place of 35° and 45°. The limit by the depth is `tall`'s.
3. **The senses come at once, except the surprises.** With `ten(s, slide, l0, l1) = [s0−s5, s1−s6, s0, s1, s2−s4, slide, s3, s2, l0, l1]`, the state's order:

```
miss[i]   = ten(senses)[i] − word[i]                      // 0 for i = 5, 8, 9, and for all ten while there is no word yet
hit[i]    = sign(miss[i]) · max(0, |miss[i]| − PAST[i])
keep the last six hits, oldest first;  K = 0;  for each of them: K = hit + Φ·K       // Φ of this tick
the filter's senses: s0 − K2, s1 − K3, s2 − K7, s3 − K6, s4 − (K7 − K4), s5 − (K2 − K0), s6 − (K3 − K1), the rest as they are
PAST = 0.4°, 20°/s, 0.1°, 3.5°/s, 5.5°/s, –, 0.2°, 9 rad/s, –, –      // rad and rad/s in the code; – has no miss at all
```

   A surprise is hidden on its own tick and the five after it. `word` is the picture's word for the next tick, made at the end of this one, **with the command that was sent** (after the mix and the clamps): `Φ·a + Γ·sent + the law's part at a`, where `a = ten(the senses as they came in, the estimate's slide, its two lags)`.
   `told` is the place for it, as long as nothing has used this tick's `design` and `law` again: they are shared by every surfer on the page.

4. **The estimate.** The filter's step as it is, with a delay of 0: the senses of this tick and the last command sent (0 before the first). The 0 is this balance's own; the designs' table and its delay stay as they are, the other values need them **[Codex]**. Then the senses' own values take the place of seven of the ten: `e0 = y0−y5, e1 = y1−y6, e2 = y0, e3 = y1, e4 = y2−y4, e6 = y3, e7 = y2`, and the two lags
   are followed by themselves from the commands sent, `lag ← Φ[i][i]·lag + Γ[i][i−8]·sent[i−8]` (i = 8, 9; 0 at the start). Only the slide stays the filter's. There is no forecast: the state now is the estimate.
5. **The plan.** `at` is the place in the plan, ten states. It starts at 0 when a lean is first asked (over 1e−6 rad after both limits). It goes on when the stance changes or the stick is thrown over: only `side` changes, at once. It ends when no lean is asked and each of the `next` ten is strictly within 1e−3 of the aim's; that tick still has `at` as its reference. While there is one, on every tick, whatever the share:

```
to(K)   = aim.u − K·(at − aim.x)
own     = the gains as `on` makes them;   quick = the same, with the lean's state scale (state 2, not its rate) × 0.5 and the command costs 0.18 rad and 60 N·m: not the switch `quick`'s
deep    = side · at[2], ask = side · aim.x[2] (the aim as solved, which can be less than the lean asked), in degrees;   side = sign(lean asked), or of at[2] when none is asked, or +1
part    = min(clamp01((ask + 8 − deep) / 4), clamp01((deep + 5) / 4))          // the quick costs on the way in alone
v       = to(quick), or to(own) + part · (to(quick) − to(own)) when part < 1;  then inside the ankle's and the trunk's limits
the reference: x = at, u = v                                                       // in the aim's place, for the gains and the command
next    = Φ·at + Γ·v + the law's part at `at`
```

6. **His feet.** Only while a lean is asked, after the sums above. The place and the push are the contact's as the last step left them. Take both together when the game's step begins (`beginStep`): the controller's tick can fall inside a step, and there `centreOfPressure` is already the new one while `force` is still the old **[Codex]**.
   0 and 1 when he isn't standing at that moment. One pair is kept on every tick, seven at most; the oldest counts, from the first tick on:

```
out     = −side · place                         // how far his weight presses on the side he leans to, m: contact.centreOfPressure.x
go      = push < 0.3 ? 0 : clamp01((0.125 − out) / (0.125 − 0.10))      // push: the length of the contact's force over mass × 9.81
if go < 1 and side · (next[2] − at[2]) > 0:      next = at + go · (next − at)  (all ten);   the reference's x[1] and x[3] times go;   v stays
```

The command is `reference.u − own·(state − reference.x)`, held and clamped as it is now. With no plan the reference is the aim, as with `on`. `reset()` empties all of it.

**At share 0 the whole tick runs too, whenever there is a plan or a lean is asked [Codex; the order said only "a plan"].** Standing tall on a slow board and all of Snap are such ticks, and a plan can start on them. Its command is thrown away; the estimate, the hits, the speeds, the feet, the plan and the word go on. With no plan and no lean asked the filter, the hits and the word are enough.

The quick gains are a second solution a tick. Where the rule has no answer for them, the own ones count, and `reset()` empties the speeds, the hits, the word, the plan and the feet: the bench has neither, so these two are meant to differ from it.

**For rows equal to the last digit, add in the bench's order:** the plan and the word start from `Γ₀·u₀ + Γ₁·u₁ + the law's part` and then take Φ's columns one by one; the filter adds the law's part last, as it does now.

### B. `?standRise=gentle`

The body rises from the landing crouch in 1.2 s, as with `slow`, by another law: he pushes himself up in the first 0.3 of the time and eases into the stance over the rest, the speed rising and falling as half waves. With `u` the share of the time and `p = 0.3`:

```
way(u)  = u < p ?  u − (p/π)·sin(πu/p)  :  u + ((1−p)/π)·sin(π(u−p)/(1−p))
rate(u) = u < p ?  1 − cos(πu/p)        :  1 + cos(π(u−p)/(1−p))
```

They take the place of `minimumJerk(s)` and `minimumJerkRate(s)` in the standing transition alone, the rate over 1.2 s. **The drawn pose needs the same curve [Codex]:** the rig eases a clock of its own over `riderState.rise` (`PhysicalMode.ts:2629`, `stageBlend.ts:165`, `ridingPoses.ts:393` and 512), so at half the time it would draw him half risen where he is at 67 %. With `gentle` the landing's weight is `1 − way(u)`; a surfer read fresh while standing never landed, as now. The bench does the same thing by bending the game's clock (`policy.rise`).

### C. `?balanceKnees=off`

The balance doesn't bend the knees by itself: `HumanBalance.strategies` gets a `kneeTravel` of 0. The arms stay. The pump is why: the bend the balance asks for takes up the way that the player's Crouch and Compress need, and with it the second pump never reaches both stances.

Each switch goes the whole way as `standRise` does: the address, the session, the runner, the online pin, `main.ts`'s list, and `RIDER_KEYS` in both `scripts/stability-ride.ts` and the bench's `sea-probe.ts`. Without the two lists a switch prints back as built and never reaches the surfer.

## 3. The checks

| | Check | It passes if |
| --- | --- | --- |
| C0 | Everything off, and `on`, `quick`, `tall`, `slow`, `release` | the quick stability run's rows are the baseline's; each value gives its own rows of orders 3 and 4 on Big sea 4, every field |
| C1 | The port against the bench, every field, on Big seas 4 and 10 with `&foamLayer=steady`: T1, T2, C, S, U, Q, J and P in Compress, T1, T2, C in Crouch and standing tall | the arm `R2p1g` (`R2p1f` without its `rise`) equals `&waterPicture=plan&balanceKnees=off`; and `R2p1g` with `&standRise=gentle` in its address equals the three switches together |
| C2 | The gentle rise against the bench's (`R2p1f`) | the same rides: over the 1.2 s of the rise the leg's rest is within 0.1 mm at every step, as long as the two are on the same wave and step |
| C3 | Left and right | as in order 1, for the three together |
| C4 | Nothing breaks | as in order 4; the stick thrown from side to side every 0.1 to 1 s; the plan on while Snap goes in and out; the feet off the board in the middle of a plan; a second stand after a fall gives the rows of a fresh surfer, every field |
| C5 | The cost | a step of the rider with `plan` is at most 0.10 ms over `on` in the middle, on this machine, with `on` and `plan` in turn in one process; the first use apart. `getReady`'s rehearsal rides the plan too |

Unit tests: the word is made with the command sent (a share of 0.5); a surprise under the margin is felt at once, one over it six ticks later; the plan starts at 0, also at share 0 and in Snap, goes on there, and ends upright; `go` at 0.10, 0.1125 and 0.125 m and at a push of 0.29; the feet's six ticks from the first step on; `way` and `rate` at 0, 0.3 and 1; `reset()` in a plan.

**If they pass, commit, push and go straight on:**

1. **The full stability report, twice:** `&foamLayer=steady` alone, and the four together, `&waterPicture=plan&standRise=gentle&balanceKnees=off&foamLayer=steady`, each against the baseline. The steady layer lights the stand-up signal at another moment on a few waves (the foam branch's README), so a ride can be another one from its start: say which. Give the counts both ways, by stance and by sea, then each regression with its reason in a line, and whether `on` alone or the foam alone has it too.
2. **The quick run** with the four together.
3. **The physics folder's suite**, `PhysicalMode`, and the rig's tests that read the take-off.

Expect these to show, I know them from the bench: two Snap rides of 30 that end sooner with the gentle rise (Big 9 wave 5, Big 2 wave 10), four rides of 17 that last today and don't with it (Big 3 wave 7 and Big 6 wave 7, the reversal from the right; Big 2 wave 9, the 2 s turn right; Big 2 wave 15, the climb), and Practice 2 wave 7, which throws him at 1.25 s when he steers at once.

Then hand back once, the answer first: what passed, what did not, the cost a step, the counts, and the living docs' edits with the line numbers that moved. **If a check fails, stop there and say so.** Don't tune anything: a number that does not pass comes back to me.

## 4. House rules

- **Write only in your worktree and your scratch folder.** Never in the main checkout, never a branch switch, a reset or a stash there.
- **Commits:** only your own files by name, never `git add -A`, never `node_modules`. The privacy grep of `BENCH.md` before every commit must print 0. Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Push to `claude/planned-lean` after fetching and checking that it is an ancestor. No pull request, no merge.
- **Every game goes through the queue:** at most eight on the machine in all. Stop only programs you started, by their process id.
- **The steady foam on a recorded sea** needs the lenses' logs (`LENS_FROM`, `lensLog.ts`); `BENCH.md` says where they are.
- **No server, no browser.** Times come from `date -u`, never ahead of the clock. Committed text says `<scratch>`, "the surfer" or "the owner", and never a local path.
