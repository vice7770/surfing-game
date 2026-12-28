# The water of a move: what a reader writes down

For the readers of the clips, 27 December 2026; the other moments of a move are in [PROTOCOL.md](PROTOCOL.md), what is worked out from both in [README.md](README.md), "The water".

A reader writes down only what is on the picture: moments, places, tracks. Speeds, the force of the feet and the kilos of water are worked out by the program, the same one for clips and game. Two readers of one move don't see each other's numbers. A wrong number is far worse than none.

## 1. The moments of the water (the FIRST picture in which it is true, clip seconds, 3 digits, error in pictures)

| Name | What is seen |
| --- | --- |
| `A0` | the first water of this move leaves the board, more than the ordinary wake |
| `A1` | the water stands as a sheet: its lower half can't be seen through, over half a metre or more of length |
| `A2` | the highest water of the move; its height beside it |
| `A3` | no new water leaves the board |
| `A4` | half of the sheet has broken into single drops |
| `A5` | the last of it is down (or gone as mist; say which) |
| `A6` | half of the white it left on the wave is gone |

A moment that can't be seen is `null` with one word why. Never guess.

## 2. The sheet, every 0.1 s of REAL time from `A0` to `A5`

One row each: height of its top over the water at its foot (m), length along the board's track (m), the share of its height that is closed (0 to 1), and **its top against the surfer's head**: `below knee`, `knee`, `hip`, `chest`, `head`, `above head` (this one needs no scale, so it is the safest). A "+" where it runs out of the picture.

## 3. Where and how it leaves the board

- From which part of the board (share of its length from the tail: 0 tail, 1 nose) and from which edge (the one pressed into the water or the other), at `A0`, `A2` and `A3`.
- Its direction as it leaves, in the picture: degrees over the horizon, and to which side: ahead of the surfer, behind, toward the beach (the camera), over the back of the wave.
- **Its speed as it leaves: the most important tracks of this read.** Follow at least FIVE drops, lumps or tips of the rim (not mist) from the moment they leave the board over 4 to 10 pictures: `[[clip second, x, y], …]` in the source's own pixels, and beside each track a far still thing (horizon, landmark, cloud) in the same pictures, `[[clip second, x, y], …]`, so that the camera's own movement can be taken out. Say what the still thing is. Without one: height only, against the wave, and say so.

## 4. The surfer's speed

For the same move, from about 0.5 real seconds before it to its end, every 2nd or 3rd picture: hips, tail and nose of the board, the far still thing, in source pixels; and the scale in pixels a metre with what it was taken from (a head 0.23 m, a standing surfer about 1.75 m, a board side-on about 1.8 m), at two times. If the camera swings and nothing still is to be seen, write `null` for the way along the wave, and give only the heights.

## 5. The ordinary ride, one second of it

What the board throws while the surfer just goes along: height, where from, how white the track is, how long.

## 6. The file

One JSON file a clip and reader, checked with `python3 -I -m json.tool`:

```
{ "clip": 53, "reader": "F", "factor": 0.2, "size": [1080, 1920],
  "moves": [ { "move": "turn at the top", "near": 6.8, "words": "one line: what the water does, in order",
      "moments": { "A0": {"t": 6.71, "err": 1}, "A2": {"t": 8.1, "err": 3, "height": 1.6}, "A6": null }, "why_not": {"A6": "off the picture"},
      "sheet": [ {"t": 6.9, "height": 0.6, "length": 0.8, "closed": 0.5, "top": "hip"} ],
      "leaves": [ {"at": "A0", "from": 0.1, "edge": "pressed", "degrees": 40, "side": "over the back"} ],
      "drops": [ {"what": "tip of the rim", "track": [[6.8, 510, 900]], "still": "landmark", "still_track": [[6.8, 100, 420]]} ],
      "surfer": [ {"t": 6.5, "hips": [540, 1000], "tail": [500, 1200], "nose": [600, 1100], "still": [100, 420]} ],
      "scale": [ {"t": 6.8, "pixels_a_metre": 390, "from": "head"} ],
      "left_on_the_wave": "one line" } ],
  "ordinary": { "t": [1.0, 2.0], "height": 0.2, "from": "tail", "words": "…" } }
```

A file of the whole clip has these fields inside each move as `water`, beside its `moments` and `track`, and a `list` of all its moves (`move`, `from`, `to`, `water` against the surfer's height). No names of surfers or channels, no titles, no addresses, no pictures.
