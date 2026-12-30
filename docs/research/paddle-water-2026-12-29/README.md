# The water round a paddling surfer

The owner, 29 December 2026:

> "Also you can fix the water reaction to the player paddling and moving the board that is not done yet."

> "merge the paddling water to main when the checks pass" (about 17:42 UTC, to the coordinator)

A surfer who lies on the board now moves the water: a wake behind the board, froth and drops where a hand goes in, a smooth lane, white behind a sprint, that
stays behind for some seconds, and the same for a turn on the spot, a duck-dive and the push of a pop-up. It is a picture only: neither the sea nor the
ride reads it. It fades within 0.6 s of standing up; from then on the waves are neither worked out nor sent to the graphics card, and what is left is
the few lines its programs keep. A surfer who lies still and waits sees none of it either, but the waves go on being worked out, to notice a real one.

- **Where:** the Canyon and the pool's Peeling tube. Not in the pool's Training waves, whose water has no fine patch, and not in a room (Multiplayer).
- **Switch:** `paddleWater=on|off`, on in the game's own list (`index.html`). For the player it belongs to Settings, Graphics, "Water round the board".
  Off on Low graphics, which draw the Classic water.
- **How it works, and why:** [DESIGN.md](DESIGN.md); what was built differently from it is in the section "As built".
- **Read by Codex** before it went into the game: [codex-review.md](codex-review.md), of the commit `f2fdb8a84`. Its findings 1 to 7 are cured, each with
  a test that fails on that commit; 8 is left as it is, since the viscosity never changes.
- **Not there yet:** at the foot of a steep Canyon wave no splash of the hands is seen. The drops start on the drawn water, but the program that draws all of
  the board's drops (`BoardFanMesh.ts`) hides what lies under the sea's own height, which stands up to a metre higher there. The board's own spray goes by
  the same line in today's game.

## How white it is, and after what

![Easy paddling and a sprint in a low sun, before and now](reference/before-now.jpg)

The first version was too white: easy paddling left a lane as long and as wide as a sprint's. Five clips of real paddlers were read afterwards (by eye from
single stills, sizes good to about half; the lines are in [DESIGN.md](DESIGN.md), "Not known"). Behind the feet of an easy paddler they show no white,
and behind a hard one a broken lane that is gone by 3 m. The amounts now follow that:

| white, cm of the width, 1 / 2 / 3 m behind the feet | first version | now | footage |
|---|---|---|---|
| easy, 1.5 m/s | 24.2 / 14.6 / 7.2 | 0 / 0 / 0 | none; at most a faint streak 10 to 20 cm wide |
| sprint, 2.15 m/s | 33.5 / 27.9 / 20.3 | 34.0 / 15.5 / 1.4 | solid 50 to 100 cm wide; broken; gone or single blobs |

- **One hand of an easy stroke** is white for 0.55 s, 34 cm across (footage: 20 to 40 cm, gone or changed after 0.35 to 0.5 s).
- **In a sea the hand comes forward under the water,** 8 to 9 cm deep at up to 5.6 m/s, and it stirred the most there: that gave the lane its straight
  sides. A real hand is in the air then, so it stirs nothing now on its way forward.
- **A sprint is one only while both arms stroke.** The stroke's short cycle alone was not enough to tell: the quick sweep of a turn on the spot has a shorter one,
  and the cycle stays as it was when the arms come to rest.
- **Known limits.** Smooth water spreads the sun into a pale haze where it glitters; real smooth water would show fewer and larger glints. The first version had it
  behind every easy paddler. Now none is seen at a low sun; at midday a little is to be expected, and no picture of the last build was taken there. At a low
  sun the pale green cloud under a sprint's white stands out against the dark water. And there is no froth at the chest and the nose, where the footage has
  the most of it in easy paddling (`reference/chest-and-nose.jpg`: easy above, a sprint below). Two more places that stir, by the board's speed and by how
  fast the nose dips, would bring it to the water beside the board; froth that washes over the deck needs more, since the water's program does not draw on the board.

## The grey patches beside the trail (30 December 2026)

Flat pale patches with hard edges stood behind a paddler, at sunset and at midday. They were never this water: they stay when all of it is switched off.

- **What made them:** the white line a turn's rail leaves on the water (`CARVE_LINE` in `src/scene/BoardFanMesh.ts`). A board leaves it from 2.5 m/s, and
  waves push a paddler past that: in five times 16 s of lying (Canyon, Small, two seas) a paddling or sprinting surfer left it in all four rides, a resting
  one never. Its first point came after 0.7 to 10.9 s, so a short series can miss it.
- **Why hard edges:** its lace reads a texture that is four fifths solid with creases between. As close as the camera behind a paddler that is a grey film with
  holes. With the lace replaced by a constant all the curved edges go; the straight one is the strip's end. The lace itself is as it was.
- **Who saw it:** where the foam engine throws the board's water (Medium and High, "Splash" not off) a standing surfer has no such line, so a lying one's was
  the only one, and it stayed on the water behind them after they stood up. On Low nobody has one: no thrown water reaches the page there.
- **The change:** a surfer who lies on the board leaves no such line. The points are still kept, without strength, so a standing surfer's line has the same
  points as before (one take-off with "Splash" off: 27 points, the 23 laid lying without strength, the 4 after the stand the same to the digit). At six
  moments, three each at sunset and midday, the new picture is the old one without the line, byte for byte.
- **What was named wrongly first,** so nobody looks there again: the smoothed water (a guess from the first pictures); then the board's mist, because the
  mist, the drops and the line had been hidden together, as one group, and the mist was blamed before the three were hidden one by one; then the strip's tilt
  against the water, and the water standing over the strip. With each edge laid on the water 0.02 % of the picture changes, and with nothing able to cover
  the strip 0.00 %, at the moment where the line itself makes 4.64 %.
- **Still there:** the line behind other players' boards online, lying or not. Their pose says who lies (`RemoteSurfers`), but the packed sheets from which
  the line is drawn do not.

## What it costs (an M1 without a fan, Medium at 30 FPS, Canyon, 29 December 2026)

- **Real FPS is not enough to judge by.** When the graphics card falls behind, the game draws a smaller picture and keeps its FPS (`seaGuard.ts`).
  So the mean width of the picture belongs to every such number; 1440 is the full one.
- **The same 60 s ride, with and without, in turns** (a sprint, a wave that carries the lying surfer off, one wave stood up on, R, a sprint):

  | | real FPS | mean width |
  |---|---|---|
  | without, four rides | 29.56, 29.17, 28.62, 29.72 | 1271, 1131, 1106, 1319 |
  | with, four rides | 29.51, 28.91, 29.18, 29.67 | 1319, 1134, 1216, 1319 |

- **Two rides each say nothing.** The first two pairs, an hour before, had 1319 and 1319 without, 1121 and 1066 with, and looked like a quarter of the
  picture's points lost. It was chance: the first step down fell where a wave carried the surfer and none of this water was drawn, and the four pairs above
  don't repeat it. Two rides of the same kind differ by up to 250 in width.
- **A surfer who waits costs the same as in today's game.** Outside the break, three seconds of strokes, 20 s without one, three seconds of strokes; four rides
  each in turns: 29.92, 29.98, 29.92, 29.96 real FPS without, 29.76, 29.98, 29.98, 29.91 with; mean width 1440 in all but one, which had 1400. One ride with
  it was ridden again, because another program took up to 4.4 of the eight cores in it.
- **On the graphics card,** one held picture 2 s after the last stroke, ms more than without any fine patch: today's game 3.5 from in front and 7.9 from behind;
  with this water 3.4 and 8.1; its program with nothing to show 3.5 and 8.0.

## The ride stays the same, and what is not measured

- **Digit for digit** (board, drawn body, camera and the sea's arrays as hashes, against the game without this water): twelve rides, no difference. Eight on
  `b669f4c81`: the Canyon small and Big, Peeling and Training, each begun with R; three of them with a lesson begun again, one with a new sea. Four plain ones at the small
  Canyon on the commit before the last two of the first version. In all but one the surfer lies the whole time; in that one he falls within two seconds.
- **Missing: rides with a standing surfer** digit for digit, and any on the turned-down foam. No difference is expected: the change is how much is stirred and when, which
  neither the ride nor the sea reads, and none of it is drawn once he stands.
- **Missing: the main thread's time before and after the turned-down foam.** The one comparison there is ran on a loaded machine and shows no difference beyond its
  noise. The first version's own time, on a quiet one: 0.17 to 0.19 ms a picture for the waves and their sheet, outside the browser.
- **Not measured either:** what the player's machine does for one moment when the row "Water round the board" is switched.
