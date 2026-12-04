# Plan: remap the drag and the board's speed against the water (surfer track, to run after the 2026-12-08 usage reset)

*The coordinator (Claude Opus 5.5), 2026-12-04. Written on his direction. The weekly usage limit reached his 95 % stop line at
16:26 UTC on 2026-12-04, so nothing runs until the reset.*

## His words

Relayed by the orchestration session, shortly before 16:25 UTC (first relayed as 16:06, a slip) on 2026-12-04, after riding the ride list:

> "the stability seems better and the 3. fast turn looks like there is a faster turn but reverse is responsive. But there is to much drag
> or drip in the water, the compress takes to much speed, a surfer when he is surfing on a tight tunnel he is compressed and is able to
> keep the same speed or even gain. In the current game the surfer starts the wave and loses to much speed after standing up. The turn
> and the compress loses to much speed. I think the drag and the speed to water relation needs to me remaped before more movement work
> is worked on"

**So:** remap the drag and the speed before more movement work. 3.9e (the exit) is on hold: built and registered
(`claude/exit-early` `fc2541b5`), not run.

## What is already measured (start here)

### The screen

The HUD's km/h is ground speed. On the face it reads 35–50 % above the speed through the water, which is the wave's shoreward flow. He
kept ground speed on screen. (3.9a, `claude/speed-read`, my review §13.)

### The take-off

- With the same cue, the take-off is the old rider's.
- The old cue stood about 0.4 s sooner, nearer the crest, and caught more waves (25 of 42 against 18). `cueLater` (3.5u) was added
  against crest stalls.
- He is trying both cues. (3.9a.)

### The loss after a turn (3.9a)

- Hull pressure is about 60 % of the loss, and friction 25–40 %.
- The friction was the deck counted wet. The dry legs fix it (1.08–1.12 × ITTC), and they are now normal (3.9c).
- The board's pressure drag on the wave is short of the textbook, at 0.69–0.92 of L tan α (3.9c). This is untraced.
- The hull's total drag at 6 m/s is inside a CFD board's band (0.18–0.21 of the load).

### The trim and his place

- The trim is inside the real band at 5–9 m/s, and 3–5° above it at 4–5 m/s (3.9a, 3.8l).
- He stands about 0.24 m behind the board's middle (3.8y).
- Standing 10 cm forward keeps up to about 4 km/h more after a turn on Medium waves, and costs a little on Big (3.9b). It also keeps the
  rail after the release (3.9b, 3.9d).

### The wave's drive

- The solver's face holds near 17° once breaking is under way; it cannot overturn.
- [I] So the gravity drive along the face is limited. A real tube's face is far steeper.
- The wave track is paused on his word, so this is reported, not changed.

### Not measured yet

- Compress's own share of the loss. Does his Compress posture move his load aft or deepen the trim, and what does it cost against standing
  tall on the same straight ride?
- The drive he gets on the face, in the line his way rides.

## The round, 3.9f: the speed budget

### Step 1: the water-physics advisor first (research only)

Ask it the following:
1. What speed should a compressed surfer hold, on this board, on waves of this size and face, real or game? Use Shormann & in het Panhuis
   2020, the knowledge base, and the face's 17° limit.
2. Is the game's drag too big, or its drive too small, by term?
3. Why is the pressure drag short on the wave?

### Step 2: the builder (Opus, high), on his address with the braced and dry legs

1. **A budget by phase:**
   - the phases: the stand, the first 2 s after standing, a straight trim tall and in Compress, the turn, and the 3 s after it;
   - the wave's drive (gravity along the face, the orbital flow), against each drag (hull pressure, friction, fins, rails, the body's water,
     the water's inertia);
   - in N, and in km/h lost per second.
   - Benches: Big and Medium, his way, and b1 and b2.
2. **Tall against Compress on the same straight rides:**
   - the speed held;
   - the trim;
   - his load's place along the board;
   - each drag term.
   - Where does Compress lose?
3. **Against real numbers:** Shormann 2020's speeds (5.7–6.2 m/s through turns; held along the wave), Savitsky, and the CFD band. Name the
   terms that are too big or too small.
4. **A correction behind a switch,** only where a term is shown wrong, judged on:
   - the speed held after standing, through Compress and through turns;
   - rule 9 against braced with dry;
   - the stability report.

### Limits

- At most 6 game processes.
- Worktrees under the scratchpad (the app's guard).
- His 95 % rule each week.

## For him

1. The screen's speed stays ground speed (his pick).
2. The game's face steepness, which is wave track work, is his call if the budget shows the drive is the main shortfall.
