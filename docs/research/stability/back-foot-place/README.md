# The rear foot further back

*The builder (Claude Opus 5.6), surfer track, 2026-12-29. Branch `claude/back-foot-place` from `claude/turn-force` 7e019dc48. Step 2 of 3 is done (level water); the recorded seas are not ridden yet. Nothing here is in a game: no address reads it.*

**The question:** does the board turn sharper, and pivot at the top, when the rear foot stands further back, and what does it cost in falls and speed?

## 1. Answers so far (level water only)

1. **0.22 m from the tail in place of 0.30, weight half and half: hardly a sharper turn.** Held at 45 to 48 degrees of board the pull goes up 1 to 4 %. A turn from the straight is as far round after 1 and 2 s (+1 and -1 degree, the middle of 27 pairs).
2. **It costs speed, and slow boards most.** 5 to 9 % more drag in the held turn, 0.9 km/h less after 2 s. At 6 m/s the board stands up on its tail after the turn (nose over 35 degrees) in 6 of 9 rides; 1 of 9 today. Falls: 2 of 27 with both feet's places.
3. **One number tells the held turn: how far from the tail the push stands.** The foot at 0.22 with half the weight on it does what today's foot does with 40 % in front, and that is the right stick pulled full back, which the game already has.
4. **The pivot comes from the weight and the thrown trunk, not from the foot's place.** At 6 m/s the nose comes round 12 degrees in 0.3 s with the weight half and half and 26 with 15 % in front, today's foot in both; 29 with the foot at 0.22, 26 at 0.09. Every one of these surfers falls 0.6 to 1.4 s after the weight begins to go. **The throw is the bench's: no control tried here does it.** With the stick over and no throw it is 3 degrees, with the right stick back or without.
5. **The weight on the tail as a turn begins sends the nose the wrong way** (14 degrees at 0.5 s today's foot, 19 at 0.22, 29 at 0.09; 6 with half and half) and 24 to 27 of 27 fall.
6. **Why the place over the fins does nothing here:** in the game's held turn the fins give about 10 of 650 N toward the inside; the hull's pressure gives the rest.

What gets worse with the foot back: the slip, the drag, the speed after the turn, slow boards, and the room the feet have left at the sole's edge.

## 2. What was built

`AttachedRider.rearFoot` (`src/physics/rearFoot.ts`), a field that only a bench sets. The rear foot goes to 0.22, 0.15 or 0.09 m from the tail, the front foot stays (0.93 m from the tail). With it go: the posture, the place the surfer stands over (the middle of the feet, so back by half the way), how far back and across the feet can press, the couple the feet can hold against the trunk's twist (half their spacing), and the lower legs' yaw inertia (4.6 kg m2 for each metre of half the spacing, from `new-rider/3.2/inertia.probe.ts` posed with wider feet).

What it leaves out: the game has ONE leg and ONE place of push for both feet. A leg that gets longer or weaker as the feet go apart, and two feet that twist the board between them, are not there. So this trial can't say what a second foot does by itself.

**The deck is hardly narrower there.** The sole's reach in the game is 0.13 m to each side; 2 cm of the edge are kept free (a choice).

| Rear foot from the tail, m | Half-width of the deck, m | Reach there, m |
|---|---|---|
| 0.30 | 0.164 | 0.130 |
| 0.22 | 0.155 | 0.130 |
| 0.15 | 0.147 | 0.127 |
| 0.09 | 0.140 | 0.120 |

The balance goes on believing 0.13 m everywhere, which is true at 0.22 and a little too much at 0.15 and 0.09.

**Off is today:** with the option at 0.30 m a ride equals the ride without it to the last digit (`rearFoot.test.ts`, and 27 of 27 level turns). The stability report against the starting commit is NOT done: it was stopped after a few rides to free the machine.

A fault found on the way: the foot's clock must be its own. `AttachedRider.phaseTime` stands still once the rise is over and is 0 for a surfer put on the board standing; read from it the foot never moved. A test holds this now.

## 3. The held turn

Level water, the lean held by force, the board at 45 and 48 degrees, speed kept; three stances (tall, Crouch, Compress), so 6 rows each, means. `tools/steady.ts`, `steady2.py`. Today's rider without the turning rule (`turnForce` off): the lean is held, so the rule would have nothing to do.

| Speed, m/s | Rear foot, m | In front | Push from the tail, m | Pull, g | Slip, deg | Drag, m/s2 |
|---|---|---|---|---|---|---|
| 6 | 0.30 | 50 % | 0.73 | 0.94 | 4.6 | 3.23 |
| 6 | 0.22 | 50 % | 0.70 | 0.96 | 5.1 | 3.42 |
| 6 | 0.15 | 50 % | 0.66 | 0.98 | 5.5 | 3.57 |
| 6 | 0.09 | 50 % | 0.63 | 0.99 | 5.7 | 3.71 |
| 6 | 0.30 | 40 % | 0.71 | 0.96 | 5.0 | 3.37 |
| 6 | 0.22 | 40 % | 0.66 | 0.97 | 5.5 | 3.56 |
| 8 | 0.30 | 50 % | 0.71 | 0.98 | 4.7 | 2.96 |
| 8 | 0.22 | 50 % | 0.67 | 1.02 | 5.8 | 3.24 |
| 8 | 0.15 | 50 % | 0.63 | 1.04 | 6.9 | 3.56 |
| 8 | 0.09 | 50 % | 0.60 | 1.05 | 7.6 | 3.75 |
| 8 | 0.30 | 40 % | 0.68 | 1.01 | 5.5 | 3.16 |
| 8 | 0.22 | 40 % | 0.64 | 1.04 | 6.8 | 3.53 |
| 10 | 0.30 | 50 % | 0.69 | 1.04 | 6.7 | 3.21 |
| 10 | 0.22 | 50 % | 0.65 | 1.05 | 7.3 | 3.37 |
| 10 | 0.15 | 50 % | 0.62 | 1.05 | 7.9 | 3.53 |
| 10 | 0.09 | 50 % | 0.58 | 1.06 | 9.0 | 3.84 |
| 10 | 0.30 | 40 % | 0.67 | 1.05 | 7.2 | 3.36 |
| 10 | 0.22 | 40 % | 0.62 | 1.04 | 7.5 | 3.40 |

- **One line:** in 114 pairs of rows with different feet but the push within 1.2 cm, the pull differs by 0.2 %, the slip by 0.8 % and the drag by 0.3 % (middle; 90 of 100 pairs under 1.5, 4.7 and 2.8 %). That is how the model is made (one place of push), not a find about real feet.
- **15 % in front is held only by a fast board, and by fewer the further back the foot is.** Rows of 6 that still ride at 6, 8 and 10 m/s: today's foot 2, 6, 6; 0.22 m 1, 4, 4; 0.15 m 0, 2, 4; 0.09 m 0, 0, 2. At 6 m/s, tall and straight ahead, the nose stands 22 degrees up with today's foot, 28 at 0.22 and 49 at 0.15. A slow shift of the weight (1.5 s) and a quick one (0.6 s) topple the same rows.
- **The feet's room:** at 48 degrees and 8 m/s the feet use 47 % of their reach with today's foot, 55 to 62 % at 0.22, 73 to 74 % at 0.09; at 10 m/s they are at 83 to 92 % with both 0.30 and 0.22. The knees hardly change (up to 0.02 of their strength more).

**Who holds the board** (Crouch, 45 degrees, half and half; `LEDGER=1`, `ledger.py`):

| Speed, m/s | Rear foot, m | Hull, N inward | Fins, N | Rails, N | Hull turns the nose out, N m | Fins, N m |
|---|---|---|---|---|---|---|
| 6 | 0.30 | 600 | 12 | -7 | 47 | 8 |
| 6 | 0.22 | 615 | 10 | -6 | 72 | 7 |
| 8 | 0.30 | 646 | 8 | -6 | 62 | 7 |
| 8 | 0.22 | 666 | 7 | -5 | 88 | 7 |
| 10 | 0.30 | 698 | 1 | -2 | 76 | 5 |
| 10 | 0.22 | 697 | -1 | -2 | 104 | 4 |

The water's push on the hull goes back with the surfer. The likely reason the fins do so little (worked out, not tested): the tail follows the curve. At 8 m/s and 64 degrees a second the fins, 0.55 to 0.74 m behind the board's middle, meet the water 4 to 6 degrees straighter than the middle does, which is all of the 4.6 degrees of slip.

## 4. The start of a turn

Level water, `turnForce=on`, the stick full out for 0.6, 1 or 1.4 s, 6, 8 and 10 m/s, three stances: 27 rides a row. The middle of the rides and, in brackets, of the differences to today's foot half and half in pairs. The weight goes as the stick goes out (0.35 s) and comes back with it. `tools/level.ts`, `level2.py`.

| Rear foot, m | In front | Round after 0.5 s | 1 s | 2 s | Best pull over 0.5 s, g | Slip, deg | km/h after 2 s | Falls |
|---|---|---|---|---|---|---|---|---|
| 0.30 | 50 % | -5 | 25 | 52 | 1.12 | 4.8 | 24.0 | 2 of 27 |
| 0.22 | 50 % | -6 (0) | 27 (+1) | 53 (-1) | 1.10 (-0.04) | 5.2 (+0.5) | 23.4 (-0.9) | 2 of 27 |
| 0.15 | 50 % | -6 (-1) | 28 (+2) | 57 (-2) | 1.11 (-0.01) | 6.1 (+0.8) | 23.4 (-0.7) | 2 of 27 |
| 0.09 | 50 % | -6 (-1) | 30 (+3) | 49 (-4) | 1.21 (+0.13) | 7.6 (+2.2) | 23.9 (-1.5) | 6 of 27 |
| 0.30 | 40 % | -6 (0) | 28 (+2) | 55 (-1) | 1.20 (+0.08) | 6.3 (+1.1) | 23.0 (-0.7) | 3 of 27 |
| 0.22 | 40 % | -7 (-2) | 30 (+4) | 47 (-4) | 1.11 (+0.09) | 8.3 (+2.7) | 23.1 (-1.1) | 7 of 27 |
| 0.15 | 40 % | -7 (-3) | 39 (+10) | 52 (-4) | 1.45 (+0.40) | 11.9 (+5.4) | 22.3 (-1.5) | 9 of 27 |
| 0.09 | 40 % | -9 (-5) | 39 (+13) | - | 1.71 (+0.68) | 10.6 (+5.8) | - | 20 of 27 |
| 0.30 | 15 % | -14 (-6) | - | - | - | - | - | 24 of 27 |
| 0.22 | 15 % | -19 (-14) | - | - | - | - | - | 26 of 27 |
| 0.15 | 15 % | -24 (-21) | - | - | - | - | - | 27 of 27 |
| 0.09 | 15 % | -29 (-25) | - | - | - | - | - | 27 of 27 |

- Minus: the nose goes the other way first, as in every turn of the game.
- Where the pull rises (0.15 and 0.09 with 40 %), it is a short bite: the nose is further round at 1 s and no further at 2 s. Means would show more: two tall rides at 10 m/s bite past 53 degrees of rail and pull 2.2 to 2.5 g for 0.3 s. So the middle of the pairs stands here.
- With 15 % the surfers fall 0.6 to 0.9 s after the stick; after that there is nothing to compare.

## 5. The pivot

Level water. The weight goes to the share in 0.25 s, then the hips throw the trunk for 0.3 s with all the game gives them (100 N m; the feet's grip, counted for the lighter foot, took 3 degrees at the most). The nose in the 0.3 s of the throw, mean of tall, Crouch and Compress. `tools/pivot.ts`, `pivot2.py`.

| Rear foot, m | 5 m/s, 50 % in front | 5 m/s, 15 % | 6 m/s, 50 % | 6 m/s, 15 % | 6 m/s, 15 %, stick out as well |
|---|---|---|---|---|---|
| 0.30 | 15 | 27 | 12 | 26 | 18 |
| 0.22 | 15 | 26 | 13 | 29 | 11 |
| 0.15 | 16 | 24 | 13 | 28 | 8 |
| 0.09 | 17 | 22 | 14 | 26 | 1 |

- Without the throw the nose doesn't come round at all with the stick at rest, and with the stick out and 15 % in front it goes the wrong way (8 degrees with today's foot at 6 m/s, 14 at 0.22, 24 at 0.09).
- **All of them fall,** the thrown trunk with half and half too. At 3 and 4 m/s nobody stands on level water, throw or not, so those rows say nothing about a top turn; at 5 m/s without a throw today's foot loses 1 of 3 and 0.22 loses 3 of 3.
- A real snap in the clips is 45 degrees in 0.30 s.

## 6. Why the nose goes the wrong way first (read from stored rides, no new ones)

226 low turns with the full stick on six recorded seas, the turning rule, today's foot (`turn-force`'s `fin-*` rides; `tools/wrong*.py <turn-force/tools>`, `TF` = their folder). The middle of the turns; + is into the turn.

| Time after the stick, s | 0 | 0.05 | 0.1 | 0.15 | 0.2 | 0.3 | 0.4 | 0.6 |
|---|---|---|---|---|---|---|---|---|
| Nose's pace, deg/s | 0 | -3 | -11 | -22 | -26 | -9 | 11 | 45 |
| Nose, deg | 0 | 0 | 0 | -1 | -3 | -4 | -4 | 3 |
| The hips' couple on the board, N m | 0 | -6 | -13 | -19 | -18 | -19 | -21 | -17 |
| The board's roll, deg | 0 | 0 | 0 | 0 | 1 | 6 | 12 | 24 |

- **It happens on a wave's face too:** 4 to 5 degrees on Big, 4 to 7 on Medium.
- **The balance's own hips do it.** They turn the shoulders into the turn, and the board gets the other half of that couple. The push of the feet gives it next to nothing in that time (0 to 2 N m in the first 0.3 s, +92 after 1 s), and the board has not rolled the other way (0.3 degrees). Older notes put it on the feet that push the board out from under the body; in these rides that push is about 10 N. This is read from the sizes and the order in time. The test that could prove it wrong, a start with the hips' couple held at nothing, is not done.
- **Why the weight on the tail makes it three times as big is NOT shown.** Those were bench rides without the hips' couple in the rows.
- **A board that already turns into the turn:** only 13 of the 226 turned at more than 5 degrees a second, 3 to 6 degrees the wrong way. Too few to say.

**The push of the legs in the turning rule** (its builder's working copy, read at 22:08 UTC, not committed then): it takes the weight 0.13 m back, about 29 % in front, while a stance is let go with the stick out, on boards under 9 to 10 m/s, for about 0.5 s; then the weight comes home. The wrong way belongs to a lean that begins, not to one that is held, so from reading the push itself is not at risk. Two moments are, and neither is ridden here:
- **the stick thrown over during the push or right after it:** a new lean begins with the weight still back, 6 cm after 0.2 s and 3 cm after 0.3 s;
- **a slow board:** at 6 m/s 40 % in front already falls 2 of 9 and 15 % 8 of 9 on level water; 29 % lies between.

**For the guide (the foot against the kick for the top turn):** right stick back and stick over does not give the pivot today: 3 degrees in 0.3 s at 6 m/s on level water, as with the weight in the middle, and 3 of 3 surfers fall where 1 of 3 did; the 26 degrees need the trunk thrown as well. Snap (R1) puts 15 % in front and winds the shoulders in the code; it was not measured here.

## 7. What I expected, and what came

| Expected (written down before the tables) | Came |
|---|---|
| Held turn: pull within 3 %, more slip and drag | Yes (up to 4 % at 0.22, 7 % at 0.09) |
| One number, the push's place, tells it | Yes |
| Starts: 1 to 3 degrees more at 1 s with 0.22, less speed | About: +1, and 0.9 km/h less |
| Falls as today at 0.22, more at 0.15 and 0.09 with 15 % in front | Yes, but 15 % fails with today's foot already |
| Pivot: 0.09 gives a little more than 0.30 | Only half and half (+2 degrees). With the weight back it gives less |

## 8. Tried before

- **Both feet forward** (`../stance-forward/README.md`; 5, 10 and 15 cm): 1.6, 5.6 and 9.3 degrees further round, Compress falls 9 -> 12, 15 and 20 of 36. All of the extra turn came after the stick was let go: the board kept its rail and the surfer was not leaning for it. The turn back was 6 to 36 degrees slower. On Medium waves a straight ride kept 0.2 to 0.6 m/s more, on Big waves up to 0.1 less. So forward and back are not mirror images there: forward gave turn after the release, back gives slip and drag. Whether a foot further back makes the board leave its rail sooner and the turn back quicker is for the seas to show.
- **The weight on the back foot where it stands** (X; `../recorded-sea/measured/README.md` 32 and 33): turns 0.15 s sooner, no pivot; more than half a second throws a quarter to a half of the surfers.
- **The rear foot alone further back:** nothing found.

Where real surfers stand (read from the owner's clips by another agent, reading error about 5 cm): 21 to 30 cm from the tail in 10 of 15 moments, 12 to 18 cm in clip 52's top turns, no clear step between trim, low turn and top turn. So 0.22 m is the main arm on the seas, 0.15 the outer one, and no sliding foot is built.

## 9. Not checked

- The recorded seas (Big 1, Big 2, Medium 1, Medium 2) and the stability report with the option off: they wait for room on the machine.
- The balance told where the feet stand (`RearFoot.told`): built, not ridden.
- The leg's length and strength with the feet further apart (left out of the model).

## 10. How to repeat it

From the worktree's root, with the address in a file: `node_modules/.bin/rolldown docs/research/stability/back-foot-place/tools/<steady|level|pivot|ride>.ts -o <out>.mjs --format esm --platform node`, then `ADDRESS=<file> OUT=<rows.jsonl> node <out>.mjs`; the settings stand at the top of each file. The tables: `python3 tools/<steady2|edge|level2|pivot2|ledger>.py <rows.jsonl>`. The pivot was run with `CAP=feet,game`, the force books with `LEDGER=1 STANCES=crouch SHARES=0.5,0.4 RAILS=0,45`.

`how-the-surfer-moves.html`: nothing becomes untrue while no address reads the option.
