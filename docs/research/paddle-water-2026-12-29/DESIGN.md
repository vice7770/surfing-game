# The water around a surfer who lies on the board

Design by the water-physics advisor for the builder, 29 December 2026, on the owner's words of that day: "Also you can fix the water reaction to the player paddling and moving the board that is not done yet". How it looked before: `reference/today-*.jpg`. The recorded rides (`calc/*.json`, 1 MB each) are not kept here; the tests in `src/` carry a small one.
 Marks: **M** measured in the game's own code, **S** a paper I opened,
**C** calculated here, **G** a guess or only remembered. All lengths in metres unless said.
Working reference code (plain JavaScript, port it): `calc/field.mjs` (FFT and step), `calc/law.mjs` (the law),
`calc/tests.mjs`, `calc/check.mjs`, `calc/check2.mjs` (the number tests; `check2.mjs` has the hands' push). The recorded rides are `calc/*.json`.
`law.mjs` still takes the recorded push; `calc/look.mjs` has the stirred water. Pictures of the result: `reference/`.

## The answer in six lines

1. Your idea is right: a small field of real gravity waves in a window around the board, stepped with an FFT.
2. It can be smaller than you planned: **64 x 64 cells of 12.5 cm (8 m)**. It gives the same heights and picture as 128 x 128
   at 8 cm and costs 0.14 ms instead of 0.68 ms a picture on this M1 (C, Node, median).
3. The hull's push is the **change of the map of displaced water** from one picture to the next. Its volume is the weight's
   (73.7 L). Two numbers had to be tuned (share 0.7, closing time 0.4 s), because plain theory made waves far too big.
4. What one sees at 1.6 m/s: one round hump 7 cm high 0.4 m behind the tail, the next 1.6 m further back, arms at about 19 degrees.
5. The hands hardly make waves (1.5 to 2.7 cm). What says "she is paddling" is **white at the entry and the alternating row of
   smooth, bubbly patches left behind**. They are one more number per cell in the same field.
6. It comes in at the points, as you wanted, with the patch drawn at every 2nd line. No new picture in the pixel part.

## What was wrong with the first idea, and with mine

- **128 x 128 is not needed.** The shortest wave that matters (1.0 m/s) is 0.64 m long, five cells at 12.5 cm.
- **"Pushed by the weight" gives a dent under the board.** Pushing with pressure digs a real hole that shows as a step along the rail,
  and it changes when the 1 m water height is off by a centimetre. Draw only the waves, not the dent: push with the map's change.
- **Plain linear theory is far too strong.** It gave a hump of 19 cm and a wave drag of 65 N at 1.6 m/s, and 174 N at 2.1 m/s (C).
  The ride's whole mean thrust is only 51 N and 79 N (M). Measured on swimmers, waves take up to 50 to 60 % of the drag (S, Pease 2012).
- **Never limit steepness cell by cell.** I tried: it punches holes that ring as a net of blobs (`reference/cell-limiter-is-wrong.jpg`,
  top row and bottom left; bottom right is without it). Damp by wave number, and limit softly only what is drawn.
- **A closed form is not simpler here.** A Kelvin wake holds for steady straight speed only. She starts, stops, turns, and surges between
  1.50 and 1.78 m/s in every stroke (M).

## 1. What one sees

Steady speed, deep water, final constants (C). "Beside" is within 0.9 m of the middle line, next to the board. Heights may be off by
half either way, because the two tuned numbers rest on a drag share and not on a measured wake. Wave lengths are exact.

| | 1.0 m/s | 1.6 m/s | 2.1 m/s |
|---|---|---|---|
| Wave length straight behind | 0.64 m | 1.64 m | 2.82 m |
| First hump behind the tail | +0.6 cm at 0.64 m | +6.9 cm at 0.40 m | +7.0 cm at 1.04 m |
| Then | under 0.5 cm | -4.3 at 1.16, +3.6 at 2.0, -3.0 at 2.8 m | -4.4 at 2.6, +3.5 at 4.0 m |
| Beside the board | +1.5 / -1.4 cm | +2.3 / -5.8 cm | +3.3 / -8.1 cm |
| Bow swelling, 0.4 to 0.6 m behind the nose | +1.7 cm | +4.1 cm | +4.1 cm |
| Steepest, first metre / 2 to 4 m back | 7 / 1 deg | 16 / 8 deg | 18 / 15 deg |
| Mean (rms) slope at 0-1, 1-2, 2-3, 3-5 m | 2, 1, 0, 0 deg | 10, 7, 5, 4 deg | 12, 8, 8, 6 deg |
| Told from calm ripples (2 deg rms) to (judged from the slopes, G) | about 1 m | 5 m and more | 8 m |
| Told from light wind (4 to 6 deg) to (G) | not at all | 2 to 3 m | 4 to 5 m |
| Wave drag / thrust the ride has | 1 N | 16 of 51 N | 42 of 79 N |

- The surge of the strokes makes it livelier: +8 / -8 cm cruising, +10 / -14 cm sprinting, steepest 17 and 24 degrees (C, recorded rides).
- The table is for open water. The 8 m window fades the wake from 3 m behind the tail and ends it at 4.3 m, about where the picture from behind
  ends too. If the side view shows it cut short on a sprint, use 128 x 128 cells of the same 12.5 cm on the M4 Pro only (0.7 ms on the M1).
- Half angle: 18.6 +- 1.8 degrees was measured on ships up to Froude 0.5 (S, Rabaud and Moisy 2013). She is at 0.24, 0.38, 0.50.
- **The tail squats, yes.** Pitch 6 degrees at rest, 11 at 1.6 m/s, 12 at 2.1; the tail's bottom lies 24 to 26 cm deep (M).
- **No bow wave stands at the nose.** The nose is 12 to 16 cm out of the water at speed (M). The swelling sits at her chest.

## 2. The hands

| Event | What the water does | Size and life |
|---|---|---|
| Goes in (0.35 to 0.55 m ahead of the board's middle, M) | small burst of white, one ring | ring 1 to 2 cm (C); white 0.25 m across, 1 to 1.5 s (G) |
| Pulls (about 0.2 s of real push; 31 N s back, 13 N s down, M) | dip ahead of the hand, hump behind it | up to +1.5 / -2.7 cm, 5 to 7 degrees (C) |
| Whirls | two shallow dimples | about 1.5 cm deep, 5 cm wide, 1 to 3 s (G): too small for this grid, leave out |
| Leaves (0.1 to 0.2 m behind the middle, M) | drops (there today), a round smooth patch with bubbles | patch 0.3 to 0.5 m wide, 4 s; bubbles 1.5 s (G) |

- **The two that say "she is paddling":** (1) the white at the entry, exactly where the drawn hand meets the water; (2) the row of patches, left
  and right in turn, that stay in the water while she moves on. Spacing on one side is speed x cycle: 1.6 x 1.2 = 1.9 m.
- **Sprint against lazy:** the patches stand closer in time (cycle 60/70 s), nearly all start white, and the wake's first hump turns into a
  clear V. A lazy stroke leaves mostly smooth water and few bubbles.

## 3. Moving the board while lying

| Movement | Needs something of its own? |
|---|---|
| Turning on the spot, a bend while paddling | No. The map turns with the board. Up to 6 cm and 19 degrees (C) |
| Roll of each stroke | No, if the map uses all 4 lanes across the bottom. It rocks the two sides |
| Nose lifted | No. The volume moves to the tail |
| Push of a pop-up | No. The hull's depth jumps for 0.2 s and throws one ring, 7 cm (C). Then section 5 ends it |
| Duck-dive | Only the depth rule in the splat width. The surface sinks as she goes, swells before she comes up, about 8 cm (C) |
| Lifted by a passing wave | No, and nothing must show. Depth is counted from the sea's own surface, so a wave that lifts both gives no push |
| Sitting | Same law with whatever stations are wet. No extra work |

## 4. The law

**State**, on a 64 x 64 grid of 12.5 cm that repeats at its edges: `eta` (height of the waves), `phi` (surface potential), `held` (the map of
displaced water, metres), `stirred` (0 to 1). Keep the first three in Float64Array (Float32 was half as fast here).

**One picture**, `dt` in the **sea's time** (so slow motion works); skip at 0; two equal steps if `dt` > 1/25 s; never more than 0.1 s.

1. **Hull map**, on the page, from what is drawn: `this.boardShape.patches` holds the 48 bottom patches (12 along, 4 across, with position and
   area, M). Turn and move each with the drawn board, as `poolWake.ts:36` does. `depth = sea height - patch height`; if > 0, volume
   `v = depth x area`. (The worker's `HullSprayState` has the same patches; the tests here used it, and it is not on the page.)
   Scale all by `share x min(1.3, W / sum(v))`, with `W = (rider mass + board mass) / 1025` m3 (73.7 L) and **`share = 0.7`**.
   Lay each on `now` as a Gaussian of `sigma = 0.08 + 0.4 x min(depth, 0.8)`, cut at 2.6 sigma, divided by its own sum so the volume is exact.
   Take the sea height at three places (tail, middle, nose) and run straight between them; the 1 m water is not finer than that.
2. **Closing behind the tail.** `want = max(now, held x exp(-dt / 0.4))`; `eta += want - held`; `held = want`. On the first picture, and
   after any jump, only set `held = now`. This one rule is the whole push of the hull. The slow closing stands for the dead water behind
   legs and tail, and brings the wave drag down to what the ride can pay.
3. **Hands.** With `J` the impulse on the water in this picture (N s) at depth `d >= 0.12`:
   `phi += (1 - r2/1.0)^2 (Jx X + Jup d + Jz Z) / (2 pi 1025 (r2 + d2)^1.5)` for `r < 1.0 m`.
   `Jup` is upward. `J` comes from the drawn hand, **only while it is more than 0.1 m under and moves back through the water faster than
   0.5 m/s**: with `b` that backward speed, force `F = 0.5 x 1025 x 0.066 x b2`, at most 340 N; push the water with `0.92 F dt` backward along
   the board and `0.39 F dt` downward. In a sprint take F x 3. Check (C): 30 N s a pull against the ride's own 34 cruising, 38 against 39
   sprinting. Do not use the hand's whole motion: the drawn hand also goes forward under water, and the plain drag law then pushes the wrong way.
   A wet hand also carries 1.5 L: add its Gaussian (sigma `0.1 + 0.3 d`) to `eta`, take away last picture's.
4. **Step**, exact for every wave number `k`: `w = sqrt(9.81 k tanh(k h))`, `e = exp(-2 x 0.002 k2 dt)`,
   `eta' = e (cos(w dt) eta + (w/g) sin(w dt) phi)`, `phi' = e (cos(w dt) phi - (g/w) sin(w dt) eta)`, and `phi' = 0` at `k = 0`.
   Pack `eta + i phi` as one complex field: one FFT forward, one back. Only 561 different `k` exist, so make the factors anew each
   picture from the real `dt` and `h` (0.05 ms, C). No time-step limit, so it cannot blow up.
5. **Depth** `h` = water depth at the board, at least 0.25 m, eased over 0.5 s. It matters under about 0.6 m.
6. **Edges.** A band 1.3 m wide inside the window's rim: multiply `eta` and `phi` by `exp(-8 e2 dt)`, `e` from 0 to 1 across the band.
7. **Travel.** Cells never move. World place to cell is `(x - origin) / 0.125`, wrapped with `& 63`. The window's middle lies 1.2 m behind
   the board's middle and only decides where the band is. So nothing is resampled and nothing smears. Clean water: 3 m behind the tail.
8. **Drift.** `origin += current x dt`, the sea's flow at the board, at most 1.5 m/s. Board and hands are read relative to `origin`.
9. **Stirred water.** `stirred *= exp(-dt / 2.5)`. Entry (hand crosses the surface): add 0.9, sigma 0.12. While wet: 6 per second x
   `clamp((speed through the water - 0.7) / 1.3)`, sigma 0.13. Both for cruise x 0.6, sprint x 1. The two middle patches of the rearmost row:
   0.8 per second x `min(speed, 2)`, sigma 0.14. So a resting hand or board never turns white. Always `s += a (1 - s)`, so never over 1.

**Clamps** (only on what is uploaded, never on the state): height `h / (1 + (h/0.25)^4)^(1/4)`; slope vector the same with 0.6.
Any value that is not finite, or a board that jumps more than 0.5 m in a picture: set everything to zero and start again.

**Drawing.** Upload one 64 x 64 RGBA32F texture, repeating, nearest: height, slope x, slope z, stirred. Slopes are middle differences of `eta`.
In the points: four `texelFetch`, blended by hand; add the height where the groove's is added; pass slope and stirred on as one `vec4`
varying, and add the slope in the pixels as `vBankSlope` is (`boardGrooveGlsl.ts`, `withBoardGroove`). Hook: `PhysicalMode.ts`, beside
`this.groove.update(...)` (about line 3125). Lay the patch along the board: 4.5 m behind its middle, 2 m ahead, 3 m to each side, at `steps` 2.

| Way | Cost on this M1 (C) | Error |
|---|---|---|
| **FFT 64 x 64, 12.5 cm** | **0.14 ms** with hull and hands, + 0.05 factors | wave length 2 % |
| FFT 128 x 128, 8 cm | 0.68 ms | the same |
| iWave kernel 13 x 13 on 64 x 64 | 0.66 ms, kernel alone | set right at 1.64 m, waves of 0.64 m run 48 % slow, 4 m 15 % fast |
| Closed form | near nothing | none when steady; cannot start, stop, turn or surge |

The kernel's form is from memory (G); its errors are calculated from it. The M4 Pro should be about twice as fast (G). Measure in the browser.

## 5. Where it fades, and the handover

Drawn strength is the product of these; the field itself is not touched.

- **Steep water:** 1 to 0 over a sea slope (tangent) of 0.5 to 0.9. Earlier than the groove (1.3 to 1.9): these are waves of flat water.
- **Whitewater:** 1 to 0 over foam 0.4 to 0.9.
- **Speed:** 1 to 0 over 2.5 to 3.5 m/s through the water. The groove starts at about 3.5 to 4. Never faster than 0.4 s for the full way.
- **Standing up:** stop the hull and the hands at once, fade over 0.6 s, then **stop all work**: no step, no upload, patch back to the groove.
- **Groove on:** as soon as the groove has points, fade over 0.4 s. The two may overlap; they add.
- **Fallen or swimming:** stop the push, let the water run on 1.5 s while it fades. No wake for a loose board now.
- **Patch rim:** fade over the last 0.4 m, 1.3 m at the back, or its edge shows as a line.

## 6. Foam and bubbles

Keep it in the fine piece only. Patches of 20 to 40 cm would smear in the game's foam, and its foam has long lives and drives sound and fog.
From `stirred` (call it s), in the pixels: **ripples wiped** by `0.8 x clamp((s - 0.12) / 0.25)`; **white** where s > 0.4:
`clamp((1.05 s - 0.22 - speck) / 0.12) x 0.75`, `speck` two octaves of the foam's own noise with grains of 7 and 3 cm.
So white dies after about 1.5 s and the smooth patch after 4 s. The tail stays at 0.40 or less (C): smooth, no white. (Look values: G.)

## 7. The standing board in the Wave Pool

**No.** That board planes at 5 m/s and more. It throws water aside instead of pushing it down slowly, and this law has no sheet, no wall and no
dry hollow. The groove's law is the right one there. This field stops being true from about 2.5 m/s. A lying surfer in the pool can use it
later, but the pool has no fine patch today.

## 8. What will look wrong first

1. **A glassy net or facets behind the board, crawling**, in the picture from behind and against the sun. Cause: a limiter per cell, hull stations
   without the Gaussian, or the patch still at every 4th line. Try steps 2 before anything else.
2. **A step or water over the deck along the rail**, in the side picture, at rest and in the first second. Cause: the dent is drawn, or `held` was
   not set on the first picture.
3. **A square end, or waves coming from the front**, from behind just after a sprint stops. Cause: the band is off centre, or the patch is larger than
   the clean part of the window.

Also watch: twitching at 30 pictures a second if the drawn board and the sea's time are not taken at the same moment.

## Number tests

Measured values are from `calc/tests.mjs` with the final constants. "Hull" is a steady recorded attitude.

1. **Rest:** still hull, 300 steps: greatest height under 0.01 cm (got 0.00).
2. **Wave length** on the middle line, damping off: 0.64, 1.64, 2.82 m within 5 % (got 0.65, 1.63, 2.87).
3. **Half angle** at 1.6 and 2.1 m/s, damping off, grid 256 at 8 cm, line through the highest points 3 to 7 m back: 15 to 21 degrees (got 17.3, 17.3).
4. **Fraction of a cell:** start the board 0.25 to 0.7 cell aside: no height changes by more than 0.3 cm of 7.3 (got 0.23).
   Moving only the window, with the band off: not one bit changes.
5. **30 against 60 pictures a second**, cruise: under 0.7 cm of 7.0 (got 0.51).
6. **Energy after the push ends:** no damping, no band: constant within 0.1 % from 1 s on (got 441.4 to 441.8 J). With both: never rises after 0.5 s.
7. **Volume:** the sum of `eta - held` x cell2 stays constant to 1e-9 m3 without band and hands (got 8e-16).
8. **Mirror:** a hull that is the same left and right gives the same left and right to 1e-12 m (got 9e-16).
9. **Greatest height** in the recorded cruise, sprint, turn, bend, duck-dive and pop-up: within +11 / -15 cm and 26 degrees (got +10.2, -13.6, 24).
10. **Wave drag**, `1025 g sum((eta + D/2) D) cell2` over the way, `D` the map's change: 10 to 25 N at 1.6 m/s, 30 to 47 N at 2.1 (got 16, 42).
11. **Hands alone**, hull off: between 1 and 3 cm (got +1.4 / -2.2 cruise, +1.5 / -2.5 sprint); impulse a pull within 20 % of 34 and 39 N s.
    Most `stirred` with the hands off: 0.40 at most; with a still board and still hands: 0.
12. **Cost:** under 0.4 ms a picture on the M1 in the browser, upload included; **zero** steps and uploads from 0.6 s after standing.
13. `textureUnits.test.ts` still green; the ride's own numbers bit for bit the same with the switch on and off.

## Build order

1. **Field and tests**, no picture: port `field.mjs` and `law.mjs`, tests 1 to 11. To see: a grey slope picture from a script.
2. **Hull into the water**, heights and slopes at the points, patch at steps 2. To see: the hump behind her at cruise, from behind. Compare
   `reference/cruise.jpg` and `reference/sprint.jpg` (simple renderer, flat board, not the game's look).
3. **Fades and handover** (section 5). To see: paddle, catch a wave, stand up; no jump in the film, and the cost falls to nothing.
4. **Stirred water:** smooth patches, then the white. To see: the alternating row. This is the step the owner will notice most.
5. **Hands' push and the hand's volume.** To see: rings on glass from close by. Small; drop it if time runs out.
6. **Film** at Medium on the M1 from behind, side and front: start, cruise, sprint, stop, turn on the spot, duck-dive.

## Leave out

Whirl dimples as shapes; capillary ripples; a wake for a loose board or other surfers; the pool; any effect on the ride; feeding the game's foam;
Classic water (it stays as it is); a second, finer grid at the hands. If the points prove too coarse, the next step is a picture in the pixel part:
at Medium the slot of `waterChopMoments` is paid for but reads nothing (`waterChopCascades` is 0 there). Do that only if step 2 shows facets.

## Not known

No footage was measured for the waves: their heights rest on theory cut down to a believable drag. One clip of a paddler from behind on glassy water
would settle the first hump's height. No decision of the owner is needed to build.

The white was read from footage afterwards (29 December 2026): five clips, by eye from single stills, sizes good to about half, no patch timed.

- **Easy paddling:** no white behind the feet, at most a slightly smoother, darker path (16 stills, the surest line). At a hand from nothing to a
  broken splash 20 to 40 cm across, gone or changed 0.35 to 0.5 s later.
- **Hard:** thick white 40 to 80 cm across at the hands; behind the feet solid white 50 to 100 cm wide, broken up by 2 m, by 3 m gone or single blobs of
  20 to 30 cm. One line of patches, never two clear rows. (Those surfers kick with their feet; the game's do not.)
- **Both:** a steady froth at the chest and the nose, about the board's width. The game has none there.
- **Not seen:** how long a patch lives, whether it goes milky or smooth first, and one clip with easy and hard paddling on the same flat water.

## As built (29 December 2026)

Behind `paddleWater=on`: `src/wave/paddleField.ts` (the waves), `src/wave/paddleWater.ts` (the law), `src/scene/water/paddleWaterGlsl.ts`
(what is drawn), `paddleWaterView.ts` (when, and the fades), `paddleDrops.ts` (the hands' drops). Where this differs from the pages above:

| The design | Built | Why |
|---|---|---|
| Patches turned about the drawn board's place | about its **centre of mass** | the page's pose names that point; the patches lay 4 to 6 cm off |
| Hands from the ride's points | from the drawn model's hand bones, after the body is posed | the two differ by a hand's length |
| A hand goes in where it meets the water | when its arm's cycle reaches 0.95, or as soon after as it is wet; its place and speed are the drawn hand's | in a sea the drawn hand comes forward 1 to 12 cm under the water, and of eight strokes of a sprint none was seen to go in; a line 5 cm deep saw three |
| Sea height at three places | at every patch, on the surface the picture draws: under a steep face the sea's own water from where the face's map took it, as the fine patch's points have it; the patch is laid by that place too | 48 more readings cost 0.03 ms. The sea's own height stood up to 1.27 m off at the foot of a wave, where every take-off is (Codex); the way through the map costs 0.11 ms a picture there and nothing away from a steep wave |
| 340 N at most, then x 3 in a sprint | 340 N at most for the whole force | the first stroke of a sprint threw up 8 cm |
| The groove starts at 3.5 to 4 m/s | its slices exist from 0.5 m/s and hold no depth until the board planes | so "groove on" asks for depth, not for slices |
| Patch at every 2nd line | at every **4th, today's**; its lines stand still in the water and it moves on by whole cells | small triangles shade their edges twice: 7 to 9 % of a picture on the graphics card. Moving lines would make the white pulse |
| Window's middle 1.2 m behind the board, drawn 4.5 m back | 1.9 m and 5.5 m | the player's camera is 11 m off: a longer trail is what it can show |
| Stirred water lasts 2.5 s | 3.8 s | about what the froth of a whitecap does on salt water (from memory of Monahan's whitecap papers, G) |
| One life for all stirred water: white 1.5 s, smooth 4 s | the bubbles go first: the square of how much there is falls evenly, so a hand's small easy patch is white for half a second and a sprint's dense one for longer; the smooth water keeps its 3.8 s | footage (below); of whitecaps too the small ones go first |
| A lazy stroke stirs six tenths of a sprint's | an easy and a hard stroke, each with its own amounts for the hand's entry, the pull and the tail; the stroke's own cycle leads from one to the other | six tenths filled a patch as full in one pull as the sprint did, and the tail did not ask how hard the stroke was: easy paddling was as white as the sprint |
| Every wet hand stirs | not an arm on its way forward, from 0.45 of its cycle until it goes in at 0.95 | in a sea the drawn hand comes forward 8 to 9 cm under the water at up to 5.6 m/s and stirred the most there: a lane with straight sides. A real one is in the air |
| A sprint by its cycle of 60/70 s | and only while both arms stroke | the quick sweep of a turn on the spot has a cycle of 0.67 s and one arm, and laid a sprint's white; and the cycle stays as it was when the arms come to rest |
| The tail stirs 0.8 a second, whatever the stroke | 0.32 in an easy stroke, 1 in a sprint; a sprint's white comes from the hands first, then from the two edges of the tail | from the tail alone the lane was a closed ribbon; from the hands it winds with the strokes |
| White from two octaves of noise, a grain of 7 and 3 cm | the breaking wave's own froth, with a pale cloud of bubbles under it | the noise read as a net |
| The froth's light parts lift the white | the white **sits on** the froth's crumbs and stays out of its hollows, however stirred the water is; the crumbs are set from the froth picture's measured spread (2nd to 98th in 100 parts: 0.36 to 0.82); lit as the wave's own froth is | with the first rule a sprint closed into flat grey plates |
| Tail smooth, no white | in a sprint (from 1.7 m/s) also white at the tail's two edges | a wave that short and steep breaks a little |
| Hands' drops "there today" | 16 of the board's own drops for each hand that goes in | the ride's spray makes 4 to 7 points a pull |
| The pool left out | in, on the Peeling tube | its patch has a point every 12.5 cm round the surfer and the exact height: no new triangle |
| Drawn while the surfer lies | while an arm strokes (the ride's own word, `stroke`) and until 5 s after, and for waves over 4 cm until they are under 3; it comes in 0.2 s and goes in 1.2 | today's game lays its fine patch only for a board that moves, and it costs 3 to 7 ms of a picture on the graphics card of an M1. Lying still at Big it is drawn 9 % of the time more than today, by the trace of 40 s |
| Every hand and every way of the tail stirs | a hand that goes in slower than 0.7 m/s does not (strokes: 2.3 or more), nor a board that drifts under 0.3 m/s | a surfer who only lay there in a swell stirred the water for ever |
| Begins anew after a jump of the board or half a second unseen | and with another sea, R, a clock that goes back, another model; the fades and the patch's place with it; a picture with a number missing is not taken | the fades stayed as they were, and 6 cm of pattern flashed up on a board at 8 m/s (Codex) |
| Drops by the hand's energy | by its speed over the time that really went by, 6 m/s at most; none from a hand faster than 12, which a wave has run over | the saved movements reach 5.8 m/s; a hand put 7 m down threw a drop 22 m high (Codex) |
| A switch of the address | carried by the sea's configuration, like its neighbours; a room's configuration has none | a room's surfers would otherwise pay for it unmeasured |

## Papers

Opened: D. Pease, "Wave drag in human swimming", ISBS 2012 (ojs.ub.uni-konstanz.de/cpa/article/view/5167; it reports the measurements of Vennell, Pease
and Wilson 2006, which I could not open). M. Rabaud and F. Moisy, "Ship wakes: Kelvin or Mach angle?", 2013 (arXiv 1304.2653).
From memory only (G): J. Tessendorf's iWave notes. No measured wake of a paddling surfer was found.
