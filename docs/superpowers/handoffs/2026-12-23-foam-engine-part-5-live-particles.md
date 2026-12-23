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

Small on purpose. Whoever finds a fault in it writes to me before building around it.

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
| 11 | the lip's water coming down | m³/s per m | 2 × (8) ÷ (ρ × speed²) | `q` |
| 12 | seconds since this section's first landing (negative: still to come) | s | `since` | `landedAt` |
| 13 | water leaving the crest in a throw, now | m³/s per m | 0 until it matters | `q`, one flight earlier |

And three fields over the whole water, not a row a place: the drawn water's height (m), its surface current (m/s, two numbers) and the wind (m/s, two
numbers). The pieces read them from the water's textures (`waterSurface`, `waterFlow`, `waterBed`), wherever they are. The engine works out the rest by
itself: the white's foot, the pile's height and length, how many pieces, how closed a splash is.

The sections reach the page today with every snapshot of the sea (about 700 rows, 85 kB). The place to hook in is where `WaterSurface` calls `foamTone` after a
new snapshot: heights, current and sections then show the same moment. Go by sea time in steps of 1/60 s, take the random numbers from the section's number
and the step, and send nothing back to the sea.

**3.2 Births.** A `Float32Array`, one row of 8 for each piece born in this step, at most 2,048 a step: x, y, z (m), radius (m), vx, vy, vz (m/s), kind (whole
part: 0 clump, 1 crumb, 2 strand, 3 drop, 4 mist) plus a random number between 0 and 1 (the fraction).

**The births know where the eye is.** A breaking line can be 300 m long, and at 1,000 small pieces a metre that is more than the card holds. So a piece is born
larger the further it is from the eye (about as large as 10 pixels, never under 3 cm radius nor over 40), and there are fewer of them. **The volume of foam born
doesn't change with it.** The same sea and the same path of the eye give the same births.

**3.3 The pieces on the card.** WebGL 2 passes on the page, like `FftChop`: the sea's WebGPU lives in the worker and shares no memory with the picture.
512 × 256 = 131,072 places in a ring, the oldest are written over. Two RGBA32F textures that swap each step:
- `foamPlace`: x, y, z, age in seconds (below 0 = empty).
- `foamMove`: vx, vy, vz, and kind + radius ÷ 0.5 m (whole part and fraction).

**3.4 The fill.** One texture that says how full each small box of space is and how fast the foam in it moves: boxes of about 0.3 m, the height counted from
the water's surface, following the camera. RGB = mean speed, A = how full (1 = packed). A shared piece of shader text, `foamFillAt(vec3 place)`, reads it.
The motion uses it to push pieces apart and to let them drag each other along; the look uses it for the shade inside the mass.

## 4. The three parts

### Births

1. Fill the list of 3.1 on the Canyon from the sections. Say which numbers were missing and how you got them.
2. **How many:** volume of foam a second from the power, by the advisor's law (until it is there: 1 kW a metre makes 0.15 m³ of loose foam a second a metre,
   my guess), divided by the volume of the pieces. Count what you make: the volume born over a break's life has to match the energy it lost, within 5 %.
3. **Where and how fast:** along the leading edge and the upper front while rolling, at the lip's landing while landing, with the water's own speed there
   plus the scatter the power gives. In bursts, not as an even drizzle.
4. **No number of its own for the Canyon.** The proof: three made-up waves of 0.7, 2.7 and 10 kW a metre through the same code, and a table of what they give.
5. **Stop 1:** the table for the three waves, births a second on a Medium and a Big Canyon sea (middle, highest tenth, most in one step), the tests, the
   cost a step.

### Motion

1. Start on a made-up straight wave with made-up births, so that you don't wait for anybody. Draw plain round dots.
2. **Forces on a piece:** its weight; the water's surface that carries it and holds it up; drag toward the water's speed when it lies on the water and toward
   the air's when it flies; the push out of boxes that are too full; the pull toward the mean speed of its box; eddies about as large as the mass is high,
   which live about as long as one turn and take their strength from the power. The upper foam runs ahead, falls over the front, is drawn under and stays
   behind as a carpet. **This should come out of the forces.** If it doesn't, say so before you write a path for it.
3. **Death:** by age and size; before the end a piece turns into a raft on the water, and the flat foam the game draws already takes over.
4. Its own clock is the sea's step: a paused sea stops the foam, and 30 or 120 pictures a second show the same foam.
5. **Stop 1:** three seconds of film on the made-up wave at 0.7, 2.7 and 10 kW a metre, side by side: the mass has to grow by itself. With numbers: how
   high and how long the mass is, the speed at its top against the pace, the time for one turn, pieces alive, the time on the card.
6. **Stop 2:** on the Canyon with the births and the look merged in.

### Look

1. Start with a still test cloud in the format of 3.3: 60,000 to 100,000 pieces laid along a breaking front of the Canyon, made by a small script.
2. Opaque pieces that write depth, with the relief from `pieces-b` so that neighbours cut into each other. Light from the six pictures, the slope of the mass
   and how deep the piece lies buried (the fill). The water under the mass is white.
3. The births already make far pieces larger and fewer (3.2). The look only has to hide the change while the eye comes nearer. Pieces turn as they roll, and
   they age from clump to lace.
4. Until Blender's sheet is there, use a stand-in that is dense in the middle.
5. **Stop 1:** stills at 5, 8 and 15 m, from the ride and from the beach, today's foam beside them, and how many pieces a square metre it took. The question
   I'll ask of every picture: **does it read as water torn into white, or as popcorn, cotton or fog?**

### What the builders asked, and the answers

- **Who sets the pieces per joule?** Nobody by hand: the advisor's law gives the volume of foam from the power, and the size of a piece (3.2) gives the number.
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
