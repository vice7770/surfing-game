# The stance table: what each stance does on today's game

*Builder: Claude (Opus 5.5), high effort. **Checkpoint 1**, 2026-12-15: the rise from Compress (seeds 1 to 3) and the turns (seeds
1 to 5). Work order: [BRIEF.md](BRIEF.md). Registered before any new row was opened: [REGISTRATION.md](REGISTRATION.md), four
amendments. The coordinator's review: [REVIEW.md](REVIEW.md). Nothing under `src` changed. Bots ride Vicente's address with `fastRail=on`, Big on the Canyon, 8 s a ride.*

**Marks:** [M] measured, [C] read from the code, [I] inferred. **P** is the press of the stick. "No difference shown" means that
the 95 % interval holds 0. Every number below is [M] unless marked.

## 1. The answers

**The turns**
1. **Every low stance turns less than normal.** 1.5 s into a held turn normal's board has come round 31°. On the same waves Crouch
   is 7° behind, Compress 11°, the tuck 12° and Snap 8°. Compress turns about two thirds as far as normal.
2. **Crouch and Compress keep the rider up better in a hard turn.** With full stick held for 2 s, balance falls are 35 of 60
   for normal, 22 for Crouch, and 18 each for Compress and the tuck. With 1 s of stick they are rare in all four (1 to 4 of 60).
3. **Crouch lies between normal and Compress** on the turn and on those falls. On the bar it is close to Compress.
4. **Snap held is the worst of the five for balance in a 1 s turn:** 29 balance falls of 60, against 4 for normal. No Snap ride of a
   turn lasts the 8 s. Its turn starts as fast as any, and falls behind after that.
5. **Compress is far ahead when the stick is thrown across** (the coordinator's correction). On rides whose board had come round 5°
   or more, all 36 Compress boards are back at that heading within 3 s, 1.0 s after the throw at the median. Normal gets back on
   12 of 42, Crouch on 11 of 42. One second after the throw Compress points level with the old heading, and normal still points 20° the
   old way. The quicker reversal in Vicente's address (`reverseDip`) works from Compress [C]; this run has no arm without it.
   *My first count, 44 of 46 against 19 of 44, included boards that had hardly turned and wobbled straight back.*

**The rise from Compress**

6. **DESIGN §5's "0.5 s to rise, then 0.5 s to settle" is about right for the rise and short for the settling.** On the straight
   ride the rider is 90 % up at 0.52 s, at the top (4 cm over) at 0.97 s, and settled at 1.33 s. The clips show 0.2 to 0.4 s.
7. **With the stick over at the same moment, the turn gains on Compress held:** +2.5° at 1.0 s and +8° at 1.5 s. It stays about 5°
   behind normal.
8. **But it brings more falls.** On 9 of 36 rides the rider falls within 2 s only when Compress is let go. The reverse never
   happens (not registered, §4). Straight, letting go brings no more falls (2 and 2).
9. **The limit on the rise holds on 51 of 54 rides.** It is lost on the three rides of one wave (seed 1, wave 8), and on none in
   seeds 2 and 3.

**The let-go test** (seeds 4 to 8, registered) followed point 8 up: with L2 held the rider stops at Crouch and shows no extra falls, and
standing up costs 8 in 42. The answer for Vicente's pump is in [LET-GO.md](LET-GO.md) §9.

## 2. The table

Left and right together, 60 stands a drive (30 on each side). Normal's column is its own median. The others are the median
difference from normal on the same waves, both riders still up (34 to 54 pairs; 22 for Snap 2 s after the release). *n.d.* = no
difference shown.

| | Normal | Crouch | Compress | The tuck, for a tube | Snap |
| --- | --- | --- | --- | --- | --- |
| **Falls:** take-off / stall / balance / other / lasting | | | | | |
| Stick for 1 s | 16 / 34 / 4 / 0 / 6 | 14 / 38 / 1 / 1 / 6 | 14 / 38 / 1 / 0 / 7 | 13 / 39 / 1 / 0 / 7 | 15 / 13 / 29 / 3 / 0 |
| Stick for 2 s | 16 / 7 / 35 / 1 / 1 | 14 / 23 / 22 / 0 / 1 | 14 / 25 / 18 / 0 / 3 | 13 / 23 / 18 / 0 / 6 | 15 / 12 / 26 / 7 / 0 |
| Stick thrown across | 16 / 35 / 4 / 0 / 5 | 14 / 38 / 2 / 0 / 6 | 14 / 38 / 3 / 0 / 5 | 13 / 39 / 1 / 0 / 7 | 15 / 9 / 33 / 3 / 0 |
| **Run-aways,** stick for 2 s: leans past 45° / back under 30° / fell first | 24 / 5 / 19 | 20 / 10 / 10 | 26 / 17 / 9 | 35 / 15 / 19 (1 still over) | 14 / 8 / 6 |
| **The turn,** stick held | | | | | |
| Heading at +0.4 s | −2.2° | +1.2 | +1.7 | +1.8 | +1.0 |
| Heading at +0.6 s | 0.3° | −0.4 | −0.4 | +0.5 | +1.5 |
| Heading at +1.0 s | 15.3° | −5.8 | −7.2 | −8.1 | −2.6 |
| Heading at +1.5 s | 31.4° | −7.1 | −10.8 | −12.1 | −8.1 |
| Heading at +1.5 s, stick off since +1.0 | 32.2° | −7.6 | −11.2 | −12.9 | −8.0 |
| Path at +1.0 s | 11.1° | −4.8 | −5.2 | −5.9 | n.d. |
| Turned 5° after (each stance's own median) | 0.82 s | 0.83 s | 0.82 s | 0.90 s | 0.80 s |
| Peak turn rate to +1.5 s | 76°/s | −25 | −36 | −34 | −19 |
| Body's lean at +1.0 s | 29.2° | −5.1 | −4.9 | n.d. | n.d. |
| Deck's roll at +1.0 s | 21.8° | −6.1 | −4.4 | −3.8 | n.d. |
| Rail at +1.0 s | 23.5° | −6.9 | −5.5 | −4.1 | n.d. |
| **The stick thrown across,** boards that had come round 5° or more (own medians) | | | | | |
| Goes on turning the old way for | 0.60 s | 0.60 s | 0.42 s | 0.63 s | 0.28 s |
| Goes on the old way by | 20° | 17° | 14° | 14° | 20° |
| Back at that heading within 3 s | 12 of 42 | 11 of 42 | 36 of 36 | 11 of 33 | 31 of 43 |
| After | 1.22 s | 1.30 s | 1.00 s | 1.25 s | 1.23 s |
| Where it points 1.0 s after the throw | 20° the old way | 15° | level (−0.2°) | 12° | 17° |
| **Speed through the water,** stick for 1 s | | | | | |
| At the press | 8.61 m/s | n.d. | −0.09 | −0.30 | +0.21 |
| At +1.5 s | 9.93 m/s | +0.13 | +0.23 | +0.20 | n.d. |
| 2 s after the release | 7.60 m/s | +0.16 | +0.27 | +0.29 | −0.41 |
| **Lowest bar,** press to +1.5 s, stick for 1 s | 0.21 | +0.13 | +0.16 | +0.11 | +0.05 |
| **Getting into the stance:** 90 % of the depth | – | 0.40 s | 0.58 s | 0.48 s | 0.60 s |
| Depth / height of the body over the feet | 0 / 0.84 m | 0.195 / 0.65 m | 0.30 / 0.55 m | 0.45 / 0.40 m | 0.30 / 0.53 m |

- **The knee sets the lowest bar** in most rides of every stance.
- **All five first turn the wrong way.** At +0.4 s normal is 2.2° the other way, Compress 0.6°. No stance has gained 5° before
  about 0.8 s.
- **The stick thrown across is the coordinator's reading** ([REVIEW.md](REVIEW.md)), which I counted again with my own reader
  (`tools/across.py`, [out](out/checkpoint1-across.txt)). It replaces my row, which counted every board. "Back" needs the board to have gone more than
  1° past first. My counts are one ride off the coordinator's for normal (12, not 13) and Snap (31, not 30). The rest agree.
- **The marks count only rides still up,** so the turns that end in a fall before +1.5 s are missing. With the stick for 2 s, 37 of
  normal's 54 rides are up there, and 41 of Compress's 54.
- **Speed 2 s after the 2 s turn can't be compared:** only 2 of normal's rides are still up.

## 3. Compress let go (seeds 1 to 3, 18 rides a drive)

| From the moment it is let go | Straight | Stick left at once | Stick right at once |
| --- | --- | --- | --- |
| Half way up | 0.30 s | 0.30 s | 0.30 s |
| 90 % up | 0.52 s | 0.53 s | 0.53 s |
| The top | 0.97 s, 4 cm over | 0.62 s, 1 cm under | 0.63 s, 1 cm under |
| Settled | 1.33 s | not reached on most | not reached on most |
| Fastest rise | 0.72 m/s | 0.72 m/s | 0.72 m/s |
| Leg force, least to largest (body weights) | 0.83 to 1.49 | 0.62 to 1.57 | 0.65 to 1.61 |
| Falls within 2 s of it: let go / Compress held / normal | 2 / 2 / 2 | 7 / 4 / 6 | 8 / 2 / 4 |

- **With the stick over, the rider never stands quite tall.** The balance bends the knees again, so the legs' aim does not come
  back to the riding stance on any of the 36 rides.
- **The turn** (both sides, paired): against Compress held −1.2° at +0.4 s, −1.2° at +0.6 s, +2.5° at +1.0 s, +8.2° at +1.5 s. Against
  normal +0.6°, −2.0°, −4.6°, −4.7°. The last mark has 21 and 22 pairs.
- **Speed, straight:** no change of more than 0.10 m/s in 3 s against Compress held. After a turn it is 0.3 to 0.4 m/s lower at
  +3.0 s, on 9 and 10 pairs.
- **The limit on the rise** (amendment 3): where it is lost, the leg is 90 % up at 0.37 s in place of 0.53 (the two rides with the stick; the
  straight one falls first), and its force drops to 0.02 to 0.24 body weights. All three rides fall within 2 s, and so do all three with Compress held on that wave. So it can't be
  blamed for those falls.

## 4. A lead: the falls when Compress is let go into a turn (not registered)

Ride against ride on the same 36 waves and sides ([out/checkpoint1-rise-falls.txt](out/checkpoint1-rise-falls.txt)):

| Falls within 2 s of letting go | Both | Only let go | Only the other | Neither |
| --- | --- | --- | --- | --- |
| Against Compress held | 6 | 9 | 0 | 21 |
| Against normal | 9 | 6 | 1 | 20 |

- **The nine come from 7 waves,** so they are not nine separate cases. Two are take-off falls (before 2 s after the stand). Seven are
  balance falls, 0.3 to 0.7 s after the stick centres.
- **Those seven start alike.** All are fast: 11.0 to 12.2 m/s as the stick centres. In the 0.2 s before that the knees give 0.07 to
  0.14 m. On six, the body then goes over toward the inside of the turn until the fall. The seventh (seed 2, wave 15, right)
  leans to about 46°, comes back, and falls on folded legs. With Compress held the depth hardly changes, and the lean comes back.
- **This looks like normal's known fall after a turn** [I]. I have not tested what starts it, or why it comes more often here than
  from normal. I changed nothing to find out.

## 5. Controls

- **R0: equal.** Compress's rows equal the saved ones as text, on all 46 comparisons (seeds 1 to 5).
- **R1: equal,** all eleven comparisons. Two first read NOT EQUAL through a fault in my reader, now mended (amendment 4).
- **R2: 0 wrong** of about 400,000 standing steps. Every stance reaches its depth. Compress is asked 0.30 m, and up to 0.375 m on
  the reversals (`reverseDip`).
- **R3: 1,760 of 1,760 numbers the same** from a second reader with no shared code. It covers §2 and §3, not §4. The stick-thrown-across
  rows of §2 were corrected later: there the coordinator's reader is the second one.
- **Against DESIGN §10.1:** Compress's falls are the same on every turn. Its heading at +1.5 s reads 22.5° and 18.4° here, 20.7° and
  16.4° there. The rows are the same: that reading takes a fallen ride at its last step, and mine leaves it out. Read its way,
  mine gives 20.7° and 16.4°.

## 6. Not checked

- The climbs, the 8 s straight rides, letting go of the other stances, the hand and the pump. They come at the
  next checkpoints. Their first seeds are ridden. I have read only seed 1 of them, to try the readers.
- **Seeds 7 to 10 of the straight rides are left out,** at the coordinator's word: the slot went to the let-go test. Six seeds are
  ridden.
- Why any of this happens. This is a measurement.
- Stances mixed in one ride, other boards, other sizes, other spots, and Vicente's own hands.

## 7. Edits the living docs need

**How the Surfer Moves** (on `claude/ride-everything`; line numbers will have moved):
- **The stances:** add §2's table, or its first lines, with the names normal, Crouch and Compress.
- **The wrong-way start:** it quotes 4.6°, 3.0° and 1.7° from an older address. Today's, at +0.4 s: 2.2°, 0.6° (Compress), 1.1°
  (Crouch).
- **"Compress turns 11 to 15° less than standing tall by 2.5 s after the stand":** today 11°, at the same moment.
- **Reversing the stick:** it says that the surfer moves as if the stick had been let go, in every stance. Add that Compress is now
  back at its heading 1.0 s after on all 36 rides that had come round 5° or more, and normal on 12 of 42 within 3 s.
- **The legs:** add the rise's times, and the limit on the rise that one bend of the knees clears.

**DESIGN.md:** §5.2's rise is now measured. §5.3's "about half as far" is about two thirds on the ride address, and its turn target
("near 35 to 45°") becomes normal's 31 to 32°. §10.1's empty turn cells can be filled from §2.

## 8. Files

[Every table](out/checkpoint1-tables.md) with sides, pairs and intervals · [the numbers](out/checkpoint1-main.json) ·
[controls](out/checkpoint1-controls.txt) · [the bench](stance-probe.ts) · [jobs](jobs.txt) · readers in `tools/`. Raw rows stay in
`<scratch>/st1/runs`.
