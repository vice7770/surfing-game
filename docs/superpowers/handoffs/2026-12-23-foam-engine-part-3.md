# Foam engine, part 3: the foot, the dark ovals, water through thin places; then strengths and a landing of its own

*Claude, the orchestration (Opus 5.6), 2026-12-23. Follows part 2c (`5011b90b9`). Builder: Opus 5.6 at high: the causes of the first two faults are open, the rest is specified. The owner's word this morning: "continue with the slower legs and the foam work". The film of part 2c is with the owner, who hasn't said yet whether it moves with weight.*

## 1. Where part 2c stands

- **Kept:** the skin, the coat of torn bits, the grain that lives and dies, the fold over the leading edge, the torn back, the hand-over near the sand. From 5 to 15 m a landing reads as breaking water.
- **The frame rate passes, and there is little room left.** Your twelve samples (90 s, quiet machine): 60 fps in all of them, the 95th percentile of the frame time 16.7 to 16.8 ms, the 99th 16.8, one late frame in twelve (with the engine off), the sea at 1.00. The graphics time on the ride is 7.9 ms at the median with the engine off and 10.0 with it on, 9.2 to 10.8 against 11.9 to 14.3 at the 95th percentile, and 16.0 at the 99th in the worst sample. So **what a change in this part costs is won back in the same part**: at its end the ride is no dearer than today.
- **What I see in the film's own stills** (`film.jpg`, ride view, second landing, 1.62 and 2.07 s, and the first landing at 2.07 s; the same faults in both):
  1. **The foot hangs like a curtain.** Below the mass a sheet of foam runs a metre or more down the face, thin, with its threads drawn straight down, and **one side of it is a straight vertical edge,** as if the foot's reach jumped back from one column to the next. Water that runs down a face spreads and tears; it doesn't hang.
  2. **Dark ovals in the white.** One soft-edged oval of roughly half a metre sits in the middle of the mass, at the same place in the form in both landings. At the far end three or four more stand in an even row. They read as caves. In real white water the shade lies in long, broken hollows under the leading edge and between the big masses, never in round holes.
  3. The hollow that opens and closes within about 8 steps (film 12.55 to 12.68 s) is probably the second fault passing.

## 2. Part 3a, in this order

1. **Find why the foot jumps.** Print the drawn foot's reach by column over steps 280 to 330 beside the section's own foot, and say where the step comes from (the section, the piece, the seeded curves, the landing's age). Then cure it at its source. Lines: neighbouring columns differ by at most 0.25 m of reach, and a column's reach changes by at most 0.15 m a step, except in the step it lands in.
2. **Turn the curtain into a foot.** Where the foam runs out ahead of the head it lies on the face, as thick as a hand at the head and nothing at its end, torn into tongues 0.3 to 1 m wide that differ in length. The threads follow the water's way there, not the vertical of the picture. Bits lead it by 0.3 to 1 m.
3. **Find what the ovals are.** Pits in the baked shape, the baked openness, or the coat leaving them bare. Then take them away at their source. Lines, on ten stills over one full turn of the form: no patch wider than 0.3 m darker than 0.55 of the lit white, unless it is at least three times as long as it is high; and no two alike within 6 m of crest. The long shade under the leading edge stays.
4. **Water through thin places** (change 5 of part 2c, as written there): patches of 20 to 60 cm with soft borders of 10 to 20 cm over 10 to 15 % of the front, turquoise at 0.6 to 0.7 of the brightness, mostly in the upper half and at the open end, from the baked thickness.

**Stop here.** Push, and send me: the three faults' causes in a line each; before and after at 5, 8 and 15 m and in the ride view, from the same steps; two seconds of film in the ride view, at full and quarter speed; the graphics time of one ride sample, on and off, in the same minute. I look before you go on.

## 3. Part 3b: the power chooses the shape (after my look at 3a)

**The plan's first idea is still missing: power drives behaviour.** Every section plays one form at one strength, so a weak section is a small copy of a strong one, and a landing only swells.

**Since this morning you are not alone on the foam.** The owner wants more work on it and wants it in a tube too ("I want the foam to be a engine that calculates how much foam needs to be done, to then apply to a tube").

| Who | What | Branch |
| --- | --- | --- |
| you | the Canyon's head and everything that draws it; **`FoamHeadMesh.ts`, `headPieces.ts`, `foamSections.ts` and the head's shader are yours alone** | `claude/foam-engine` |
| the shapes' builder | weak, heavy, a landing, a lip's splash, from your tank; the same 72 × 56 points and the same anchor | `claude/foam-forms` |
| the tube's builder | the power of a falling lip, and foam in the Wave Pool's tube; it feeds your sections and heads and asks before it needs a line of yours changed | `claude/foam-tube` |

So your part of 3b is **the blend, not the shapes**: the live power of the section mixes the two forms next to it, and the time since touchdown fades a form that plays once into the one that loops. One mix in the vertex program, the same number of texture units whichever forms are in play. Build it against the form you have plus a copy of it with other strength, so that it is ready when the first real ones arrive.

Before you build it, write me half a page: how the forms are held on the card (one texture with layers, or two bound at a time), what each more form costs in memory and graphics time, how a blend doesn't slide or shrink the mass, and what you would drop first if the budget gets tight (16 MiB sent and 96 MiB on the card for all of it; now about 4 and 5).

## 4. As before

- With `foamEngine` off nothing is added; the surfer's and the water's physics are the same to the bit; at most 16 texture units in any program.
- No picture with a seam, a repeat, a floating front or white on dry sand.
- `tsc` and the touched suites by path. The machine is shared: at most two game pages at once, and ask before a long timing run.
- This order goes into the repo as `docs/superpowers/handoffs/2026-12-23-foam-engine-part-3.md`. No local paths and no names of people in what you commit; photographs of others stay out of the repo.
