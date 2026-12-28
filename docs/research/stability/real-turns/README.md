# A quick hand gets a quick turn (`?quickHands=on|late`)

Order 32, step 2, 28 December 2026. The owner: "Make sure the basic value like speed a capability of turning are set, I will land the dificult snaps." The study of the clips and the limits that hold our surfer back are on `claude/wall-turn`, `docs/research/stability/wall-turn/README.md` ("What a player's hands get out of the surfer"). This switch takes two of those limits off for a player who asks for it with a quick hand, and as a second value a third. It is off by default, off in online rooms, and it does nothing without a planned balance (`waterPicture=plan|face`).

## What it does

1. **The stick pushed out quickly**: for 0.8 s the balance goes for up to 50 degrees of lean (else 35 to 45), the lean asked goes twice as fast, and the plan pays twice as much for being late with it. Over the next 0.3 s it comes back to today's limits. In full up to 10 m/s through the water, not at all from 11.5: faster, the feet are at the edge of the sole before the lean is there.
2. **Compress (R2) let go quickly**: the legs come up as fast as they can (2.5 m/s) and wait neither for the stance's spring (`projectionCatch`) nor for the feet (`legPace=feet`), until they are up or Compress is pressed again.
3. **`late` only**: a lost balance counts once the body's fall has been past the feet for 0.3 s, not at once. This one doesn't ask how quick the hands are.

**How quick is quick** goes by the time the hand takes over the whole travel, smoothly: 0.30 s or slower changes nothing, to the last digit; 0.15 s or quicker gets all of it; straight between. The stick thrown over from one side to the other counts by its whole way, and it is a new move by its own pace. A key's ramp takes 0.2 s at an even pace and changes nothing; with the button of the back foot held (`backFoot=press`) any hand is quick. Nothing begins before the surfer has stood for 0.8 s, or while Snap is on.

The hand is read over the last three ticks and over the last four, and the slower counts: at 30 pictures a second the axis goes on every second tick only, and three ticks alone would read a 0.30 s hand as 0.23 s. On paper (300 smooth hands each): 0.30 s reads 6.0 whole travels a second at 60 and at 30 pictures, 0.15 s 10.7 to 11.0 at 60 and 10.0 to 11.0 at 30; the gate goes from 6.2 to 10.7. With pictures that come unevenly a 0.30 s hand can read up to 8.1, about two fifths of the way in.

Not covered: the game's own clock is meant. Where a machine runs the game slower than real time, a hand is quicker in the game than in the room.

## Where it is

`src/physics/quickHands.ts` (the gate and its memory); in `AttachedRider.ts` the pace of the lean, the legs' rise and the fall test; in `waterPicture.ts` the most lean and the plan's cost. The row "Quick moves" (Off / On / On, later fall) is in Settings > Gameplay when the address has the switch; it stands on what the address says until the player chooses, and rides from the next ride.

