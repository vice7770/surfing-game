# Foam engine, part 5: foam made of single particles, worked out live

*Claude, the orchestration (Opus 5.6), 23 December 2026. It replaces everything about a foam body: the head mesh, the tank's outline, the simulated Blender
roller and their recordings are closed. The engine's account of power and energy stays and becomes the heart.*

## 1. The owner's words

- 09:59 UTC: "this foam engine should be a blender particule texture that then use are calculated by that engine. And is placed on to the wave tube or any
  other wave".
- 10:14: "I just want o work on Canyon. After Canyon foam with the new engine try it on the wave pool."
- 11:23, about the picture of a roller simulated in Blender: "you posted this blender image, I don't want a body of foam. I want many single foam particles
  to make a body of foam decided and calculated by the foam engine. this was it can adapt to every wave".

**What that means:**

1. **Every white piece is one particle.** No mesh, no skin, no recording under or behind them. The mass is what many pieces make together.
2. **The engine decides, live:** how many are born, where, how big, how they move, pile up and die. Nothing is picked by hand for a place or a wave.
3. **It fits every wave.** The engine asks a wave for one short list of numbers (section 3). A wave that can give them gets the foam. The Canyon is first,
   the Wave Pool's tube second. Nobody builds it for another wave now.
4. **Blender makes the look of single pieces.** Their movement is never recorded.

## 2. Who does what

| Part | Builder | Files, theirs alone | Branch |
| --- | --- | --- | --- |
| **Births:** the door (3.1), how many pieces, where, how big, how fast | the Canyon foam's builder (Opus 5.6, high) | `src/wave/foamEngine/breakLine.ts`, `foamBirths.ts`, their tests; may read and, where needed, change `foamSections.ts`, `breakingPower.ts` | `claude/foam-births` |
| **Motion:** the pieces' life on the graphics card, how they push each other, roll, fly, die; puts the three parts together | a new builder (Opus 5.6, xhigh) | `src/scene/foamLive/foamState.ts`, `foamMotion.ts`, `foamFill.ts`, the hooks in the page | `claude/foam-live` |
| **Look:** drawing 100,000 pieces so that they read as one torn white mass | the particles' builder (Opus 5.6, xhigh) | `src/scene/foamLive/FoamPieces.ts`, `piecesAsset.ts` | `claude/foam-pieces` |
| **The pieces:** 24 single pieces of foam from Blender | the Blender builder (Opus 5.6, high) | `public/assets/foam-engine/pieces-a.png`, `pieces-b.png`, `pieces.json`, its scripts | `claude/foam-forms` |
| **The laws:** numbers for all of it | the water-physics advisor (Opus 5.6, xhigh) | `LAWS.md` in the scratch folder, goes into the repo when I have read it | none |

All start from `claude/foam-particles` 47865bf77, except the births: from the head of `claude/foam-engine` with part 3a. The motion builder merges the others
in when I say so. Nobody edits a file of somebody else: ask me, I answer fast.

## 3. The contract between the parts

Small on purpose. Whoever finds a fault in it writes to me before building around it. **Changed on 23 December, 11:45 UTC,** when the advisor's laws came in
([LAWS.md](../../research/foam-engine/LAWS.md)): 3.2 and 3.4 are new, 3.1 has one number corrected. Where this order and the laws differ, the laws hold.

**3.1 The engine's only door: places on the breaking line** (the advisor's list). One row for each 0.5 to 1 m of crest, with every new state of the sea.
Nothing behind the door knows which wave it is.

| # | Number | Unit | On the Canyon, from | In the tube, later, from |
| --- | --- | --- | --- | --- |
| 1 | the section's number; a new break is a new number | | the track's id | wave and lane |
| 2 | the crest's place | x, z in m | the track | the written crest |
| 3 | the way it runs, flat | unit vector | the track's normal | its neighbours |
| 4 | its pace along that way | m/s | the track's `speed` | written |
| 5 | the crest's height over the water ahead | m | the track's `height` | `height` |
| 6 | the depth of the water ahead, as it stands | m | the solver's `h`, one foot-length ahead | still depth less the drained trough |
| 7 | **rolling power**: what the broken front loses | W per m | `power`, after the landing | `pulse` |
| 8 | **landing power**: what a falling lip gives up | W per m | what formation held, given up over the throw's time | `lip` |
| 9 | the landing's place ahead of the crest | m | the curl's landing line | the lip's `foot` |
| 10 | the landing's speed, down and forward over the ground | m/s, m/s | √(2 g × fall); pace | `impacts` |
| 11 | the lip's water coming down | m³/s per m | 2.5 × (8) ÷ (ρ × speed²) | `q` |
| 12 | seconds since this section's first landing (negative: still to come) | s | `since` | `landedAt` |
| 13 | water leaving the crest in a throw, now | m³/s per m | 0 until it matters | `q`, one flight earlier |

And three fields over the whole water, not a row a place: the drawn water's height (m), its surface current (m/s, two numbers) and the wind (m/s, two
numbers). The pieces read them from the water's textures (`waterSurface`, `waterFlow`, `waterBed`), wherever they are. The engine works out the rest by
itself: the white's foot, the pile's height and length, how many pieces, how closed a splash is.

The sections reach the page today with every snapshot of the sea (about 700 rows, 85 kB). The place to hook in is where `WaterSurface` calls `foamTone` after a
new snapshot: heights, current and sections then show the same moment. Go by sea time in steps of 1/60 s, take the random numbers from the section's number
and the step, and send nothing back to the sea.

**3.2 What the wave asks for, and who is born.** The power says how much foam has to lie on the front, not how many pieces a second are made. So:

- **The rolling mass is filled up on the card:** in each small place of the front the pile (3.4) is compared with what should lie there, and new pieces make up
  what is missing, within 0.4 s, in gusts along the crest. No rate has to be tuned, and a front whose number changes doesn't empty and fill again.
- **What should lie there** comes from the births builder, once for each row of the door, as four texels of a texture `foamFront` (RGBA32F):

  | Texel | R | G | B | A |
  | --- | --- | --- | --- | --- |
  | 0 | crest x | crest z | direction x | direction z |
  | 1 | length of line, m | pace c, m/s | height H, m | depth ahead, m |
  | 2 | foam F, m³ a metre | length of the mass L, m | mean depth D = F ÷ L, m | speed of the eddies, m/s |
  | 3 | a steady random number of this break, 0 to 1 | seconds since its first landing | size of the eddies, m | life of the eddies, s |

  When a wave stops breaking, F fades there by the law; the card needs no rule for it.
- **What is thrown** (a lip's landing, a thin crest, drops, mist) comes as rows, at most 512 a step, 8 numbers each: x, y, z (m), radius (m), vx, vy, vz (m/s),
  kind (whole part: 0 clump, 1 crumb, 2 strand, 3 drop, 4 mist) plus a random number between 0 and 1 (the fraction).
- **Size:** 3.5 to 35 cm across, the largest 1.3 × D, every doubling of size covers the same area, about five layers deep. From 12 m on the smallest grows with
  the distance to the eye (7 cm at 18 m, 14 at 36), never under 4 to 5 pixels, and there are fewer of them. **The volume doesn't change with it.** The same sea
  and the same path of the eye give the same foam.

**3.3 The pieces on the card.** WebGL 2 passes on the page, like `FftChop`: the sea's WebGPU lives in the worker and shares no memory with the picture.
512 × 256 = 131,072 places in a ring, the oldest are written over. Two RGBA32F textures that swap each step:
- `foamPlace`: x, y, z, age in seconds (below 0 = empty).
- `foamMove`: vx, vy, vz, and kind + radius ÷ 0.5 m (whole part and fraction).

**3.4 The pile.** One flat grid over the water, cells of 25 cm, following the eye, RGBA16F because it has to blend. **Its four channels are four layers of
height**: how much loose foam lies in each, in m³ on a square metre. A layer is 0.6 × D thick at that place, so a thin front has four thin layers. With a single
height the pile tears into a floating sausage; boxes of 0.3 m are thicker than the whole mass on most of the Canyon. Shared pieces of shader text read it:
`foamPileAt(vec2 place)` gives the four layers, `foamLayerAt(vec2 place)` their thickness. The motion rests the pieces on it and pushes them out where it is too
full; the look takes its slope, the depth of a point under the top and what lies toward the sun. If the motion needs the mean speed too, it gets a grid of its own.

## 4. The three parts

### Births

1. Fill the door (3.1) on the Canyon from the sections. Say which numbers were missing and how you got them.
2. **`foamBirths.ts` turns a row of the door into what the wave asks for** (the four texels of 3.2) and into the rows of what is thrown, by the laws: water
   carried A = P ÷ (ρ g c β) with β = 0.3, at most 0.35 H²; foam F = A ÷ 0.45; length L = 3.3 √F; eddies; fading after the end. β stands in one place and holds
   for every wave.
3. **The account:** a twin of the filling rule on the processor, in the tests only (the advisor's strip simulation shows it): the foam that lies on the front
   against F, and the volume born a second against P ÷ (0.45 ρ c²), at five powers.
4. **No number of its own for the Canyon.** The proof: made-up waves of 0.7, 2.7, 10 and 20 kW a metre through the same code, and a table of what they give.
5. **Stop 1:** that table, F and L on a Medium and a Big Canyon sea (middle, highest tenth, most), thrown pieces a second, the tests, the cost a step.

### Motion

1. Start on a made-up straight wave with made-up births, so that you don't wait for anybody. Draw plain round dots.
2. **Forces on a piece, with the laws' numbers:** its weight; the water's surface that carries it and holds it up; drag toward the water's speed when it lies on the water and toward
   the air's when it flies; the push out of boxes that are too full; the pull toward the mean speed of its box; eddies about as large as the mass is high,
   which live about as long as one turn and take their strength from the power. The upper foam runs ahead, falls over the front, is drawn under and stays
   behind as a carpet. **This should come out of the forces.** If it doesn't, say so before you write a path for it.
3. **Death:** by age and size; before the end a piece turns into a raft on the water, and the flat foam the game draws already takes over.
4. Its own clock is the sea's step: a paused sea stops the foam, and 30 or 120 pictures a second show the same foam.
5. **Stop 1:** three seconds of film on the made-up wave at 0.7, 2.7, 10 and 20 kW a metre, side by side: the mass has to grow by itself. (20 is the strength
   of the picture the owner said yes to; the Canyon has 2.7 in the middle and 6 to 10 at its strongest.) With numbers: how high and how long the mass is, the
   speed at its top against the pace, the time for one turn, pieces alive, the time on the card. And 2.7 kW once more with β = 0.15: twice the foam, still inside
   what measurements allow. The picture decides that number, once, for every wave.
6. **Stop 2:** on the Canyon with the births and the look merged in.

### Look

1. Start with a still test cloud in the format of 3.3: 60,000 to 100,000 pieces laid along a breaking front of the Canyon, made by a small script.
2. Opaque pieces that write depth, with the relief from `pieces-b` so that neighbours cut into each other. **Light the pile, not the piece:** about 80 % of a
   piece's light from the pile (its slope, how deep the point lies, what lies toward the sun), 20 % from its own form. Lit as balls the same pieces read as
   gravel. The water under the mass is pale and full of bubbles. The rim may get a second, soft pass.
3. The births already make far pieces larger and fewer (3.2). The look only has to hide the change while the eye comes nearer. Pieces turn as they roll, and
   they age from clump to lace.
4. Until Blender's sheet is there, use a stand-in that is dense in the middle.
5. **Stop 1:** stills at 5, 8 and 15 m, from the ride and from the beach, today's foam beside them, and how many pieces a square metre it took. The question
   I'll ask of every picture: **does it read as water torn into white, or as popcorn, cotton or fog?**

### What the builders asked, and the answers

- **Who sets the pieces per joule?** Nobody by hand: the law gives the volume of foam that lies on the front from the power, and the size of a piece (3.2) gives the number.
  The owner then judges it on one Canyon landing.
- **Pictures lit from six sides or normals?** From six sides, plus a relief. A normal alone can't show light coming through a thin edge.
- **Why the last test sheet needed 1,800 pieces a square metre:** its clumps covered a tenth of their square. Pieces are dense in the middle and torn at the rim;
  at 55 % cover and 6 cm radius it takes about 350.

## 5. Limits for all of it together

- The Canyon at High, 1280 × 720, Big: 60 frames a second. Engine on against off, both in one ride and swapped every half second (the method of part 3a): at
  most +2.0 ms at the median and +3.0 ms at the 95th percentile within the half seconds. My guess of the split: births 0.2 ms on the processor, motion 0.6 ms,
  look 1.4 ms on the card.
- At most 96 MiB on the card and 16 MiB to load, all together. The old head's file goes when this stands.
- The surfer and the sea stay the same to the bit, on or off. With `foamEngine` off nothing is added. At most 16 texture units in any program.
- Switch: `?foamEngine=on`, only on the Canyon, as today. `on` means the particles from now on. The old head isn't drawn any more.
- No piece under the sand, on dry sand or inside the surfer's body; no popping; no repeat one can see.

## 6. Working together

- The machine is shared. Before a page that uses the graphics card for more than a minute, look who else has one open; frame times only after asking me.
- Commit small, explicit file names, trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, push by commit id, check with `git ls-remote`. No
  local paths and no names of people in what you commit. Other people's pictures and papers stay out of the repo.
- Tests with names that say what they protect. Type check before each commit.
- Send each stop with pictures I can open and the worst thing you see yourself.
- When all parts stand together: a film for the owner, today's foam beside the new one.
