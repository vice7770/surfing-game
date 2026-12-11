# Water-physics advisor (Fable 5.2), 2026-12-11

**Round 3.9s, phase 0: the advisor's read on a real snap.** Written 2026-12-11, 20:14 to 20:22 UTC.

This is a read and an opinion. Nothing was built, no game was run and no file in the repository was changed. The code was read on `claude/snap-pivot` at fcbd000c.

**The order I worked in.** Answers 1 to 4 were drafted before I opened the round's brief; the draft is `<scratch>/39s/advisor/draft-q1-4.md` (19:42 to 19:50 UTC). I then read the brief's §3 to §5, and also its §6 (the lines), which my instructions had not named. Anything I added to answers 1 to 4 after that is marked "(added after the brief)".

## The read in short

1. **The yaw is cheap.** A quarter turn in half a second asks about ±55 N·m of the board and legs, inside the legs' 100 N·m. A snap's quarter turn is roughly half *path* (the whole rider's course coming round, paid for by the water and by gravity on the face) and half *slip* (the board turned ahead of its course, paid for inside the body by unwinding a wound trunk). No measurement of this split exists; it is my inference.
2. **The slip is what costs.** A board turned across its course is a brake. By the game's own fin law the force across the board is 0.4 g at 30° of slip and 0.7 g at 45° at 7 m/s, and 0.8 g and 1.25 g at 9.4 m/s. The rider must be leaning by that much within about 0.15 s of the slip.
3. **A snap sticks only where the course can come round to the nose.** That takes gravity along a steep face (7 to 8.5 m/s² on 45 to 60°, against 2.9 on the game's 17°) and a low speed through the water. On flat water the nose swings out and comes most of the way back.
4. **So on flat water at 9 m/s through the water, a quarter pivot in half a second cannot be ridden away,** in the game or in the sea. I expect the registered pace line to fail there with the verdict "not without falls". A bounded drift of 30 to 45°, thrown at up to about 7 m/s through the water, looks rideable, and on a face it keeps part of its turn.
5. **The game's largest gap is on the rider's side:** nothing in the body or the balance is made to ride a slide. The second is the wave's: the face is too gentle for the course to come round. The third is the fins': they never let go.

## How to read the numbers

Each number carries one of these labels.

| Label | Meaning |
| --- | --- |
| measured | A published measurement, or a row the game's own probes recorded |
| game | A constant or behaviour read in the code |
| computed | My arithmetic from sourced or game numbers |
| sketch | My own planar model using the game's fin law. It is not the game: it has no roll, no balance and no rider who can fall |
| inferred | My reasoning, with no measurement behind it |

Conventions:
- **Heading** is where the nose points. **Path** (or course) is where the rider-and-board is going through the water. **Slip** is heading minus path.
- **Stations** along the board are in metres from the tail.
- **Speeds** are through the water unless I write "over the ground".
- **Forces** across the board are given as a share of the rider-and-board's weight (75.5 kg, 741 N) and written "g".
- **Yaw moments** are about the vertical through the named point, positive in the turn's direction.

The geometry the answers lean on (game):
- the feet stand 0.30 m and 0.93 m from the tail, so the stance's middle is at 0.615 m (`src/physics/riderPosture.ts`:62–65);
- the support's back edge is 0.24 m from the tail (`riderPosture.ts`:99);
- the side fins are 0.28 m from the tail and the centre fin 0.09 m, so the three fins' centroid is at 0.217 m (`src/physics/finForces.ts`, `THRUSTER`).

## 1. The yaw

### 1.1 What a quarter turn in half a second asks

| Case | Yaw inertia | Torque, half the time one way and half the other | Peak rate | Label |
| --- | --- | --- | --- | --- |
| The board, the legs and the water's share turn; the trunk does not | 2.0–2.4 kg·m² (3.9r) | ±50 to ±60 N·m | 360°/s | computed |
| The whole rider turns with the board | 4.2–4.5 kg·m² (the rider's 3.2 at Compress's depth, `src/physics/humanBalance.ts`:72, plus the board and the water's share) | ±105 to ±113 N·m | 360°/s | computed |

The angular impulse is 13.8 N·m·s each way on the board and legs. The stop is half of the move.

The legs' twist is bounded at 100 N·m over ±0.87 rad (`src/physics/AttachedRider.ts`:734–735). The torque is therefore available. Two other things are short: something for the legs to push against, and a water that does not undo the turn.

### 1.2 The sources, one by one

| Source | How big | Where the reaction goes | Label |
| --- | --- | --- | --- |
| **The legs twisting the board against the trunk** (the stance couple) | Up to 100 N·m. With the tail free it runs out of range fast: from fully wound one way to fully wound the other (100° of relative turn) takes 0.19 s. The board gets 47° of it with the game's inertias (1.97 kg·m² above, 2.2 below), 24° with the arms at the sides (0.70 above) and 51° with the arms wide and level (2.30 above) | Into the trunk and arms, which turn the other way (53° for the board's 47°). Net angular momentum is zero | computed, from the game's constants and de Leva 1996 |
| **The wind-up's stored turn** (the trunk and arms already turning the snap's way when the tail lets go) | An upper body of 2.0–2.3 kg·m² turning at 3–5 rad/s carries 6 to 11.5 kg·m²/s. The board and legs need 6.9 at the quarter turn's mean rate and 13.8 at its peak | It was taken from the water earlier, through fins that still gripped. Winding the trunk 50° in 0.3 s pushes back on the board with about 75 N·m | computed and inferred |
| **An arm thrown round** | One arm is 3.6 kg. Two arms level add 1.6 kg·m² to the upper body. Thrown at 5–10 rad/s, one arm carries 2.5 to 5 kg·m²/s | Into the trunk at once. It reaches the board only through the legs' twist | computed |
| **The rear leg as a strut** | It carries the water's force on the sliding tail to the body: 150 to 510 N for 16 to 45° of slip at 5 to 7 m/s | Linear, into the rider's centre of mass, toward the inside of the turn. It makes almost no yaw of its own, because the rear foot (0.30 m) stands almost over the fins (0.217 m) | sketch and inferred |
| **The water on the fins** | It is a spring on the slip, and its sign depends on where the rider's weight is (1.4 below). With the weight at the stance's middle it resists with about 1,000 N·m per radian at 9.4 m/s | The water | sketch |
| **The water on the tail's bottom and outside rail** (the fan) | 0.4 to 1.2 kN at 8 to 13 m/s, from the fan's mass flow. This is my estimate of 2026-11-05 and has not been measured. In the game a flat board makes none of it: the bottom's pressure acts only along its normal (`src/physics/hullForces.ts`) | The water. The spray is the reaction mass | inferred |
| **Gravity** | No yaw on the board. It turns the *path*: g·sin(slope)/V | None needed | computed |
| **The wave's flow** | It changes the speed and direction of the water past the fins. That sets the slip and the size of every water force. It is not a moment by itself | The water | inferred |

One point on the bottom turn: it turns the rider *up* the face, the opposite way to the snap. It leaves no free turn to spend. The wind-up has to be made on the way up.

### 1.3 Internal or external

Both, for different halves of the turn (inferred).

- **The slip is internal.** The board turning ahead of the course is the legs unwinding a trunk that was wound on the way up. One release gives 24 to 47° within the game's own bounds. That is the size of a snap's slip.
- **The path is external.** The whole rider's course coming round is the water's side force and gravity along the face. The board follows its course through the fins' ordinary grip. That needs about 7 to 8 kg·m²/s for the whole rider at 100°/s, and the water supplies it without anyone pushing.
- **The water is the ratchet's pawl.** The fins grip while the trunk winds, so the board holds. They stop resisting while the board is thrown. They grip again while the trunk recentres.

My earlier ruling (2026-11-05) said a real snap turns at "about 300°/s with the fins slipping 20–30°". I should qualify it. The 300°/s is a peak from one instrumented ride's cutback; the same ride's snap peaked "over 200 degrees/second" (US 9697743). Published averages for the turn off the top are 126 to 183°/s. The 20 to 30° of slip was my inference and is still unmeasured.

### 1.4 What makes the water turn the board instead of resisting

The fins sit behind the rider's weight, so the board is a weathervane. The rider's mass reacts the fins' side force. If his mass is ahead of the fins, the force has an arm and swings the tail back in line. If his mass is over the fins, the force goes straight up the rear leg and makes no yaw. If his mass is behind them, the same force swings the tail further out.

The fins' yaw moment about the weight's station, three fins, by the game's fin law (sketch; N·m, positive opens the slide):

| Weight's station, from the tail | 5° slip | 10° | 16° | 30° | 45° | 90° |
| --- | --- | --- | --- | --- | --- | --- |
| 0.615 m (the stance's middle), 9.4 m/s | −89 | −175 | −229 | −228 | −373 | −678 |
| 0.615 m, 6 m/s | −36 | −71 | −93 | −93 | −152 | −276 |
| 0.25 m, 9.4 m/s | −8 | −15 | −26 | −23 | −36 | −61 |
| 0.217 m (the fins' centroid) | about 0 | | | | | |
| 0.15 m, 9.4 m/s | +15 | +28 | +30 | +32 | +56 | +108 |
| 0.05 m, 9.4 m/s | +37 | +72 | +86 | +88 | +148 | +277 |

The same as a spring at small slip (sketch):

| Weight's station | 9.4 m/s | 6 m/s | What it does |
| --- | --- | --- | --- |
| 0.615 m | −1,021 N·m/rad | −416 | Holds the heading on the path. 55 N·m buys 3° of slip |
| 0.25 m | −87 | −35 | Nearly free |
| 0.15 m | +169 | +69 | Runs away: the slip grows 2.7 times every 0.11 to 0.25 s |
| 0.05 m | +425 | +173 | Runs away faster: every 0.07 to 0.16 s |

So four things let the water stop resisting, in order of size (inferred):
1. **The weight goes to the fins.** This is the "80 to 90 % on the back foot" of the coaching pages. It is the switch.
2. **The fins saturate.** Past about 16° their force stops growing with slip, so the spring goes slack.
3. **The fins take air or leave the water** at the lip. This is the only real "release" (answer 2).
4. **The nose is light and dry,** so nothing ahead of the feet resists.

In a held slide, fore-and-aft weight is the yaw control. At 30° of slip the force across the board is 310 N at 7 m/s and 560 N at 9.4 m/s, so each 0.1 m of weight is 31 to 56 N·m on the whole rider: 17 to 34° of heading in 0.3 s (sketch). Weight back opens the slide. Weight forward closes it.

### 1.5 Checks against the game's own rows

- **A twist pulse.** My sketch gives +17.4, +14.7 and +12.7° for a 100 N·m twist of 0.2 s with the weight at 0.25 m, at 7.0, 9.4 and 11.4 m/s. 3.9r's `tw100@0.3/0.2` rows measured +18.0, +14.9 and +10.8° at +0.5 s, then a swing back of 32 to 46° (`docs/research/stability/fast-snap/out/x-pace.md`). The sketch's fin law and inertias are close to the game's.
- **Round 2 of the snap stance** (2026-11-03, the note at `AttachedRider.ts`:1065–1070) is the runaway of the table above, measured in the game: with the centre of mass 0.15 m behind the back foot the board pivoted at about 200°/s while the path turned at about 30°/s, the fins reached 45 to 85°, the speed fell to 0.2 m/s and the rider fell. Nobody pushed that board. The owner's words for it were "the board moves by itself ... the rider falls after".
- **Today's Snap makes no yaw** (3.9r: the water's sum −2 to +9 N·m, the rider's −8 to +4). That fits a weight that sits just ahead of the fins: the water neither resists much nor helps, and nothing winds the body beforehand.

## 2. The fins and the tail

### 2.1 Do the fins stall or take air?

- **A fully wetted fin does not let go.** Brandner & Walker (2004) put a real surfboard fin in a water tunnel: the lift curve breaks at 12 to 14°, the flow separates in bulk at 20°, "the lift curve peak is well rounded", and there are "essentially no effects of hysteresis" (measured, −6° to 26°, no free surface). Past stall a wetted fin is a plate, and its force keeps climbing with slip.
- **Air is what lets go.** Surface-piercing foils ventilate on their own as the angle rises. The lift "closely follows the pre-ventilation curve before suddenly dropping", and the wetted and ventilated states can both exist below about 15°, so the fin stays let go until the angle comes well down (Aguiar Ferreira et al. 2025, measured; Harwood, Young & Ceccio 2016, abstract only).
- **Thin evidence.** Those foils pierce the surface, and a surfboard's fins hang under the hull. The tested depth Froude numbers reach 2.5; a fin 0.115 m deep at 7 to 9 m/s is at 6.6 to 8.5. Nobody has measured ventilation on a ridden surfboard. Air must reach the fins round the tail's edge or the rail, or the fins must come out through the lip.

In the game the fins never let go. The force across the board from the three fins together (sketch of `finForces.ts`: stall blend at 18°, `POST_STALL_LIFT` 0.35, `POST_STALL_DRAG` 1.3, lines 37–48):

| Slip | 5° | 10° | 16° | 20° | 25° | 30° | 45° | 60° | 90° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9.4 m/s | 0.30 g | 0.59 | 0.75 | 0.69 | 0.65 | 0.76 | 1.25 | 1.75 | 2.28 |
| 7.0 m/s | 0.17 g | 0.33 | 0.42 | 0.38 | 0.36 | 0.42 | 0.69 | 0.97 | 1.27 |
| 5.0 m/s | 0.09 g | 0.17 | 0.21 | 0.19 | 0.18 | 0.21 | 0.35 | 0.50 | 0.65 |

The dip after stall is 13 %, and by 30° the force is back above its attached peak. "Past the fins' stall" in the game is not a release. It is a brake that grows.

### 2.2 Does the tail leave the water?

Both kinds exist. In clip 41 the spray runs from the tail through the whole swing, so the tail is in the water and sliding. In a snap "through the lip" the fins come out. The tail does not need to leave the water: its bottom and outside rail plough, and the fan is that water.

### 2.3 Where is the pivot?

Near the rear foot and the fins, which carry the load and stay wet. The dry, light nose swings the long arc (inferred, and what the footage shows). As the tail slides further the centre moves toward the front foot.

### 2.4 What makes the tail grip again at the new heading?

The fins grip when the slip falls under about 15°. The slip can fall in two ways:
- **the path comes round to the nose.** The snap sticks;
- **the nose swings back to the path.** The snap is lost, and this is what the weathervane does as soon as the weight is forward again.

So the weight forward and centred is what restores the grip (Rapture: weight back to centre to re-engage; windsurfers recover a spun-out fin by loading the mast foot and "pulling the back foot back"). But only the path coming round keeps the turn. Two things bring it round:
- the slide's own force across the path: 23 to 34°/s at 7 m/s (computed from the table above), a quarter to a third of what a carve at the lean's 50° cap turns at that speed;
- gravity along the face: g·sin(slope)/V.

| Face slope | Gravity along the face | Path turn at 6 m/s | At 4 m/s | Label |
| --- | --- | --- | --- | --- |
| 17° (the game's, once breaking) | 2.9 m/s² | 27°/s | 41°/s | computed |
| 35° | 5.6 | 54 | 81 | computed |
| 45° | 6.9 | 66 | 99 | computed |
| 50° | 7.5 | 72 | 108 | computed |
| 60° | 8.5 | 81 | 122 | computed |

### 2.5 What happens to the speed?

A slide is a brake. The path it turns is (lift over drag) × ln(V before / V after), and the game's fins past stall have a lift over drag of 0.9 at 30°, 0.54 at 45°, 0.31 at 60° and none at 90° (computed).

A slide brought on over 0.15 s, held for 0.25 s, then let go with the weight back at the stance's middle (sketch). The angles are the nose's turn from where it pointed at the start.

| Where | Speed in | Slip held | Nose at release | Path at release | Lean needed | Nose when the fins grip again | Nose at 1.5 s | Speed at 1.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Flat water | 9.4 m/s | 45° | 57° | 12° | 52° (1.28 g) | 25° | 10° | 5.3 m/s |
| Flat water | 9.4 | 90° | 94° | 4° | 62° (1.91 g) | 15° | −10° | 3.6 |
| Flat water | 7.0 | 30° | 39° | 9° | 26° (0.50 g) | 22° | 9° | 5.0 |
| Flat water | 7.0 | 45° | 54° | 9° | 37° (0.76 g) | 23° | 9° | 4.4 |
| Flat water | 7.0 | 90° | 94° | 4° | 49° (1.17 g) | 14° | −26° | 3.1 |
| Flat water | 5.0 | 45° | 52° | 7° | 22° (0.41 g) | 20° | 5° | 3.5 |
| 17° face, along the crest line | 7.0 | 45° | 65° | 20° | 39° (0.80 g) | 41° | 45° | 6.1 |
| 17° face, going up at 40° | 6.0 | 45° | 64° | 19° | 29° (0.56 g) | 46° | 60° | 3.7 |
| 35° face, going up at 40° | 6.0 | 45° | 77° | 32° | 31° (0.61 g) | 72° | 98° | 6.3 |
| 50° face, going up at 40° | 6.0 | 45° | 86° | 41° | 37° (0.74 g) | **87°** | 107° | 8.4 |
| 50° face, going up at 40° | 8.0 | 45° | 80° | 35° | 52° (1.29 g) | 71° | 99° | 8.3 |
| 50° face, fins half out | 6.0 | 45° | 81° | 36° | 23° (0.42 g) | 87° | 107° | 8.3 |

What the rows say:
- **On flat water** the nose swings 39 to 57° and is back at 22 to 25° when the fins grip, and at about 10° a second later. The slide kept about 10° of turn and cost 2 to 4 m/s. Held at 90°, the swing back overshoots and the board ends up pointing the other way at about 3 m/s.
- **On a 50° face at 6 m/s** the nose is at 86° at the release and at 87° when the fins grip. The quarter turn sticks, and gravity pays the speed back: 8.4 m/s at 1.5 s.
- **On the game's 17° face** about two thirds of the swing sticks (64 to 65° at the release, 41 to 46° at the grip).
- **Fins half out of the water** bring the lean needed from 37° to 23°.

On a face the nose goes on turning after the grip because gravity keeps turning the path toward the fall line.

The face rows treat the water as still on a tilted plane. They leave out the water's own flow up the face.

## 3. The rider

### 3.1 Where the centre of mass is against the feet

In a slide the water pushes the feet toward the inside of the turn and back along the old course. The centre of mass has to sit on the line of that force. So it is *behind the board along the old course*: toward the tail early in the swing, and toward the inside rail by the quarter turn. That is clip 41's "hips behind and below the rear foot". The trunk can stay upright. What leans is the line from the rear foot to the hips, and the rear leg lies along it as a strut.

The lean of that line is atan(force across the board / load). By the game's fin law (computed from the table in 2.1):

| Slip | 5 m/s | 7 m/s | 9.4 m/s |
| --- | --- | --- | --- |
| 16° (the fins' attached peak) | 12° | 23° | 37° |
| 30° | 12° | 23° | 37° |
| 45° | 19° | 35° | 51° |
| 90° | 33° | 52° | 66° |

Two bounds from the game:
- the feet's grip on the deck is `FOOT_FRICTION` 0.9 (`AttachedRider.ts`:31). On a flat deck the feet hold up to 0.9 g across, a lean of 42°. Past that the board must bank into the turn or the feet slide;
- one instrumented real snap read a peak of 1.77 g (US 9697743; one ride, axis not stated; measured).

### 3.2 When the lean is made: with the swing, by moving the feet

- **Not before.** A lean with no side force under it is a fall to the inside. Before the tail lets go, what the rider does is along the board: he winds the trunk and moves his weight back.
- **Not after.** The force arrives with the slip. The body has about 0.1 to 0.2 s.
- **Tipping over planted feet is too slow.** The game's own bound is g·d/h² = 2.76 rad/s² (the note at `AttachedRider.ts`:778), which is 7° in 0.3 s. A lean of 45° in 0.2 to 0.3 s would need 17 to 39 rad/s² (computed).
- **The fast way is to move the support.** As the board pivots, the rear foot goes out from under the hips: 0.31 m sideways for 30° of pivot and 0.45 m for 45° (stance 0.63 m). With 85 % of the load on the rear foot, that leans the support-to-hips line by 22° and 29° while the body has not moved at all (computed, with the game's centre-of-mass height of 0.68 m).

So the lean and the yaw are one motion. At about 6 to 7 m/s the lean the pivot makes by itself is close to the lean the slide's force needs: 22° made against 23° needed at 30° of slip and 7 m/s, and 29° against 35° at 45°. Slower than that, the pivot over-leans him and he must stay over the front foot. Faster, he must also throw the hips inside: 37 to 51° at 9.4 m/s (computed and inferred).

### 3.3 The trunk and the arms

- **The trunk** is wound toward the turn on the way up, then stays nearly still in the world while the legs bring the board round under it. The head and shoulders lead; in clip 41's read "the board follows under them". Elite surfers have the range for it: 64° of thoracic rotation against 41° in matched controls (Furness et al. 2016, abstract; measured).
- **Arms wide at the wind-up** put more inertia above the hips. The same unwinding then turns the board further (51° against 24° per full release) and the trunk less.
- **Arms wide at the exit** use the same inertia to stop the board's swing as the fins grip. They are also a pole for the roll.
- **In the game** (added after the brief) the arms are already a rotor the balance uses, worth 0.85 to 0.87 kg·m² in yaw (`humanBalance.ts`:73; `AttachedRider.ts`:736 and :6972). But at Compress's depth, where Snap rides, the stance gives them no room (`stanceRoom`, `humanBalance.ts`:158–165). They are not used as a wind-up or as a stop.

### 3.4 What the balance has to "know"

1. **The slip is wanted.** Today slip and yaw rate are costs (How the Surfer Moves v96: slip weighed at 0.02 rad, yaw rate at 0.2 rad/s). The balance works to remove the slide while the move makes it.
2. **The force that is coming.** The side force for the slip asked and the speed, from the fin law, before it arrives. The senses are 0.1 s late and the force arrives in about 0.15 s.
3. **The felt vertical will swing** 25 to 50° toward the tail and the inside rail, and back, inside half a second, on purpose.
4. **The support moves on purpose.** The feet go out from under the body. The capture point leaving the feet is the move and not a fall, as long as the force line follows it.
5. **Fore-and-aft weight now steers.** 0.1 m of it is 17 to 34° of heading in 0.3 s (1.4). Its fore-and-aft corrections are no longer free.
6. **The exit.** The force falls as the slip closes and as the speed drops. A body still leaning back when it goes falls off the tail. Clip 41 ends that way: upright at 17.6 s, then tipping backward off the tail with the board standing on end.

## 4. The place on the wave

### 4.1 Where a snap is thrown

In the top third of the face or at the lip, on a steep section, "just as the lip curls", off a shallow bottom turn: 30 to 60° to the crest line in Boardcave's page, 60 to 80° in Rapture's. A steeper approach becomes a re-entry (coaching, not measurement).

### 4.2 What the water there gives

1. **Slope.** Gravity along a 45 to 60° face is 6.9 to 8.5 m/s². It turns the path at 66 to 81°/s at 6 m/s and faster as the slide slows the board (2.4), and then pays the speed back.
2. **A low speed through the water** (added after the brief; inferred). The published speeds are from GPS, so they are over the ground: 6.7 ± 0.1 m/s in the turn off the top (Forsyth et al. 2024), 5.7 to 7.4 m/s (Shormann & in het Panhuis 2020), and 9.13 m/s before one snap (US 9697743). The wave itself advances at 4 to 6 m/s for 1.5 to 2.5 m surf (√(g·depth), computed), and at a breaking crest the surface water moves with the wave. So at the top the board's speed through the water is about its speed relative to the wave: 4 to 5.5 m/s for 6.7 m/s over the ground. Nobody has measured it. Every water force goes with the square of it: at 5 m/s the forces are 0.28 of their 9.4 m/s values.
3. **Air.** The fins come part out through the lip, and the lip and the foam are aerated. Half-immersed fins bring the lean needed for a 45° slide at 6 m/s from 37° to 23° (sketch).
4. **A light board.** Over the convex top the nose and the tail ride higher and less of the board is wet (inferred).
5. **The lip's own water** moves shoreward and pushes on a tail that is across it (inferred, unmeasured).

### 4.3 Does the game's water have it?

| What | In the game | Label |
| --- | --- | --- |
| Slope | No. One height per grid point: the face holds near 17° once breaking | game |
| Speed through the water at the top | Partly. The fins see the board's velocity minus the water's flow (`src/physics/BoardBody.ts`:1068–1071), and the ride analyzer already records both speeds (`src/wave/SurfZoneRunner.ts`:1049–1054). The solver is depth-averaged, so its crest water should move slower than a real crest's surface. I did not measure it | game and inferred |
| Air in the water | The aeration field exists and the hull uses it (`BoardBody.ts`:2492). The fins do not: `finForces.ts`:107 uses the full density | game |
| Fins out of the water | Yes, from one sample at mid-fin (`BoardBody.ts`:1053–1061) | game |
| Time before the crest | Short. 107 of 114 `top` snaps reach the crest inside a second, before the board comes round, and 110 fall | measured (3.9r) |

### 4.4 A quarter turn in half a second on flat water at 9 m/s

Not without a fall, in the game or in the sea. There are only two ways it can go.

- **The path follows the nose.** 90° of path in 0.5 s at 9 m/s is 28 m/s², or 2.9 g: a lean of 71° (computed).
- **The path does not follow.** Then the board is across its course. The game's fins give 1.25 g at 45° of slip and 2.3 g at 90° (at 9.4 m/s). A real wetted fin at 90° is a plate and gives about the same (2.1 g at a drag coefficient of 1.2; computed), and the tail's rail and bottom add to it. The nose comes back or the board stops at 3 to 5 m/s (2.5).

It is possible as a brake and not as a turn. Clip 41's own snap ends with the board stalled and the rider off the tail.

What is rideable on flat water is a bounded drift (sketch, by the game's fin law):

| Speed | Slip | Force across the board | Lean | Turn kept | Speed lost |
| --- | --- | --- | --- | --- | --- |
| 7.0 m/s | 30° | 0.42 g | 23° | about 9° | 2.0 m/s |
| 7.0 m/s | 45° | 0.69 g | 35° | about 9° | 2.6 m/s |
| 5.0 m/s | 45° | 0.35 g | 19° | about 5° | 1.5 m/s |

The player would see the tail kick out with a fan, the rider's hips drop over the tail, and the nose come most of the way back: a check turn and a brake.

**What this means for the registered pace line** (added after the brief). Reaching 90° of heading by +0.8 s on flat water needs at least 60 to 75° of slip, because the path turns only 4 to 20° in that time. That is 1.75 g or more at 9.4 m/s and 0.97 g or more at 7.0 m/s. I expect those cells to end "not without falls". This is a prediction from the sketch, and the designer can test it cheaply.

## 5. The game's gaps, ranked

Ranked by how much each one decides whether a real snap can happen. The legs' yaw torque is not on the list: they have enough.

| Rank | Gap | What is missing or wrong | What it takes | Whose |
| --- | --- | --- | --- | --- |
| 1 | **Nothing in the body or the balance is made to ride a slide** | See the five items below | A move with its own phases, as the front pump was | Rider and board. Several builds on the balance's core |
| 2 | **The face is too gentle for the course to come round** | 17° against 45 to 60°: gravity along the face is 2.9 against 6.9 to 8.5 m/s². On today's face about two thirds of a 45° drift sticks and the board comes out at 3.7 to 6 m/s (sketch) | A steeper face in the pocket | The water's model: the wave track, and the owner's call |
| 3 | **The fins never let go and feel no air** | Past stall their force dips 13 % and then climbs to 1.25 g at 45° (9.4 m/s). No aeration on the fins, no ventilation | (a) Fin force × (1 − void fraction), as the hull has: small. (b) A ventilation state past stall, which holds until the slip falls under 10 to 15°: the shape is sourced, the numbers for a surfboard do not exist, so it would be provisional | Rider and board, reading the wave track's existing field |
| 4 | **The tail's bottom and rail make nothing in a flat slide** | The bottom's pressure acts along its normal only, so a flat board has no side force and throws no fan. `hull: 'rail'` exists and is off | A hull study of its own. It touches every turn | Rider and board (the hull model) |
| 5 | **The arms are not a wind-up or a stop** | They are the balance's rotor only, with no room at Compress's depth | Part of gap 1's move | Rider and board |

The five items of gap 1:
1. **The balance treats the slide as an error** and learns of its force 0.1 s late (3.4).
2. **The lean is made by tipping,** paced at `LEAN_IN_RATE` 1.4 rad/s (`AttachedRider.ts`:778), where a slide makes it by moving the support (3.2).
3. **Nothing releases the wind.** Snap's twist asked (`snapAim()`, 45° on flat water) does wind the trunk toward the turn, slowly: about 13° by +0.5 s and 20 to 46° by +1.0 s in 3.9r's chain (`out/d1-chain.md`). That is the ratchet's first phase. Nothing then unwinds it under a freed tail. And the weight is going back while the trunk is still winding, so part of the wind-up's reaction turns the board the wrong way: 2 to 7° in 3.9r's rows, and the 132 against 148°/s of the `snap-quick` study. Wound quickly while the weight is still centred, the reaction would meet about 1,000 N·m/rad at 9.4 m/s. It would move the board about 4° (8° at 7 m/s), and the fins would bring it back.
4. **The weight reaches the fins slowly and cannot pass them.** In 3.9r's rows the pressure centre is 0.28 to 0.30 m behind the stance's middle after a 0.6 s hold and 0.35 to 0.39 m after 1.0 s. The support's back edge stops it 0.02 m ahead of the fins' centroid.
5. **The arms** (gap 5).

What gap 1's move would be, in the game's terms (inferred; the designer's to work out):
- **wind:** weight centred, the trunk and arms turn toward the snap against fins that grip;
- **release:** weight to the back foot, the legs unwind, the slip asked is scaled by the stick and bounded, the lean target is fed forward from the slip through the fin law, and the slip and yaw-rate costs are lifted for the window;
- **lock:** weight forward, arms out, the body brought up as the force falls.

Two smaller things I would leave alone:
- the game's fins are softer than a measured fin below stall, about two thirds of its slope (1.97 per radian against about 2.9 from Brandner & Walker's 0.05 per degree). Stiffening them would strengthen the weathervane and touch every turn;
- the rear foot stands 0.08 m ahead of the fins' centroid. On a real shortboard the back foot stands on the tail pad over the fins. I have no source for a number, so this is a thing to check and not to change.

## 6. The sources

Opened and read (the PDFs as text, not through a summary):

| Source | What I took from it | Kind |
| --- | --- | --- |
| [Forsyth et al. 2024, Sci. Rep. 14:8734](https://www.nature.com/articles/s41598-024-58387-y) | 6 surfers, 214 waves, board IMU and GPS. The turn off the top ("cutback" class): 152 ± 3° in 0.96 ± 0.03 s, 3.0 ± 0.1 rad/s, 6.7 ± 0.1 m/s over the ground, rail angle 75 ± 3°. Bottom turn: 0.96 s, 7.3 m/s, rail 42° | measured |
| [Shormann & in het Panhuis 2020, PLOS ONE 15(5)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7173857/) | Cutback yaw rate 2.2 to 3.2 rad/s by skill, 5.7 to 7.4 m/s, 1.0 to 1.1 s. It says a cutback's high attack "could lead to stall of the fins", which surfers call "release". It did not measure that | measured (10 Hz) |
| [US 9697743 B2](https://patents.google.com/patent/US9697743) | One ride: a snap "over 200 degrees/second" with a "peak g force reading of 1.77 g", after "a peak of 9.13 m/s"; a cutback "over 300 degrees/second" | measured, one ride |
| [Brandner & Walker 2004, 15th Australasian Fluid Mechanics Conference](https://people.eng.unimelb.edu.au/imarusic/proceedings/15/AFMC00105.pdf) | A surfboard fin in a water tunnel: slope about 0.05 per degree, break at 12 to 14°, bulk separation at 20°, rounded peak, no hysteresis | measured |
| [Aguiar Ferreira et al. 2025, arXiv 2503.18015](https://arxiv.org/html/2503.18015v1) | Surface-piercing foils of aspect ratio 1.0 and 1.5: ventilation starts on its own past 15° to more than 25°, the lift drops suddenly, and both states exist below about 15° | measured |
| [Harwood, Young & Ceccio 2016, JFM 800](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/ventilated-cavities-on-a-surfacepiercing-hydrofoil-at-moderate-froude-numbers-cavity-formation-elimination-and-stability/3A3C55533CD1A36BAA53B4AA2102C068) | "bi-stable regions where hysteresis occurs" | abstract only |
| [de Leva 1996, J. Biomech. 29(9)](https://ebm.ufabc.edu.br/wp-content/uploads/2013/12/Leva-1996.pdf) | Segment masses and lengths. My sum for a 73 kg rider's upper body about the vertical: 0.70 kg·m² with the arms down, 2.30 with them wide and level | measured table, my arithmetic |
| [Furness et al. 2016, Phys. Ther. Sport 19](https://ro.ecu.edu.au/ecuworkspost2013/1704) | Elite surfers' thoracic rotation 63.6° against 40.8° in controls | abstract only |
| [Rapture: the snap](https://www.rapturecamps.com/learn-to-surf/surf-maneuvers/snap) | 80 to 90 % on the back foot; "the fins momentarily lose grip, the tail slides through the turn"; a "controlled slide"; weight back to centre to re-engage | coaching |
| [Boardcave: how to snap](https://www.boardcave.com/surf-school/how-to-snap) | The pocket "just as the lip curls"; a shallow bottom turn; the trailing arm loaded and thrown; weight forward afterwards | coaching |
| [Surf Simply: the physics of fins](https://surfsimply.com/magazine/the-physics-of-fins) | A fin gives "a pivot point to push against" | popular |
| [How to Windsurf 101: fins](https://howtowindsurf101.com/tag/fins/) | Spin-out: "the flow of the water along the fin breaks off"; recover by loading the mast foot and "pulling the back foot back" | coaching |
| [Sports Illustrated: the physics of a frontside 180](https://www.si.com/edge/2014/06/06/skate-science-physics-frontside-180) | The feet push opposite ways to turn the board; "You use the friction of the feet to stop the rotation" | popular |
| [PSIA-NW: first the proof, then the pudding](https://psia-nw.org/newsletter-articles/alpine-articles/first-the-proof-then-the-pudding) | Skiers' legs turn under a quieter upper body | coaching |

Seen only as search results and **not opened**, so not used for any number: Falk et al. 2019 (J. Fluids Struct. 90) on fin separation; Blount & Codega 1992 on planing boats' dynamic stability; articles on Kelly Slater's Pro Surfer and TransWorld Surf. The game's own code cites McNabb et al. 2024, Simoneau et al. 1998, Lorenz et al. 2015 and Kosmopoulos et al. 2012 for the twist's bounds; I did not open those.

**Where the evidence is thin.** No one has measured:
- how a snap's yaw splits between the body and the water;
- the fins' slip angle, or any ventilation, on a ridden surfboard;
- the speed through the water in a turn off the top (every published speed is GPS, over the ground);
- the forces at the feet in a snap (one patent's single ride is all there is);
- the reaction torque in any board sport's pivot (I found coaching pages only);
- how any shipped surf game makes its snap (I found no published description).

Clip 41 itself gives no speed, and its slow-motion factor was not found. The "about 9 m/s" is not from the clip.

## 7. The brief's candidates

Written after reading the brief's §3 to §6. My ranking:

| Rank | Candidate | My view in one line |
| --- | --- | --- |
| 1 | **Tail let go** | It is what a snap is. Build it bounded, with the weight as the switch, and judge it by the path |
| 2 | **Coiled body** | The right starter for the slip, and the look of a rider who throws the turn. Not a candidate alone |
| 3 | **At the top of the wave** | Not a mechanism. It is the condition that makes 1 and 2 a turn and not a brake. Mostly the wave track's |
| 4 | **Lean first** | Not a source of pivot. One part of it is true and worth keeping: the lean target fed forward |

### 7.1 Lean first (3.9r's reading)

**The physics.** A lean turns the *path*, at g·tan(lean)/V: 96, 71 and 59°/s at the 50° cap. That is a carve. Today's Snap already is one, with a lean that arrives late (10° at +0.5 s). A faster lean makes a faster carve under that ceiling. It never makes the clip's board swinging under an upright trunk.

Its three needs, one by one:
- **"A lean of about 45° inside 0.2–0.3 s."** That is 17 to 39 rad/s², six to fourteen times the tipping bound of 2.76 rad/s². Only a moved support makes a lean that fast, and then the lean comes *with* the slide and not before it (3.2).
- **"A stance couple of 100–150 N·m for 0.3 s that the body can react."** The body cannot. The legs' bound is 100 N·m, and against a trunk of 1.97 kg·m² the twist's whole range is used up in 0.19 s (1.2).
- **"A balance that rides a board turning under it."** Yes. That is gap 1.

**Against it:**
- a lean before the slip has only a carve to hold it, and 45° wants 1 g across the board at once;
- clip 41 shows a near-flat board and an upright trunk;
- 3.9r's own rows: the lean leading (`pace8`) delayed the falls by 0.05 to 0.15 s, and twice the pace gained 3°;
- it has been ridden: `?snapPivot=lean` (he fell in toward the face going up), 3.6b's `?leanPace=stance`, and the reverse-dip rounds.

**What is true in it.** The centre of mass must be inside by atan(force / load) when the force arrives. Keep that as the fed-forward lean target of the move below.

### 7.2 Tail let go (clip 41's picture)

**The physics.** This is the snap of answers 1 to 3. Three corrections to the brief's wording:

1. **"Break the tail loose past the fins' stall."** In the game the fins do not let go at stall (2.1). Past 18° the designer gets a brake of 0.65 to 0.76 g at 9.4 m/s that then grows. The tail goes loose when the weight is at the fins and the body unwinds. No stall angle has to be passed.
2. **"The water's grip ahead of the fins swings the board round."** On a flat board in the game there is no grip ahead of the fins. What swings the board is the legs' unwinding and, once the centre of mass is behind the fins, the fins themselves (+30 to +108 N·m at 0.15 m from the tail at 9.4 m/s). In the sea the forward rail does add grip ahead of the fins when the board is banked.
3. **"Until the tail grips again."** It grips where the path is, not where the nose points (2.4).

**Where the yaw and its reaction go.** The slip's part goes into the trunk, by unwinding. The side force goes straight up the rear leg into the centre of mass. The path's part comes from the water and from gravity.

**What it does to the balance.** Everything in 3.4.

**The prior attempt it resembles.** It is snap-stance round 2 unless it is bounded. What has to be different now:
- a pulse of 0.15 to 0.3 s, not a hold;
- the slip bounded by the stick, 30 to 45° at most;
- the weight forward at the end, to lock;
- the lean fed forward;
- thrown at up to about 7 m/s through the water;
- judged by the path's turn and the speed kept, not by the nose.

The nearest relative is the stamp of 2026-11-08: 0.15 m back for 0.25 s kept every rider on, on the 15° plane and the older rider. On moving faces it fell with every other Snap.

**The risks.** The "board moves by itself" look, if the body does not lead. A fall off the tail at the exit, as clip 41 has. A brake with little turn on flat water and on the 17° face.

### 7.3 Coiled body (clip 8's picture)

**The physics.** Real, and in the footage: clip 8 (coiled for about 0.25 s, the board unwinds underneath), clip 41 (both arms wide at the wind-up), and the coaching pages (the head and shoulders lead; the trailing arm is thrown). One release gives the board 24 to 47° within the game's bounds, 51° with the arms wide. That is the size of a snap's slip.

**Why 3.9r measured an exchange.** A ratchet needs three things, and its unwinding pulse (`tw100`) had none of them:
- **a full wind-up first, against fins that grip.** The pulse began with the trunk wound only about 5 to 15° (my reading of the chain's twist at +0.25 to +0.5 s), so it had about half the twist's range to use;
- **a change in the fins' hold between the phases,** which the weight's station gives. The weight stayed back afterwards, so nothing locked the board;
- **a path that comes round.** It was flat water.

**"What would keep the board from swinging back."** Nothing in the body. Only the path coming round to the nose (2.4). On flat water at 7 m/s that is about 10° of what the unwinding gains. On a steep face it is all of it.

**The prior attempts it resembles:**
- `snap-quick`: the wind-up's reaction turned the board the wrong way first;
- `?bodyYaw=on`: the owner dropped it on 2026-11-05;
- the agile legs: hips 40° and trunk 20° reached 219 to 309°/s and threw every rider; 15° and 10° kept all four on with 48 to 87° in 0.8 s.

What is different now: the new rider's twist is already a body degree of freedom with its reaction (step 3.2e). The new part would be its timing against the weight's station.

**The risk.** At the exit the trunk is twisted up to 50° behind the board. Recentring it needs the fins' grip, which needs the weight forward.

### 7.4 At the top of the wave

**Where, and is the water there what makes it possible?** Answer 4. Yes: by slope first, by the low speed through the water second, by air third. The game's water has the third in part and lacks the first.

**What a designer can do without the wave track:**
- throw the probe's snaps earlier on the climb. 3.9r's `top` snaps reach the crest in under a second, so a 0.3 s drift has to start well below it;
- report the speed through the water and the face's slope at each press;
- let the fins feel the aeration (gap 3a).

**The stop.** If the only route to a quarter turn that sticks is a steeper face, that is the brief's first stop condition: a change to the water's model, and the owner's call.

### 7.5 A candidate the brief does not list: the stick-scaled drift

It is 7.2 started by 7.3, as one move in three phases (gap 1): wind, release, lock.

- **The stick.** The slip asked is the stick times 30 to 45°, over 0.15 to 0.3 s. Less stick gives less slip, down to today's carve at none. That answers the brief's phase 1, item 4.
- **What the player would see** (sketch):
  - on flat water at 7 m/s: the tail kicks out with a fan, the nose goes to 39 to 54° and comes back to about 10°, the rider leans 23 to 35° over the tail, and 2 to 2.6 m/s is lost;
  - on today's face at 7 m/s, from along the crest line: about 41 to 45° of turn that stays, and 6 m/s again at 1.5 s.
- **What could go wrong:** the three risks of 7.2.
- **It will not pass the pace line as registered.** It is a swing of 40 to 65°, not 90°.

## 8. What the brief missed

1. **Heading against path.** The pace line counts the nose only. Round 2's board, the one that "moves by itself", would pass it. The path's turn at +1.0 s, the swing back (3.9r already has that column) and the nose kept at +1.5 s say whether a pivot was a turn. Whether they become pass lines is the coordinator's and the owner's to decide.
2. **Which speed.** The bench's speed is through the water. Every real number is over the ground. The 9.4 and 11.4 m/s flat-water cells are faster through the water than any real snap I can infer (4 to 7 m/s). A 5.0 m/s cell would be the closest to the sea.
3. **The weight is a switch, not a source.** "The weight on the tail makes no yaw" is true and misses this. `tail10` did not test it: for a target 0.10 m further back its pressure centre moved 0.01 to 0.03 m (−0.290 against today's −0.278 m at 9.4 m/s, −0.318 against −0.292 at 7.0; `out/x-pace.md` and `out/d1-pace.md`). What matters is the centre of mass against the fins' centroid. The taps recorded it (`Ch` in `snap-tap.ts`) and no table shows it.
4. **3.9r's couples were pushes from outside on a balance that did not expect them.** The riders came off 0.2 to 0.55 s after the couple began, with the fins at 8 to 86° of slip. By the fin law that is about 0.6 g or more across the feet, arriving under a body leaning about 10°. "18 of 18 off" shows that today's balance cannot ride an unannounced slide. It does not show that a slide the body leads into cannot be ridden. The couples were also one way with no stop: 30 to 100 N·m·s, where a quarter turn's swing uses 13.8 and then takes it back.
5. **The stance couple lasts 0.19 s,** set by the twist's range (1.2).
6. **The fins' law has no release** (2.1).
7. **The arms have no room at Compress's depth,** where Snap rides and where the owner rides (3.3).
8. **Clip 41 is a snap that ends in a fall,** with the board stalled. The map's clean ones are clips 8 and 22.
9. **The pace alone is not special to a slide.** The published average turn off the top is 126 to 183°/s. Today's Snap turns 13 to 14° in its first second. Part of that gap is the lean's late arrival and the 17° face, with no slide involved.
10. **Today's Snap already brakes:** 9.4 to 7.9 m/s by +0.5 s, the same as the plain carve (3.9r, V1). A slide adds to that.

## 9. Open questions

**For the owner. Only he can answer these.**
1. **Is a bounded drift a snap for him?** That is a swing of 40 to 65° with a fan and the hips over the tail, of which about 40 to 45° stays on today's face and about 10° on flat water. Or is only the quarter turn in half a second a snap?
2. **May flat water differ from the face?** On flat water at 7 to 9 m/s a quarter pivot is a brake that swings back. The pace line is registered on flat water.
3. **The face's slope.** A quarter turn that sticks needs a pocket of 45 to 60°. That reopens the wave's shape, which he has placed after the surfer work.
4. **Which speed is his "about 9 m/s":** over the ground, or through the water?

**For the coordinator and the designer.**
5. What are the speed through the water and the face's slope at the press in 3.9r's `top` and `cut` snaps?
6. Where is the centre of mass along the board through today's Snap, against the fins' centroid at 0.217 m?
7. Should the lines count the path's turn and the swing back beside the nose?
8. Should the flat-water bench gain a 5.0 m/s cell?
9. Is the fins' aeration the surfer track's to change? It alters the fins' force in foam on every ride.

## Appendix A. The earlier attempts, in this read's terms

All but the last two rode the older rider.

| Attempt | What it was | What came of it |
| --- | --- | --- |
| Snap stance, round 2 (2026-11-03) | The centre of mass behind the fins, held: the runaway of 1.4 | About 200°/s, the speed to 0.2 m/s, a fall |
| `snap-quick` (2026-11-05) | A faster wind-up, whose reaction reached the board | The board turned the wrong way first: 132 against 148°/s |
| `?snapPivot=lean` (2026-11-05 and 11-08) | Lean first, to 70° of bank | He fell in toward the face going up |
| `?bodyYaw=on` (2026-11-05) | The body's own yaw over the board | 0 of 40 stayed on against 2 of 40. Dropped |
| The stamp (2026-11-08) | A weight-back pulse: 0.15 m for 0.25 s | Every rider on, on the 15° plane. On moving faces it fell with every other Snap. 0.25 m for 0.3 s reached 305°/s and stalled the board |
| The agile legs (2026-11-09) | The coil: hips 40° and trunk 20° | 219 to 309°/s and every rider thrown. At 15° and 10°: all four on, 48 to 87° in 0.8 s |
| 3.9r's couples (2026-12-11) | An outside push one way, with no stop | The clip's pace, and 18 of 18 off |
| 3.9r's `tw100` (2026-12-11) | An unwinding with no wind-up and no ratchet | +11 to +18°, then back 32 to 46° |

## Appendix B. The sketch

The rows labelled "sketch" come from my own planar model. It is not the game and it settles nothing the game can measure.

- **What it has:** a point mass of 75.5 kg at a chosen station on the board; a yaw inertia of 4.2 kg·m² for the whole rider or 2.2 for the board and legs; the three fins at their stations with the game's fin law copied from `finForces.ts`; a slip brought to a target over 0.15 s, held, and released; on a face, a tilted still plane with gravity's pull along it.
- **What it lacks:** roll, the hull's forces, the balance, a rider who can fall, and the water's own flow.
- **Its one check against the game:** the twist pulse of 1.5, within 2°.
- **Where it is:** `<scratch>/39s/advisor/bin/` (`planar.py`, `planar2.py`, `run1.py` to `run5.py`). The downloaded papers are in `<scratch>/39s/advisor/dl/`.

## Coordinator's note (Claude, Opus 5.5), 2026-12-11, about 20:29 UTC

I checked this read against the code and 3.9r's raw rows before committing it. The advisor's text above is unchanged; this note adds to it. The advisor's draft of answers 1–4, written before it opened the brief, is committed beside it as `advisor-draft-q1-4.md`.

**Confirmed:**
- **The geometry:**
  - the feet stand 0.30 and 0.93 m from the tail (`stanceFeet()`), and the support's back edge is 0.24 m from it;
  - `THRUSTER`'s fins stand 0.28, 0.28 and 0.09 m from the tail, with their centroid at 0.217 m.
- **The bounds and inertia:**
  - the twist: `TWIST_BODY_TORQUE` 100 N·m and `TWIST_BODY_RANGE` 0.87 rad (`AttachedRider.ts`:734–735);
  - `RIDER_YAW_INERTIA`: 3.2 kg·m² at Compress's depth (`humanBalance.ts`:72).
- **The twist pulse** matches 3.9r's `tw100` rows.
- **The `tail10` correction.** Flat water, his way, full stick, both sides, at 8, 10 and 12 m/s. Measured from the press, `tail10` moved the feet's centre of pressure:
  - 0.002–0.003 m by +0.1–0.3 s;
  - 0.011–0.019 m by +0.3–0.6 s;

  against the 0.10 m its target asked. So the weight further back is untested.

**A correction the read inherits from 3.9r** (§1.5, third point; gap 1, item 4; §8, item 3). 3.9r's pressure-centre figures (`cop`, `copPre`, `copMin`) and its `Ch` are measured from the board's mid-length, about 0.89 m from the tail, and not from the stance's middle at 0.615 m. In today's Snap (hold 1.0 s, the same cells):

| Measured from the tail | Before the press | +0.3–0.6 s | +0.6–1.0 s | After the release (+1.0–1.3 s) |
| --- | --- | --- | --- | --- |
| The feet's centre of pressure (`pc.Nz`) | 0.77–0.91 m | 0.62–0.63 m | 0.54–0.60 m | 0.46–0.51 m |
| The centre of mass (mid-length plus `Ch`) | 0.72 m | 0.59–0.62 m | 0.52–0.60 m | 0.46–0.54 m |

- **Snap's pressure target** is 0.39 m from the tail (`SNAP_PRESSURE`: 0.22 m behind the stance's middle). The fins' centroid is at 0.217 m.
- **So the weight stays 0.3–0.4 m ahead of the fins through the hold.** It never comes near the support's back edge.
- **By the read's own table, interpolated,** at 0.55–0.60 m the fins hold the heading with about −850 to −1,000 N·m/rad at 9.4 m/s.
- **So today's Snap makes no yaw** because the weathervane holds the board on its path and nothing turns it, not because the weight sits near the neutral point.

This strengthens the read's main point: the weight is the switch, and today's Snap leaves it far from the fins.

**My error in the consult.** "At about 9 m/s" in my question was my own wording. Clip 41's read gives no speed; 9.4 m/s is the game's bench speed. That answers the read's open question 4: the speed was not his.

— Claude (*coordinator, surfer track*)
