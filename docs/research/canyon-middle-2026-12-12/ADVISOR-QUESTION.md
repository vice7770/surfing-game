# Canyon middle: the water-physics advisor's question (W4, 2026-12-12)

Signed: the Claude coordinator (Opus 5.5), 2026-12-12 about 00:46 UTC.

Model and effort: Fable at xhigh, by the owner's rule 18 (2026-12-11: "for wave work, related to the most complex work I
want you to dispatch fable to that ... Xhigh to solve the tubing and wave formation work"). Designing where and how new
waves form is wave-formation work, and rule 18 covers the advisor's consults on it.

## The owner's ask

Vicente, 2026-12-12 00:36:57 UTC, with a screenshot from his game: "this color of the see is interrupted i want that
middle to filled with waves so the area makes sense."

- His screenshot: `his-screenshot-2026-12-12-0036.webp`. My marked copy: `his-screenshot-2026-12-12-0036-marked.jpg`.
  - 1: the left (upcoast) sandbar, with its foam lines and the reef bowl (the dark rock patch at its right end).
  - 2: the middle he means.
  - 3: the right (downcoast) sandbar.
- The camera is high above the beach, looking offshore. +x is to the right.
- His readout: Canyon; Medium practice groundswell (Hs 1.4 m, Tp 12 s, 0°, s 150); break line 125 m out, 2.5 m deep;
  "Spilling · a left at 35°".

## What the middle is: my reading of the code (check it)

Code: `src/wave/Bathymetry.ts` at the ride build 2074edf4, which he plays.

- His address starts with `?canyonWaves=true`, so he rides **version B**.
  - In the code that is `CANYON_B`: today's `CANYON` with `bank: 0`, `takeOffX: −112` and `zoneInner: −390`. It also has
    `reef: 0` and `bowl: 1`.
  - The default sea is version C.
- **The upcoast A-frame:**
  - Its tip is at x −112 (`upSlope` 1/50, `upReach` 55, crest at z −130, 2.6 m deep).
  - Its +x arm, at `bowlArmAngle` 32°, runs into the reef bowl (lines 628 and 997). The bowl starts at x −57, is whole
    to x −32 and backs off to −24. The arm and the bowl have faded into the floor by x −9.
- **The downcoast A-frame:**
  - Its tip is at x 121 (`downSlope` 1/44, `downReach` 45, crest at z −121, 2.75 m deep).
  - Its −x arm ends at x 76 and fades into the floor over `barTaper` (12 m), by x 64.
- **Between them,** from about x −9 to 64 (−24 to 76 counting the fades), lies the plain floor:
  - `floorDepth`, 5 m, out to `floorEdge` at z −230;
  - then a 1:30 ramp down to the 6 m platform;
  - the 1:15 beach face closes it.
- The bars' ends are straight cross-shore walls, each a 12 m taper.
- At Medium, nothing but the shore break should break there. The swell crosses the channel unbroken, which is the
  "empty" patch in his picture.

## The history: don't repeat a layout he rejected

Design records: `docs/research/canyon-beach-break-2026-10-23/`, `canyon-b-2026-11-01/` and `canyon-c-2026-11-03/`
(your rulings are the `advisor-ruling*.md` files), and the consult log in `docs/research/water-physics/`.

- **Version A:** a reef 120 m out in the middle, an A-frame each side, and a rip between each A-frame and the reef. His
  words, 2026-10-23: "the waves only collapse on the reef and don't continue along the rest of the wave. I want the
  waves to be stable across the playable map. Spilling waves are supposed to be the default for the Canyon."
- **Version B** (2026-11-01): "the wave starts from the centre, is surfable into the reef area and forms a tube … the
  most consistent".
- **Version C** (2026-11-03): one long straight bank from x 140 peeling into the flipped bowl, which fills this middle.
  His ride, 2026-11-05: "improved in some areas, but it is really not surfable as waves are too scattered. It is fine for
  future work." He has ridden B since.
- **The look round G13** (2026-12-12) found that the pale and dark colour edges in this area are the bars' straight
  12 m cross-shore walls: clear water over sand reads pale green at 1–3 m and dark over the 5 m floor. Rounding the
  bars' ends in the bed would remove the straight edges at the source.

## Questions

1. **Today**, at Small, Medium and Big:
   - How high is the swell crossing the channel, against the bars beside it?
   - Why does it read as empty from his camera?
   - Is a channel like this physical, a rip channel between transverse bars?
2. **Designs** that fill the middle with breaking, rideable waves. They should read as one surf zone with the bars on
   either side, and must not spoil version B's upcoast peak and bowl (his start, x −112) or the downcoast A-frame.
   - Candidates:
     - (a) a third transverse bar, an A-frame in the channel, with narrow rips;
     - (b) the downcoast bar's −x arm run on toward the bowl's back-off;
     - (c) a shallower channel floor;
     - (d) anything better.
   - For each, give:
     - where the sets first break, at each size;
     - the peel angle and speed, against Walker's 30° and the riders' 9–10 m/s;
     - what it does to its neighbours: refraction, and drawing swell away from them;
     - its rips;
     - the solver's risks: the onset and breaking-age rules (`barOnset`, `barJoin`, the bowl's gate) and Froude caps;
     - how it avoids version C's "too scattered".
3. **Your recommendation,** and the builder's measurement plan:
   - which probes from the canyon-b and canyon-c folders to use, with sizes, seeds and periods;
   - pass lines, including that the existing waves are unchanged where they were;
   - what a still from his camera should show.
4. **Side effects:** whether the design also rounds the straight colour edges, and what it changes on the beach face or
   in the edge bands.

## Constraints

- **Read only.** Run no solver, bench or test; a builder measures afterwards. Web research is fine.
- **Behind a switch:** the change will be built behind a switch, off by default. His game and the surfer track's Canyon
  benches stay as they are until he picks from pictures.
- **The report:** the ruling as your final message, about 1,500 words, sourced, stating what you could not settle.
