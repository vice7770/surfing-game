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
| 1 | Off: every ride equals today's, frame for frame (the recorded digests pass untouched) | pending |
| 2 | On, without `deepen=on`: L2 and R2 held equals R2 alone, frame for frame: straight, one turn, the stick thrown over both ways; 9, 10, 11, 12 and 13 m/s | pending |
| 3 | On: R2 alone and L2 alone each equal the same ride with the switch off, frame for frame | pending |
| 4 | On, the pump (L2 held, R2 let go and pressed again): the legs are asked 0.30 m with both held and 0.195 m with L2 alone, at every step; the reverse dip can start on the step R2 is pressed again | pending |
| 5 | On, with `deepen=on` and a full L2: the ride equals the switch off, frame for frame | pending |

## How to repeat it

`npx vitest run bothHeld reverseDip PhysicalMode --reporter=dot`, from the root.
