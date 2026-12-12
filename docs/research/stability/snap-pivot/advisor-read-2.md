# Water-physics advisor (Fable 5.2), 2026-12-12, second read

Written 2026-12-12 00:42 UTC. Round 3.9s, the pivot design. This read answers the five questions in §11 of the designer's phase 1 (`claude/snap-pivot`, e091a8d9). It is a read and an opinion. No game was run and no repository file was changed. The only new arithmetic is one pass over the round's recorded flat-water rows and a re-run of the designer's own sketch functions, both kept under `<scratch>/39s/advisor2/`.

Labels used throughout: **measured** (a published measurement), **modelled** (a published simulation), **game** (the game's code or recorded rows), **computed** (my arithmetic, stated), **sketch** (the designer's flat-water sketch), **inferred** (reasoned, no source). W is the rider and board's weight, 741 N.

## 0. In short

| Question | Short answer | The side-force bound | The lean's wait and run | E's catch |
| --- | --- | --- | --- | --- |
| 1. Fins past their stall | No sourced surfboard-fin curve is lower than the game's. A wetted fin set is higher (1.2 to 1.35 W at 9.4 m/s from 20° to 45°, modelled). Only an aired fin is lower, and the game's level past the stall is already about there. What the game lacks is the latch: an aired strut stays weak down to small angles | moderate: about twice the slip at riding speed (8 to 10° becomes 20 to 23°), provisional | none | none |
| 2. The hull's falling share | It is not the hull. The fall is the yardstick: the rows' load is measured along the deck, not vertically, so a bottom that carries everything on its bank scores cos(rail). Against the vertical support the game's hull gives 0.86 to 0.90 of tan(rail) from 5° to 40° of rail | small at riding speed; tighter at 7 m/s | **large**: the rail alone can hold 40 to 50°, and the run is two to six times slower in the sketch | **large**: at a 50° top the fins' duty falls from 0.35 W to about 0.14 W and the weight need not go back to 0.52 m |
| 3. The flat righting moment | Real in kind: the moment saturates once the high rail is dry. The game's plateau is 0.6 to 0.75 of my earlier estimate | none | small | none |
| 4. The counter-move | No surfing source and no footage. The physics is standard and sourced from walking and from bicycles | none | none | none to the physics; a risk to the look |
| 5. The fins' share in a carve | Not known: nobody has measured it. By the yaw balance it follows the weight: about 0.1 at the stance's middle, 0.3 to 0.4 at 0.52 m, 0.5 to 0.7 over the rear foot (inferred) | none | none | supports easing the weight back whenever the fins must carry more |

The finding that matters most is in answer 2. It came from checking the question, not from a source, and the designer can confirm it in a few minutes without running the game (§7, check 1).

## 1. My own picture, before the answers

**Real surfing.** A body on a loaded leg is an upside-down pendulum. To hold a lean the water must push the feet sideways by W·tan(lean) less what the feet's roll moment pays, M/h. That is statics, and I agree with the designer's line. In the sea the push comes from a planing bottom banked under the body. Pressure on a planing bottom acts along the bottom's normal, so the side force is the support times tan(rail), and a rail a few degrees behind the body holds any lean the support can carry. The fins trim the yaw and cover the rail's lag.

**The game.** The same, less 10 to 14 %: the planing pressure follows the hull's normal, while the hydrostatic support and the added-mass terms stay vertical (`src/physics/hullForces.ts`; the recorded rows show those forces with no sideways part). The fins never let go: their force dips 13 % past 18° and then climbs (`src/physics/finForces.ts`, from line 47).

**The sketch.** Flat water, the load at 1, a fixed righting moment, three fully wet fins whose force is counted as horizontal, and a hull share fitted to the rows. The fit is where the sketch and the game part (answer 2).

**Where that leaves me.** I agree that the quarter turn in half a second cannot be ridden on flat water, that yaw is not what is short, that the lean is late, and that E is the right first probe. I disagree that "the rail alone cannot stop a lean of 40° or more": that line rests on the falling share, and the share does not fall.

## 2. Question 1: the fins past their stall

**Answer.** There is no measured or modelled side-force curve for a surfboard fin between 18° and 45° that is lower than the game's. The sourced wetted curve is higher. A lower shape exists only for a strut that has drawn air down itself, and the game's law past the stall already sits near that level. What a sourced aired fin has that the game's has not is memory.

Force across the board at 9.4 m/s, three fins of the game's size, in weights (computed; at 8.6 m/s multiply by 0.84, at 7.0 m/s by 0.55):

| slip | the game's law | wetted three-fin set (Falk et al. 2020, fig. 17, read by eye) | aired flat-faced strut (Breslin & Skalak 1959, fig. 12, read by eye) | aired thick arc strut, aspect ratio 2 (same) |
| --- | --- | --- | --- | --- |
| 10° | 0.59 | 0.78 | 0.18 | 0.02 |
| 15° | 0.75 | 1.09 | 0.32 | 0.11 |
| 20° | 0.69 | 1.34 | 0.48 | 0.20 |
| 25° | 0.65 | 1.22 | 0.67 | 0.37 |
| 27.5° | 0.69 | 1.21 | 0.79 | not measured |
| 30° | 0.75 | 1.19 | not measured | not measured |
| 40° | 1.07 | 1.33 | not measured | not measured |
| 45° | 1.24 | 1.21 | not measured | not measured |

**Real physics.**
- *Wetted fins stall softly and stay strong.* A three-fin set of thruster fins under a wall, fully wetted, peaks at 20° and then holds a plateau to 45° (modelled, unsteady RANS, no free surface; coefficients on the fins' planform area). A single real fin in a water tunnel has a "well rounded" peak and no drop to 26° (Brandner & Walker 2004, measured; first read).
- *Air is what lowers the force.* A strut that pierces the surface has two states. Fully aired, a flat-faced section gives 0.2 to 0.45 of its wetted side force between 10° and 27.5°, and a thick symmetric arc two to three times less again from 15° up (Breslin & Skalak, measured on a rotating arm, aspect ratios 0.5 to 2, yaw to about 28°). Nothing is measured past 28°. Rayleigh's flat-plate bound gives a normal-force coefficient of 0.71 at 45°, which is the game's coefficient there (computed).
- *The aired state latches.* In clean water it opens by itself at 15 to 18° on the thick arc and 22 to 26° on the flat-faced section, and earlier with any disturbance: the report expects cavities from "choppy water" at speeds well below those at which they open by themselves. Once open at chord Froude numbers of 6 and 8 "there were no angles at which a cavity would close within the range tested"; at 4 it closes suddenly. A fin's chord Froude number is 7.8 at 7 m/s and 10.4 at 9.4 m/s (computed, mean chord 0.083 m). Aguiar Ferreira et al. 2025 measure the same two states below about 15° (first read).
- *Thin evidence.* A fin sits under a hull and does not pierce the surface. Its air can only come down from the dry tail or along a buried rail. Nobody has measured that, so whether a surfboard fin airs, and how long it stays aired once the hull covers it again, is unknown.

**The game.** One curve, the same going up and coming down, at full water density. Its code note says the level past the stall stands for a fin that "has also drawn air", and by the table it does: 0.65 against 0.67 W at 25°. But it gives that level only past 18°. On the way back it is at full strength again at once.

**The sketch.** It takes the game's law, all three fins fully wet, and adds their force as horizontal. Two things it leaves out can matter more than the curve:
- *The high-side fin.* On a real board banked 30° or more the outer fin is likely out of the water (inferred). The game's own law with two fins gives a largest slip of 15 to 33° at 9.4 m/s and 34 to 38° at 8.6 m/s at a 50° lean. The range is wide because two fins' peak before the stall (0.50 W) sits exactly at the most the fins may carry.
- *The force's direction.* On a board banked 45° the fins push along the board's own cross axis: 0.7 of the force is sideways and 0.7 presses the tail down.

**What it changes.**

The largest slip that can be stood on, at a 50° lean, hull share as corrected in answer 2 (computed with the designer's functions; with the sketch's share the first row is 39°, 11.5°, 9.5°):

| | 7.0 m/s | 8.6 m/s | 9.4 m/s |
| --- | --- | --- | --- |
| the game's law, three fins | 34.5° | 10° | 8° |
| an aired, latched branch (flat-faced strut) | over 27.5° (past the data) | 23° | 20.5° |

- *The side-force bound:* moderate. A latched aired state would about double the slip at riding speed. It is provisional: the shape is a strut's, not a fin's under a hull. It would also make the catch late: an aired fin gives 0.18 W at 10°, so the tail stays loose until the board is nearly straight.
- *The lean's wait and run:* none.
- *E's catch:* none. E uses the fins at 1 to 6°, under the stall. The game's slope there is about two thirds of a measured fin's (first read), so a real fin catches with less nose.

## 3. Question 2: the banked hull's falling share

**Answer.** Neither a planing shortboard's fall nor the flat bottom's limit. The share does not fall in the game. The fall comes from the load the share is divided by.

**The evidence (game, computed).**
- The share in `out/p1-sideforce.md` §2 is the hull's side force over `ld`·W·tan(rail) (`tools/p1rows.py`, the `ref` line of `side`). `ld` is the rider's contact load along the board's own up axis: `this.up.set(0, 1, 0).applyQuaternion(board.orientation)` then `contact.dot(this.up) / (h * this.mass * WATER.gravity)` (`src/physics/AttachedRider.ts:7522–7523`, tapped at `docs/research/stability/fast-snap/snap-tap.ts:222`). It is the load along the deck's normal, the largest of the step's substeps, in the rider's own body weights.
- A bottom that carries a load N on its bank pushes sideways by N·sin(rail). Divided by N·tan(rail) that is cos(rail) whatever the hull does: 0.97 at 15°, 0.91 at 25°, 0.82 at 35°, 0.69 at 46°.
- The sketch then multiplies that share by the vertical weight: `hull_force = W * hull_share * tan(rail)` (`tools/sketch.py:83–84`). So it counts the hull short by cos(rail): 9 % at 25°, 18 % at 35°, 29 % at 45°.

One pass over the flat-water rows (five files, 11,210 attached standing steps with the rail over 5° and the slip under 3°; medians; cells are over 8.5 / 6.5 to 8.5 / under 6.5 m/s):

| rail | steps | the designer's share (deck load) | hull against the water's vertical support × tan(rail) | pressure alone against its own vertical × tan(rail) | the water's vertical support, W | hydrostatic part of that support |
| --- | --- | --- | --- | --- | --- | --- |
| 5–10° | 1329 / 2228 / 1365 | 0.87 / 0.85 / 0.79 | 0.90 / 0.88 / 0.81 | 0.97 / 0.99 / 0.98 | 1.00 / 1.00 / 0.98 | 0.10 / 0.12 / 0.16 |
| 10–20° | 967 / 1327 / 1658 | 0.85 / 0.84 / 0.76 | 0.89 / 0.87 / 0.80 | 0.98 / 0.99 / 0.98 | 1.07 / 1.05 / 0.96 | 0.08 / 0.11 / 0.16 |
| 20–30° | 383 / 336 / 583 | 0.83 / 0.83 / 0.71 | 0.90 / 0.90 / 0.77 | 0.99 / 1.00 / 0.98 | 1.09 / 0.98 / 0.92 | 0.08 / 0.11 / 0.16 |
| 30–40° | 72 / 82 / 411 | 0.74 / 0.72 / 0.66 | 0.86 / 0.86 / 0.75 | 0.98 / 0.97 / 0.97 | 1.05 / 0.88 / 0.86 | 0.07 / 0.10 / 0.17 |
| 40–60° | 6 / 96 / 273 | 0.65 / 0.62 / 0.59 | 0.68 / 0.74 / 0.73 | 0.92 / 0.96 / 0.97 | 0.55 / 0.62 / 0.63 | 0.09 / 0.14 / 0.21 |

- The third column reproduces the designer's table to within 0.05 (my pass pools one more file).
- 0.88·cos(rail) gives 0.87, 0.85, 0.80, 0.72, 0.61 at 7.5°, 15°, 25°, 35°, 46°, against the designer's 0.86, 0.86, 0.85, 0.70, 0.64.
- `ld`·cos(rail) matches the water's vertical support to 2 to 3 % in the first four bins, which confirms the axis.
- The missing 0.10 to 0.14 is the hydrostatic support and the added-mass terms, which the rows record as purely vertical. In newtons the hydrostatic part is about steady with the rail (0.07 to 0.10 W to 40° of rail, over 8.5 m/s). It does not grow as the board banks. I expected it to, and the rows say no.
- The 40–60° bin is not a carve. The water carries 0.55 to 0.63 W there: these are boards on their way to a fall, 6 steps at riding speed.
- 3.9q's phase 13 found the same by another route: by bank the water carries 75 to 90 % of the line (as the pickup records it).

**Real physics.**
- A rolled flat plate's side force is its lift times tan(roll), less small trim and yaw terms (NACA TN 4187, measured to ±15° of roll; the knowledge base's reading). So a real flat bottom's share is 1.0 by that law. Past 15° nothing is measured for any planing surface.
- Vee lowers it: 20° of deadrise gives about 0.37 (same report). A shortboard is near flat under the feet, so its share is near 1 (inferred).
- Field turns are not short of side force: a bottom turn of 99° in 0.96 s at 7.3 m/s on 42° of rail (Forsyth et al. 2024, measured means) is 1.34 g across the path, against 0.90 g for a level turn at that rail and one weight (computed). The trough's load and the face's own curve are in that number, so it bounds nothing by itself.
- The only surfboard simulation of a banked manoeuvre found (Oggiano & Pierella 2018) holds the height and imposes the sway and yaw, so it gives no share.

**The game.** 0.86 to 0.90 of the support times tan(rail) at riding speed from 5° to 40° of rail, and 0.75 to 0.81 under 6.5 m/s where the hydrostatic part is larger. Past 40° there are no steady rows.

**The sketch.** Share 0.85 falling to 0.64, applied to the vertical weight.

**What it changes** (computed with the designer's sketch functions, 9.4 m/s; "0.88" is the rows' share against the vertical support, "1.0" a real flat bottom):

The lean's rate with the rail held 4° behind the body, °/s (plus tips in, minus stands him up):

| lean | 20° | 25° | 30° | 35° | 40° | 45° | 50° |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the sketch as written | −9 | −7 | +2 | +24 | +58 | +90 | +142 |
| share 0.88 | −10 | −11 | −8 | −2 | +9 | +23 | +46 |
| share 1.0 | −21 | −25 | −26 | −26 | −23 | −18 | −10 |

How far behind the body the rail may sit and still hold the lean with no fins (minus: the rail would have to be past the body):

| lean | 20° | 25° | 30° | 35° | 40° | 45° | 50° |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the sketch as written | 5.4° | 5.2° | 4.0° | −2.1° | −5.1° | −7.1° | −7.7° |
| share 0.88 | 5.6° | 5.6° | 5.1° | 4.1° | 3.0° | 1.9° | 1.0° |
| share 1.0 | 6.9° | 7.5° | 7.6° | 7.1° | 6.4° | 5.5° | 4.6° |

- *The lean's wait and run: large.* The wait is real and longer: at a 4° gap the water stands him up from about 12° to 36°, not to 29°. The run is real but is not "nothing balances". It is the rail lagging by more than a margin that narrows from 5.6° to 1°. The margin narrows because the feet's roll moment is flat (answer 3) while the missing 12 % of tan(lean) grows. The recorded run agrees better with this: the body goes from 31° to 53° at a steady 28 to 46°/s with the rail 5 to 7° behind, 2.6° at the end (`out/p1-overshoot.md`). At a 6° gap the sketch as written gives 66 to 160°/s between 40° and 50°, and share 0.88 gives 26 to 71°/s. Those rows are on the wave, so this is a nearer fit, not a proof.
- *What stops the lean (§5.4): large.* With the rail at 45°, a 50° top asks the fins for 0.14 W, not 0.35 W. That is about 2.3° of nose into the turn at 9.4 m/s and 4.2° at 7.0 m/s, not 5.9° and 11.6°, and the weight's station for no yaw is about 0.60 m, not 0.52 m. Tops of 40° and 45° need no fins once the rail is within 3° and 2° of the body. "The rail alone cannot stop a lean of 40° or more" becomes: the rail alone stops it if it is brought within 1 to 3° of the body. The ankle's range allows that. The pace does not yet: the rows show the rail 2.6 to 7° behind.
- *E's catch: large, in emphasis.* E stands, and its fins still cover the rail's lag. But the catch is mostly the rail's, the fins work well under their stall even at 7 m/s, and the weight's shift is probably not needed to hold a 50° top. E-c bundles the 50° top with the shift, so it cannot tell. A 50° arm without the shift would.
- *The side-force bound: small at riding speed, tighter at 7 m/s.* With the rail as far behind as the ankle goes, the most the fins may carry is 0.34 / 0.41 / 0.50 W at 40 / 45 / 50° of lean, not 0.35 / 0.43 / 0.57. At a 50° lean the largest slip is 34.5° at 7.0 m/s, 10° at 8.6 and 8° at 9.4 (the designer: 39°, about 11.5°, 10°). At a 45° lean and 7.0 m/s it is 14°, not 31.5°. So a 30° drift at 7 m/s needs the full 50° lean.
- *The load column elsewhere.* Every "load" in the round's tables is along the deck. In the run it reads 0.95 to 1.26, which is a vertical support of 0.82 to 0.93 W through the run and 0.67 W as the rail passes 50° (computed, on a wave, so only a guide). The board carries less than his weight throughout.

**Is a real rail different?** By the measured law a real flat bottom has more margin, 4.6 to 7.6° at every lean. On this measure the game is short of a flat plate by its vertical hydrostatic part, about 12 % of tan(rail). The earlier attempts to turn that part onto the hull's normal (3.3d, 3.9c, 3.9q phase 13) did not help the rides, and nothing here is a reason to reopen them.

## 4. Question 3: the flat righting moment

**Answer.** Real in kind. I would not change the designer's use of it.

**Real physics.**
- A planing plate's roll moment rises until the high rail is dry and then saturates. The dry-rail angle is about twice the trim times the wetted length over the beam: 13 to 20° at 9 to 10 m/s (my consult of 2026-11-17, from Savitsky's wetted lengths; inferred).
- Past it the wetted patch is a triangle under the low rail. More roll narrows it, but its centre cannot move much further out, so the moment is the load times a nearly fixed lever. It scales with the load and is flat with the rail.
- Measured support is thin: the lift's centre stays within 0.10 of the beam of the centreline to ±15° of roll (TN 4187). Nothing is measured past 15°.
- The one measured extra bends it down, not up: suction on the buried chine, "very large negative coefficients" with no steady trend (same report).

**The game.** 66 to 80 N·m from 24° to 51° of rail at deck loads of 0.95 to 1.26, and 3.6 to 4.2 N·m per degree at 8 to 13°. My earlier estimate of the plateau was at most 0.30 × load × weight × beam, about 103 N·m at one weight. The game is at 0.6 to 0.75 of that, in line with the earlier finding that its pressure is graded too lightly across the beam. The feet's edge bounds it too (89 to 117 N·m in the designer's table).

**The sketch.** 76 N·m × tanh(rail / 14°), fixed, at a load of 1. That is a fair fit.

**What it changes.**
- *The lean's wait and run:* small. The flat moment is half of why the rail's margin narrows with the lean (answer 2). If the real plateau is nearer 100 N·m the margin widens by about 2 to 3° (computed). The run does not rest on it.
- *The side-force bound, E's catch:* none.

## 5. Question 4: the counter-move

**Answer.** I found no surfing source and no footage for a board-level counter-move before a bottom turn. That is a real absence, not a gap in the search: the coaching pages opened describe pressing the inside rail and waiting for the base of the wave, and none describes an opposite press.

**Real physics.**
- The move is standard for any upside-down pendulum on a support. To fall one way, the support's push must first move the other way.
- In walking, a step begins with the centre of pressure moving toward the leg about to swing, which "serves to accelerate the center of mass in the opposite direction" (Yiou et al. 2016, review, measured). The body's centre moves about 0.3 s after the first muscle fires (Hiraoka et al. 2014, measured).
- On two wheels a turn is entered by "briefly steering opposite", and the entry takes about 1 s (Shayak 2016, modelled).
- A surfer has cheaper ways to start a lean, which is likely why no one films or teaches the press: the face's slope tips him as he comes down it, the arms and trunk are reaction mass, and in linked turns the last turn's rail already is the counter-move (inferred). The movement map's rear arm, rising 0.07 to 0.12 s before the rail bites, is of the second kind. It moves the body, not the support.
- The coaching also places the start low: "Level first, then lean", and the rail set on entering "the curved transition at the base". That is consistent with the game's lean running where the load jumps at the foot of the wave, and it bears on the first turn's 1.3 s.

**The game.** Nothing of the kind today. E's first 0.1 to 0.3 s would add it.

**The sketch.** 60 N·m on the outside rail for 0.10 s. That gives the body about 14°/s of lean (computed: 6 N·m·s on 24 kg·m²). It is a small, physical start.

**What the player would see.** The board rocks a few degrees outward and the nose goes up to 3° out for 0.1 to 0.2 s before the turn. On film that is under what the footage reads resolve. In the game it may read as a twitch, or as the board answering the wrong way. That is for the owner's eye.

**What it changes.** Nothing in the bound, the wait and run, or the catch. It is a risk to the look only. The probes should report the peak outward roll and nose-out of the opening so the look can be judged from numbers before he rides it.

## 6. Question 5: the fins' share in a carve

**Answer.** Not known. No one has measured how a real bottom turn's side force splits between the hull and the fins.

**Real physics.**
- The only fin load measured under a surfer that I found: pressure taps on one fin of a twin-fin board on a standing river wave, a 90 kg surfer, 4° of toe-in (Sci. Rep. 2025, measured). The outer face fell to −7 kPa and the inner rose to 17 kPa, about 20 kPa across, which the authors turn into roughly 300 N on that fin as an upper figure. The force pointed the same way whichever way he travelled, so it is the toe-in's lift, and the turns were "very simple and slowly performed". It is not a carve's share.
- Fin-flex studies measure bending, not force (seen in search only, not opened).
- The yaw balance gives the share from where the weight is: (hull's centre − weight) ÷ (hull's centre − fins) (inferred).

| the weight's station, m from the tail | 0.615 | 0.57 | 0.52 | 0.45 | 0.40 | 0.35 |
| --- | --- | --- | --- | --- | --- | --- |
| hull's force at 0.65 m, fins at 0.30 m | 0.10 | 0.23 | 0.37 | 0.57 | 0.71 | 0.86 |
| hull's force at 0.75 m | 0.30 | 0.40 | 0.51 | 0.67 | 0.78 | 0.89 |

**The game.** In a carve the hull acts 0.65 m from the tail and the fins near 0.30 m (`out/p1-sideforce.md`). The first turn's yaw ledger has the fins carrying almost nothing, which is the 0.10 of the table: the weight is at the stance's middle.

**The sketch.** The same balance, with the hull at 0.64 m.

**What it changes.** Nothing. Clip 31's hips over the rear foot would put half or more of the side force on the fins, which is how a surfer loads them for drive or for a slide. It supports moving the weight back wherever the design wants the fins to carry more (D, and the 50° top if it falls short without it). After answer 2, holding the top of a clean lean is not such a place.

## 7. Checks I suggest

None of the first three needs a game run.

1. **Refit the hull's share against the vertical support.** In `tools/p1rows.py`, `side`, divide by `ld`·W·sin(rail), or by the water's own vertical force, and re-run the sketch's §5 tables. My pass expects 0.86 to 0.90 to 40°. The chain's balance note (the designer's doc edit 3) should carry the corrected figure.
2. **Is the high-side fin wet at 25 to 45° of rail?** The game samples each fin's immersion once, at mid-fin. If the outer fin is out, the two-fin row of answer 1 applies.
3. **The fins' force on a banked board.** Count its sideways part as cos(rail) of it.
4. **Report the rail's gap to the body through the catch** in every E arm, and consider a 50° arm without the weight's shift.
5. **Report the opening's peak outward roll and nose-out** (answer 4).

## 8. What is the owner's call

- **An aired, latched fin state.** It is the only sourced way to a lower fin force, it would about double the standable slip, and it would change every hard turn. Its numbers would be provisional (a strut's, not a fin's under a hull). It bears on his first choice: with today's fins a bounded drift at riding speed is 8 to 10°, and with a latch about 20°.
- **The hull's support direction** stays closed on this evidence.
- His three choices stand as asked. Answers 1 and 2 bear only on the first.

## 9. What stays open

- The designer's own check of answer 2. I ran one pass.
- Whether a fin under a hull airs at all, and when it re-wets: no measurement exists.
- The hull's side force past 40° of rail in a steady carve: no steady rows in the game, and no measurement past 15° of roll anywhere.
- The fins' share of a real carve: unmeasured.
- Whether E's opening reads as a twitch.

## 10. Sources

| Source | What it gave | Status |
| --- | --- | --- |
| [Falk et al. 2020, Appl. Sci. 10(3):816](https://www.mdpi.com/2076-3417/10/3/816) | Three- and four-fin sets, wetted, 0 to 45°: peak at 20°, plateau after (fig. 17) | opened; curve read by eye, about ±0.03 |
| [Breslin & Skalak 1959, NASA Memo 2-23-59W](https://ntrs.nasa.gov/citations/19980228299) | Aired and wetted side force of surface-piercing struts; opening angles; no closure at Froude 6 and 8 | PDF read directly; fig. 12 by eye |
| [Aguiar Ferreira et al. 2025, arXiv 2503.18015](https://arxiv.org/html/2503.18015v1) | Two states below about 15° | opened in the first read |
| [Brandner & Walker 2004, 15th AFMC](https://people.eng.unimelb.edu.au/imarusic/proceedings/15/AFMC00105.pdf) | A real fin, wetted: rounded peak, no drop to 26° | opened in the first read |
| [NACA TN 4187 (Savitsky, Prowse & Lueders 1958)](https://ntrs.nasa.gov/citations/19930085133) | Rolled plate's side force and lateral centre of pressure to ±15°; chine suction | through the knowledge base's reading (consults of 2026-11-15 and 2026-11-17); not reopened |
| [Forsyth et al. 2024, Sci. Rep.](https://www.nature.com/articles/s41598-024-58387-y) | Bottom turn: 99°, 0.96 s, 7.3 m/s, 42° of rail | opened in the first read |
| [Oggiano & Pierella 2018, Proceedings 2(6):309](https://www.mdpi.com/2504-3900/2/6/309) | A surfboard simulated in a manoeuvre; too constrained to give a share | opened |
| [Fin pressure during surfing, Sci. Rep. 2025](https://www.nature.com/articles/s41598-025-94834-0) | −7 and 17 kPa on one fin, about 300 N as an upper figure, slow turns on a river wave | opened |
| [Yiou et al. 2016, Front. Hum. Neurosci. 10:449](https://pmc.ncbi.nlm.nih.gov/articles/PMC5013047/) | The support moves the other way first in gait initiation | opened |
| [Hiraoka et al. 2014, J. Hum. Kinet. 42](https://pmc.ncbi.nlm.nih.gov/articles/PMC4234748/) | About 0.3 s from muscle onset to the body moving | opened |
| [Shayak 2016, arXiv 1611.03857](https://arxiv.org/abs/1611.03857) | Counter-steering into a turn, entry about 1 s | PDF read directly |
| [Rapture, bottom turn](https://www.rapturecamps.com/learn-to-surf/surf-maneuvers/bottom-turn) and [Seabreeze, bottom turn](https://www.seabreeze.com.au/Articles/Surfing/The-Bottom-Turn-Set-the-Line-on-the-Open-Face) | Coaching: inside rail, set at the base; no opposite press | opened; coaching, not measurement |
| Fajans 2000, Am. J. Phys. 68, 654 | Counter-steering | **not opened** (no copy reachable); not used |
| Harwood, Young & Ceccio 2016, JFM 800 | Hysteresis of aired foils | abstract only; not used for numbers |
| Falk et al. 2019, J. Fluids Struct. | The three-fin set's own paper | not opened; used only as reproduced in the 2020 paper's fig. 17 |

## 11. Limits, and where the notes are

- Curves read by eye from figures are good to about ±0.03 in coefficient. The aired curves are a strut's and stop at 28°.
- The table in answer 2 is one pass of medians over recorded rows. It was not re-run and the designer's tool was not changed.
- Everything marked computed uses the designer's own sketch functions, so it inherits the sketch's limits: flat water, the load at 1, three wet fins.
- Notes: `<scratch>/39s/advisor2/share-out.txt` (answer 2's table), `calc-out.txt` and `calc2-out.txt` (the other tables), `bin/` (the scripts), `dl/` (the sources' text and figures).
