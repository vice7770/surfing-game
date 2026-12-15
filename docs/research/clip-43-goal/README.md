# What clip 43's speed needs: the wave and the pump

*Claude Opus 5.5 (the orchestration), 2026-12-15. Clip 43 is the owner's goal for the rider (handoff rule 22). This page
answers two questions of his: what a wave needs to give that acceleration, and how the pump in the first seconds maps to
the controller. Worked out from the code and from rides already measured. Nothing new was ridden for it.*

## 1. The wave

**The speed is in the few metres of steep face beside the foam.** In the clip the foam stays right behind the tail the
whole way. The clip's face angle can't be read from the video.

Riding along a wave, about 45 to 60° off straight down, the slope has to beat a flat board's drag, about 6.25 km/h lost
each second (W5's rides):

| Slope of the face | Speed gained each second |
| --- | --- |
| 20° | −0.2 to +2.3 km/h |
| 30° | +2.6 to +6.2 km/h |
| 40° | +5.1 to +9.8 km/h |

- **The Canyon:** about 20° beside the foam and 18° at 12 m, on every sea size
  ([measured since](../canyon-pocket/TODAY.md)), and about 3° in the top metre (W5). W3's steepest wave gave about 25°.
  Single readings go higher: 33° on Practice, 41° on Big, on whole waves and not beside the foam. So riding along it gains
  about nothing. After a turn our boards sit 6 to 14 m ahead of the crest, where it is near flat.
- **Two tries at a steeper Canyon have failed:** W3 (the steepest wave this water makes) and W5 (a real wave's top drawn
  over ours).
- **The pool's Peeling tube has the pocket, by formula** (`src/wave/pool/PoolWave.ts` at c885add4; `pool-pocket.ts` and
  its output `pool-pocket.txt`). On the 1.5 m wave, for a board keeping up with the curl, half-way up the face:

| Along the crest from the curl | Slope | Speed gained each second (worked out) |
| --- | --- | --- |
| 2 m | 52° | +13 km/h |
| 4 m | 42° | +7 km/h |
| 6 m | 33° | +3 km/h |
| 8 to 10 m | 22 to 26° | under +1 km/h |

  - The curl moves at about 24 km/h over the ground: 5.5 m/s along the wave and 4 m/s toward the shore.
  - On the 1.8 m wave the pocket is shorter: +11 at 2 m, +2 at 4 m, nothing from 6 m on.
  - **This is the water alone.** Whether our surfer can get into the pocket and stay there has not been measured.

**The wave is half of it.** A surfer who can't turn back toward the foam leaves the pocket within a second or two,
however steep it is.

## 2. The pump

**What the surfer does** (`claude/video-ref-43`, the corrected read): the board goes up and down the face about once a
second. The body is tall from about the bottom through the climb, and folds at the top and on the way down. In the first
pump the rise starts at the bottom; in the second it starts on the last of the drop, and the body is tall at the bottom.

**Why it gains speed:** at the bottom the water curves the board upward and presses hard on the feet. At the top the board
is light. Standing up into the press and folding where it is light puts leg work in, and evens out the load, so the hull
drags less (`src/physics/pumping.test.ts`). A [2024 study of pumping on a half-pipe](https://arxiv.org/abs/2312.17671)
finds the same timing is the best one.

**On the controller, with today's buttons:**

| Where | Stick | R2 (Compress) | About |
| --- | --- | --- | --- |
| Just before the bottom | toward the wave | let go: stand up | 0.0 s |
| Climbing | toward the wave, easing | off: stay tall | 0.3 s |
| Just before the top | toward the beach | press: fold | 0.6 s |
| Dropping | toward the beach, easing | held: stay low | 0.8 s |
| Just before the bottom again | toward the wave | let go | 1.0 to 1.1 s |

In one line: let go of R2 just before the bottom, press it just before the top. It needs no new button, and it is not the
front pump (L3), which the owner keeps as a separate move on a straight line.

**The owner's version, to try beside it: between Crouch and Compress, with both buttons** (2026-12-15, about 17:31 UTC).
His words: "remember that there are 3 stances where and i want to maybe the pump to be beetwen crouch -> compress ->
crouch, the deeper stance gets priority so both buttons are pressed and just unpress compress and press again."

| Where | Stick | L2 (Crouch) | R2 (Compress) | About |
| --- | --- | --- | --- | --- |
| Just before the bottom | toward the wave | held | let go: rise to Crouch | 0.0 s |
| Just before the top | toward the beach | held | press: fold to Compress | 0.6 s |
| Just before the bottom again | toward the wave | held | let go | 1.0 to 1.1 s |

**His build is set up for it since 2026-12-15, 18:50 UTC** (b4a0dd21, at his word: "Yes, set it up"). `deepen=on` is out of
his address and `bothHeld=deeper` is in. So a full L2 is Crouch (19.5 cm), and both buttons together ride exactly as R2 alone.
- **At the top, press R2 just before the stick, or together with it.** The quicker turn back in Compress starts only if R2 is
  already down when the stick crosses. Pressed 0.05 s late, it doesn't start, and a second later the board points 6 to 26°
  less the new way (flat water, 10 to 13 m/s, [`press-order.ts`](press-order.ts), [its output](press-order.txt)).
- **In a tube, let go of R2 to fold all the way down** (45 cm). With both held there, the legs stay at 30 cm.

What it did in his build before that (c885add4), read in the code and checked on flat water
([`both-buttons.ts`](both-buttons.ts), [its output](both-buttons.txt)). It is one ride a speed with no wave, so it says
nothing about the speed gained:
- **With his address as it is, pulsing R2 does nothing.** `deepen=on` takes a full L2 to 45 cm of leg bend, deeper than
  Compress's 30 cm, and the deeper one wins. Without that switch Crouch is 19.5 cm and the pump works. The 45 cm fold then
  happens only under a tube's curl. Taking the switch out was his to decide, and he did (above).
- **Holding L2 turns off the quicker turn back in Compress** (`reverseDip`), because that piece asks for the crouch button to
  be up. One second after the stick is thrown over, the board has come round 8 to 23° less. Fixed by `?bothHeld=deeper`.
- **It is the steadier of the two.** In the second after R2 is let go, with the board planing at 10 to 13 m/s, the balance
  reserve falls to 0.39 to 0.43 going up to Crouch and to 0.09 to 0.19 going up to standing. The bar turns red under 0.30.
  On the wave, going up to standing, it fell to 0.21 to 0.31 (the stance table's first seed, the three waves with the board
  planing). Going up to Crouch has not been ridden on a wave yet.
- **It should be the quicker one on a wave.** On flat water the two take about the same time, 0.33 to 0.35 s and 0.35 to
  0.37 s. On the wave, standing up takes about 0.5 s, because a limit in the code holds the legs back to keep the feet
  loaded. That limit does not apply on the way to Crouch (read in the code, not timed on a wave).
- **It moves the legs a third as far:** about 10 cm, against 30 cm. So each pump should put in less work, and gain less.
  That part is worked out, not measured.
- **Clip 43's surfer rises to tall,** so this is a different movement from the clip's, by his choice.

Both pumps are in the movement score, on the same waves (`claude/move-score`, amendment 2).

**What stops it today:**
- **The turn:** the clip's board goes from pointing down to pointing up in about 0.4 s. Our path comes round about 11° in
  the first second standing tall, and about 5° in Compress. The board itself turns 17° and 10° (the last section).
- **The legs:** rising from Compress to standing takes about 0.5 s to 90 % of the way on the wave, against 0.2 to 0.4 s in
  the clips. A limit in the code holds it to 0.6 m/s so the feet stay loaded. *Corrected 2026-12-15, 17:59 UTC:* at 17:54
  this said 0.36 s, which holds on flat water only, where the balance switches that limit off. The details are in the last
  section.
- **The face:** the pump needs a steep one to move on. All of this is the old surfer's:
  - on a still 10 to 15° slope, full S-turns with the pump timed right ended 0.2 to 0.3 m/s a pump faster than the best
    steady stance, and timed half a pump wrong 0.4 to 0.5 m/s slower;
  - on the old pool wave's gentle face, pumping kept the board planing for less time than holding the steepest line
    (median 3.4 s against 4.8 s, `src/dev/Autopilot.ts`), because the S takes the board off the steep part.

## Reading: today's board at the pump's tempo

*The surfer track's coordinator (Claude Opus 5.5), 2026-12-15. Read from rides already saved. Nothing new was ridden.*

**In every stance, the board has not started to turn 0.4 s after the stick goes over.** Its own heading toward the stick,
on big waves:

| After full stick | Standing tall | Compress | Crouch, full pull | Snap |
| --- | --- | --- | --- | --- |
| 0.4 s | −0.6° | 0.2° | 0.1° | −0.5° |
| 0.6 s | 1.3° | 1.0° | 1.9° | 2.6° |
| 1.0 s | 17° | 10° | 8° | 15° |

- On Vicente's address, Compress reads −0.6°, −0.2° and 7.7°.
- **The 11° and 5° in section 2 are the path's turn after 1 s,** not the board's.
- **With the stick thrown from one side to the other** (Compress, 44 rides), the board goes on turning the old way for
  about 0.4 to 0.5 s, another 12 to 15°. It is back where it was after about 1.0 s.

**What that means for the pump** (worked out, not ridden). The clip's pump changes sides about every half second. In that
time our board has only just stopped turning the old way. So the first thing in the way is how late the turn starts, in
every stance. How far it turns and how fast the legs rise come after that.
- **Two quicker starts have been tried:** a faster lean (`entryPace`, 3.8u and 3.8v) and a throw of the hips (`hipLead`,
  3.9l). Both brought the lean or the board over sooner, and both times the board first swung further the wrong way.
- **The old surfer's S-turn gains in section 2 are for a slower rhythm:** one change of side a second, with a crouch at
  each. The clip changes sides about twice a second and folds once for each up and down. The closer test is the pump
  track in `src/physics/pumping.test.ts`: +0.29 m/s a pump timed right and −0.23 timed wrong (old surfer, still water).
- **The rise from Compress takes about 0.5 s on the wave,** against the 0.36 s of section 2's flat water (added 2026-12-15,
  17:56 UTC). This is my quick reading of the stance table's first seed: Compress let go at 1.0 s, 15 rides on 5 waves, and
  the same 90 % of the way.
  - On 12 of the 15 rides a limit in the code holds the rise to 0.59 m/s, so that the feet stay loaded.
  - The balance switches that limit off when it bends the knees a little itself. That happens on flat water. On the wave it
    happened on one wave of the five, in rides that fall within 1.7 s of the stand whether Compress is let go or not.
  - The table's own count on three seeds will settle it.

*How it was read.* The table: the stability report's 1 s turns with `fastRail` (14 to 18 pairs of rides). The heading is
summed from the board's yaw rate, which reads 1 to 2° high at 1.0 s. His address: 3.9z phase 2's 1 s turns, 22 to 26
pairs, the heading read directly. Each figure is the median of half the difference between the left and the right turn on
the same wave, so a drift common to both cancels. Rides that had already fallen are left out, so the 1.0 s row is the
rides still up. A second reader gave the same.
