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
| highest nose | 62 degrees | 31 |
| slowest pace on the climb | 12 km/h | 16 |
| 45 degrees below the line | 0.35 s after the highest nose | never, 2 below at the furthest |
| fall, after the stand | 4.98 s | 5.12 s |

Corrected on 30 December: until then the right column told a ride in which the Snap was never pressed (the scout program of the film read the button as another move). The left column stands.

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

## 11. A second low turn before the turn at the top (30 December, the test version's code)

**The question:** how near does a player's hand bring the turn at the top to the clips' when it comes out of a second low turn? Bench on recorded seas, the switches `comeUp=across&turnForce=on&snapMove=light&wallGlide=on`, eyes 0.15 to 0.2 s late. `tools/second.ts`.
**A turn is counted only if it is one** (`turn` in the notes): the nose from above rises to 10 or more and comes to 45 below the crest's line, never stands steeper than 45 degrees out of the water, the board never runs slower than 2 m/s through the water from the highest nose on, and the feet carry 0.35 body weights or more as it passes 45 below. A board that stands on its tail and swings round on the spot isn't one: on Big seed 1 wave 5 that took out 35 of 64.

**The recipe, chosen on four waves:** when the surfer is low on the face (0.15 to 0.35 of it) with the nose 30 to 60 degrees below the crest's line and at least 5 m/s through the water, full stick into the wave again; as the nose is 25 below, press the Snap and throw the stick back at the same moment.

**On waves it was not chosen on:** 120 of 428 presses come to 45 below from above (28 %) with no stance in the second low turn and 126 of 421 (30 %) in Low, on 12 waves of Medium and Big; two more waves (Big seed 3 wave 5, Medium seed 3 wave 4) never offered the place.

| | Medium, 334 turns, 4 waves | Big, 294 turns, 3 waves | the clips |
| --- | --- | --- | --- |
| highest nose, seen from the beach | 21 / 25 / 32 | 21 / 24 / 29 | 32 / 61 / 125 |
| highest nose, from above | 13 / 21 / 34 | 13 / 23 / 35 | - |
| highest nose to 45 below, s (ours from above) | 0.52 / 0.70 / 0.90 | 0.49 / 0.73 / 0.98 | 0.27 / 0.40 / 0.65 |
| quickest turning, degrees a second | 154 / 180 / 219 | 149 / 172 / 194 | 430 to 570 |
| low turn to leaving the bottom, s | 0.43 / 0.66 / 1.06 | 0.54 / 0.72 / 1.01 | 0.26 / 0.34 / 0.42 |
| push in it, body weights | 1.37 / 1.53 / 1.76 | 1.49 / 1.64 / 1.85 | 1.23 / 1.45 / 1.86 |
| quickest rise of the hips, m/s | 0.9 / 1.3 / 1.8 | 1.2 / 1.8 / 2.2 | 1.9 / 3.0 / 3.7 |
| crest gains on the surfer, m/s | -0.3 / 1.7 / 4.2 | 1.0 / 4.4 / 5.4 | 2 to 4 |

Low, middle and high value (a tenth, half and nine tenths of the turns). Down within a second of 45 below: 157 of 334 and 114 of 294.

- **As the beach sees it, none comes round:** 0 turns on any wave reach 45 below there from a nose 25 up or more. The board points up the wave while it lies flat on it; what is a turn from above looks level from the beach. The water under the board stands at 10 to 15 degrees there, the clips' at 50 and more.
- **What limits it is the wall, not the hand:** the push is the clips'. The rise is half theirs and the wall under the surfer a quarter as steep.
- **A person's hand:** the 20 best turns of a wave, all three moments (stick, button, throw) off by chance. Off by 0.05 s in the middle: 82 of 160 still come round on Big seed 2 wave 6 and 109 of 160 on Medium seed 2 wave 6. Off by 0.10 s: 60 and 73. The start of the low turn is the most sensitive of the three.
- **Where the crest gains less than 2 m/s on the surfer** more come round (272 of 1,339 presses against 93 of 2,135 where it gains more).
- **The start 30 m nearer to the reef brings nothing here:** Big seed 2 waves 4, 5 and 6: 35 of 381, 125 of 1,173 and 0 of 154 presses; from the usual start 349 of 1,642 on wave 4 and 56 of 726 on wave 6.
- **`railWet=on` is a warning, no verdict:** on Medium seed 2 wave 6 as many turns as without it (141 to 45 below before, 151 with it, of the same hands), on Big seed 2 wave 6 13 and 2, and more falls between the two turns.

## 12. Back to the steep wall: where it stands, who gets there, what a throw does there (30 December)

Bench: the seas of the Canyon stored to 13 s after the stand, no water moved by the surfer; from here on `comeUp=quick`. "The water passes 20 degrees" is the slope under the board.

**Where an unbroken wall stands** (steepest metre of the face, no surfer):
| | 45 degrees or more | 50 or more | along the wave | crest toward the beach |
| --- | --- | --- | --- | --- |
| Big seed 1, waves 1, 3, 7 | 9.5 to 12 s after the stand, 2 to 2.5 s long | 9.5 to 12 s | 50 to 73 m | 6.8 to 8.5 m/s |
| Big seed 1, waves 5, 6 | never (36 at most) | never | - | - |
| Big seed 2, waves 4, 5, 6, 8 | - | 9.5 to 12.5 s, 1 to 1.5 s long | 52 to 75 m | - |
| Medium seed 1, waves 3, 4 | 8.5 or 9 s to 13 s and on | 9 to 12.5 or 13 s | 52 to 86 m, 6 to 8 m long | 6.0 to 6.5 |
| Medium seed 1, wave 5 | 10.5 s to 13 s and on | 12.8 s on | 53 to 74 m | 5.2 to 5.5 |
| Medium seed 1, wave 6 | 11.2 to 12.8 s | never (48) | 61 to 71 m | 4.8 |
| Medium seed 1, wave 1 | never (40) | never | - | - |
On Medium the wall stands right in front of the edge of the white and runs along with it at 6 to 7 m/s for 2.5 to 4 s.

**Who gets there on Big.** Out of a second low turn, a surfer arrives (the crest 4.5 m behind) upright in most rides, 18 such starts are kept as plain keys. The nose hardly ever points up the wave: of 1,502 arrivals looked for with that aim 24 had it 35 up or more at 5 m/s or more, 5 of them upright within 25 degrees, and the crest runs over them (it gains 14 m/s on a surfer who heads up the wave). A start of the other kind, 8 m/s and more, nose 15 to 35 below, the crest gaining 5 m/s at most, upright, a wall of 50 to come, came 5 times in 2,437 arrivals.

**A turn over the wave's back is not a turn down.** From the beach a nose can go 20 or 45 below while the board, seen from above, still points up the wave: it leaves over the back. Every grid is therefore read in both views; a turn counts if the nose from above is 10 or more below the crest's line at that moment.
| press and throw from | hands | beach 20 below (over the back) | beach 45 below (over the back) |
| --- | --- | --- | --- |
| a nose 51 up | 714 | 29 (29) | 0 |
| upright, wall 57 | 216 | 79 (0) | 37 (0) |
| upright, 0.4 s later on the same wave | 204 | 5 (0) | 1 (0) |
| the second, tick by tick | 80 and 104 | 25 and 50 (0) | 8 and 26 (0) |
| a nose 44 up | 24 | 0 | 0 |
| 8 m/s, nose 21 below (Big seed 2 wave 5) | 144 | 5 (0) | 0 |
| 8 m/s, nose below (Big seed 1 wave 1) | 144 | 24 (0) | 17 (0) |
| the first of these two and its neighbour, thrown 0.4 s and more after the arrival | 94 | 0 | 0 |
All that come round start from a nose at the crest's line or below: a turn down from the line, not off the top. They last 0.2 to 0.6 s after the throw.

## 13. Why the wall throws a surfer who only stands (30 December)

**Nobody has to throw anything.** From 18 starts on Big with nothing pressed 17 fall 0.35 to 1.05 s after the arrival, 0.23 to 1.0 s after the water passes 20 degrees. The one that stands goes over the crest on a wall of 41 degrees. No stance, Crouch, Low, and Low let go at 30 degrees differ by 0.05 s. **On Medium the same:** put down upright in the pocket of waves 3, 4 and 5 (3 and 5 m from the white, 2 to 4 m in front of the crest, 6.5 to 8.5 m/s, 126 places) 1 stands one second, the middle falls after 0.43 to 0.53 s.
**What happens** (Big seed 2 wave 5, no stance): the wall pushes the board toward the beach from under the body. The board is 0.24 m ahead of the hips after half a second, 0.48 m after 0.8 s; the feet go to the wave's side to catch the body, are at the sole's edge (130 mm) after 0.6 to 0.7 s, and that press rolls the deck INTO the wave: deck 43 into the wave on water 62 the other way. The load is 1.0 to 1.5 body weights.

**The face's push in the balance's picture is missing on this side.** `facePush` gives none on the high rail (the deck flatter than the water). What the body got past the picture's word in the rides (15 starts, feet inside 120 mm, load over half, toward the wave's side):
| water under the board | ticks | the rule, rad/s2 | the body, middle | the lean toward the beach that would hold it |
| --- | --- | --- | --- | --- |
| 10 to 15 degrees | 109 | 0.1 | 0.8 | 4 degrees |
| 15 to 20 | 84 | 0.1 | 2.8 | 15 |
| 20 to 25 | 70 | 0.1 | 3.9 | 21 |
| 25 to 30 | 65 | 0.1 | 5.1 | 27 |
| 30 to 40 | 89 | 0.0 | 5.9 | 32 |
| 40 to 50 | 30 | 0.0 | 7.3 | 40 |
From 15 degrees on the body would have to stand about square to the water. Nothing is refitted.

**Tried on the bench (a copy of `tools/way.ts` that hands the balance the stored water some tenths of a second ahead; not kept here, its forms are closed), nothing pressed; standing 1.0 / 1.5 / 2.0 s after the water passes 20 degrees:**
| | starts | 1.0 | 1.5 | 2.0 | body as the wall stands at 40 |
| --- | --- | --- | --- | --- | --- |
| today | 15 | 2 | 1 | 0 | -18 (into the wave) |
| the water's balance has the whole command (it had it already) | 15 | 2 | 1 | 0 | -17 |
| it is told the tilt 0.1, 0.2, 0.3, 0.4, 0.5 s ahead, without the limit of 8 degrees | 15 | 2 | 1 | 0 | -17, -18 |
| the lean asked goes to the beach by a third, two thirds, all of the tilt 0.3 s ahead (30 at most) | 15 | 4, 5, 7 | 1, 3, 2 | 0, 0, 1 | 7, 21, 26 |
| by two thirds and all of the tilt of now | 13 | 2, 2 | 1, 1 | 0, 0 | 4, 9 |
| by the tilt 0.3 s ahead, kept as long as the wall stands: half, two thirds, 0.85 | 13 | 4, 5, 5 | 1, 0, 1 | 0, 0, 1 | 18, 26, 33 |
| by the crest's gain, atan(gain / (tau g)), tau 0.3, 0.4, 0.6 s, no more than the steepest tilt up to the crest, told by what stands now | 14 | 0, 1, 2 | 0 | 0 | 30 |
(today's 13 or 14 of the last three lines: 1 / 0 / 0.) The bar was half of them for 1.5 s: **no form passes, all are closed.**
- **Foresight in the gains does nothing** because the lean asked stays upright with the stick centred, and the picture lets the push into the aim only where a lean is asked.
- **A lean in time does carry a surfer up the wall:** on one start the board goes from 2.1 to 6.4 m/s toward the beach, the crest's own speed, and stands on the wall at 0.6 of its height for 0.4 s; then they come down the face at 7 to 13 m/s.
- **What fails is the way back.** Going over takes 0.3 s with the wall's help. Coming back has nothing to help it: the feet hold about 8 degrees, the body lies at 30 to 40 as the push ends, and it falls over the beach side.

**And with the lean, a throw?** From three starts on two waves (Big seed 2 wave 5, Big seed 1 wave 1): the stick thrown to the beach as the water under the board first stands at 20, 30, 40, 50 degrees and 0.1 s after 50, full and three quarters, alone and with the Snap pressed 0.35 s before; the lean by all of the tilt 0.3 s ahead, or none. 60 hands with the lean, 60 without.
| | thrown | beach 20 below, both views, feet still pressing | beach 45 below, feet still pressing | highest nose, beach |
| --- | --- | --- | --- | --- |
| without the lean | 40 | 0 | 0 | 25 at most |
| with it, stick alone | 26 | 18 | 0 (2 reach it falling) | 13 at most |
| with it and the Snap | 30 | 24 | 0 (10 reach it falling) | 13 at most |
"Pressing": 0.35 body weights or more at that moment, 2 m/s or more, the nose never over 45 out of the water. They come to 20 below 0.12 to 0.37 s after the throw, best at 20 to 30 degrees of water; the surfer who only leans gets there too, at most 0.15 s later. The quickest turning is 25 to 130 degrees a second in most, 206 in one; the clips' 430 to 570.
**The order matters.** Lean first, and the board never climbs: from above the nose stays 20 below the crest's line, and what comes is a turn DOWN FROM THE LINE. Climb first with the lean during it, and it is a turn OFF THE TOP. The second is what the clips show; it belongs to the Snap's own rule (`claude/top-turn`), not to the surfer who stands.

The forms were ridden on Big's stored seas only; the form by the crest's gain was never ridden on Medium's surfers beside the wall (section 14).

## 14. On Medium the waiting place decides who rides beside the wall (30 December)

Bench: Medium seed 1, waves 3, 4, 5, the sea stored to 13 s after today's surfer stands; the same eight hands from each place (`tools/way.ts`, STARTS), chosen from 64 for lasting longest from today's place. "Beside the wall": 1 to 6 m in front of the crest, up to 12 m past the edge of the white, 6.5 m/s or more through the water, a wall of 45 degrees or more within 2 m, at any moment from 8.5 to 12 s.

| waiting place | wave 3 | wave 4 | wave 5 | down by 6.5 s |
| --- | --- | --- | --- | --- |
| today's | 0 of 8 | 0 | 1, 0.2 s long | 8 of 24 |
| 5 m further along | 0 | 0 | 1, a moment | - |
| 10 m | 0 | 0 | 2, 0.6 s at most | - |
| **15 m** | **4**, 0.4 to 1.2 s | **5**, two of them 3.4 s, one 1.6 s | 1, a moment | 9 of 24 |
| 20 m | outside the kept water | outside | outside | - |
| `canyonStart=near` (24 m along, 30 m in) | wave not caught | 0 | 0 | - |

- **Why:** the edge of the white runs along the wave at 7.6 m/s on wave 4 and 7.3 on wave 3 (4 to 9 s after the stand), the surfers who last make 5.3 and 5.0 in the middle, 6.4 and 5.8 at best. At 4 s they are 1 to 2 m behind it, at 9 s 12 to 13 m. No riding along the wave catches up; a place further along does. From 10 m the white reaches everybody at 8 s: the worst place.
- **Wave 5 is slower** (6.2 m/s): from 15 m they ride 14 to 16 m ahead of the white, too far; its wall stands only from 10.5 s on.
- **A paddler needs 17 to 18 s** for 15 m along with the turn back (still water, the game's code), and is carried 11 to 17 m toward the beach by it.
- One sea and three waves: a find, not a rule.
- **Metre by metre, the same eight hands:** in front of the breaking lip from 8.5 to 12 s ride 3, 3, 4, 5, 6 of 8 from 12, 13, 14, 15, 16 m on wave 4, and 2, 3, 3, 4, 3 on wave 3 (17 and 18 m end the kept water). The place is 12 to 16 m wide at least, no spot to find to the metre. Most of these still fall within a second or two; 2 hands of 8 ride there for 3 s and more on wave 4, 1 or 2 on wave 3.

**On Medium's second sea and on Big** (seed 2, five waves; Big seed 1, the five waves both places catch; the same eight hands):

| sea | start | rides | down by 3 s | down by 6.5 s | still up at 9 s | beside the wall (half a second and more) |
| --- | --- | --- | --- | --- | --- | --- |
| Medium 1 | today | 24 | 2 | 8 | 14 | 1 (0) |
| | 15 m along | 24 | 2 | 9 | 12 | 10 (6) |
| Medium 2 | today | 40 | 6 | 14 | 26 | 1 (1) |
| | 15 m along | 40 | 6 | 15 | 9 | 7 (7) |
| Big 1 | today | 40 | 13 | 20 | 12 | 3 (3) |
| | 15 m along | 40 | 20 | 26 | 6 | 1 (0) |

- **Medium seed 2 agrees, with a price:** more surfers come beside the wall, and the wall throws more of them; the rides get shorter (middle 12.6 to 7.4 s). The wall of 45 degrees stands on all five waves, 54 to 84 m along, from 9 to 13 s; surfers come beside it on two.
- **On Big it does harm:** more fall at the start, one more wave isn't caught, nobody rides beside the wall for half a second.
- **As many waves are caught from every place:** on Medium seed 1 five of nine swells, the same five, from 0, 5, 10, 15 and 20 m along (`tools/catches.ts`); of five plain riders each, 20 of 25 are down by 6.5 s from 15 m, 18 from today's place.
- The trial start is `?canyonStart=along` (`claude/start-along`, `docs/research/start-along.md`): Medium alone, off by default.

## 15. The turn at the top from beside the wall, on Medium (30 December)

Bench: Medium seed 1, wave 4, the sea stored to 13 s after the stand, the start 15 m further along (section 14), `turnForce=on&wallGlide=on` and `snapMove=wall` (the rule of 25dda36da) or `light`; tools `way.ts`, plans and readers described in the tools' heads. The way in is the same eight hands as in section 14; the low turn begins 8.6 to 9.85 s after the stand, when the surfer rides at the foot of the wall 2 to 4 m in front of the crest.

**How it goes, in a player's words:** beside the wall let the stick home for half a second; full stick into the wave in Crouch or Low for 0.6 to 0.7 s; let go and press the Snap at once; 0.15 to 0.3 s later throw the stick to the beach, just before the water lifts the board.

| | the best rides | the clips |
| --- | --- | --- |
| nose at the top, from the beach | 24 to 39 up | 30 to 58 (their highest nose 32 / 61 / 125) |
| share of the wall there | 0.27 to 0.60 | 0.5 to 0.95 |
| from the top to level / 20 / 45 below | 0.17 to 0.23 / 0.23 to 0.30 / 0.28 to 0.57 s | 45 in 0.38 to 0.50 |
| the crest gains on the surfer at the top | 2.0 to 5.8 m/s | 2 to 4 |
| feet from the let-go to the top | 1.1, then up to 2.2 body weights | 1.2 to 1.9 |
| after 20 below | the feet go light (0.2 to 0.7), the board is lost 0.4 to 0.9 s after the top | 0.46 body weights 0.1 s after the top, 0.01 after 0.2 s |

A whole turn: nose 24 or more up, level again with 0.35 body weights or more on the feet and 2 m/s or more, 45 below in the beach's view and at least 10 below the crest's line from above.

**The door, in hundredths of a second** (`snapMove=wall`, 1,620 throws: 2 ways in, 3 moments, stick home 0.4, 0.6, 0.8 s, let-go 0.60 to 0.76 s after the low turn's start in steps of 0.04, button at once or 0.15 s later, throw 0.10 to 0.30 s after the let-go in steps of 0.04, Crouch and Low):
- **29 come round (1.8 %), 20 of them before the fall;** 15 also keep the hips within 80 degrees of plumb and 0.35 body weights at every tick until level.
- **The let-go's door is one step, under 0.08 s:** no hand has a turn that keeps all of that at two neighbouring let-gos.
- **The throw's door is 0.05 to 0.2 s:** in the widest row (let-go 0.60, Crouch, stick home 0.4 s) every throw from 0.10 to 0.30 s comes round; other rows hold one or two throws, Low always 0.18 to 0.26.
- **What the good rows share:** the let-go comes 0.32 to 0.40 s before the water under the board passes 10 degrees, with the nose 32 to 41 degrees down the wave from above and the body 40 to 51 into it. Earlier or later: none of 876 throws. Inside that window 15 of 725 are whole and 11 more come to 20 below.
- **What ends the others:** 422 of 1,601 throws get the nose 24 up. 312 of those lose the board with the feet at the sole's edge before level, half of them within 0.02 s of the top. At the let-go the feet stand 81 to 110 mm out already, of 130.

**Before that grid, on the same wave:**
- Without the stick home first, 6 of 24 low turns get the nose 10 up. With it home for 0.4 / 0.6 / 0.8 s: 18 of 44, 25 of 44, 30 of 40. The feet begin the turn 79 mm on the wave's side without it, 11 and 30 mm on the other side with it.
- With the stick held on, the nose never comes 25 up: the surfer falls first (0 of 128). The climb comes from letting go in time.
- `snapMove=light` lifts the nose higher and more often (150 of 816 to 30 up or more, 0.8 to 0.99 of the wall), but none of those comes round.
- **Holding the line in the middle of the wall instead of at its foot:** 192 low turns meant to climb to 0.3, 0.4 and 0.5 of the face and stay there. 40 get the nose 15 up, none comes to level, nobody rides more than 0.12 s there. When they arrive the body lies 44 to 80 degrees into the wave: the stick that steers up the wall keeps the lean, and the wall stands up under it.
- **Wave 3 brings no such turn:** of 116 low turns 15 get the nose 10 up, 2 of them 25; the surfers ride at a quarter of the wall there and their feet begin 66 to 88 mm out.

**A calmer way in** (no Snap; the code of 40f5ed399 with `turnHold=free`; waves 3, 4, 5; the four hands that come beside the wall; field `follow.pull` of `way.ts`). The pilot of section 14 swings its stick over a spread of 0.25, so the feet carry 0.7 to 1.4 body weights about once a second; nobody rides like that.

| way in | rides | up at 9 s | beside the wall (half a second and more) | load on the feet, 9 ticks in 10 |
| --- | --- | --- | --- | --- |
| the pilot as before | 12 | 9 | 8 (5) | 0.82 to 1.30 |
| **half its pull** | 12 | 10 | **9 (9)** | 0.88 to 1.15 |
| a quarter | 12 | 7 | 3 (1) | 0.90 to 1.11 |
| an eighth | 12 | 8 | 1 (0) | 0.92 to 1.10 |
| a steady stick of 0 to 0.3 in Crouch | 72 | 19 | 5 (1), all on wave 4 | 0.6 to 1.1 |
| a steady stick of 0 to 0.3, upright | 72 | 8 | 0 | 0.5 to 1.3 |

Small corrections of about a tenth of the stick do it; a stick only held steady arrives on one wave of three. The turns above were ridden with the old pilot.

**Can a player get to that place by paddling?** Running sea, Medium seed 1, one try each from today's start (`tools/paddleout.ts`): sprinting along at once and taking the next wave they stand 13 m along but 20 m nearer to the beach, carried by the swell between; paddling along, letting one swell through and turning back they glide on to 23 m and stand 29 m along, 8 m nearer in. Both catch the wave. Sprinting and letting a swell through ends 40 m along, without a wave. It can be done, it costs a wave or some distance out, and it is easy to go too far.

**Open:**
- One wave of one stored sea. Not yet repeated in the running sea, where the surfer pushes the water.
- The let-go's door is too narrow for a person. It needs a rule that leaves the feet more room before the throw, or that times the let-go by the water.
- After 20 below the feet leave the board. No ride of these lasts a second past the top.

## 16. How to ride sections 11 to 15 again

- `tools/second.ts`: the search for a second low turn. `tools/way.ts`: hands from any waiting place (`STARTS`), with `follow` (the pilot that keeps a line: heading, pace, height on the face, `pull`) and branches from any moment of a ride. Both need a sea kept with `turn-force/tools/record.ts` (13 s after the stand).
- `tools/catches.ts`: caught waves and five plain riders from several waiting places in one pass of the sea. `tools/paddle.ts`: how long a paddler needs along the beach on still water. `tools/paddleout.ts`: the same in the running sea, with the next wave taken.
- `snapMove=wall` and `turnHold=free` are not in this branch: section 15 was ridden on the code of `claude/top-turn` (25dda36da) and, for the calmer way in, joined with the test version (40f5ed399).

## 17. How often a hand finds the turn: the baseline (30 December, joined code 472dc7bd6)

**Of 1,536 tries on four waves of Medium one goes 20 up and comes round to 20 below on the feet, none comes to 45 below.** Recorded seas, 15 m along, `comeUp=quick&turnForce=on&turnHold=free&snapMove=wall&wallGlide=on`. On each wave the hand of section 15's calmer way in that stays longest beside the wall; from there three beginnings, the stick home 0.4 or 0.8 s, the low turn with full stick in Crouch or Low, let go after 0.52 to 0.80 s (steps of 0.04), the button at the let-go, the throw 0.14, 0.18, 0.22 or 0.30 s later. A turn counts with the nose 20 or more up as the beach sees it, level again with 0.35 body weights or more on the feet, then below in both views, before the fall.

| | Medium 1 wave 3 | Medium 1 wave 4 | Medium 2 wave 6 | Medium 2 wave 8 | today's Snap (`light`), Medium 1 wave 4 |
| --- | --- | --- | --- | --- | --- |
| tries | 384 | 384 | 384 | 384 | 384 |
| that reach the throw | 111 | 152 | 131 | 187 | 152 |
| nose 20 up or more | 3 | 38 | 9 | 104 | 53 |
| level again on the feet | 1 | 0 | 0 | 0 | 0 |
| 20 below | 1 | 0 | 0 | 0 | 0 |
| 45 below | 0 | 0 | 0 | 0 | 0 |

- **Most tries end before the throw:** 688 in the low turn, 262 between the let-go and the throw. The moment decides more than the hand: on three of the waves a low turn begun 8.8 to 9.2 s after the stand ends before the throw nearly every time (6 of 384 tries reach it), one begun 0.8 s later in 156 of 384, 1.6 s later on two of them in 144 of 256. Why is open.
- **Of the 154 that go up, 107 fall within 0.05 s of the highest nose,** so the nose may still be rising. Where the fall comes before the board is level again it is the balance in 123 of 148: the weight carried past the edge of the feet (the bench calls that test `capture`, after the capture point; it does not mean the lip).
- **Lower turns come round:** with the nose 10 to 20 up 36 of 271 reach 20 below and 12 reach 45 below. From the beach they look flat.
- **A hand told in numbers doesn't carry over from one sea to another.** The same keys, tick by tick, on the running sea and on the recorded one put the surfer 0.2 m elsewhere at the let-go; the crest is there 0.05 s sooner, and the turn that comes round lies at a let-go 0.04 s earlier. Only the share of many hands can be compared.


## 18. Which low turns get to the wall on the feet, from 15 m along (30 December, joined code 472dc7bd6)

**Behind the usual reef break the turn does not come round for any hand tried: 4,096 tries, 636 low turns, 564 throws from the 47 best of them, 525 reached, 187 with the nose 20 up, none level again on the feet.** Medium, four waves, recorded seas, `comeUp=quick&turnForce=on&turnHold=free&snapMove=wall&wallGlide=on`.

- **The room behind the board decides whether a low turn lasts 0.8 s.** The crest behind the surfer as the stick goes over: under 2 m 41 of 191 last, 2 to 3 m 142 of 294, 3 to 4 m 47 of 86, 4 m and more 62 of 65.
- **The body and the pace of the way in count too:** a surfer already past upright toward the beach as the stick goes over lasts in 34 of 167, one still leaning into the wave in 258 of 469. Section 17's "why is open" has this answer: where low turns die and where they live the wave is the same, the surfer's lean and speed are not.
- **Crouch and Low are alike** (145 and 147 of 318), and so is the stick home before the turn for 0, 0.1 to 0.3 or 0.4 s (23 of 36, 53 of 108, 20 of 32).
- **The nose from above** in the turns that last a second: 7 below the crest's line 0.35 s after the stick went over, level at 0.6 s, 18 up at 1.0 s, one in ten 49 up or more.
- **Why the throws fail there:** at the let-go the body lies 42 to 47 degrees into the wave, and the wall takes the board 0.35 to 0.4 s later. 448 of the 525 fall before the nose is level again, 416 by the balance.

## 19. Waiting at the reef: the first low turn comes all the way round (30 December)

**A surfer who waits 40 to 55 m further along and 35 to 55 m further in, at the reef itself, catches the wave and meets the steep wall in the FIRST low turn, 2.5 to 3.4 s after standing up.** This is a trial place on the bench, not a start in the game. Recorded seas with a wide window, stored for it (`tools/reef.ts`).

**Can the wave be caught there?** 42 places, 30 to 60 m along, z -191 to -165; the usual waiting place is z -215 on Medium, -225 on Big.

| wave | caught of 42 | the slope at the stand |
| --- | --- | --- |
| Medium 1, waves 3 / 4 | 42 / 41 | 17 to 20 degrees |
| Medium 2, waves 6 / 7 / 8 / 10 | 42 / 42 / 36 of 41 / 21 | 17 to 20; wave 8 12 to 18, wave 10 14 to 22 |
| Big 1, waves 1 / 3 / 5 | 42 / 41 / 28 | 20 to 28 degrees |

- **The small first waves of a set are hardly caught there** (Medium 1 wave 1 5 of 42, Medium 2 waves 1 to 5 almost nobody).
- **Too far in is a cliff on Big:** 45 to 50 m along from z -170 6 of 8 surfers fall at once.
- **A calm ride along the wave** (the pilot with half its pull, 40 rides a wave, Medium 1 waves 3 and 4, Medium 2 wave 6, Big 1 wave 1): still up after 3 s 40, 40, 40, 38; after 4 s 37, 37, 34, 37; after 5 s 12, 10, 9, 20. A wall of 45 degrees stands beside 23, 25, 15 and 19 of them, for half a second beside 17, 21, 5 and 18, from 3.3 to 3.6 s after the stand on. The drop outruns the wave: after 2 s the crest is 8 to 10 m behind.

**The first low turn** (Medium 1 waves 3 and 4, Medium 2 waves 6 and 10, Big 1 waves 1, 3 and 5; begun 0.1, 0.4, 0.8 and 1.2 s after the stand, Crouch and Low, full stick for 0.8 to 2.3 s, and held on; 2,390 low turns, 469 meet the wall, none of them on Big 1 wave 5): "foot" is the last moment with less than 20 degrees of water under the board before 38 or more.

| nose from above at the foot | meet the wall | highest nose from the beach, middle | 30 up or more |
| --- | --- | --- | --- |
| 15 to 30 below the crest's line | 54 | 12 | 0 |
| 0 to 15 below | 151 | 17 | 2 |
| 0 to 15 up | 143 | 24 | 17 |
| 15 to 30 up | 85 | 31 | 61 |
| 30 up and more | 29 | 45 | 29 |

(Seven more point further down than 30 or have gone right round.)

- **Held for 2.0 s it comes round furthest:** 50 of 102 reach 30 up; 1.7 s 5 of 107, 1.4 s 2 of 95, 2.3 s 25 of 64, held on 29 of 73. Begun 0.1, 0.4 or 0.8 s after the stand is alike (34, 24, 34), 1.2 s fewer (20). Crouch 64, Low 48.
- **The body at the foot:** within 15 degrees of plumb 91 of 272 reach 30 up, leaning 15 to 25 into the wave 11 of 164.
- **On the wall the board hardly turns.** From the foot on the nose goes up another 4 to 6 degrees in 0.1 s, 9 to 17 in 0.2 s, 13 to 20 in 0.3 s, the same with the stick held into the wall (77 rides) as with the stick home (369). So the nose at the foot plus about 15 is what a hand can get.
- **The nose at the foot sets how fast the wall comes.** The crest gains 2.3 to 4.9 m/s on a surfer whose nose points 15 to 30 below its line, 6.2 to 7.4 with 0 to 15 up, 7.8 to 10.6 with 15 to 30 up: a nose up the wave takes away the surfer's own way toward the beach. The videos' 2 to 4 m/s and 30 to 60 up go together only for a board that turns ON the wall, 45 degrees and more in about 0.4 s. Ours turns 50 to 60 deg/s there.
- **None of the 469 is level again on the feet;** the middle one falls 0.2 s after the foot.

## 20. The throw out of the first low turn at the reef (30 December)

Bench, recorded seas, joined code 472dc7bd6, start as in section 19. "On the feet" is 0.35 body weights and 2 m/s through the water or more on every step until then, the body at most 80 degrees from plumb. "Seen from above" and "seen from the beach" are two counts of the same turns: from above the nose is 45 degrees below the crest's line, from the beach the nose points 45 degrees down as well.

**Today's throw brings very few.** 1,446 different throws out of first low turns that meet the wall, six waves, beginnings and moments chosen for it: 10 are level again on the feet from a nose 20 up, 7 come whole seen from above, 5 in both views (Big 1 wave 1, Medium 1 wave 3, Medium 2 waves 6 and 10). With one fixed hand on every low turn it is none of 676 (below).

**The throw first turns the nose UP.** Seen from above it goes 20 to 22 degrees further up the wave in the first 0.2 s after the throw (middle, 122 throws), and the upper body is part of the reason: it is thrown toward the beach and pushes the board the other way. With the shoulders held still the same throws rise 12 to 15 degrees; the rest is the low turn running on. After the throw the hips' muscles go on pushing the board up the wave, because they are asked for 92 degrees of twist, which nobody reaches; the braced legs and the trunk brake the swing and so turn the board down (0.8 of that push), the stop at 50 degrees 0.18, the muscles 0.02 (one ride).

**The other order turns it down:** the shoulders lead toward the beach with the button and come back with the throw ("L1": 1.6, -0.48, -0.48 rad instead of -1.29, 1.6, -0.48; the clips show the same lead, 20 to 30 degrees, at the end of the low turn). In the first 0.2 s after the throw the nose then goes 3 to 11 degrees DOWN.

| the same 24 low turns, Medium 1 wave 3 and Medium 2 wave 6, 288 hands a form | thrown before the fall | level on the feet from 20 up | whole, seen from above | whole in both views |
| --- | --- | --- | --- | --- |
| today | 228 | 0 | 0 | 0 |
| shoulders still | 228 | 0 | 0 | 0 |
| L1 | 272 | 9 | 6 | 5 |
| L2 (1.6, -1.0, -0.48) | 272 | 9 | 6 | 5 |
| L3 (0.8, -0.48, -0.48) | 273 | 6 | 3 | 2 |
| L4 (0.44, 0.44, -0.48) | 272 | 1 | 1 | 0 |

**What decides is how long the shoulders have led when the board meets the foot of the wall.** Six waves, three of them not searched on, up to 60 first low turns each, 338 together; the button 0.3, 0.4 and 0.5 s before the foot of the undisturbed ride, the stick over at that foot; the 731 throws whose foot is known:

| the first act before the real foot | throws | level on the feet from 20 up | whole, seen from above |
| --- | --- | --- | --- |
| under 0.15 s | 269 | 19 | 2 |
| 0.15 to 0.25 s | 234 | 141 | 24 |
| 0.25 to 0.35 s | 187 | 73 | 36 |
| over 0.35 s | 41 | 7 | 0 |

**The honest rate, by what the hand does** (L1, the same 338 low turns):

| the button before the foot | whole, seen from above |
| --- | --- |
| 0.3 s | 26 |
| 0.4 s | 29 |
| 0.5 s | 14 |
| today's order, 0.4 s | 0 of 676 |

- **So: 8 to 9 of 100 low turns with the button 0.3 to 0.4 s before the foot, 4 of 100 if it comes 0.1 s sooner than that.** Every wave has some; 59 of the 338 low turns hold at least one. The throw's own moment, 0.1 s before the foot to 0.15 s after it, makes no difference.
- **The beach sees far fewer:** 19 of 1,014 turns with the throw are whole in both views, 7 of 1,014 without it. From above it is 69 and 28. The board swings round nearly flat over a tail that goes deeper, and the nose stands 20 to 30 degrees off the water by then.
- **They turn before the wall takes them up.** The 26 that are whole in both views (with and without the throw) have their highest nose at a quarter of the wall's height, in the middle. The 1,287 that never come level on the feet have it at 0.7; they are carried over the crest within 0.25 s, and with the load goes every way to turn the board.
- **They don't last:** the middle one falls 0.15 s after 45 below.

**A button that waits for the wall** (bench only: the press is remembered for 0.6 s, the shoulders begin when the crest's gain says 0.30 s are left; not in any branch's `src/`). Sixty low turns on Medium 1 wave 4 and Medium 2 wave 10:

| pressed before the foot | 0.90 s | 0.75 s | 0.60 s | 0.45 s | 0.30 s | 0.15 s |
| --- | --- | --- | --- | --- | --- | --- |
| whole, seen from above, of 60 | 5 | 6 | 6 | 7 | 12 | 0 |

- It makes the hand's moment nearly free (0.9 to 0.3 s before the foot). The turns are about as many as with the button at once at the right moment: that gives 8, 8 and 5 of 56 of the same low turns at 0.3, 0.4 and 0.5 s. In both views 13 of 360.
- **More lead can't be had this way.** Asked for 0.25, 0.30, 0.35 or 0.40 s, the shoulders lead 0.20 to 0.25 s in the middle: the turn begins only once water of 35 degrees stands within 4.8 m in front of the crest (`WALL_TURN.stands`), and that is not there sooner.
- **How well the wall is seen coming** by the crest's gain, within 0.08 s at 0.30 s before: Medium 1 wave 3 91 %, Medium 2 wave 6 85 %, Big 1 wave 1 66 %.

## 21. Two things that don't help (30 December)

**The water at a real face's pace** (`steepPace=face` instead of `half`; the wall's shape and travel stay). It reaches the recorded water: as the wall sees it, the water under the board runs up it at 0.9 of the height with 2.3 instead of 4.7 m/s on Medium 2 wave 10, 2.7 instead of 4.3 on Medium 1 wave 4, 3.6 as before on Big 1 wave 1; at the crest 1.0, 2.1 and 3.1 instead of 2.2, 4.8 and 4.0. The same 30 low turns a wave, L1, the waiting button pressed 0.30 and 0.45 s before the foot:

| | hands | whole from above, today's water / a real pace | whole in both views | height 0.2 s after the highest nose | load then |
| --- | --- | --- | --- | --- | --- |
| Medium 2 wave 10 | 60 | 16 / 11 | 3 / 0 | 0.48 / 0.50 | 0.63 / 0.58 |
| Medium 1 wave 4 | 60 | 5 / 5 | 1 / 1 | 0.54 / 0.62 | 0.49 / 0.39 |
| Big 1 wave 1 | 56 | 2 / 1 | 0 / 0 | 0.83 / 0.85 | 0.38 / 0.38 |

The surfer goes over the crest as before. Without a button nobody of 88 is up 1 s after the foot on either water; 13 and 15 after 0.5 s.

**The weight along the board** (`WALL_TURN.along`, Medium 2 wave 10, the 34 low turns that came 45 below there before; the waiting button). Whole in both views, of 34 hands each: today's (0.04, -0.11, -0.11) 5; -0.11 from the button on 5; -0.22 from the button on 4; the hips far back with the throw (-0.33) 5; forward with it (+0.08) 5. Those 34 were chosen, so this is no rate.

- Further back from the button on, the push goes 0.03 to 0.06 of the feet's distance toward the nose for 0.15 s, and then runs back further than today: 0.33 and 0.28 on the front foot after 0.3 s instead of 0.38. The load 0.2 s after the throw is 0.3 body weights higher, the tail 4 cm less deep at most; the turn is the same.
- What changes only with the throw does nothing within 0.2 s, and by 0.3 s hardly a third of a body weight is on the feet.

## 22. What holds, what is closed, how to ride it again

- **Holds:** a wait at the reef's edge gives the first low turn a steep wall; the shoulders' order decides whether the throw turns the board up or down; the lead that works is 0.15 to 0.35 s before the board has 20 degrees of water under it.
- **Closed:** the usual break with a second low turn, for any hand tried; more climb before the throw; today's order with a surer hand; the button that waits, as a way to more turns; a real face's pace; the weight along the board.
- **Settled since, in section 23:** the speed at which the wall meets the surfer decides how many low turns come round; the game's own crest speed misreads it beside the white.
- **Open:** why the board lies flat on the wall and lets the beach see only a quarter of the turns; the falls within 0.2 s of the end of the turn; whether the running sea gives the same shares (these are recorded seas, without the falling lip's strike).
- **None of it is in the code.** The forms are numbers of `WALL_TURN.shoulders`, set in a plan with `set: { turn: { its: { shoulders: [1.6, -0.48, -0.48] } } }`.
- **Tools:** `tools/reef.ts` steps a sea once and keeps wide tapes with every place at the reef; `tools/way.ts` rides plans from them (`PLACES`, `PLANS`, `WAVES`) and branches them. The code ridden is `claude/next-join` 472dc7bd6 with `comeUp=quick&turnForce=on&turnHold=free&snapMove=wall&wallGlide=on`; `snapMove=wall` is not on this branch.

## 23. The speed at which the wall meets the surfer (30 December, two tests, 112 rides)

**The cause stands: the same low turns met once the wall is up come round more often. Two things keep it from being a cure: most later low turns never reach the wall, and only 1 of 18 fresh ones is whole in both views.** Both predictions were written down before the first ride.

**How the speed is read.** The crest line comes from the lanes of the reef tapes (`tools/reef.ts`): its speed at the surfer's place, plus what the surfer's own way along adds where the crest lies askew, less the surfer's own way to the beach, all square to the wall. The lean that holds against it is atan(speed squared / 39.24), for a hip 2 m from the water's push.

**Why the game's gauge misreads it beside the white.** `WaveFrameGauge` (`src/physics/waveFrame.ts`) looks for the crest along the slope under the surfer, smoothed over 0.5 s, and calls the movement of the point it finds the crest's speed. Beside the white the wall's slope faces 14 to 19 degrees away from the beach and the crest lies askew. The point then runs 10 m/s along the crest: the surfer's own 5, and the rest because the line gets shorter as the wall comes. On Medium 1 wave 4 that gives 11.7 m/s, and the gauge reads 11.8; the crest at that place moves 5.

A check without any crest: a board that stays on the water climbs at the meeting speed times the water's slope. From 0.03 to 0.13 s after the foot, all throws on the reef's six waves:

| m/s, middle values | throws | from the climb | square to the wall | the game's gauge |
| --- | --- | --- | --- | --- |
| all | 2,047 | 4.6 | 5.1 | 6.3 |
| where the gauge reads over 9 | 440 | 5.6 | 6.1 | 10.8 |
| the later turns on Medium 1 wave 4 (test A) | 11 | 5.0 | 5.1 | 10.6 |

The gains quoted in sections 17 to 21 come from the gauge. Of the reef's 1,645 different throws with the nose 20 up (section 20), sorted by the speed square to the wall ("whole from above" is the strict count: 45 below on loaded feet, at least 0.35 body weights, body under 80 degrees):

| meeting speed at the foot | throws | whole from above | whole in both views |
| --- | --- | --- | --- |
| under 4 m/s | 70 | 2 | 0 |
| 4 to 6 | 698 | 80 (11 %) | 19 |
| 6 to 7 | 404 | 13 (3 %) | 6 |
| 7 and more | 473 | 5 (1 %) | 1 |

With a lean within 15 degrees of the need 84 of 454 are whole from above, 23 of the 26 in both views among them; 30 or more degrees short 1 of 892, none in both.

**Test A: the same low turn, begun 1.0 to 1.3 s later.** From the reef, shoulders leading, Medium 1 wave 4 and Big 1 wave 1, 52 rides. Predicted: 7.5 to 5 m/s, 55 to 30 degrees of lean needed, 30 to 10 of 100 over the crest within 0.6 s. The fresh rides were ridden after the prediction; those on file (low turns begun at 1.2 s, section 20) had been seen before it.

| middle values | before | later, fresh | later, on file |
| --- | --- | --- | --- |
| hands / different low turns | 18 / 6 | 18 / 7 | 9 / 3 |
| meet water of 20 degrees | 18 | 17 | 8 |
| share of the wall standing at the foot | 0.45 | 0.71 | 0.68 |
| meeting speed at the foot, m/s | 9.2 | 5.3 | 5.4 |
| the same at the highest nose | 6.7 | 4.4 | 4.0 |
| lean needed / lean there, degrees | 65 / 7 | 36 / 31 | 36 / 31 |
| the lean fits within 15 degrees | 0 | 10 | 7 |
| nose from above at the foot | 26 | 23 | 22 |
| highest nose from the beach / share of the height | 53 / 0.82 | 34 / 0.45 | 34 / 0.44 |
| nose 20 up; of those over the crest within 0.6 s | 15; 6 | 17; 2 | 8; 0 |
| over it or fallen within 0.6 s | 15 | 9 | 3 |
| level again on the feet, from 20 up | 0 | 2 | 1 |
| whole from above, strict (counted from the turn's own highest nose) | 0 (0) | 3 (8) | 2 (3) |
| whole in both views | 0 | 1 | 0 |

By wave, fresh, strict: Medium 1 wave 4 1 of 11 hands, Big 1 wave 1 2 of 7.

- **Most later low turns never reach the wall.** Of 31 ridden without a button 4 meet water of 38 degrees, 25 fall in the low turn with the crest 1.2 to 2.2 m behind them, 2 are still up when the tape ends. On Medium 1 wave 4 they are 3 of the 9 from the start nearest the white and none of the 10 from further along; on Big 1 wave 1 1 of 1 and none of 11.
- The later low turns are the old hold in one or in several pieces; the one repeat of an old hand in one piece met its foot 0.02 s sooner than on file.

**Test B: the shoulders leading, from 15 m along on Medium.** The 56 throws on file whose meeting speed was right (2 to 4.5 m/s, nose at least 8 up) but whose lean was 5 to 35 degrees short; the same hands with the shoulders in the other order. Four repeats of the old order came out the same to the last digit. Predicted: 14 degrees more lean to the beach, 5 of 56 level. **Refuted as written: the lean at the foot moves 6 degrees the wrong way in the middle, and nobody comes level.**

| today's order / shoulders leading | Medium 2 wave 8 | Medium 1 wave 4 | Medium 1 wave 3 | all |
| --- | --- | --- | --- | --- |
| hands / low turns | 36 / 15 | 14 / 14 | 6 / 4 | 56 / 33 |
| meeting speed at the foot, m/s | 2.2 / 2.2 | 4.1 / 4.1 | 3.5 / 3.5 | 3.1 / 3.3 |
| lean needed | 7 / 7 | 23 / 23 | 17 / 17 | 14 / 15 |
| lean there | -20 / -20 | -1 / -16 | -14 / -22 | -13 / -17 |
| nose from above at the foot | 4 / 4 | 14 / 3 | 11 / 3 | 11 / 3 |
| nose 20 up; of those over the crest within 0.6 s | 16; 14 / 13; 11 | 13; 2 / 7; 0 | 5; 0 / 3; 0 | 34; 16 / 23; 11 |
| over it or fallen within 0.6 s | 16 / 13 | 11 / 7 | 5 / 3 | 32 / 23 |
| level again on the feet, from 20 up | 0 / 0 | 3 / 0 | 1 / 0 | 4 / 0 |
| whole from above, strict; in both views | 0 / 0; 0 / 0 | 1 / 0; 1 / 0 | 0 / 0; 0 / 0 | 1 / 0; 1 / 0 |

- **The hand gives the new order no time.** These hands press 0.14 to 0.22 s before the stick is thrown, and the throw comes 0.2 s before the wall takes the board. At the reef the body needs 0.25 s of turned shoulders to lean 15 degrees further to the beach and 0.35 s for 31. Here it gets none of that, and the throw turns the shoulders back. Today's order leans to the beach with the throw itself.
- **On Medium 2 wave 8 no button could have moved it:** the wall already takes the board at the press, with the crest 0.2 m behind. All 15 low turns stand at one place.
- **The lean still sorts them:** the 5 hands of today's order that come level at all are the 5 whose lean fits.
- **Who reaches the wall:** on Medium 2 wave 8 all 15 low turns, on Medium 1 wave 3 all 4, on Medium 1 wave 4 9 of 14 (the others meet 28 to 35 degrees). Each wave's low turns arrive at one place, so these are three places.

**What a hand would have to do.** Begin the low turn 1.1 to 1.4 s after the stand, hold the stick 1.7 to 2 s, let it go and press the button 0.3 to 0.4 s before the wall takes the board, and throw the stick as it does. With the shoulders leading the lean then stays within 15 degrees of the need for 0.20 s (the 64 of 100 later hands that ever fit); with today's order from 15 m along it is 0.08 s.

**Where everything fits and it still fails.** 40 later hands from 20 low turns fit in speed, lean and nose; 11 are whole from above by the strict count.

- The board turns up at 84 degrees a second in the middle and 152 at its quickest, but only for 0.12 s; then the throw turns it down at 227. It does come round: 45 below after 0.23 s.
- **The body doesn't stay over the feet.** 0.1 s after the foot it leans 45 to 48 degrees to the beach in both groups. At 0.4 s it still leans 25 to the beach in those that hold and 40 to the wave in the others, with 0.7 against 0.3 body weights on the feet. The board then goes 2.1 m/s to the beach in those that fail, the crest 4.3.
- That was found on these rides and is not tested.

**Closed:** a later low turn as a player's way to the wall (4 of 31 reach it); the shoulders leading with a button 0.14 to 0.22 s before the throw.

## 24. Flat on the wall (30 December)

**In short.** A lean with the wall lays few boards flat in time and carries few surfers up it. Of 98 low turns at the reef one has a turn that is high and whole in both views, and 36 more slow arrivals add none. That one door is about two metres wide, on one Medium wave: it needs a crest that comes slowly, a nose still pointing up the wave at the foot, the body over to the beach already, and a wall of 55 degrees or more. The order's line for going on (5 of 100 hands) is not met: 2 of 3,317. Nothing is a proposal for the game.

**The question:** on file, a board that lies flat on the wall at its foot comes round from above in 220 of 415 throws, one with the wave-side rail in by more than 15 degrees in 3 of 905. With the shoulders leading, what lays the board flat also turns it. Does a surfer who comes off the rail in time and leans with the wall go up it on the feet with the nose high, and can the turn then be made at the top?

**Written down before the first ride** (19:51 UTC). 101 low turns at the reef on six waves; the surfer still holds the stick 0.4 s before the foot of the undisturbed ride. One act 0.35, 0.5, 0.65 or 0.8 s before that foot: the stick let go, and from then on the lean asked is the tilt of the water the board will stand on 0.3 s later (all of it, 45 degrees at most, kept while the wall stands). No throw.

- **Expected by the coordinator:** 5 of 10 flat within 8 degrees at the foot (1 in 4 on file), 3 of 10 at 0.6 of the height on loaded feet with the nose 35 up as the beach sees it. The order stops if that is under 1 in 10 at every lead.
- **Expected by the builder:** 4 of 10 flat at the best lead (0.5 s), 1 in 10 at most up there. A board leant onto its beach side steers down the wave, so the nose comes down by itself within 0.3 s of the foot. Shown wrong if half of the flat ones still have the nose 15 up from above 0.2 s after the foot.
- **Beside it:** the stick let go alone; the same lean with feet that press on the middle line while the wall lifts the board (the water rolls the deck, the ankles do not hold it); the button with still shoulders; the button in today's order and with the shoulders leading, both without a throw.

### Step 1, no throw: the lean alone does not carry a surfer up the wall

The coordinator's table was checked on the raw rides first: the deck against the water's own normal differs from its formula by 0.2 degrees in the middle of 1,693 throws. The form of section 13 is rebuilt in `tools/flat.ts` and repeats one of its rides to the last digit.

2,352 rides, 98 low turns a lead (three more would have had to act within half a second of the turn’s begin), six waves at the reef, the game's set (`turnForce=on turnHold=free snapMove=wall wallGlide=on`). "Up there" is 0.6 of the height or more, the crest still behind, at least 0.35 of the body's weight on the feet, the nose 35 up as the beach sees it, for at least 0.05 s. "Flat" is within 8 degrees where the water first stands at 20 degrees, of those that meet it.

| from the act on | lead | flat at the foot | lie of the deck there | nose from above, 0.2 s later | up there, % of all | still up 1 s after the foot, % |
| --- | --- | --- | --- | --- | --- | --- |
| the stick let go, nothing else | 0.35 / 0.5 / 0.65 / 0.8 | 0 / 0 / 0 / 1 % | -28 / -24 / -28 / -31 | 20 / 17 / 9 / 9 | 8 / 6 / 1 / 0 | 1 / 0 / 0 / 0 |
| **the order's lean** | | 3 / 9 / 33 / 37 % | -22 / -12 / -11 / -9 | 19 / 11 / 3 / 1 | **16 / 4 / 2 / 0** | 1 / 0 / 2 / 7 |
| the same with soft feet | | 1 / 0 / 0 / 1 % | -27 / -22 / -24 / -29 | 18 / 16 / 6 / 3 | 3 / 3 / 0 / 0 | 1 / 0 / 0 / 0 |
| the button, shoulders still | | 24 / 30 / 47 / 26 % | -19 / -12 / 3 / 20 | 31 / 19 / 0 / -6 | **52 / 49 / 11 / 1** | 7 / 11 / 12 / 7 |
| the button, today's order | | 1 / 3 / 36 / 27 % | -23 / -19 / -12 / -9 | 28 / 17 / 7 / -11 | 34 / 26 / 7 / 1 | 1 / 3 / 0 / 6 |
| the button, shoulders leading (L1) | | 32 / 30 / 43 / 28 % | -18 / -9 / 5 / 12 | 36 / 29 / 16 / 16 | **63 / 60 / 31 / 3** | 29 / 24 / 12 / 10 |

- **Neither expectation of the coordinator came:** 3 to 37 of 100 flat instead of 50, 16 of 100 up there at the best lead instead of 30. That is over the stop line (1 in 10) at one lead only.
- **How long:** 0.10 s in the middle with the order's lean, 0.17 s with the shoulders leading.
- **What ends the order's lean:** 10 of 392 are still up a second after the foot; in 244 the balance is lost with the body within 25 degrees of plumb, 64 fall into the wave, 7 to the beach.
- **The builder's expectation holds:** of the 76 flat boards of the order's lean none still points 15 up from above 0.2 s after the foot.
- **The builder's own idea, soft feet, is refuted.** The water does not lay the board flat in the time there is; the feet do.

**Flat at the foot and nose high up there exclude each other.** Leads 0.35 and 0.5, share of the rides that get up there by the lie of the deck at the foot:

| deck at the foot, degrees off the water | the order's lean | shoulders still | shoulders leading |
| --- | --- | --- | --- |
| rail in by more than 25 | 13 of 41 | 27 of 42 | 33 of 36 |
| rail in by 15 to 25 | 6 of 73 | 43 of 55 | 42 of 46 |
| rail in by 8 to 15 | 1 of 64 | 26 of 40 | 28 of 32 |
| flat within 8 | 0 of 11 | 3 of 53 | 18 of 59 |
| over to the beach | 0 of 2 | 0 of 6 | 0 of 19 |

The rail in the wave is what turns the board up. A board that is flat has stopped turning up, and with the body over on the beach side it already turns down. So the 220 of 415 whole turns on file are the low ones, and the high noses belong to the boards with the rail in.

### Step 2, the throw by height

**Written down before the first throw** (20:14 UTC, after step 1). The throw by height, at the moment that very ride reaches 0.4, 0.5, 0.6 or 0.7 of the wave without a throw; shoulders leading from 0.25 s before it. The order goes on if 5 of 100 hands are whole in both views with the highest nose at half the height or more (0 on file).

- **Expected by the builder:** 0 to 1 of 100 in every form. Without a throw a board that is flat at the foot is up there with its nose 35 up in 3 of 53 rides with still shoulders (18 of 59 with the shoulders leading), and one with its rail in by 15 to 25 in 43 of 55 (42 of 46): what brings the nose up and what lays the board flat work against each other. From above alone: 1 in 4 at 0.4 of the height, 1 in 10 at 0.7.

**What came** (1,970 throws, then 2,479 more; 3,317 different ones on the 98 low turns). In the first batch the throw came 0.067 s after the moment planned, the bench's own delay, and so at 0.63 to 0.95 of the height instead of 0.4 to 0.7. The second batch takes that out and adds 0.2 and 0.3. A branch from a shared ride equals the whole ride to the last digit. "High" is a nose 30 up or more at half the height or over, "good" is whole in both views with the nose 35 up there. The first four number columns count low turns, the rest throws.

| what the player does | low turns ridden | with a high nose | whole from above | whole in both views | good | throws | whole from above / both / good | down within 1 s of the highest nose |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the order's lean, then the shoulders or the plain stick, 0.35 s | 96 | 92 | 1 | 0 | 0 | 669 | 1 / 0 / 0 | 99 % |
| shoulders still, then leading, 0.35 s | 96 | 84 | 8 | 4 | 0 | 618 | 9 / 4 / 0 | 97 % |
| shoulders still, then leading, 0.5 s | 96 | 79 | 7 | 2 | **1** | 635 | 8 / 4 / 2 | 94 % |
| shoulders leading throughout (L1), 0.35 s | 98 | 77 | 14 | 5 | 0 | 362 | 37 / 18 / 0 | 91 % |
| shoulders leading throughout (L1), 0.5 s | 93 | 63 | 11 | 5 | 0 | 368 | 28 / 5 / 0 | 92 % |
| today's order, 0.35 s | 81 | 57 | 0 | 0 | 0 | 423 | 0 / 0 / 0 | 98 % |

The two good throws are one hand, ridden in both batches. The builder's expectation (0 to 1 of 100) holds; the coordinator's line of 5 of 100 is not met.

**The wall gives 0.3 s, and the turn needs that alone.** At the foot the crest is 2.2 m away and closes with 4 to 9 m/s. The feet stay loaded for 0.27 to 0.35 s after the foot in the middle, at every meeting speed. The 73 whole turns on file took 0.27 s from the stick over to 45 below (0.20 to 0.32), after at least 0.25 s of turned shoulders (section 23). By the square speed at the foot, both batches:

| square to the wall, m/s | low turns | with a high nose | whole from above | whole in both views | good |
| --- | --- | --- | --- | --- | --- |
| under 4 | 5 | 4 | 1 | 0 | 0 |
| 4 to 5 | 12 | 12 | 7 | 3 | 1 |
| 5 to 6 | 22 | 22 | 12 | 7 | 0 |
| 6 to 7 | 18 | 18 | 2 | 1 | 0 |
| over 7 | 41 | 41 | 0 | 0 | 0 |

Of 2,372 high throws, 900 end with feet that go light, 816 with the fall, 377 with a board under 2 m/s and 209 with the body more than 80 degrees over. At its last loaded moment the nose still points 30 up from above. Leaving the load out of the count changes nothing: the same one hand is the only one that is 45 below in both views before the fall.

**Beside the surfers in the owner's videos** (`docs/research/every-video/`, read by eye; push and rise from 13 turns in 10 videos, height from 28). Ours are the rides without a throw, still and leading shoulders and today's order, leads 0.35 and 0.5:

| | quickest rise of the hips | the feet's push on the way up | height the hips gain |
| --- | --- | --- | --- |
| the videos | 3.0 m/s (1.9 to 3.7) | 1.45 body weights (1.23 to 1.86) | 1.3 m (0.5 to 2.2) |
| ours, 4 to 5 m/s square | 1.9 | 1.41 | 0.6 |
| ours, 6 to 7 | 2.5 | 1.66 | 0.8 |
| ours, 7 to 8 | 2.9 | 1.73 | 1.0 |

Ours need a harder push for the same rise and gain less height, so their wall ends sooner. Where these low turns meet it the wave is 1.4 to 1.7 m from trough to crest on Medium and 2.1 m on Big. This compares two sets of rides; no taller wave was ridden to test it.

### Step 2b, the slow arrivals

**Written down before the first ride** (20:40 UTC). The one turn of step 2 that is high and whole in both views belongs to a low turn whose crest comes at the body with only 4.2 m/s. 37 more low turns on file have a crest that closes with 2.5 to 5 m/s and a wall of 50 degrees or more later; still shoulders 0.35, 0.5 and 0.65 s before the foot, the shoulders leading 0.25 s before a throw at 0.4, 0.5, 0.6 and 0.7 of the height.

- **Expected by the coordinator:** 5 of the 37 low turns have a throw that is whole in both views with the nose 35 up at half the height or more. Under 3 of 37 the slow arrival is not the door either.
- **Expected by the builder:** 1 of the 37. The feet are loaded for 0.3 s after the foot at every meeting speed; the fast ones leave the wall into the air, the slow ones lose their balance.

**What came.** 111 rides without a throw, then 156 throws from the 34 low turns that reach 0.4 of the height.

| of the 37 slow low turns | |
| --- | --- |
| reach 0.4 of the height | 34 |
| have a high nose | 16 |
| whole from above / in both views at any height | 4 / 4 |
| **good** | **1** |

That one (`a50z170`, begun at 0.1 s in Crouch, held 2.0 s) is the good low turn of step 2 with a shorter hold; let go half a second before the wall, the two are the same ride. So 36 are new and none of them is good. **So no new door: the slow arrival alone is not it either.** What the others lack is the nose. At the foot it points 12 degrees toward the beach from above in the middle of them, and 8 to 17 up in the good ones.

**How wide the one good door is.** The same low turn, let go 0.4 to 0.6 s before the wall, five starts, the throw at 0.5 to 0.7 of the height, the shoulders leading 0.25 s before it. 41 throws, 7 good:

| start | square, m/s | let go 0.40 | 0.45 | 0.50 | 0.55 | 0.60 |
| --- | --- | --- | --- | --- | --- | --- |
| as ridden | 4.4 | not up there | **1 of 2** | **1 of 3** | 0 of 3 | 0 of 1 |
| 1 m further along the way ridden | 4.6 | not up there | 0 of 5 | **1 of 2** | **1 of 1** | **1 of 4** |
| 1 m back along | 3.6 | not up there | not up there | not up there | not up there | not up there |
| 1 m nearer to the sea | 5.3 | 0 of 5 | 0 of 3 | 0 of 2 | 0 of 1 | **1 of 3** |
| 1 m nearer to the beach | 4.3 | not up there | not up there | 0 of 1 | **1 of 2** | 0 of 3 |

Good ones come 45 below 0.30 to 0.50 s after the highest nose and stay up 0.1 to 0.7 s more. One start back along the reef the crest finds the nose level and the body 35 to 56 over, and the surfer falls to the beach.

**What stands at the foot in the good ones:** square speed 4.3 to 5.0 m/s, nose 8 to 17 up from above, body 30 to 36 over to the beach, the deck 5 to 10 off the water, and before the board comes round a wall of 55 to 60 degrees under it. With still shoulders and the first three inside wider bounds (4 to 5.5 m/s, 10 to 22 up, 20 to 48 over) 22 low turns were ridden; the four with a good throw are this one low turn, its shorter hold and two neighbours, all on wave 10 of Medium's second sea. On the other waves the wall under the board reached only 37 to 49 degrees in 10 of these 12 low turns. This was sorted after the rides and comes from one wave: a guess to test, no rule.

**The good ride in the water** (`WET=1`, one ride, the same to the last digit). At the highest nose the tail is 0.94 m under the surface straight above it, and 0.52 m from the nearest water, square to the wall. The tail's two rails are 0.43 and 0.44 m deep, the middle of the board is at the surface, the nose 0.47 m out. 53 of 100 of the bottom is wet, 70 at most on the way up, 38 as the board comes level. Hips, chest and head stay out all the way: 0.38, 0.59 and 0.85 m from the nearest water at the highest nose, and never nearer than 0.26 m before the fall 0.57 s later.

**What this leaves open.** Step 3 was not ridden, at the coordinator's word. The rides point at two things that belong to the wave and to the way into it, not to the hand at the top: a wall that stands longer or taller where the surfer meets it, and a low turn that still points up the wave when a slow crest arrives. Neither was tested here.

**Tools.** `tools/flat.ts` (the look-ahead lean of section 13, soft feet, numbers of the turn that change in mid-ride, depths with `WET=1`), `tools/flat-plans.json` (starts, low turns, one plan of each form, the slow arrivals and the good hand), `tools/button-waits.patch` (the waiting button of section 20, for the bench only).
