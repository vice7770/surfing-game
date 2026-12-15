# The Canyon's steep pocket, second pass

*Claude Fable (the wave builder), 2026-12-15. The [work order](BRIEF.md). Branch `claude/canyon-pocket`, from the owner's
build b4a0dd21. Off by default (`?canyonPocket=on`), never online, merged nowhere.*

**Status, 20:30 UTC: the first film is out; the long runs and the checks behind the pass lines are not done yet.** This
file is filled in at checkpoint 1.

[The film: the first pass above, this build below](film/pocket-front.mp4) · [from the shoulder, looking back at the foam](film/pocket-shoulder.mp4) ·
[twelve frames in a row, this build](film/sheet-second-pass-12-frames.png) · [the same twelve, the first pass](film/sheet-first-pass-12-frames.png)

## The pass lines, registered before the long runs

The order's S1 to S7, as written there, and how each is read. Written at 20:30 UTC, before any 120 s run of this build.

**What I had already seen when I wrote this:** two short runs of this build while building it (6 s and 14 s of the film's
sea, seed 1), read with `along.py` and once with `waves.py`. They showed about 40° at 0 to 2 m, a flicker of 1.4 to 1.5° in
one sample of twenty, and the steepest section ahead of the front on the five pieces `waves.py` could judge. Nothing below
was chosen to fit them, and no line is moved.

| # | The line | How it is read |
| --- | --- | --- |
| S1 | Steady: at 0, 2 and 4 m ahead, the half-way angle changes by 1.0° or less between samples in 95 % of them | `along.py`, "flicker", samples 0.05 s apart (`EVERY=3`), all moving foam on faces of 1 m or more |
| S2 | Smooth: going away from the foam, 0 to 12 m, the angle never climbs back by more than 2° in 90 % of samples | `along.py`, "rises again", over 0 to 12 m (the order's tool read 0 to 8 m; changed to 12 before any long run) |
| S3 | Steepest at the foam: the steepest section is 0 to 3 m ahead in 80 % of samples or more. Behind the front: within 4° of the peak at 2 m behind, within 10° at 4 m | `along.py`, "the steepest section sits"; and the medians at −2 and −4 m against the highest median |
| S4 | 40, 35 and 28° at 2, 4 and 6 m; 30° or more from 25 to 80 % of the height at 2 and 4 m; a bottom radius of 2 m or more; within 2° of the sea's own by 15 m; never over 55° and never folding | Medians, for all moving foam and for foam after its first 3 s. The angle at 25, 50 and 80 % of the height. The radius: the least radius of curvature of the felt section between 5 and 35 % of the height, read every 0.1 m, median at 2 and 4 m. By 15 m: the median at 15 m against the run without the pocket. 55°: the steepest reading anywhere |
| S5 | No kick (2 % of strength and 4 cm a step, seen from the crest), volume within 0.5 %, crest and trough within 2 cm, drawn and felt within 1 mm, the surface's upward speed within 0.1 m/s | On live waves, every 1/60 s step. Strength: a lane's squeeze, as a share of the full squeeze (0.62, what 41° asks of a 19° face). 4 cm: the felt height at points that keep their place from the lane's crest. Volume: each lane's section, the moved surface over its bed against the sea's own, over the map's reach. Crest and trough: the highest and lowest of the moved section against the sea's own, read every 0.05 m. Drawn and felt: the page's map against the board's water at the picture's vertices. Speed: what the board is told against the height's change at a fixed place over one step, in 95 % of readings |
| S6 | Off is byte-identical, in the state and in the drawing, on the Canyon, the pool and the reef | The sea's encoded state and the snapshot's buffers after 600 steps, this branch with the switch off against b4a0dd21; the water's programs built without the pocket against b4a0dd21's |
| S7 | The pocket leads: on every wave of the right arm with 5 s or more of moving foam, the steepest section is never more than 1 m behind the leading front for longer than 1 s | `waves.py` (one line a piece of foam), after each piece's first 3 s, as it reads them; and the longest stretch behind |

S3 and S7 are read per piece of foam, as the tools do. Where a crest carries several pieces a metre or two apart, I also give
S3 for the leading piece alone, and say which is which.
