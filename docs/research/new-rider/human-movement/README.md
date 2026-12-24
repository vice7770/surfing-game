# The surfer moves like the surfers in the clips

`?bodyMoves=clips` (off by default; the row "Move like a real surfer"). Only the drawn body changes; the ride is the same to the bit. The design: [2026-12-23-human-movement-design.md](../../../superpowers/specs/2026-12-23-human-movement-design.md).

| File | What it holds |
| --- | --- |
| [MOVES.md](MOVES.md), `moves.json` | The movements of the owner's clips, in order, in words and numbers |
| [TIMING.md](TIMING.md), `timing.json` | When each part of the body starts, is half way and arrives |
| [poses/POSES.md](poses/POSES.md) | The clips' surfers traced onto our own surfer, picture by picture |
| [TODAY.md](TODAY.md) | Our surfer before this work, beside the clips |
| [RIVER-DATA.md](RIVER-DATA.md), `river-data.json` | Measured surfers on a standing wave |
| `src/scene/rig/lipTurn.ts` | Up the wave and round at the top toward the heels: clips 52 and 53 |
| `reads/` | The readers' own notes |
| `tools/` | Tracing, drawing the strips, recording rides |

## The hands at different picture rates

How far apart the drawn hands are at the same moment when the game draws fewer pictures a second (commit `5dcecdfcd`; its message says less than this table):

| Check | Result |
| --- | --- |
| 30 pictures a second against 60, riding, 60 rides | 14 cm at most (20 to 35 cm in turns before) |
| 20 pictures a second against 60, riding, 60 rides | 25 cm at most, in one Snap; 20 cm or less elsewhere |
| The last 0.75 s before a fall | still up to 45 cm at 20, 32 cm at 30 |
| The turn at the top toward the heels, 6 real rides (measured again after its arms were tied to the board's turning) | at 30: 10 cm at most till the last quarter second before a fall, 15 there; at 20: 17 cm at most, 18 before a fall |
| The same turn on clip 53's own board, which comes round at up to 450 degrees a second | the rear hand on its way up over the head: 28 cm at 30, 41 cm at 20; the smoothing after the rig takes so quick an arm for a jump |
| A hand or forearm turning over 60 degrees in one picture | none |
| The switch off | 68 rides drawn the same to the byte |

## The turn at the top toward the heels: what lifts the arms

The hands' highest from hanging (90 is level with the shoulder), 0.2 s before the nose is highest to 0.5 s after:

| Board | Comes round at most, degrees a second | Front, rear hand |
| --- | --- | --- |
| Clip 53's | 448 | 74, 127 |
| Clip 52's, laid out | 216 | 147, 67 |
| Clip 52's, flat | 102 | 73, 73 |
| 6 real rides, 8 turns, the nose 9 to 43 up | 41 to 77 | 82 at most |

Up the wave the trunk is folded over the toes by 29 to 36 degrees on the steepest of those rides (nose 43), by up to 40 on clip 53's board (the clip: 42 easing to 31), and comes up as the board goes over onto its heel side.
On clip 53's board the rear arm passes 95 degrees 0.17 s later than the clip's: there the arm goes ahead of the board, here it follows it.
