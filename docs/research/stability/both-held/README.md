# Both stances held: the deeper one counts (`?bothHeld=deeper`)

*The builder (Claude Opus 5.5), surfer track, 2026-12-15. Branch `claude/both-held`, from the ride build `c885add4`.
A dev switch: off by default, pinned off online. Flat water only so far; no wave ride yet.*

The owner, 2026-12-15: "the deeper stance gets priority so both buttons are pressed and just unpress compress and press
again." He holds L2 (the crouch) and R2 (Compress) and pulses R2.

## What it changes

Some pieces of the rider run only in Compress. Today they turn off as soon as L2 is held too, although the legs are at
Compress's depth. In the owner's address that is the reverse dip, the quicker turn back when the stick is thrown over.
The others are switches that are off there: `turnDip`, `carveRelease`, `entryPace` and `hipLead`.

With the switch on, they run while Compress is at least as deep as the crouch held with it. The crouch's depth comes from
the same function the legs use (`AttachedRider.crouchShareAsked`). Snap still wins over both. No depth, control or tuning
changes.

With `deepen=on`, a full L2 is the 0.45 m tuck, deeper than Compress's 0.30 m. Compress does not count there, so the
switch does nothing for L2 and R2 fully held.

## The pass lines

Written before the final checks. Flat water, the owner's rider options, 2.5 s a ride.

| | Line | Result |
| --- | --- | --- |
| 1 | Off: every ride equals today's, frame for frame (the recorded digests pass untouched) | Pass. The recorded digests pass untouched. Also compared with the base commit's rider file, in a scratch test not kept here: 240 of 240 rides identical (6 ways of holding L2 and R2, the 4 drives, 5 speeds, with and without `deepen=on`) |
| 2 | On, without `deepen=on`: L2 and R2 held equals R2 alone, frame for frame: straight, one turn, the stick thrown over both ways; 9, 10, 11, 12 and 13 m/s | Pass, 20 of 20 rides |
| 3 | On: R2 alone and L2 alone each equal the same ride with the switch off, frame for frame | Pass, 40 of 40 rides |
| 4 | On, the pump (L2 held, R2 let go and pressed again): the legs are asked 0.30 m with both held and 0.195 m with L2 alone, at every step; the reverse dip can start on the step R2 is pressed again | Pass. The stance asked is 0.30 or 0.195 m at every step, and the dip starts on the step R2 is pressed again, both ways. While the dip runs the legs are asked deeper than 0.30 m, down to 0.375 m, as with R2 alone |
| 5 | On, with `deepen=on` and a full L2: the ride equals the switch off, frame for frame | Pass, 20 of 20 rides |

## What to know when riding it

- The owner's address has `deepen=on`. With it, R2 pressed on top of a full L2 is 0.45 m deep, not 0.30 m, and this switch
  changes nothing. The pump he describes needs `deepen=on` taken out.
- R2 is read by its travel. With L2 full, Compress counts from 65 % of R2's travel. With R2 alone it counts from any travel,
  as today.
- Without `deepen=on`, L2 alone folds to 0.45 m under a tube's curl. With R2 held too the legs stay at 0.30 m, because
  Compress fades the tuck (`manualCrouchShare`), as today. So the full fold in a tube needs R2 let go.
- `turnDip` and `reverseDip=up-pace` let Compress go for 0.25 s. With L2 held the legs then rise to the crouch, not to tall.
- `carveRelease` reads the stance before the step's water, so as a tube's curl first touches or leaves the rider, it uses the
  crouch depth of one substep earlier. It is off in the owner's address.

## The test run

At 18:48 UTC on 2026-12-15, 621 of the 631 tests that name the rider's switches or the files touched had passed and none had
failed. The last ten, in `src/wave/SurfZoneSimulation.test.ts`, were still running. The orchestration compared that test's
bundle from this branch and from the base commit: the program is byte for byte the same and has no rider code in it, so
this change can't move those ten. `bothHeld.test.ts` was run again as committed: 10 of 10.

## How to repeat it

`npx vitest run bothHeld reverseDip PhysicalMode --reporter=dot`, from the root.
