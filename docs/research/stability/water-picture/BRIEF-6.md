# Order 6: the balance knows the face, and the legs wait for the feet

*Claude, the orchestration (Opus 5.5), 2026-12-16, 23:59 UTC. Model and effort: **Opus, high**. Both designs are fixed and ridden on the bench. The work is two small, careful ports, each with a switch of its own, an exact check of each against the bench, and the stability report with every regression explained. Branch `claude/face-push`, which starts as
`claude/planned-lean` 6fa61c1fc with this bench beside it. Orders [1](BRIEF.md) to [5](BRIEF-5.md) stay in force except where this one says otherwise.*

**Every other value of the switch keeps every number it has.** `?waterPicture=plan` is being offered to the owner as it is. Everything here is new and off by default.

**The two switches stand alone.** Part A is `?waterPicture=face` (sections 1 to 3), part B is `?legPace=feet` (section 4). Build, check and commit A first, then B. Neither needs the other, and the owner may take one without the other.

## 1. Part A: why

A turn back toward the foam, on the face, starts too slowly. The board lies on a slope of about 17°, and the body stops 7° short of where the plan wants it. The evidence is in [measured/README.md](../recorded-sea/measured/README.md), section 28. In short:

- **On a face something pushes the body back up that the balance doesn't know.** It is large while the board lies to the low side of the face, half that while it lies flat on it, and small on the high rail. It was measured on 13 waves and holds on 13 others the fit never saw.
- **Most likely it is the slope itself:** the board is carried down the face and the feet with it. But the numbers come from the rides, not from that picture, so call it an empirical correction in the code and in the docs.
- **The balance's picture is of level water.** So the lean it asks for never comes, and the board stays flat on the water.
- **One number by side tells it.** Nothing else of the face helps: with the rows for the board's roll, turn and slide the plan counts on the water to do the work, and goes slower.

All with `&foamLayer=steady`, on recorded seas, Compress held unless it says otherwise:

| | `plan` | `face` |
| --- | --- | --- |
| the turn back from along the wave, five recordings of the straight, held wave, 38 starts: how far the board's nose turns in the first second, the stick already over | 21° | 37° |
| 30° / 60° the other way, of 38, and after how long | 24 / 20, 3.2 / 3.9 s | 22 / 24, 2.5 / 3.4 s |
| off balance in it / out of speed in it, of 76 | 13 / 19 | 7 / 25 |
| still up after 8 s, the two sizes | 23, 21 | 22, 22 |
| the same begun near the foot, 44 starts: how far the board's nose turns in the first second | 42° | 46° |
| whole rides in Compress, six Big sets, 208: last / off balance / out of speed | 27 / 19 / 160 | 29 / 20 / 157 |
| four Big sets nobody had looked at, 128 | 4 / 13 / 111 | 6 / 14 / 107 |
| the straight, held wave, 80 | 16 / 12 / 52 | 19 / 10 / 51 |
| Crouch, 152 | 21 / 26 / 101 | 18 / 27 / 103 |
| standing tall, 128 | 11 / 12 / 103 | 11 / 15 / 101 |
| steering, up after 8 s, of 103 | 73 | 72 |

So the turn back is quicker and fewer fall off balance in it. It doesn't come round more often, short turns end as high on the face as before, and the rides are as long. Say it that way in the hand-back too.

**Earlier attempts in this direction**, so that nobody builds them again: `?faceTrim=on` (step 3.5r, `docs/research/new-rider/3.5/face-trim.md`) gave the balance a whole column for the tilt, the same on both rails, and moved the trim it holds; it lost the climbs. `?waterHeel` (3.3p) read the water's terms at the heel against the face. Here the trim asked for stays level, only the body's lean is told, and only as far as the board lies on its lower side. Watch the climbs all the same.

## 2. Part A: what to build

[curved.ts](../recorded-sea/curved.ts) (`face.law`, `faced`, `faceTerms`, `letIn`) and [policy.ts](../recorded-sea/policy.ts) (`slopeNow`) are the definition, with the arm `lgi` of [measured/arms-now.json](../recorded-sea/measured/arms-now.json): `R2p1f` and

```
face: { down: 0, full: 20°, late: 6, after: true, ahead: 8, law: [0, [-6.4, -6.4, 0, 0, 0, 0, 0, 0], 0, 0] }
```

The other fields of `face` are attempts that did not stay (`frame`, `pull`, `by`, `down` over 0, `fromOrder`, `plain`).

### `?waterPicture=face`

`plan` (order 5), and this, in the planned balance only. Today's balance beside it keeps every number.

1. **The tilt of the water across the board**, in the balance's sign, from the water's normal under the board (`AttachedRider.waterUp`, as `planingStep` left it) and the heading the surfer has on this step:

```
y    = 2 · atan2(heading.y, heading.w)
tilt = −atan2(up.x · cos y − up.z · sin y, up.y)
```

   The rider gives it to the controller before each tick, as it gives `pressPlace`. Note that `faceTilt` in `AttachedRider` is another thing with a switch of its own.
2. **It reaches the balance 0.1 s late and is carried on**, by how it has been changing, by 8° at most. On every tick, whether a lean is asked or not and whatever the share:

```
first tick:  eleven copies of the tilt before this tick's own
keep twelve, oldest first;  a = length − 7                          // six ticks ago
rate ← rate + 0.3 · ((t[a] − t[a−3]) / (3 · dt) − rate)             // starts at 0
face = t[a] + clamp(rate · dt · 6, −8°, +8°)                        // rate · dt first, then times 6, as the bench does
```

3. **The push.** At a state `x` (its roll is `x[0]`), on how the lean's rate changes over a tick (state 3):

```
rel  = x[0] − face                                                  // the board's roll on the water
s    = rel / √(rel² + 0.0076)                                       // rad²: half way over at 3°, its side from about 10°
push = dt · (−6.4 · face − 6.4 · (|face| · s))                      // rad/s a tick
```

   It is added to what the law leaves out, after the law's own part, **in the filter's step, the plan's run and the word for the next tick**. Its slope by the roll, `(push(x[0] + 0.01) − push(x[0] − 0.01)) / 0.02`, is added to the law's slope in row 3, column 0, in the balance's gains and the plan's quick ones.
4. **The aim is found in two steps (`letIn`).** First the turn of level water, exactly as `plan` finds it now (`aimAt`, untouched: its first guess, its rounds and its lean). Then the push is let in **at that same lean**. With `T(y, f)` the steady turn at that lean when the law's and `f` times the push's slope at `y` are in the picture, and what they leave out at `y` less that slope times `y` is the missing part:

```
x, u = plan's aim;  part = 0;  by = 1                        // how much of the push is in
while part < 1 and by > 0.1:
    f = min(1, part + by);  y = x;  t = T(y, f);  off = max |t − y|
    up to 10 times, while off > 1e-6:
        w = 1;  z = t;  s = T(z, f);  o = max |s − z|
        while o ≥ off and w > 0.2:                           // a round that brings it no nearer is taken half as far
            w = w / 2;  z = y + w · (t − y);  s = T(z, f);  o = max |s − z|
        y = z;  t = s;  off = o
    if off < 1e-4 and |t's slide| < 12°:  x, u = t;  part = f
    else:  by = by / 2
```

   So the lean aimed at is always `plan`'s, and only the roll, the place on the deck and the two commands answer to the push. With no lean asked the aim stays the picture's own: the push isn't in it, though it is in the filter, the word and the gains.
   *Why this is written down:* the bench found the aim two other ways before. One went past the lean where the law still has a steady turn: standing tall at 12 m/s it asked for 35° where 25 to 30° can be held, and 12 rides of 32 fell on one wave set. The other stuck at half the lean for a tick or three where the board lies flat on the water (4 to 6 m/s, 13 to 20° of slope), and the aim went from 30° to 14° and back.
5. **`reset()`** empties the tilts and the rate. A tilt that isn't a number counts as 0 (the bench never meets one, so this one is meant to differ).

With a tilt of exactly 0 on every tick `face` must give `plan`'s rows in every digit.

**For rows equal to the last digit, add in the bench's order:** `row.reduce` starts from 0 and takes the terms one by one, then the share (1) times dt.

The switch goes the whole way as `plan` does: the address, the session, the runner, the online pin, `main.ts`'s list, `scripts/stability-ride.ts`. The bench's `sea-probe.ts` has it already.

## 3. Part A: the checks

| | Check | It passes if |
| --- | --- | --- |
| C0 | Everything off, and `on`, `quick`, `tall`, `plan` | the quick stability run's rows are the baseline's; each value gives its own rows of before on Big sea 4, every field |
| C1 | The port against the bench, every field, with `&foamLayer=steady`: Big seas 4 and 10, T1, T2, C, S, U, Q, J and P in Compress, T1, T2, C in Crouch and standing tall; and the turn back, `SURF="hisway:surf0.2-70-1.5Lc2.5n5-60-20,hisway:surf0.2-70-1.5Rc2.5n5-60-20"`, 16 s, on the straight, held wave of Big 4 | the arm `lgig` (`lgi` without its `rise`) with `&standRise=gentle` in its address equals `&waterPicture=face&standRise=gentle&balanceKnees=off` |
| C2 | Left and right | as in order 1 |
| C3 | The aim doesn't jump: over every ride of C1 | above 4.5 m/s the aim's lean never goes by more than 4° in a tick while the lean asked goes by less than 3° (the bench: 19 such ticks in 39,914, all at 2.2 to 4.0 m/s; `plan`'s bench 12 in 31,285) |
| C4 | Nothing breaks | as in order 5, C4; and the water gone from under the board in the middle of a turn, a landing, a tilt that jumps by 30° in one tick, 3 m/s on a 20° face |
| C5 | The cost | a step of the rider with `face` is at most 0.10 ms over `plan` in the middle, on this machine, with the two in turn in one process; the first use apart. `getReady`'s rehearsal rides it too, with a tilt |

Unit tests: the push on each side and half way over; its slope against the push itself; the tilt carried on over a steady ramp is the tilt of now, and over a jump of 20° at most 8° past it; twelve tilts from the first tick on; `reset()` in a turn; the push is in the word, so a surfer lying still on a face is no surprise; the aim's lean is `plan`'s at 3,000 states drawn at random (3.5 to 12.5 m/s, every depth, twist to 45°, tilt to 25°).

**If they pass, commit, push and go on to part B.** If a check fails, stop there and say so. Don't tune anything: a number that does not pass comes back to me.

## 4. Part B: the legs wait for the feet (`?legPace=feet`)

### Why

The owner pumps with Crouch (L2) held and Compress (R2) pulsed. Pressed in the middle of a hard turn, Compress throws the surfer, and it does so more often with `plan` and `face` than with the balance in the game, because they turn deeper. The evidence is in [measured/README.md](../recorded-sea/measured/README.md), section 30. In short:

- The feet hold the board on its edge with their load times the place they press at. In a hard turn that place is at 0.11 m of 0.13.
- The legs fold at 0.6 g, so the load halves, the place is at the edge, the rail rolls flat and the body falls in about 0.2 s. Let go, the legs come up and stop so fast that the load swings down a moment later, and the same happens.
- So the legs may only take what the feet can spare.

Falls within 1.2 s of the press or the let-go, 1.2 and 2.0 s after the stand, four recordings of the straight, held wave; "left alone" is the same ride without it:

| what the player does in the turn | at 1.2 s: today's legs | at 1.2 s: the rule | R2 left alone | at 2.0 s: today's legs | at 2.0 s: the rule | R2 left alone |
| --- | --- | --- | --- | --- | --- | --- |
| the next balance, Crouch held: Compress let go for 0.3 s and pressed again | 23 of 32 | 4 of 32 | 2 | 16 of 31 | 4 of 30 | 3 |
| the same with the cure of section 28 (`lgi`) | 23 of 32 | 4 of 32 | 3 | 15 of 30 | 5 of 30 | 3 |
| the next balance, standing tall in between | 29 of 32 | 6 of 32 | 2 | 16 of 31 | 5 of 30 | 3 |
| let go and left off, down to Crouch | 7 of 32 | 5 of 32 | 2 | 6 of 31 | 4 of 30 | 3 |
| let go and left off, up to standing tall | 7 of 32 | 6 of 32 | 2 | 5 of 31 | 4 of 30 | 3 |
| Compress pressed for the first time, from Crouch | 10 of 29 | 4 of 29 | 4 | 3 of 27 | 3 of 27 | 3 |
| Compress pressed for the first time, from standing tall | 14 of 33 | 6 of 33 | 6 | 6 of 28 | 3 of 28 | 2 |
| the balance in the game now (`B0ta`), Crouch held: let go for 0.3 s and pressed again | 7 of 32 | 4 of 32 | 3 | 5 of 31 | 4 of 31 | 3 |

The pump riding straight (24 rides) and the ordinary turns, climbs and steering (224 rides in Compress and Crouch) are as they were. The price is the way up in the hardest part of a turn: Compress to Crouch takes 0.35 s instead of 0.25, Compress to standing tall 0.72 s instead of 0.55.

### What to build

In `AttachedRider.prepareLeg`, for the new surfer, behind `?legPace=feet`, off by default. The bench's definition is the patch [measured/legpace.py](../recorded-sea/measured/legpace.py), with `LEG_SPARE=0.15 LEG_DOWN=1 LEG_UP=0`.

```
feetLoad = the load the deck carries this substep (N): `normal / h` in `project`, beside `fpFeet`; 0 where the feet have no contact
ruled    = the switch is on, standing, `freeBody`, and none of: the front pump's press (`fpPress`), a dip (`dipping`), the carve's flex (`flexing`), Snap (snap > 0)

folding (down, ruled):
    the acceleration down is at most min(today's limit · (1 − hold), (legLoad / mass) · clamp01((rawMargin − 0.15) / (1 − 0.15)))
rising (not down, ruled):
    left  = clamp01(1 − feetLoad · (1 − rawMargin) / max(1, legLoad))
    pace  = min(caught, MAX_LEG_SPEED · left)                             // never over today's
    limit = max(pace, restRate − max(1, left · legLoad / mass) · h)       // a rise under way is braked, not stopped
```

- `rawMargin` and `feetLoad` are the substep before's, unsmoothed, as on the bench.
- The braking of a rise stays today's, and so does everything where `ruled` is false: the same expressions, so that the numbers are the same in every digit.
- The old surfer, the paddler and the landings keep every number they have.

**Codex read the design.** It agrees with the cause and the fold. On the rise it warned that a rule like this can save the rider by taking away the pump; the numbers above are the answer to that. Its other idea, splitting the rise in two to cancel the leg's own swing, is not needed for now.

### The checks

| | Check | It passes if |
| --- | --- | --- |
| B0 | The switch off | every row of the quick stability run is the baseline's, and the pump's rides (`P` on Big 4 and 5) with `plan` are equal in every field |
| B1 | The port against the bench, every field | on the straight, held wave of Big 4 and on Big 4, `SURF="hisway:surf0.2-70-1.5Lc2.5n5-60-20,hisway:surf0.2-70-1.5Rc2.5n5-60-20"` with `CLIP_L2=on CLIP_PUMP=1.2`, the same with `CLIP_GAP=9`, the same without `CLIP_L2`, and `P`, `T1` and `C`: the patched source with `LEG_SPARE=0.15 LEG_DOWN=1 LEG_UP=0` equals yours with the switch |
| B2 | The falls | `pulsecount.py` gives the table above for the rows the port covers |
| B3 | Nothing breaks | Compress, Crouch and Snap pressed and let go in the same tick; pressed in the air and at a landing; the front pump in a turn; R2 hammered five times a second in a turn: no NaN, no leg longer or shorter than today's range |

Unit tests: with the pressing place in the middle and the load at the body's weight the fold and the rise are today's; with the place at 85 % of the way to the edge the legs start no fold; with the feet needing all of the load a rise doesn't start and one under way is braked at 1 m/s²; the old surfer never reads the switch.

## 5. After both

1. **The full stability report twice,** with `&standRise=gentle&balanceKnees=off&foamLayer=steady` and: `&waterPicture=face`; then `&waterPicture=face&legPace=feet`. Both beside the one you have with `plan`: the counts against the baseline and against `plan`, by stance and by sea, then each ride that is worse than with `plan` with its reason in a line, and which of the two switches did it.
2. **The quick run** with both.
3. **The physics folder's suite** and `PhysicalMode`.

Then hand back once, the answer first: what passed, what did not, the cost a step, the counts, and the living docs' edits with the line numbers that moved.

## 6. House rules

Order 5's, with one change: push to `claude/face-push`. **Disk:** recordings are 10 to 16 GB each. Use the ones named in `BENCH.md` and record nothing new without asking.

## 7. Notes from the surfer track's coordinator, before the build

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-17, 00:13 UTC. I rode the definitions before handing this over. Where a note and the text above differ, the note counts.*

**Where the text and the bench part, or say it in half a line:**

1. **The bench had a floor the text doesn't.** With `face` there, a lean asked between 0.000001 and 0.001 rad became 0.001, though `down: 0` asks nothing of the lean. So a lean going out never got there. Don't port it: the lean is `plan`'s (section 2.4), and with no tilt the rows have to be `plan`'s. It is out of `curved.ts` on this branch now. Section 28's
   rides had it. On Big 4, 158 rides of `lgig` with and without it: 44 the same in every row, 149 that end within 0.04 s of each other, none that falls where the other doesn't. So the numbers of section 1 stand, and C1 is against the bench without it.
2. **Nothing to let in leaves the aim alone.** `letIn` returns the turn of level water as it is when the push there is exactly 0. Without that line its rounds would change the last digits, and the test with no tilt would fail.
3. **The tilt is read inside the balance's tick,** after this substep's `planingStep`. So hand it over right before `predictor.tick`, beside `stanceHeld`, and not where `pressPlace` is set: that is the step's start, when the water's normal is still the last step's.
4. **Degrees and digits.** The bench has `DEG = 180 / Math.PI` and writes `8 / DEG` and `12 / DEG`; the push's slope is taken at `x[0] ± 0.01`; the push joins the law's part first, and the two together join the sum.
5. **The slope goes in at the aim** (after `letIn`), in the balance's gains and in the plan's quick ones, also when no lean is asked.

**The legs, before you start on them:** in September Compress was paced by the load alone. Riding straight it took a second to reach its depth, and the player saw nothing happen (`COMPRESS_KEEP`'s note in `AttachedRider.ts`). This rule is paced by the load too, so I rode it with `LEGROW=on` on Big 4: straight, one-second turns and the pump, 36 rides each with the
balance in the game now and with `plan`. The first press takes as long as today, 0.48 and 0.47 s from standing tall to 90 % of the depth, none later by a tick, and so do the pump's (0.15 and 0.12 s from Crouch).

**Three checks more:**

| | Check | It passes if |
| --- | --- | --- |
| B4 | A press of Compress riding straight, and the pump (S, T1 and P on Big 4 and 10, `on` and `plan`) | the time from standing tall and from Crouch to 90 % of the depth is today's within 0.05 s, every first press |
| B5 | In the air | Compress pressed in a flight, and a landing with it held: what the legs do with the rule and without it, in a line. A foot in the air has a margin of 0, so the rule starts no fold there |
| 5.1b | The full stability report a third time, `&waterPicture=on&legPace=feet`, beside `&waterPicture=on` | counted and explained as the other two. The balance in the game now bends the knees itself when his weight nears the edge of his feet, which is when the rule allows no fold; nobody has ridden the two together but for the pulse, and the owner may take the legs' rule alone |

## 8. Part C: one rule more, for `?standRise=gentle` (added 03:48 UTC, 2026-12-17)

*Claude, the surfer track's coordinator (Opus 5.5). Parts A and B are accepted as they are at c951ecc1. The orchestration agreed to this part at 03:46 UTC; the next question to the owner waits for it.*

**Why.** In order 5 `gentle` got the change-over to the old, 0.8 s rise as a stance folds the legs (`RISE_FOLD`). That was found and tested in Crouch. Under Compress on the straight, held wave it costs rides. Steering at once, with R2 down 0.1 to 0.3 s after the stand (the owner's own range), the next balance loses 11 of 82 starts in the first 2.4 s, and the game now 3. The push of the feet swings, and its second dip, 1.2 to 1.4 s after the stand, meets the full lean. With the gentle rise kept under Compress it is 4 of 82, and on ten other seas 14 → 6 of 166. `claude/recorded-sea`, SEARCH.md section 50 (d), has the rides.

**The rule.** The gentle rise is kept as far as the stance asked for goes deeper than Crouch, and that is settled while the surfer still pushes up.

```ts
// updatePosture, the `gentle` branch, after w and wRate (both `let`); `riseDeep` is 0 when a rise begins
const asked = Math.max(this.crouchShareAsked, clamp01(this.compressAsked));   // the deeper stance, a share of CROUCH_DEPTH; 0 in Snap
const want = clamp01((asked - CROUCH_SHARE) / (1 - CROUCH_SHARE));            // 0 at Crouch's depth, 1 at full Compress
let deepRate = 0;
if (s < RISE_PUSH && this.riseDeep !== want) {                                // the first 0.36 s; afterwards it stays as it is
  const next = riseDeep moved toward want by at most 10 a second (a named constant) times the step;
  deepRate = (next - this.riseDeep) / step;
  this.riseDeep = next;
}
wRate = wRate * (1 - this.riseDeep) - w * deepRate;
w *= 1 - this.riseDeep;
```

- No switch of its own: it belongs to `?standRise=gentle`, which is off unless asked and in nobody's game. `slow` and today's rise stay as they are.
- `riseDeep` goes to 0 where a rise begins and in `reset`, beside the phase's clock. My trial finds that out from the clock running back (`riseClock`); do it properly.
- The drawn rise has no fold in it and needs no change.

**The checks.**

| | Check | It passes if |
| --- | --- | --- |
| R0 | No `standRise`, and `standRise=slow`: a few turns in Compress, Crouch and standing tall on Big 4 with the game's own arms | every ride as before, in every field |
| R1 | The port beside the trial, R2 down at 0.1, 0.2, 0.3, 0.4 and 0.6 s on the four recordings of the straight wave with `plan`, and at 0.1, 0.2, 0.3 and 0.6 s with `face` | the same in every field. This is also the table the orchestration asks for on the finished code |
| R2 | Crouch, standing tall and Snap with `plan` and `face`, before and after | the same in every field |
| R3 | Mirrored feet; and during the rise: R2 five times a second, L2 and R2 in the same step, R1 with R2, R2 half way, a fall and a new stand in the middle of it | mirrored as C2; no bad number; the body's height without a jump (its speed from one step to the next within what `gentle` has today); a new stand begins at 0 |
| R4 | One job of the full stability report with the package, `med:s2` | every ride the same in every field as in the coordinator's run by the trial's program, so that run stands for the finished code |

**The package** the owner will be asked about: `&waterPicture=face&legPace=feet&standRise=gentle&balanceKnees=off&foamLayer=steady`.

Unit tests for the Crouch's depth, for a press after the push and for the reset between two rises. Type-check, the physics folder's suite and `PhysicalMode`. A commit of its own on `claude/face-push`.

**Don't tune anything.** If a check fails, stop and say so.
