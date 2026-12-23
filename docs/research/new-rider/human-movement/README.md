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
| The turn at the top toward the heels, 6 rides (added later) | 15 cm at most at 30; 33 cm at 20, where the smoothing after the rig takes a quick arm for a jump and carries it on |
| A hand or forearm turning over 60 degrees in one picture | none |
| The switch off | 68 rides drawn the same to the byte |
