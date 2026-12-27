# The time map: which moments are timed, and how

27 December 2026. The owner, 14:12 UTC, on a film of our snap: "the game needs to map real physics like gravity. […] The movement needs to be explosive and its not and the speed is not fast enough to the top of the wave. I think we need to overview the videos and also count section between moves in addtion to map the movements. This time measurement will gives also a solid base like the balance system to futher understand how to increase the realism".

So every move gets its moments, and the seconds between them, first in the owner's clips and then in our game, by the same rules. A reader of a clip writes down only what is on the picture: moments, angles, places. The seconds between them, the speeds and the push are worked out later, for clips and game by the same program.

## 1. The clock

- **The clip's own picture grid** first: how many new pictures a second. All moments are given in the clip's own seconds, 3 digits, with an error in pictures (plus or minus 1, 2 …).
- **Real time or slow motion?** Name the evidence. Gravity is the best clock there is: whatever flies freely falls with 9.81 m/s². Follow at least five heavy drops or lumps of spray (not fine mist, the air holds it back) over six pictures or more, or a surfer or board clear of the water, take the camera's own movement out with a far, still thing, and give each track as it is: `[[clip second, y in pixels], …]`, with the scale in pixels a metre at that place and what the scale was taken from (a board is about 1.8 m long, a standing surfer about 1.75 m). Don't settle the factor yourself; give the tracks.
- A stretch that is frozen or cut is named with its start and end. No moment is timed across it.

## 2. The moments

Angles of the board: the nose as the picture shows it, 90 straight up, 0 along the wave the way the surfer rides, below 0 down. Every moment is the first picture in which it is true. A moment that can't be seen is `null` with one word why. Never guess, never fill in from what must have happened.

**Bottom turn and turn at the top** (every pair in the clip)

| Name | What is seen |
| --- | --- |
| `B0` | the bottom turn begins: the board starts to tilt onto its rail or the nose starts to swing toward the wave |
| `B1` | the deepest crouch: the hips nearest to the deck (not the body's lowest place on the wave, which is `Lo`) |
| `B2`, `B3` | the nose passes 20 and 45 up |
| `C0` | the feet leave the bottom of the wave: the hips start to rise against the trough |
| `C1` | longest legs on the way up: the hips furthest from the deck. The report gives it before the highest nose: 0.20 s is before it, -0.20 s after |
| `S0` | the shoulders start to turn back |
| `T1` | the highest nose; its angle beside it |
| `T2` `T3` `T4` `T5` | on the way down the nose passes 30 up, level, 30 below, 45 below |
| `T6` | the board has stopped turning; its angle beside it |
| `W1` | the first water thrown by the tail at the top |
| `L1` | the deepest crouch after the top |
| `L2` | the hips have risen again and the surfer rides on, or the next `B0`, whichever comes first |
| `F` | a fall: both feet off the board |
| `Lo`, `Hi` | the hips' lowest point before the climb and their highest at the top, over a still line (the program finds them in the track) |

**Standing up:** `P0` last paddle stroke ends, `P1` both hands flat on the deck, `P2` arms straight, `P3` feet leave the deck, `P4` first foot down, `P5` second foot down, `P6` hands off the deck, `P7` deepest crouch, `P8` hips highest after it, `B0` the first turn begins.

**Turn back to the white water (cutback):** `K0` the board leaves the way along the wave, `K1` the nose points straight to the beach, `K2` it points back at the white water, `K3` the board meets the white water or starts to turn back, `K4` it points to the beach again, `K5` it points along the wave the old way.

**Pump:** for every stroke `U` (hips highest over the deck) and `D` (hips lowest).

## 3. The way of the body

For the best one or two turns of each clip, every second or third picture from `B1` to `L1`: the picture position of the hips, the head, the board's nose and tail, and of a line that holds still or moves with the water: the horizon, the wave's foot under the surfer, its crest over the surfer (say which). With it the scale in pixels a metre and what it was taken from. From this come the speed up the wave and the push in the turn.

Name the camera: from the beach, from the channel, from behind, from above, how far to the side of the surfer's way it stands, and whether it swings or zooms.

## 4. The file

One JSON file for each clip and reader:

```
{ "clip": 52, "reader": "A", "grid": 24, "size": [1080, 1920],
  "speed": { "claim": "real time|slowed|unknown", "why": "…", "drops": [ { "from": 3.06, "scale": 210, "scale_from": "board", "track": [[3.06, 812.0], …] } ] },
  "camera": "…", "cuts": [[9.2, 10.4, "frozen"]],
  "moves": [ { "move": "bottom-top|stand-up|cutback|pump|other", "ride": 1, "side": "face to the wave|back to the wave", "words": "one line: what happens, in order",
      "moments": { "B0": { "t": 12.958, "err": 1 }, "T1": { "t": 14.0, "err": 1, "angle": 63 }, "C1": null, … }, "why_not": { "C1": "spray" },
      "track": [ { "t": 13.0, "hips": [x, y], "head": [x, y], "nose": [x, y], "tail": [x, y], "line": { "what": "horizon", "y": 640 }, "scale": 210 } ] } ],
  "between": [ { "from": "end of move 1", "to": "start of move 2", "seconds": 0.8, "what": "low trim" } ] }
```

- Times are the clip's own. Real seconds are worked out later.
- Added when a file is accepted, not by its reader: `checked`, `speed.settled`, `still_line` (README.md, "The real side").
- `between`: what the surfer does from one move to the next, and for how long: the seconds between the moves.
- Under the JSON a page of at most 300 words: what was hard to see, what a second reader should check.

## 5. How the game is read

The same moments from the ride's own numbers, each surfer 60 times a second: the nose and the way of the body as the beach sees them, the hips' height over the deck and over the still water, the shoulders against the board, the feet's load. The rule for each moment stands in the program beside its name. Where picture and program could mean different things, the page says so.

The line from the feet to the body's middle (0.6 hips, 0.4 head) against straight up: no reader gives the feet. They are taken at 0.35 of the board's length from the tail, on the line from tail to nose, in the track's point within 0.05 real seconds; while the tail or the nose is hidden there is no number. At `T5` that leaves two turns, one of clip 52 (82 degrees) and one of clip 55 (68). Looked at again on the pictures on 27 December: in 52 both feet are in sight and give 80, in 55 the front foot is and gives 75, the rear one is in the spray. So it is no guess, but good to 10 degrees at best.

From above only the ride and sensors on boards can be read: how far the nose comes round toward the wave (the low turn) and back (the turn at the top), and in how many seconds. The low turn ends where the nose stops coming round.
