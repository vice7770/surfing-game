# Point 6: what the engine's two builders should leave open now

For the board's splash and its groove. Nothing here changes a picture today. Names are proposals.

## The movement (foamState.ts, foamMotion.ts)

1. **The thrown pieces' door takes more than one thrower, and runs without a front.**
   - `bear( rows, count )` gets two more numbers: the first place and how many places of the ring are this thrower's, each with its own head.
     The lip keeps its own part, the board gets 8,192 places (16 of the 32 thrown rows). Why: at 512 rows a step the lip alone goes
     round all 16,384 places in half a second, and the board's pieces would vanish in mid-air.
   - The board needs at most 160 rows a step (about 9,600 a second in the hardest turn).
   - With no foam on any front, only the 32 thrown rows need to be moved. The surfer rides clean water most of the time: that case has to be
     the cheap one, and the splash has to work in it.
   - **Kind 5 stays free: a piece of splash.** Like a drop it has no weight in the pile and no neighbours (`kind > 2.5` is already right).
     But today everything over 3.5 is treated as mist in the air (0.08 s, falls at 0.2 m/s): make that test `kind == 4`, and
     kind 5 flies as a drop does.
2. **One function says how high the water is under a piece**, with its slope: `foamWaterAt`. Whoever needs the height asks that one,
   also where you now save looks. The groove then goes in at one place: `height += dent.x; slope += dent.yz`, with `dent = 0` today.
   If you keep heights in a coarser picture to save looks, keep that picture free of the groove: it is 0.3 to 0.6 m wide and is added after the look.

## The look (FoamPieces.ts)

1. **Kind 5 is drawn from its own row**, not by the rules for the wave's spray: its own size (no cap of 1.2 cm, no opening by age that ignores
   the row), and drawn out along its speed. Leave the branch open; it may draw as a drop until the splash is built.
2. **The water's height at a piece** goes through one function there too (`waterHeightAt` today), so that the same groove is added to it.
3. If the drawing starts to skip empty parts of the ring: skip by what is alive in the thrown rows, not by whether a front has foam.

Nobody needs to build more than that now. The groove itself is made in the water's own drawing and touches neither of you.
