# Order 7: letting go of the stick and the stance stands the surfer up (`?comeUp=quick`)

*Claude, the orchestration (Opus 5.5), 2026-12-17, 01:46 UTC. Model and effort: **Opus, high**. The design is fixed and ridden on the bench. The work is a small port in three places, an exact check against the bench, and the stability report. Branch `claude/come-up`, which starts from order 6's accepted head. Orders 1 to 6 (beside order 6, on `claude/face-push`)
stay in force except where this one says otherwise.*

**It starts when order 6 is accepted, not before.** This is the first step of the owner's "weight on the back foot" (`docs/research/movement-gaps.md`, G1, on `claude/ride-everything`). The owner asked for it on 2026-12-17 as a switch on top of the next balance. Their game doesn't change by it.

**Every other value keeps every number it has.** Without `?comeUp=quick` nothing here runs. Without a planned balance (`waterPicture=plan` or `face`) the switch does nothing: nobody has ridden it there.

## 1. Why

In the lessons the surfer comes out of the bottom turn upright, with the nose up the wave, and only then presses the back foot. Ours hangs on the rail for about a second and often falls there. The evidence is in [measured/README.md](../recorded-sea/measured/README.md), section 31. In short:

- The stick and Compress let go together, the legs come up first. The body gets half as long again while it still leans 40°. Gravity's moment grows by a third to a half, the same push of the ankles and hips turns a body with 2.2 times the moment of inertia, and the lean stays.
- So the order has to be: the lean back first, the legs after. Then the surfer is up in 0.4 to 0.6 s instead of about 1.2.

Upright (10° of lean or less) after the let-go, of 28 starts a size on four recordings of the straight, held wave, with `&foamLayer=steady&legPace=feet`:

| | nose 46° round at the let-go | 53° | 62° | 70° | all |
| --- | --- | --- | --- | --- | --- |
| the next balance (`plan`) | 15, after 1.02 s | 10, 1.27 s | 5, 1.33 s | 0 | 30 of 112 |
| the same with Compress kept held | 23, 0.77 s | 20, 0.83 s | 12, 1.02 s | 2, 0.98 s | 57 |
| with this order | 25, 0.40 s | 23, 0.40 s | 20, 0.47 s | 15, 0.63 s | 83 |
| still up 1.1 s after the let-go, of 25: next / this order | 25 / 25 | 23 / 23 | 10 / 18 | 3 / 19 | |

**What it is not for.** With the stance held every turn stays as it is: letting go of the stick alone must not change a digit. The quick way up on every let-go was ridden too, and it takes 10 to 16° off every turn (section 31).

## 2. What to build

**Place 1, the rider: is the surfer coming up?** First thing in `AttachedRider.beginStep`, before anything reads the stance. The bench's definition is the patch [measured/comeup.py](../recorded-sea/measured/comeup.py) with `COME_FROM=20 COME_UP=12 COME_PACE=4`.

```
comingUp = false;  comeTop = 0;  comeFold = 0;  comeAsked = 0;  comeBy = 'compress'            // kept over the steps; all back to this in reset and wherever the surfer isn't standing

asked = CROUCH_DEPTH · max(min(1, compress), CROUCH_SHARE · min(1, crouch))                    // m: the stance the player asks for on this step
fold  = −leg.rest                                                                              // m: how far the legs are folded

if not standing, or not the new body, or Snap is pressed:  comingUp = false; comeFold = 0; comeTop = 0; done
if asked ≥ comeTop or fold ≤ asked + 0.01:  comeTop = asked                                    // the deepest stance asked while the legs still come up from it
if |steer| > STEER_DEADBAND:  comingUp = false; comeFold = 0; done
lean = |bank.angle|

if not comingUp:
    if lean ≤ 20° or asked > comeTop − 0.05:  done                                             // a stance is let go, by 5 cm or more, in a lean
    comingUp = true;  comeFold = min(fold, comeTop);  comeBy = fromCompress ? 'compress' : 'crouch';  comeAsked = asked
else if asked > comeAsked + 0.01:  comingUp = false; comeFold = 0; done                        // a stance pressed again

comeAsked = min(comeAsked, asked)
if lean ≤ 12°:  comeFold = 0                                                                   // upright enough: the legs may come up, at `legPace`'s pace
if comeFold > 0:                                                                               // until then the stance itself is kept, as deep as the legs are folded
    comeBy = 'compress':  compress = max(compress, min(1, comeFold / CROUCH_DEPTH))
    comeBy = 'crouch':    crouch   = max(crouch,   min(1, comeFold / (CROUCH_DEPTH · CROUCH_SHARE)))
```

The stance is kept for every reader of the step, not for the legs alone: the balance's room, `stanceHeld`, the hands, the legs. A wait in the legs' rise alone was tried and did worse in the late climbs. The two fields hold the player's input for one step only, as `RideSession.step` sets them every step. Write it so that nothing outside the rider sees the changed value (the HUD, the replay, what is sent online).

**Place 2, the lean asked.** In `planingStep`, `const pace = …` (:4925 at 132d4163): four times as fast while `comingUp`.

**Place 3, the plan's way up.** In `PlannedWaterBalance.reference` (`waterPicture.ts`:856 at 132d4163): while `comingUp` and the quick gains have an answer, `share = 1` instead of the two clamps. The rider gives the controller the flag before each tick, beside `snapping`.

The switch goes the whole way as `legPace` does: the address, the session, the runner, the online pin, `main.ts`'s list, `scripts/stability-ride.ts`. A field for the bench's rows: `comingUp`, 0 or 1.

## 3. The checks

The base of all of them is `&waterPicture=plan&foamLayer=steady&standRise=gentle&balanceKnees=off&legPace=feet`, on the recorded seas of `BENCH.md`.

| | Check | It passes if |
| --- | --- | --- |
| C0 | The switch off | every row of the quick stability run is the baseline's |
| C1 | The port against the bench, every field: the climbs, `SURF="hisway:surf0.2-<deg>-1.5Lc1.5n4-60-20,…R…"` with 60, 70, 80 and 90, `LIP_HOLD=0 CLIP_REST=0.01`, on the straight, held wave of Big 4; the same with `CLIP_LEAD=0.15` and with `CLIP_LATE=0.15`; the same in Crouch (`way:medium:surf…`) | the arm `upr` on a rider patched by `legpace.py` and `comeup.py`, with the environment above, equals yours |
| C2 | Compress held, the switch on | T1, T2, C and U on Big 4 and 10 and P on Big 4, 5 and 1 are the base's in every row (the bench: 138 of 138 rides) |
| C3 | Left and right | as in order 1 |
| C4 | The player changes their mind: the stance pressed again 0.1 s after the let-go; the stick steering on to the same side, and thrown to the other side within 0.1 s, at 0.1 and 0.3 s; Compress let go to a held Crouch; the trigger eased off by a third | no more falls than with the switch off, on the same starts, but for a ride a size (the bench's numbers for the first four are in section 31) |
| C5 | Nothing breaks: Snap, the front pump, the hand, a fall, the air, a landing and the whitewater on the way up; the trigger shaking by 10 % ten times a second | no NaN, no stance kept after a fall or in the air, no leg outside today's range |
| C6 | The cost | not measurable against the base |

Unit tests: a stance held for good never starts it, however the board shakes the legs; the stance let go while standing at 15° of lean doesn't; at 25° it does, and the legs keep their fold until 12°; the stick alone let go doesn't; a stance pressed again ends it on that step; a switch to the old body or to lying down clears it; the online copy of a surfer gets the same bits.

**Then the full stability report** with the base, with the switch and without: the counts by stance and sea, and every ride that is worse with its reason in a line. Most of its drives never let a stance go while they lean, so say how many do.

**If a check fails, stop there and say so.** Don't tune anything: a number that does not pass comes back to me.

## 4. Hand back once

The answer first: what passed, what did not, the counts, and the living docs' edits with the line numbers that moved (How the Surfer Moves names `planingStep`, `beginStep` and `reference`). House rules are order 6's. Push to `claude/come-up`.
