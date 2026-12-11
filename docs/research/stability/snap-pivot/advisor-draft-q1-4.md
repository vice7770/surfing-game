# Draft of answers 1-4, written 2026-12-11 19:42 UTC, BEFORE opening the round's brief

(Advisor's scratch note. The final read is ../advisor-read.md.)

## Q1 The yaw
- Board + legs + water share 2.0-2.4 kg m2 (game); trunk+arms 0.7 (arms down) to 2.3 (arms wide), my sum from de Leva 1996; game 1.97.
- 90 deg in 0.5 s, bang-bang: +-55 N m on board+legs, peak 360 deg/s; whole rider 4.2-4.5: +-105-113 N m.
- Sources:
  a. legs' twist against trunk+arms: <=100 N m (game: McNabb 2024 50 N m a leg). Exchange only. Board's share of a twist = Iu/(Iu+Il): 0.24 arms down, 0.47 game, 0.51 arms wide. 100 deg of unwinding -> 24 / 47 / 51 deg of board. Reaction: trunk goes the other way; ends when the twist hits its range.
  b. the feet's couple / rear foot push: same muscles as (a) seen at the feet: +-159 N a foot over 0.63 m for 100 N m. Rear leg extension can push the tail with the reaction LINEAR on the body (toward the inside) if the water holds the tail: then it is the water's force.
  c. arms: one arm 3.6 kg; spread, about the body's axis 0.98 kg m2; thrown at 5-10 rad/s = 5-10 kg m2/s, the same order as the board+legs need at the mean rate (2.2 x 3.14 = 6.9).
  d. the bottom turn's rotation is the WRONG way for a top turn (it turns up the face). No free angular momentum from it.
  e. water on the fins: stiff below stall. Game law: 2,570 N/rad side force at 9.4 m/s (0.05 g a degree); real fully wetted fin 1.5x that slope (Brandner & Walker 0.05 per deg with the hull as end plate against the game's 0.034). About the weight: restoring with the weight ahead of the fins' centroid (0.217 m from the tail), zero at it, OPENING behind it. Sketch: -1,021 N m/rad at stance middle, -87 at 0.25 m (today's Snap pressure centre), +169 at 0.15 m, +425 at 0.05 m, all at 9.4 m/s. Past stall: -229 (stance middle, 16 deg) to -678 (90 deg); with the weight at 0.15 m: +30 to +108.
  f. hull: flat bottom in the game makes no side force flat; real tail rail and bottom plough (the fan): 54-91 kg/s at 8-13 m/s = 0.4-1.2 kN (my 11-05 ruling), acting at the last 0.15-0.7 m.
  g. gravity: no yaw on the board by itself; it turns the PATH: g sin(face)/V.
  h. wave's flow: lip water moving shoreward hits the tail/bottom that sticks up: pushes it down the face. Unmeasured.
- Verdict: net angular momentum is external (the water, through the tail). The internal twist starts it and steers the trunk. What makes the water turn the board instead of resisting: (1) fins saturate (stall, air) (2) weight goes to and behind the fins' centroid, so the arm is zero or reversed (3) nose out, short wetted length (4) on the lip, fins part out.
- Game's own record: old rider round 2 (AttachedRider.ts:1064-1071): c of m 0.15 m behind the back foot -> pivot ~200 deg/s, path 30 deg/s, heading 60-70 deg off path, fins 45-85 deg, speed to 0.2 m/s, weathervaned back 100 deg, fell. Same thing.

## Q2 Fins and tail
- Stall: wetted fin: lift curve breaks 12-14 deg, bulk separation 20 deg, rounded peak, NO hysteresis (Brandner & Walker 2004, tunnel, no free surface). CFD: separation above ~20 deg (Falk 2019). So a wetted fin never lets go: force keeps rising as a plate.
- Air: surface-piercing foils AR 1-1.5: ventilate spontaneously past 15-27 deg, lift "suddenly dropping", bistable below 15 deg (Harwood 2016; TU Delft 2025). Fr_h tested to 2.5-3.5; a fin 0.115 m deep at 7-9 m/s is at 6.6-8.5. Surfboard fins are capped by the hull: air must come from the tail edge or the rail. Not measured for surfboards.
- Tail: both kinds exist. Clip 41: tail in the water (spray throughout). Through-the-lip snaps: fins in air.
- Pivot: near the loaded, wetted part (rear foot/fins); nose dry and light swings the long arc; as the tail slides the centre moves toward the front foot.
- Regrip at the new heading: fins grip when slip < ~15 deg (less if ventilated). Slip falls because the PATH swings to the heading, not the heading to the path: needs (a) the slide's own force (L/D < 1 past 30 deg), (b) gravity on the face, (c) less old speed. Rider moves the weight forward: restores the weathervane arm (coaching: recentre; windsurf: weight on the mast foot, pull the back foot back).
- Speed: path turn by sliding = (L/D) x ln(V0/V). Game law L/D: 1.2 at 25 deg, 0.9 at 30, 0.54 at 45, 0.31 at 60, 0 at 90. Sketch, flat, 0.4 s slide: 45 deg slip at 9.4 m/s: 9.4->6.5, path +12; 90: ->5.0, path +4.5; let go: back to +10 / -10 deg. On a 50 deg face from 6 m/s, 45 deg slip: regrips at -87 deg (a quarter turn that sticks), 3.9 m/s then 8.4 by 1.5 s. On 17 deg: -46 deg at regrip, 3.6 m/s.

## Q3 The rider
- Load: side force at feet. Game law at 9.4 m/s: 0.75 g by 16 deg, 0.65-0.76 to 30 deg, 1.25 at 45, 2.3 at 90. x0.55 at 7 m/s, x0.28 at 5. Measured real snap: 1.77 g peak, 9.13 m/s approach (Catapult patent).
- So c of m line from the loaded foot leans atan(side/load): 37-51 deg at 9.4 (30-45 deg slip), 23-35 at 7, 12-19 at 5. Flat board: shear through the wax: FOOT_FRICTION 0.9 -> 42 deg cap -> foot slip above 0.9 g.
- Where: hips toward the tail mid-swing, toward the trailing (inside) rail at 90 deg: "behind and below the rear foot". Offset = h tan(lean): 0.55 m x tan 35 = 0.39 m.
- When: BEFORE and WITH the swing: force arrives 0.1-0.2 s after the slip. Not a tip about the feet (game: g d/h2 = 2.76 rad/s2: 7 deg in 0.3 s). The feet go out from under: board is 2.5 kg; legs shoot it ahead and swing the tail out; hips drop (gravity, 0.2 s for 0.2 m). Lean and yaw are one motion.
- Trunk: upright, wound into the turn before; counter-moves little because the water takes the yaw. Arms wide: x3.3 yaw inertia (0.7 -> 2.3), so a given twist turns the board twice as far; also roll/pitch balance pole.
- Balance must know: slip is wanted; the felt vertical will swing 25-50 deg toward tail/inside within 0.15 s; fore-aft weight now steers yaw (back opens, forward closes); the support is moved on purpose; the end: force collapses at regrip or stall -> come back over the board (clip 41 fell backward off the tail 0.4-0.6 s after: board vertical on its tail = stalled).

## Q4 Place
- Top third / lip of a steep section, after a shallow bottom turn (30-60 deg: Boardcave; 60-80: Rapture).
- What the place gives: (1) slope 45-60 deg: path turn g sin/V = 66-81 deg/s at 6 m/s, repay 6.9-8.5 m/s2; game 17 deg: 27 deg/s, 2.9 m/s2. (2) speed through water lower at top: 9 -> 7.2 (1.5 m up) -> 6.5 (2 m). Force ~V2. (3) light on the convex lip. (4) fins part out / aerated: half out = 40 % less load (sketch). (5) lip water moving shoreward.
- Flat water 9 m/s, 90 deg in 0.5 s: path can't follow (2.9 g, 71 deg). As a slide: 1.3-2.3 g on game fins; path +4-12 deg; board swings back or stops. Not a turn. Possible only as a brake.
