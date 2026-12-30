# The board on the rising wall (`?wallGlide=on`)

*Surfer track, Claude Opus 5.6 at xhigh, 2026-12-30. Branch `claude/wall-glide`, from `claude/top-turn` 3eca570e2. A switch, off by default: without it every ride is today's, to the last digit.*

**In the owner’s game and in `main` since 30 December 2026 (`wallGlide=on` in the page’s list; the code’s own default stays off). "Today’s game" below is the game before that day.**

**The question.** As the board meets the rising wall its nose turns up at about 100 degrees a second, the flow meets the bottom at 20 to 50 degrees, the tail sinks 60 to 80 cm and the board stands still. The owner: "Shouldn't the
surfer with enough speed glide more through the wave and not get the board sucked in?"

**The answer.** No, it should not be sucked in. The bottom carried too little at a steep angle: at three beams wet 29 to 46 % less than towed flat plates at 12 to 30 degrees. So the tail sank, the angle grew, the drag grew with it, and the deck went under.
The old board needed about twice as much wet bottom on the wall as a towed plate to carry the same push. The new one needs 4 to 19 % more.

**The one check that matters.** Every step of the climbs (0.3 m or higher, 4 to 34 degrees to the flow), beside a towed flat plate 0.44 m wide that carries the same push at the same pace and angle. How many times the plate's wet length our board has under water, and how many times its tail's depth:

| wave (closing speed of surfer and crest) | wet length: today | joined version | **new hull** | tail depth: today | joined | new hull | climbs, steps (new hull) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Big 1, wave 5 (8.3 m/s) | 2.30 (13 steps only) | 2.26 | **1.19** | 1.81 (13 steps only) | 1.74 | 0.99 | 29, 729 |
| Big 2, wave 4 (7.0 m/s) | 2.17 | 1.86 | **1.09** | 1.64 | 1.25 | 0.70 | 19, 283 |
| Big 2, wave 6 (9.6 m/s) | 2.23 | 2.15 | **1.13** | 1.89 | 1.80 | 1.06 | 29, 805 |
| Medium 1, wave 4 (5.6 m/s) | 2.21 | 2.24 | **1.10** | 1.74 | 1.68 | 0.98 | 38, 813 |
| Medium 2, wave 6 (4.3 m/s) | 1.84 | 2.00 | **1.04** | 1.46 | 1.71 | 1.11 | 16, 198 |
| Medium 2, wave 8 (3.4 m/s) | - | 1.93 | - | - | 1.84 | - | nobody climbs |

Middle values. *The plate:* Savitsky 1964 to 15 degrees; above that Shuford 1957 (NACA TN 3939, equation 23) with the cross-flow of his **rounded edge** (1.15, not the 4/3 of his sharp-edged table) and Savitsky's standing water. Steps past 34 degrees are left out: nobody towed a plate there, and the old hull
often stood at more.
*Judge by the wet length.* On the wall the flow meets the bottom 1 to 6 degrees steeper than the surface does; a plate in a tank has both the same. So the depths compare two angles (that is why wave 4 of Big seed 2 reads 0.70), the lengths do not. Our length is the tail's depth over the sine of the board's angle to
the surface. Counted to the foremost patch that is wet at all (the rising wall touches the front, and patches count whole, 15 cm each) the new hull is at 1.2 to 1.9, the joined version at 2.3 to 3.0.
*The rest is known:* between one and three beams of wet length the law lies 3 to 15 % under equation 23 (section 3). It errs toward too little lift, not too much. No constant was changed after this count.

## 1. Why it happened: the ledger of one climb

Big seed 2, wave 6, joined version (`comeUp=across&turnForce=on&snapMove=rhythm`), the hand "nose C -25/0" (Crouch, the stick thrown over at 25 degrees below the line). Times are after the throw.

| s | what happens |
| --- | --- |
| 0.25 to 0.35 | The wall's water wets the front of the board, 1.48 m of 1.78. The push jumps from 0.70 to 0.87 m from the tail, the feet press at 0.76 to 0.80, and the nose starts up: 1 to 76 degrees a second |
| to 0.55 | The load grows from 0.8 to 2.2 body weights. The bottom carries only half to two thirds of a plate's lift, so it carries the load by tilting further: the flow goes from 9 to 28 degrees, the pace from 25 to 16 km/h |
| from 0.55 | The deck floods (dry share 1.0 to 0.2), the tail goes from 48 to 77 cm under, the flow meets the bottom at 62 degrees, 3 km/h is left |

The water's added mass, the fins and the friction are small beside this. The legs were ruled out by another round.

On Medium (seed 1, wave 4) most of the loss is honest: of the 567 J surfer and board lose on the climb, 484 are height gained.

## 2. The repair

Two pushes were missing (`STEEP_PLATE`, `columnShare` and `patchForce` in `src/physics/hullForces.ts`). Both stand square to the bottom, so each brings its drag with its lift. They act only while a surfer stands on the board.

- **`cross`, the plate's cross-flow:** 1/2 rho 1.15 sin² cos over the wet bottom (Shuford's equation 23), and the old push with the cosine squared, less what the cross-flow gives at 4 degrees. At 4 degrees and three beams nothing changes.
- **`column`, the standing water:** a bottom that runs deeper than the board is thick, its deck dry, is pressed by the water's whole column times 0.40 √λ (Savitsky's buoyant term). Under a wet deck it is gone. Beside a wall the water falls along, it
  presses less, as it does on the slab.
- **`square`:** the board's own support also stands square to the bottom where the deck is dry and the board planes.

`on` is these three and nothing else; a test holds `on` and `cross-column-square` equal to the last digit.

## 3. Beside towed plates

**Edge and spread. Read this before you correct a number.** The numbers are for a **rounded edge** (cross-flow 1.15, the roundest Shuford towed: 0.016 of the beam) because a surfboard's rails are rounder than that. His table is for **sharp** edges (4/3), so ours lies
5 to 8 % under it at three beams, on purpose. The push is spread along the length as before, **1/√x behind the spray root**.

Lift, times Shuford's equation 23 with the same rounded edge, at 60 m/s (no standing water), old hull → new:

| trim | 0.25 beam wet | 0.5 | 1 | 2 | 3 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| 4° | 1.18 → 1.04 | 0.99 → 0.89 | 0.92 → 0.85 | 0.93 → 0.90 | 0.97 → 0.97 | 1.04 → 1.10 |
| 8° | 1.12 → 1.02 | 0.93 → 0.89 | 0.84 → 0.85 | 0.83 → 0.91 | 0.84 → 0.97 | 0.86 → 1.08 |
| 12° | 1.06 → 1.00 | 0.88 → 0.88 | 0.78 → 0.86 | 0.75 → 0.91 | 0.75 → 0.97 | 0.74 → 1.07 |
| 18° | 0.99 → 0.97 | 0.81 → 0.87 | 0.72 → 0.85 | 0.67 → 0.92 | 0.65 → 0.97 | 0.63 → 1.06 |
| 24° | 0.93 → 0.92 | 0.76 → 0.85 | 0.67 → 0.85 | 0.62 → 0.91 | 0.60 → 0.97 | 0.57 → 1.05 |
| 30° | 0.88 → 0.88 | 0.72 → 0.83 | 0.63 → 0.84 | 0.59 → 0.91 | 0.57 → 0.97 | 0.54 → 1.05 |

At three beams, with the drag, the place of the push (wetted lengths in front of the tail edge) and, at 6 m/s, the standing water in it. "Towed" is Shuford's sharp-edged table at 12, 18, 24 and 30 degrees, his equation elsewhere; at 6 m/s
Savitsky 1964 to 15 degrees, above that Shuford with Savitsky's standing part:

| trim | lift, 30 m/s: old, new, towed | lift, 6 m/s: old, new, towed | drag, 6 m/s: old, new, towed (without friction) | place, 30 m/s: old, new, towed |
| --- | --- | --- | --- | --- |
| 4° | 0.032, 0.032, 0.034 | 0.051, 0.051, 0.046 | 0.005, 0.007, 0.003 | 0.66, 0.63, 0.80 |
| 8° | 0.064, 0.074, 0.079 | 0.086, 0.106, 0.099 | 0.012, 0.018, 0.015 | 0.66, 0.61, 0.75 |
| 12° | 0.094, 0.123, 0.133 | 0.117, 0.168, 0.155 | 0.023, 0.039, 0.038 | 0.66, 0.59, 0.72 |
| 18° | 0.135, 0.202, 0.214 | 0.159, 0.267, 0.296 | 0.047, 0.089, 0.096 | 0.65, 0.57, 0.68 |
| 24° | 0.170, 0.279, 0.303 | 0.195, 0.360, 0.412 | 0.078, 0.163, 0.184 | 0.64, 0.56, 0.65 |
| 30° | 0.198, 0.342, 0.369 | 0.223, 0.437, 0.515 | 0.116, 0.254, 0.297 | 0.62, 0.54, 0.63 |

**The known gap: the push stands 0.09 to 0.17 of the wetted length too far back,** further than before (0.01 to 0.14), because a plate's cross-flow stands at half the wetted length and the old push, which should then stand at 7/8, was left at 2/3. On a metre of wet bottom
that is 10 to 17 cm. The nose is held down more than a real plate would hold it.

**Why the third part (`root`) stays out.** It gathers the old push behind the spray root (x^−6/7) and puts the centre within 0.05 of the towed one. But then the surfer falls in the low turn on Big seed 2 wave 6: the three opening turns in Low at 1.7 s, the three in Crouch at 2.8 s, by balance,
and the 42 hands that go on from them are never ridden. On a rolled board the root line runs obliquely, and the push gathered at it moves to the inside rail as well as forward: on level water at 10.5 m/s and 30 degrees of roll the feet must press 133 mm toward the wave instead of 107
(`cross` 111, `column` 109, `square` 107, the three together 112), and the hardest turn falls from 1.1 to 1.3 g to 0.46 g. Set down flat at 10 m/s, the board also throws its nose up to 11 degrees in 0.2 s and leaves the water. The mean push at a short wetted length is not
the reason (it was put right first and the falls stayed), nor is the board's 15 cm patches (the push was given its true place inside each patch and the falls stayed). Whether real boards do this is open. The words `root` and `root76` (Savitsky's 0.75) stay for the bench.

## 4. On the wave: real surfers, today's game, the new hull

Six waves of the Canyon from the owner's usual start: Big (seed 1 wave 5, seed 2 waves 4 and 6) and Medium (seed 1 wave 4, seed 2 waves 6 and 8), 48 hands each: a low turn in Crouch or Low, let go at 40, 25 or 15 degrees below the line, then the stick thrown over or held, with the Snap's
button and without. "Today" is the game as it is; "joined" has the new low turn, turning rule and Snap (`comeUp=across&turnForce=on&snapMove=rhythm`); "new hull" is joined with `wallGlide=on`. Medians over the climbs of 0.3 m or higher that the surfer finishes standing; ranges are the waves' medians (today has none on Medium 2 wave 8, the new hull neither).

| quantity | real surfers (source) | today | joined | new hull |
| --- | --- | --- | --- | --- |
| tail under on the climb, deepest | not readable in any clip; a towed plate at our push, pace and angle: 13 to 26 cm | 14 to 68 cm | 21 to 77 cm | 14 to 32 cm |
| angle of the bottom to the water | 0 to 10 degrees at the foot; higher up not readable (8 climbs) | 16 to 53 degrees | 17 to 31 | 11 to 15 |
| share of the climb over 20 degrees | - | 0.00 to 1.00 | 0.00 to 0.80 | 0.00 to 0.16 |
| pace in the middle of the face | 4 to 7 m/s, by eye, ±35 % (8 climbs) | 3.6 to 5.3 m/s | 4.4 to 5.3 | 5.0 to 5.8 |
| pace at the highest nose | about half of that, never standing still before it | 3.6 to 4.7 m/s | 3.3 to 4.4 | 4.4 to 5.0 |
| nose above level at its highest | 40 to 80 degrees | 20 to 57 | 22 to 57 | **16 to 37, too low** |
| wet from the tail, share of the length | 0.35 to 0.65 at most | 0.58 to 0.75 | 0.67 to 0.76 | **0.67 to 0.80, too much** |
| foot of the wall to the highest nose | 0.35 to 0.65 s | 0.19 to 0.53 s | 0.21 to 0.48 | 0.17 to 0.47 (short where the climb is small) |
| weight | hips over the rear foot, front leg long | front foot 0.40 to 0.54 | 0.46 to 0.66 | **front foot 0.47 to 0.70** |

Real surfers: eight climbs in the owner's clips, read twice, blind. The speed a real surfer keeps from the low turn to the turn back, 0.92 (Forsyth 2024: 6.7 over 7.3 m/s), is a ratio between the means of two kinds of turn and is not set beside our climbs: ours keep 0.69 to 0.97 from the
foot of the wall to the highest nose (today 0.49 to 0.86, joined 0.50 to 0.78).

**Wave by wave.** "Over the climb standing": the climbs the medians rest on. Falls are seconds after the stand.

| wave | arm | over the climb standing | down within 5 s, 8 s | tail deepest / middle, cm | angle | share over 20 | km/h at the foot, middle, highest nose | highest nose |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Big 1, wave 5 | today | 1 of 48 | 41, 42 | 67 / 57 | 53 | 0.76 | 27, 13, 13 | 57 |
| Big 1, wave 5 | joined | 6 of 48 | 41, 42 | 43 / 41 | 31 | 0.80 | 21, 17, 16 | 41 |
| Big 1, wave 5 | **new hull** | 29 of 48 | 27, 39 | 28 / 27 | 15 | 0.16 | 20, 19, 17 | 34 |
| Big 2, wave 4 | today | 14 of 48 | 29, 42 | 22 / 21 | 22 | 1.00 | 20, 18, 16 | 26 |
| Big 2, wave 4 | joined | 25 of 48 | 14, 40 | 21 / 20 | 17 | 0.00 | 19, 17, 15 | 22 |
| Big 2, wave 4 | **new hull** | 19 of 48 | 5, 34 | 14 / 10 | 12 | 0.00 | 19, 18, 17 | 16 |
| Big 2, wave 6 | today | 13 of 48 | 35, 41 | 68 / 49 | 43 | 0.80 | 29, 17, 15 | 56 |
| Big 2, wave 6 | joined | 13 of 48 | 25, 42 | 77 / 44 | 25 | 0.60 | 27, 19, 13 | 57 |
| Big 2, wave 6 | **new hull** | 29 of 48 | 5, 38 | 32 / 28 | 15 | 0.00 | 24, 21, 18 | 37 |
| Medium 1, wave 4 | today | 20 of 48 | 40, 42 | 34 / 32 | 23 | 0.63 | 25, 19, 14 | 37 |
| Medium 1, wave 4 | joined | 21 of 48 | 38, 42 | 27 / 25 | 19 | 0.38 | 21, 19, 15 | 32 |
| Medium 1, wave 4 | **new hull** | 38 of 48 | 27, 39 | 20 / 18 | 11 | 0.00 | 23, 21, 16 | 27 |
| Medium 2, wave 6 | today | 8 of 48 | 42, 42 | 14 / 13 | 16 | 0.00 | 20, 18, 17 | 20 |
| Medium 2, wave 6 | joined | 38 of 48 | 39, 42 | 26 / 25 | 18 | 0.29 | 22, 18, 13 | 27 |
| Medium 2, wave 6 | **new hull** | 16 of 48 | 11, 40 | 17 / 17 | 12 | 0.00 | 21, 18, 16 | 22 |
| Medium 2, wave 8 | today | 0 of 48 | 42, 42 | - | - | - | - | - |
| Medium 2, wave 8 | joined | 20 of 48 | 41, 42 | 28 / 28 | 19 | 0.12 | 20, 16, 12 | 29 |
| Medium 2, wave 8 | **new hull** | 0 of 48 | 11, 41 | - | - | - | - | - |

**What the falls say.** Within 5 s of the stand 231 (today), 198 (joined), 87 (new hull) of 288; by 8 s 251, 250, 231. Hand by hand against the joined version the new hull falls more than 0.25 s sooner 16 times and later 206 times. So it gives a second or so, not a ride: most falls are put off.
On Medium seed 2 wave 8 no hand climbs a wall on the new hull, 20 of 48 do in the joined version. The water there never stands steeper than about 17 degrees, the low turn comes 0.3 to 0.5 s later, and the board runs over the low crest and sinks behind it at 5 to 6 s. Fewer early falls are no better rides there.

**How fast surfer and wave meet.** Surfer and crest come together at 7.0 to 10.0 m/s on Big, 2.4 to 6.5 on Medium, about the same with both hulls. In the clips it is about 2 to 4. The load of 1.3 to 1.5 kN behind the 26 to 32 cm on Big comes from there, not from the hull.

## 5. What it costs, said plainly

- **Fewer turns back.** Strict count to 20 degrees below the line, 252 hands with the Snap, six waves: 9 (today), 47 (joined), 20 (new hull); to 45 below 7, 24, 5. Some of the joined version's came from a board standing on its sunk tail and turning like a post: on Big seed 1 wave 5 and seed 2 wave 6 the flow passed 40 degrees
  in 17 of its 20 turns back (new hull 1 of 11), over all six waves in 20 of 53 (new hull 12 of 51), in a looser count that also takes turns the surfer falls out of. The Snap was tuned on that board.
  The new one planes on at about 5 m/s and waits for a lean that the Snap does not give: in the half second after the highest nose the bank is still 32 degrees on the old side and the feet carry 0.16 body weights (Big seed 2 wave 6). Nothing says the hull resists the turn: it is wet to 0.58 of the length there with both hulls (clips 0.35 to 0.65).
- **The nose rises less,** 16 to 37 degrees where the clips show 40 to 80. The steep nose of the old hull came from the sunk tail. A real one comes from a board that heads up the wall; ours meets it about 27 degrees up from along the wave. Part of it is the push that stands too far back (section 3).
- **The low turn comes round later.** On flat water at 10 m/s, stick 0.8 in Low: 32 degrees after 1 s instead of 41, 56 and 56 after 2 s. On the waves it reaches the same heading 0 to 0.3 s later on Big and 0.2 to 0.5 s later on Medium. The balance's own law of the water was fitted on the old hull.
- **On flat water it runs flatter when slow:** 8.4 to 9.1 degrees of trim at 5.4 m/s instead of 11.5 to 12.7 (the notes' value for real boards is 9 to 12 at 6 m/s, so it is now at or a little under the low end), 6.5 to 7.0 instead of 6.8 to 7.6 at 7.3 m/s, the same at 10. It is nowhere faster.
- **Set down flat at 13 m/s in Crouch the surfer falls** within 0.6 s, as with the old hull; in Low the new hull holds and the old one does not.
- **Price:** 0.05 to 0.06 ms a step on the M4 Pro (0.79 to 0.84, surfer and board on flat water). About 0.1 ms on the M1 by guess, not measured.

**The hand of the film.** Big seed 2 wave 6, Crouch and the stick 0.75 at the stand, the Snap's button at 3.41 s after it, the stick over at 3.65 s. The tail's depth is from the recorded sea (the same hand; its falls come a tenth of a second sooner than the film's), the rest from the film's own rides.

| | joined version, the film the owner saw | on the new hull, with the Snap that puts the hips back |
| --- | --- | --- |
| tail deepest on the climb | 89 cm | 39 cm |
| highest nose | 62 degrees | 29 |
| slowest pace on the climb | 12 km/h | 21 |
| 45 degrees below the line | 0.35 s after the highest nose | never, 14 below at the furthest |
| fall, after the stand | 4.98 s | 5.23 s |

So the new hull alone does not make the turn at the top. It takes away a false one.

## 6. Plain riding, first turns and the pump

The owner's usual start, 17 hands a wave: straight in Mid, Crouch and Low; the stick to the side at once or 1 s after the stand (0.6 or full, three stances); the pump. Big seed 1 waves 1, 3, 5, 6, 7; Big seed 2 waves 4, 5, 6, 8; Medium seed 1 waves 1, 3, 4, 5; Medium seed 2 waves 6, 7, 8, 10. Order: today / joined / new hull.
Medians; degrees round only over hands where all three stood through the 2 s, the pace after 5 s where all three still stood (how many in brackets).

| | hands | top pace of the first drop, km/h | 5 s after the stand, over ground | round after 1 s | round after 2 s | lean | down by 3 s | by 5 s | by 8 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Big, straight | 27 | 42.3 / 42.3 / 42.2 | 21.7 / 21.7 / 20.8 (24) | - | - (0) | - | 0 / 0 / 0 | 2 / 2 / 2 | 19 / 19 / 16 |
| Big, turn at once | 54 | 42.0 / 42.3 / 42.2 | 22.4 / 22.8 / 21.9 (30) | 9 / 11 / 10 | 27 / 27 / 27 (39) | 29 / 31 / 30 | 13 / 14 / 9 | 17 / 21 / 10 | 40 / 41 / 30 |
| Big, turn at 1 s | 54 | 43.0 / 42.9 / 42.7 | 22.4 / 22.3 / 21.7 (27) | 15 / 13 / 12 | 40 / 44 / 38 (42) | 33 / 40 / 39 | 6 / 6 / 3 | 17 / 23 / 13 | 43 / 42 / 36 |
| Big, pump | 18 | 42.8 / 42.8 / 42.4 | 24.2 / 24.2 / 24.4 (6) | 18 / 17 / 17 | 48 / 50 / 46 (11) | 38 / 42 / 39 | 5 / 6 / 5 | 7 / 10 / 8 | 11 / 11 / 11 |
| Medium, straight | 24 | 33.4 / 33.4 / 33.2 | 15.2 / 15.2 / 14.9 (19) | - | - (0) | - | 2 / 2 / 0 | 5 / 5 / 3 | 24 / 24 / 21 |
| Medium, turn at once | 48 | 33.5 / 34.1 / 34.0 | 20.4 / 23.7 / 23.2 (14) | 13 / 17 / 14 | 43 / 53 / 46 (43) | 29 / 35 / 31 | 10 / 18 / 4 | 25 / 33 / 18 | 39 / 38 / 33 |
| Medium, turn at 1 s | 48 | 33.5 / 33.8 / 33.7 | 21.9 / 21.9 / 21.1 (3) | 18 / 23 / 19 | 53 / 62 / 54 (39) | 31 / 40 / 35 | 8 / 7 / 2 | 37 / 44 / 27 | 46 / 46 / 43 |
| Medium, pump | 16 | 33.6 / 34.7 / 34.6 | 6.7 / 8.6 / 22.9 (1) | 22 / 24 / 21 | 70 / 87 / 81 (15) | 40 / 46 / 45 | 4 / 8 / 3 | 13 / 15 / 10 | 16 / 16 / 14 |

The new hull is never faster: no drag was lowered and nothing pushes. It falls less in the first turn. On Medium it gives back 7 to 8 of the 9 to 10 degrees the joined version had won in the first turn, on Big all of them.
**Early falls it brings,** more than 0.25 s sooner than the joined version: 10 of 289 hands (183 fall later). By name, stance, stick, seconds to the start: Big 1 wave 6, pump Crouch, 0.1: 5.38 -> 2.52; Big 1 wave 7, pump Crouch, 0.1: 3.15 -> 2.67; Big 1 wave 1, turn Crouch, 1.0 1.0: 4.55 -> 3.00; Big 2 wave 5, pump Crouch, 0.1: up -> 2.88; Big 2 wave 4, turn Crouch, 1.0 1.0: 4.50 -> 4.03; Medium 1 wave 4, straight Mid: 6.88 -> 6.60; Medium 1 wave 5, turn Low, 1.0 1.0: 4.55 -> 4.03; Medium 1 wave 4, turn Mid 0.1 0.6: up -> 6.95; Medium 1 wave 4, turn Mid 1.0 1.0: 2.87 -> 2.50; Medium 2 wave 7, turn Mid 0.1 1.0: 2.98 -> 2.08.
Four of the five on Big were looked into; three of them end the same way: full lean at 32 to 39 km/h, the feet at 110 to 130 mm toward the wave, which is as far as they reach; the board rolls back flat under them within 0.3 s and the load falls away, while the balance still counts on a reserve. Its law of the water (`balance`) was fitted on the old hull and
does not know that this one rights itself harder. Refitting it is another branch's work (`claude/new-hull-picture`); it changes nothing here.

## 7. Earlier tries of the same

- **Step 3.2r (14 November 2026)** built Shuford's cross-flow with the sharp edge, measured it and parked it: it moved the carve by nothing (the board ran at 6 degrees there) and failed ten of the old surfer's tests. This round needs it because the wall brings 15 to 50 degrees, takes the rounded edge, and acts only
  while a surfer stands. `../../new-rider/3.2/README.md`, section 5.
- **W1s (2 December 2026)** put 0.55 of the water's column under a dry deck: 1 to 2.5 degrees less trim below 5 m/s, but the slow board turned less and fell more, a trade. Here the share follows Savitsky's own term and the length wet. `../pitch-ledger/README.md`, section 6.

## 8. What is not settled

- NASA's reports (TN 3939, TN 4187) could not be opened again this night, too large for the reader. The values are those the project's notes took from them in November: Table I at three beams 0.133, 0.214, 0.303, 0.369; equations 23 and 25; figure 3's edges.
- Our board runs at a speed coefficient of about 2 to 5; Shuford towed at 9 to 18, Savitsky's fit covers 0.6 to 13. Past 34 degrees and 15 degrees of roll nobody towed a plate: there the law is carried on, not measured.
- No surfboard's rail was ever towed as an edge. 1.15 is the roundest plate; sharp tail edges would lift up to 5 to 8 % more.
- Nobody lies, paddles or stands up on the new hull: it acts from the moment the surfer stands. At that moment the push changes in one step.
- The place of the push (section 3).

## 9. How to ride it again

`tools/ride.ts` (recorded seas, plans of hands; `ARMS`, `WAVES`, `SEA`, `PLANS`, `OUT`), `tools/plates.ts` (towed plates; `EDGE=1` and `TABLE=<m/s>` print the tables above), `tools/flat.ts` (a surfer on flat water), `tools/held.ts` (a surfer held at rising speed: the trim swings by 0.8 to 1.7 degrees above 9 m/s with either
hull, so the new one does not porpoise more). Tests: `src/physics/wallGlide.test.ts`, `src/game/PhysicalMode.test.ts`.
**Off is today's:** 96 rides (Big seed 2 wave 6, today and joined) are the same to the last digit across two builds of the hull code, and the tests hold a lying surfer and an empty board equal with the switch on.

## 10. Three lines for the owner's page

- **What it does:** on the steep wall the bottom of the board now carries about as much as a real plate towed over water, so the tail stays up and the board keeps running.
- **Feel it in a minute:** Big waves, the usual start. Hold Crouch and the stick into the wave right after standing up; let the stick go after about three seconds and ride up the wall. The board should run on to the lip instead of digging in. The turn back at the top is not better with it, rather harder.
- **Before:** on that climb the tail sank 70 to 80 cm on the wave of the film and the board nearly stopped, 13 to 15 km/h at its steepest; now about 30 cm and 18 km/h.

