# Canyon foam from Blender particles: the order

23 December 2026. From the coordinator, for two builders who work at the same time: **Blender** (branch `claude/foam-forms`) and **the game** (branch `claude/foam-particles`, new, from `claude/foam-engine`). Both on Opus 5.6. This page is the contract between them: change the format only through the coordinator.

## What the owner asked

- "this foam engine should be a blender particule texture that then use are calculated by that engine. And is placed on to the wave tube or any other wave"
- "I just want o work on Canyon. After Canyon foam with the new engine try it on the wave pool."

So: the Canyon first, then the Wave Pool's Peeling tube, nothing else. Nothing is built for the Beach, the Point, the Reef or Padang Padang.

## The idea in one paragraph

Blender simulates a metre-scale roller once, with everything it throws off. We keep two things from it: its **body** (the outside of the foam, the format we have) and its **particles** (every drop, torn clump and puff of mist, frame by frame, as one texture). The game plays both on the same clock, so a drop leaves the foam where the simulated foam throws it. The engine we have works out how much power the wave loses at each place along the crest, and that power decides how many of the particles are shown there, how tall the head stands and which shape plays. Nothing in the picture is a made-up throw any more.

## The particle texture (the contract)

`public/assets/foam-engine/<shape>-bits.json` and `<shape>-bits.bin`.

**The texture** is RGBA16F, one column a frame and one row a slot. It has the body's own frames, rate and loop (today 90 frames, 30 a second, 3 s).

- A **slot** is a place for one particle at a time. When a particle is gone, the slot takes a later one, so nearly every slot is busy at every moment and the game draws no empty sprites. Aim for 85 % busy.
- Between two particles a slot has two empty frames: the one after the last goes on along the old path with size 0, the one before the next starts back along the new path with size 0. So the game can blend any two neighbouring frames and never needs to know that the particle changed. The loop's end joins its start the same way.
- **Texel:** `r` across, m, 0 to `wide`. `g` ahead, in the body's own share: 0 at the crest, 1 at the toe, more or less than that for what has flown on or fallen behind. `b` above the wave's face, in shares of the head's height, the same line as the body's third number. `a` kind + size: 0 to 1 a drop, 1 to 2 a torn clump, 2 to 3 mist; the part after the point is the size (radius) in shares of 0.32 m.
- **Bins:** the slab is cut across into `bins` strips of 0.5 m. Slots stand in order of their strip and every strip has the same number of slots, so a 2 m piece of crest is one unbroken run of rows. The strips join round the end, as the body's columns do. A particle belongs to the strip it was born in.
- **Order inside a strip is random** (fixed seed). So the first half of a strip's slots is a fair half of its particles, and the game thins the foam by drawing fewer rows.

**The JSON:** `name`, `source`, `frames`, `rate`, `wide`, `bins`, `slots` (a strip), `reach`, `rise`, `pace`, `runPerFrame` as in the body's, and what the engine needs to know how much this is:

- `power`: what the simulated roller loses, W a metre of crest (for the medium one, from its two depths and its pace: about 21 kW/m).
- `air`: kg of water in the air a metre of crest, by kind.
- `leave`: kg a second a metre that leave the body, by kind.

**Size:** start with 12 strips of 160 slots (1,920 rows × 90 frames, 1.4 MB). Say what more would buy.

**The sprites:** `bits.png`, a 4 × 4 sheet of 128 px cells rendered in Blender: eight torn clumps of foam, four drops (two round, two stretched), four puffs of mist. Red and green the normal, blue how light it is in its own hollows, alpha its cover. Lit by nothing: the game lights them.

## Blender builder

1. **The first roller:** as in my message of 10:15 (medium: 0.45 m of water ahead, 6.5 m/s, rise 1.31 m; coarse first, then 3 to 4 cm; spray, foam and bubbles on). **Stop 1:** one still from the side and one three-quarter, beside the tank's at the same size.
   - Blender's box doesn't join itself across, as our tank does. Make the slab about a metre wider and blend the ends, as `outline.c` already does for the loop's end.
   - Two things the tank couldn't do and this has to show: thin lips that tear into threads and drops, and small billows on big ones.
2. **The export:** the body through `outline.c` (write Blender's water in the tank's file format, so the mesh and the player don't change), the particles to the texture above. Spray flies free, so its path between frames is known: use it to follow a particle from frame to frame, since Blender doesn't number them. Foam rides the surface. Bubbles stay under it: leave them out, or use them for how white the water is.
   **Stop 2:** both files, the JSON's numbers, how many particles of each kind stand a metre of crest, how busy the slots are, and one still of the particles alone.
3. **The sprite sheet**, while a bake runs.
4. **Then, in this order:** the landing (one shot, no loop: `frames` from the impact on), heavy, weak. Weak and heavy from the tank stay as stand-ins until then.

All of it as scripts in `docs/research/foam-engine/blender/`, run with `--factory-startup`, one command a shape, seeds fixed, a short README. No `.blend` file and no cache in git.

## Game builder

1. **`src/scene/water/foamBitsAsset.ts`** reads the two files, **`src/scene/FoamBitsMesh.ts`** draws them: a sprite a slot, for the pieces near enough, from the same piece rows as the head (`layHeadPieces`), on the head's own mapping: its place, its foot, its height, its clock, its shift along the slab. A particle that sits on the body in Blender must sit on the drawn body.
2. **How much:** the share of the strip's slots drawn at a piece = the power the wave loses there ÷ the JSON's `power`, at most 1, and for a landing its burst the same way. Write the rule in one place with a test: no power, no particles; twice the power, twice the particles; never a jump from one step to the next. Fade the last few slots in and out by size.
3. **How it looks:** lit like the skin (sun side, sky, the same white), soft where it meets water, a drop never smaller than a pixel but fainter, nothing right before the lens. The sprite sheet when it is there, today's shapes until then.
4. **What it replaces:** today's made-up spray (`FOAM_SPRAY`) for certain. The torn bits on the skin (`FOAM_COAT`) if the clumps do it better: show me both.
5. **A stand-in to start with:** the tank's own particles near and above the surface, written in this format by a small script in `docs/research/foam-engine/slice/`. You don't wait for Blender.
6. **Behind `?foamEngine=on&foamBits=blender`**, off by default. The surfer and the sea are the same to the bit.

**Stop 1:** the stand-in in the Canyon: one still close, one from the surfer's distance, one from the beach, each beside today's, and the count of sprites. **Stop 2:** the same with Blender's medium roller, two seconds of film, and the frame times.

The Canyon's repairs (`claude/foam-engine`, part 3a) go on in `FoamHeadMesh.ts` at the same time. Touch that file only to switch its spray and bits off, in a few lines.

## Limits

- 60 frames a second at High, 1280 × 720, on the Canyon, Big. The foam engine costs about 2 ms a frame today; the bits may add at most 1 ms in the median and 2 ms at the 95th, against today's engine with its spray on.
- 16 MiB sent and 96 MiB on the graphics card for the whole foam engine, all shapes.
- At most four threads for a bake, and none while someone measures frame times: ask first. At most eight game processes in all, everyone's together.

## Checks before you hand in

Type check; the foam engine's tests and your own; the page the picture came from (link and switches). Look at every picture yourself and name the worst thing in it. State plainly what is not measured.

## House rules

Commit in small steps with the trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, name the files you add, push your own branch only. No local paths, no names of people and no third-party pictures in the repository. Downloads need the owner's yes: ask me. Claude's `vite.still.config.ts` stays out.

## After this

The Canyon film for the owner: today's foam beside the new. When the owner has seen it, the tube goes on from `claude/foam-tube` (step A is done there: how much foam its lip makes), with these same particles.
