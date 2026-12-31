# What WebGPU could bring this game

*A review by Claude Opus 5.6, 30 December 2026, 12:15 to 13:52 UTC, against the game's code at 7c8ff585f. Nothing in the game changed. The probe pages lie in [probe/](probe/).*

**In short**

- **We already use WebGPU, to move the sea.** The picture itself is drawn the older way (WebGL 2). What is new this year is mostly small tools for programmers; none of it makes our waves look better by itself.
- **Drawing with WebGPU could bring** about twice as many foam pieces for the same price and water that costs the card somewhat less. **It costs** about 9,300 lines of our picture code written anew, and every accepted look checked again, on a part of three.js its makers still call experimental.
- **My recommendation: nothing from WebGPU now.** Look again when three.js drops the word "experimental", or when we want several times today's foam.
- **A find on the way, without WebGPU:** smoothing the edges takes about a quarter of a picture's time on High, but only a tenth can be won: half the smoothing, as Medium has it already. The water stays as sharp, the outline of surfer and board gets about a third more restless. High runs at 60 here today, so I would keep this for the day it falls short.


## 1. What is new, where it runs, what it is for us

"This card" is the M4 Pro, asked by [probe/features.html](probe/features.html) in headless Chrome 159 without flags, 30 December, 12:38 UTC. "Gain" says whether it is **measured** (here or in our earlier notes), **read** (in a source) or **guessed**.

### The card's language and calculations

| What | Runs today in | This card | What for us | Gain |
|---|---|---|---|---|
| Half-size numbers (`shader-f16`) | Chrome; Safari on every Apple device [S1]; Firefox not confirmed | yes | Speeds and colours of foam pieces, never the sea's own numbers: a half has 11 bits, 2 mm steps at 2 to 4 m of height | measured: nothing in drawing (1.24 against 1.26 ms for a million pieces), more than a quarter off moving them (0.26 against 0.37) |
| Groups that talk (`subgroups`) | Chrome; Safari since 27.3, 14 December 2026 [S2]; Firefox not confirmed | yes, 32 at a time | Sums, largest values, packed lists. The sea's 16 kernels need none of it | guessed: nothing in the sea |
| Small constants sent directly (`setImmediates`) | Chrome since 149/150, 17 June 2026 [C149]; Safari and Firefox not confirmed | yes, 64 bytes | Replaces our small block with an offset | guessed: under 0.05 ms a step |
| The card's own clock (`timestamp-query`) | Chrome; quantized to 0.1 ms without a developer flag [T1] | yes | Tells the sea's work from its waiting, in the real game | nothing to see; better decisions |
| Orders the card writes itself (`drawIndirect`, `dispatchWorkgroupsIndirect`) | everywhere WebGPU runs | yes | Draw only the foam pieces that live and are in view, without asking the card for their number (that question cost as much as it saved on the M1) | measured together with the next line |
| Storage buffers and atomics | everywhere WebGPU runs | yes, 10 a stage, 4 GB | Foam pieces pile up, sort and touch each other without tricks through pictures | measured in a plain probe: 131,072 places moved and drawn in 0.26 ms against 0.59 in WebGL 2, a million in 1.63 against 3.81 |
| Reading a buffer in another shape (`buffer_view`), swizzles that can be written, 64-bit least and most | Chrome 153 to 160 [C153, C157] | yes | Shorter code; a one-pass "nearest piece wins" in software | none for us now |
| Faster `writeBuffer`/`writeTexture` | Chrome 144, 7 January 2026, up to twice as fast [C144] | yes | We have it already without doing anything | read |

### Drawing with WebGPU (only if the picture itself moves over)

| What | Runs today in | This card | What for us | Gain |
|---|---|---|---|---|
| More than 16 textures in one shader | everywhere on request, as many as the card has | 48 (WebGL 2: 16) | The see-through water uses all 16 today, the light map had to work round a 17th | freedom, no speed |
| Textures without a fixed place (bindless) | nowhere yet: a flag, not on macOS [B1]; the text is a draft [P1] | no | | |
| Pictures that never leave the tile (`TRANSIENT_ATTACHMENT`) | Chrome 146, 25 February 2026 [C146] | yes | Memory of the smoothed picture on Apple cards | memory; of the time 0.1 to 0.4 ms at most in our game (way C, measured) |
| Several pictures from one pass, any blend for each, clip distances, two-source blending | Chrome | yes | WebGL 2 has these here too | none |
| Depth written with a promise (`fragment_depth` greater/less) | taken out again everywhere for now [C155] | no | We use its WebGL 2 twin (`EXT_conservative_depth`) in three places | a loss if we moved now |
| Many draws in one order, mesh shaders, rays, coarse shading, a second queue | not in the browser; not even among the written proposals [P1] | no | What big games use for more detail | none |

### three.js

| What | Since | What for us | Gain |
|---|---|---|---|
| `WebGPURenderer` with its own shader language (TSL), WebGL 2 as fallback | in our 0.186.1; the manual still calls it experimental, takes no `ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile` or `EffectComposer` [J1] | the only way to draw with WebGPU and keep three.js | measured in a probe with our kind of water: 0.67 against 1.37 ms of the card a picture, but 0.4 against 0.2 ms of the processor |
| Sharper pictures from several frames (`TAAUNode`) | r184, 16 April 2026 [J2] | Needs every point's movement, no multisampling. Our water, foam pieces and spray have no movement picture | see 3 |
| Sharper enlargement of one frame (`FSR1Node`) | r184 [J2] | Two plain passes. **It needs no WebGPU: the same two passes run in our WebGL 2** | measured: looks crisper, is no nearer to the true picture; 0.66 ms [A1] |
| Lights in blocks (r185), sun shadows in steps (r186), buffers that come back without new memory (r184), a card clock (r188) | 2026 [J2] | We have our own shadows and one sun | none now |
| Newest release r188, 21 December 2026 | | It gives sky light a mirror part it did not have: our colours would shift. It drops old WebGL add-ons (none that we use, see 5) | no reason to go there now |

## 2. Where a picture's time goes today, and what a new feature could change

All numbers are ours. "Step" is one step of the sea, 1/60 s. The M1 numbers come from the other computer's notes (`docs/research/m1-30fps-2026-12-25` on `claude/m1-30fps`), the older M4 Pro ones from `docs/research`.

| Part | M4 Pro | M1 | What WebGPU could change |
|---|---|---|---|
| The sea on the card | 1.08 ms a step at 116,000 cells (3 October); today's Canyon has 180,400 | 2.8 to 3.8 ms a step (26 December) | Little: joined kernels, dry cells left out and fields left on the card were tried on the M1: 0.2 to 0.4 ms |
| The sea's way back, nine fields, about 6.5 MB a step | inside the step's wait | copy 0.15 ms, unpacking 1.5 ms | Little: the surfer needs these numbers on the processor |
| The rest of a step on the processor | 8.7 ms (24 December), of it the foam field 1.3, the picture's copy of the sea 1.7, air 0.6 | 9.5 ms on Medium waves, 10.7 on Big (27 December), of it the curl and the foam field together 1.1 to 1.2 | **The foam field is for the picture only** and could stay on the card (way B) |
| The foam's single pieces | moving 1.1 to 1.6 ms a picture, corners 1.5 to 1.6, painting 0.9 to 3.7, their light 0.5 to 1.4 (25 December) | 3.2 to 3.7 ms at a broken crest on Medium | Storage buffers and `drawIndirect` (way C) |
| Edges smoothed with 4 samples a point (High) | 3.3 to 3.6 of about 15 ms against none at all; **1.4 to 1.8 against 2 samples** (measured here) | 2.9 of 10.9 ms on Medium; the game has used 2 there since 26 December | Nothing: this needs no WebGPU, see 5 |
| What goes by the picture's size | 2.1 to 2.6 ms per million points; 7.5 to 8.4 ms don't | 10.8 to 14.9 of 15 to 24 ms don't (Medium, Big waves) | A narrower picture, however cleverly enlarged, only wins the first part |
| Waiting at a breaking crest | a step of the sea lay 75 to 80 ms behind three or four unfinished pictures | the processor and the card are both short | Nothing by itself: WebGPU has one queue and no order of importance in it. Fewer milliseconds a picture help either way |

**Corrected on the way:** the order for this review says the foam's single pieces are worked out on the processor. They are worked out **on the card already**, by WebGL 2 passes that write into float textures (`src/scene/foamLive/foamMotion.ts`, `foamState.ts`): a ring of 131,072 places, about 90,000 alive. The processor only makes the births and the law under them, 0.9 to 1.6 ms a picture.

## 3. What it would let us show

| Idea | What it needs | Honest worth for us |
|---|---|---|
| Far more foam and spray pieces | Buffers, a list of the visible ones, drawing by it: way C | Measured in a plain probe: a million places moved and drawn in 1.6 ms against 3.8 in WebGL 2, with the same white points on the screen. So about twice the pieces for the same price. In the game the larger part of the bill is painting and lighting them, and that part stays |
| Pieces that shade each other | A pile or a small 3D grid all pieces write into. Ours already writes a 512 x 512 pile and lights by it | A 3D grid (64 cells a side in three.js's example [J6]) could give the foam a dark inside. Possible in WebGL 2 too, dearer. Guessed |
| Water that reads the sea without the processor | Way B, measured below | About half a millisecond less waiting here; the surfer's copy stays |
| Reflections and refraction | Come ready-made with the new renderer; ours are written by hand already | Other code, no new picture |
| Sharper pictures from several frames | Each point's movement from picture to picture, for water, pieces, spray and surfer; one sample a point | The biggest promise, and it needs **no** WebGPU. But three's version takes one movement a point: see-through water, foam and spray smear without more work. One report: from 16 to 24 pictures a second at 0.6 of the size on a small card, nothing said about water [J5] |
| More than 16 textures | Way C | An end to working round the limit |

**Real works, and what each needs**

- *A WebGPU fluid that splashes* [W1]: about 100,000 particles on a laptop's built-in card, a particle-and-grid method with whole-number sums from many threads (atomics), a surface drawn from the particles' depth. No way without WebGPU. A box of water, not a sea.
- *web-ocean* [W2]: an open sea from six wave tables of 256 x 256, 6 to 8 ms at 2560 x 1440 on a desktop card (RTX 5070 Ti). No breaking waves, no way without WebGPU.
- *three.js r188, `webgpu_compute_water` and `webgpu_compute_particles_fluid`* [J6]: a height field of 128 x 128 that the corners read straight from the buffer, and 32,768 to 131,072 particles with a grid of 64 a side. Our sea has eleven times as many cells, and its breaking, lip and surfer are what cost us.
- *The Spark* [W3], December 2026: particle systems in storage buffers for a story in the browser. It runs for the public; no frame rate is given.

## 4. The ways there

### A. Only our compute gets better: little

Worth taking when somebody is in that code anyway: `timestamp-query` when a step's price is asked, half-size numbers for things that are only drawn, `setImmediates` in place of our small block. All behind "if the card has it".

- **Gain:** none that a player sees. Half-size numbers took more than a quarter off moving a million foam pieces in the probe (0.26 against 0.37 ms), but ours are moved in WebGL 2. For the sea itself nothing: its sums need full-size numbers, and the ways to join or shorten its kernels were tried on the M1 (0.2 to 0.4 ms).
- **Price:** small, each part a change in `GpuBoussinesq.ts` and one kernel file.
- **Risk:** none on the M1; a browser without a feature takes today's path.

### B. More work in compute, the drawing stays WebGL 2: it works, but there is little left to move

**Can the result reach WebGL without the processor? Yes.** A compute pass draws its numbers into a WebGPU canvas of half floats, and WebGL takes that canvas as a texture ([probe/interop.html](probe/interop.html), Chrome 159, M4 Pro, 30 December, other work running beside it):

| Numbers handed over | the step alone | over the processor | over a canvas | page's thread, processor / canvas |
|---|---|---|---|---|
| 400 x 510 x 4 (our drawn grid) | 0.8 ms | 1.7 ms | 1.2 ms | 0.1 / 0.0 ms |
| 512 x 512 x 4 | 0.8 | 2.5 | 1.3 | 0.6 / 0.0 |
| 1024 x 1024 x 4 | 0.8 | 4.4 | 1.7 | 1.8 / 0.0 |

A canvas in a worker, sent to the page as a picture, costs the same. What arrives is right to a half float's last digit (4 to 8 mm at the probe's 8 to 10 m), so a height has to travel in two parts, and the fourth number is lost unless the canvas is declared see-through. Only Chrome was tried. An older fault that made a canvas slow to pass between the two in Safari (WebKit bug 294602) concerned the other direction; it is marked repaired since 9 September 2026 [S5].

**What is worth moving.** Not the heights and speeds: the surfer rides on the processor and needs them there. Not the foam's pieces: they are on the card, and their places need more digits than a half has. What is left is **the white of the sea**, the foam field over 180,400 cells that only the picture reads. [probe/carry.html](probe/carry.html) carries it with one kernel: 0.05 ms by the card's own clock; after 240 steps the largest difference from the processor's sums is 0.0002 of full white; the result lies in a WebGL texture 0.5 ms after the order, waiting included.

- **Gain:** at most 1.1 to 1.2 ms of the worker's 9.5 to 10.7 a step on the M1 (its curl included, which would have to stay). On this Mac the card is what is short at a crest, and there it helps nothing.
- **Price:** the kernel is small, the work is around it: the lip's curl and thrown drops change the same field, a saved sea holds it, the foam engine and the air read its list of breaking places, and the version for browsers without WebGPU must stay and look the same.
- **Risk:** the tests that ask for the same bits would have to allow a distance.

### C. The whole drawing on `WebGPURenderer`: not now

**What would have to be written anew** (game code at 7c8ff585f, without dev pages and tests):

| What | How much |
|---|---|
| Our own GLSL | about 9,300 lines in 129 files (water 4,000, live foam 2,400, the rest of the scene 2,200, characters 460, barrel 240) |
| Files that patch three's own shaders (`onBeforeCompile`, not supported there) | 34 |
| Own materials (`ShaderMaterial`, `RawShaderMaterial`, not supported there) | 26 |
| three's own materials in use | about 60 |
| Pictures drawn on the side | about 17 places |
| Files with direct WebGL calls (reading pictures, the FFT, the light map, the card's clock) | 6 or more |
| Tests that check shader text | 69 files, 15,700 lines |

- **What we use that it lacks:** the promise about depth (`EXT_conservative_depth`); its WGSL twin is taken out of the browsers for the moment [C155]. Smoothing at the middle of the covered part (`centroid`), stencil and reading pictures exist there.
- **Its way without WebGPU:** it falls back to WebGL 2 by itself with the same new shaders. One code, but every player would get the new renderer, still marked experimental [J1].
- **What others report:** many separate meshes: 9.7 against 4.5 ms of the processor a picture, and a first picture five times slower (r183, May 2026) [J3]; one shape 100,000 times: equal (October 2026) [J4].
- **What we measured:** [probe/water.html](probe/water.html) draws one water of our kind (a grid of 400 x 510 nodes that reads its height from a texture, 12 texture reads, two small loops) and 150 plain meshes at 2646 x 1718, the same water three ways:

  | | card, 4 samples | card, no smoothing | processor in `render()` |
  |---|---|---|---|
  | today's `WebGLRenderer`, GLSL | 1.27 to 1.37 ms (one disturbed reading 2.05) | 0.74 | 0.16 to 0.19 ms |
  | `WebGPURenderer` | 0.64 to 0.70 | 0.53 | 0.32 to 0.40 |
  | `WebGPURenderer` on its WebGL 2 side | 1.83 (busy) | not measured | 0.37 |

  So the card does the same water a good quarter cheaper, and smoothing the edges costs 0.1 ms there against 0.6. A run in which the four samples were drawn but never put together took 0.90 ms: the larger part of what smoothing costs in WebGL 2 is one extra pass that reads the samples back from memory; WebGPU does it while they are still in the card's tile memory. **In our game that does not help much:** there the same extra pass is only 0.1 to 0.4 ms of the 2.5 that smoothing costs (High, narrowed to 1672 x 1086 by the sea guard, standing on the wave: 12.2 ms with it, 12.1 without, 9.7 with no smoothing). I had expected about a third. The rest is the drawing of many small triangles, and that would stay with WebGPU. The processor pays about twice as much a picture, and the first picture took up to 0.75 s against 0.07 to 0.3. Moving and drawing foam pieces was 2.3 times cheaper (section 3). The probe is plain: it promises that something is there, not how much our twenty water programs would win.
- **A step in between exists:** three's `WebGLNodesHandler` lets the new shaders run in today's `WebGLRenderer`, one material after the other, but without several targets in one pass, transmission or VSM shadows. Our foam and see-through passes write several targets, so they would come last.
- **Risk on the M1:** the processor is short there and the new renderer asks more of it. Every look the owner has accepted would have to be compared again.

**When to look again:** when three.js drops the word "experimental", or when we want several times today's foam pieces.

## 5. What I recommend, and what I would leave alone

### Nothing from WebGPU now

No feature that is new gives our waves, foam or speed something a player would see at a price worth paying today. The picture is drawn in WebGL 2 and can stay there.

### The first thing to try when High gets short of time again: 2 samples a point in place of 4

It needs no WebGPU. It came out of asking where a picture's time goes.

**It is half built.** `src/scene/SmoothedPicture.ts` (a04fe5e45, 26 December 2026, from the work for the M1) draws the picture into a target with a chosen number of samples, because the card shades a point once for every triangle that touches it, and the far sea's triangles are small. Medium and Low have used 2 there since that day; High and Ultra were left at 4 (`PICTURE_SAMPLES` in the same file). With the glow on, 2 is the default as well, the owner's call of 22 October (`src/scene/glowMath.ts`). So a trial is one number behind one word in the address, no new method.

**What it gives on High.** M4 Pro, High's own width (2315 x 1503 in this window), Big waves at the Canyon, broken water behind a crest, four held moments of one ride, the ways taken in turns, 13:39 to 13:41 UTC with the other rides standing still and one other page open. Milliseconds a picture, the middle of 36:

| | moment 1 | 2 | 3 | 4 | against today |
|---|---|---|---|---|---|
| today, 4 samples (measured twice) | 15.2 / 15.2 | 14.6 / 14.5 | 15.0 / 14.9 | 14.9 / 14.6 | |
| **2 samples** (twice) | 13.8 / 13.9 | 13.1 / 13.1 | 13.5 / 13.4 | 13.0 / 13.0 | **1.4 to 1.8 less, 9 to 12 %** |
| none | 11.9 | 11.3 | 11.4 | 11.3 | 3.3 to 3.6 less, 22 to 24 % |
| 4 samples at 92 % of the width | 14.5 | 13.8 | 13.7 | 13.5 | 0.7 to 1.3 less |
| 4 samples at 85 % (the sea guard's first step) | 13.4 | 13.1 | 12.8 | 13.1 | 1.5 to 2.2 less |

**Read the two numbers together.** All the smoothing takes about a quarter of a picture's time. That quarter cannot be won, because a picture without smoothing is not good enough (below). What can be won is the step from 4 to 2: about a tenth, a little less than the sea guard's first step gives.

**What it costs the eye.** Compared with the same picture drawn at double width, three neighbouring pictures (1/60 s apart) at each of two moments of a ride, High's own width:

| | Fine detail in its place (1 = all) | Error on edges, surfer and board | The same error jumps by |
|---|---|---|---|
| today, 4 samples | 0.75 / 0.74 | 13.7 / 14.5 | 16.6 / 16.6 |
| **2 samples** | 0.74 / 0.74 | 18.0 / 20.4 | **21.6 / 23.4** |
| 1 sample | 0.73 / 0.73 | 28.7 / 31.3 | 34.3 / 33.9 |
| 4 samples, 92 % wide | 0.61 / 0.61 | 15.7 / 16.5 | 19.0 / 17.9 |
| 4 samples, 80 % wide | 0.53 / 0.52 | 17.9 / 19.0 | 21.6 / 19.9 |

(Out of 255, the two moments side by side. "Jumps" is how much the error changes from one picture to the next, which an eye takes for flicker.)

So 2 samples keep the water as sharp as today and make the outline of surfer and board 30 to 40 % more restless, as restless as a picture 80 % wide or a little more. Only about 1 % of the picture lies on such edges. In the crops at full size ([pictures/crops.jpg](pictures/crops.jpg)) I see today and 2 samples as nearly the same, a narrower picture as softer, and 1 sample as wrong: steps along the board, squares in the spray. **One sample is out.** Whether 2 samples flicker for the owner's eye only a ride can tell; they reported flicker twice before.

**Why not now.** Alone on this Mac, High already runs at 60 pictures a second, and 59 at a breaking wave with the picture 94 % wide (27 December, `docs/overview/cards.js`). There is little left to win, and the outline of surfer and board gets more restless for it.

**If it is tried, a fixed number, not something the sea guard changes in the middle of a ride.** The browser builds every program anew for another number of samples. In a held picture of the game the first picture after 4 to 2 took **3.2 seconds** and after 2 to 1 another 3.8; the second time 15 to 17 ms. (125 programs, made fresh so that nothing kept from earlier helped, a busy machine. In the running ride the pause was not measured.) `src/scene/readyPrograms.ts` already counts the number of samples among the things that make another program.

**What it would have to show:** at the owner's address, at a breaking crest on High, the picture's width (94 % today) and pictures a second, 4 against 2 on the same waves; and the owner's word on one ride each way.

**Medium and the M1** have had this since 26 December. Left there is only no smoothing at all: 1.8 ms of a ride's picture and 2.3 of a walk's, tried there and refused for the look ("Foam falls apart into squares", `MEDIUM.md` in the other computer's notes). What is short on the M1 is what does not go by the picture's size, 11 to 15 ms of 15 to 24, and the worker's 10 ms a step. No reading from the M1 is needed for this review.

### What I would leave alone

- **The whole drawing on WebGPU**, until three.js stops calling it experimental (way C).
- **Changing the samples while the game runs**, and one sample a point.
- **Telling the card not to keep the depth and the samples** (`invalidateFramebuffer`): tried on the held game, 0 ms, picture the same to the bit.
- **FSR 1**, the sharper enlargement: 0.66 ms, looks crisper, and is no nearer to the true picture than today's plain one (at 80 %: 11.8 against 10.2 away, out of 255; without its sharpening 10.1).
- **Half-size numbers for the sea**, subgroups, bindless textures, `setImmediates` for their own sake.
- **three.js r188 now:** sky light gets a mirror part, so our colours would shift, and `src/scene/rendererTextureUnits.ts` is pinned to 186.
- **More foam pieces now.** The probe's pieces are plain; in the game most of the price is painting and lighting them.

## 6. What could not be confirmed

- Firefox: the working group's list [F1] has it on Windows (141) and Apple computers (145/147); the web features explorer says "not supported". Not settled.
- Which of the optional features Firefox has.
- Safari: nothing was run in it. All measurements are Chrome 159 on one Mac.
- Only the prices in section 5 come from a quiet window. During all other measurements three to nine test rides ran beside; compare them within a table, not between tables.
- Medium on this Mac: two tries, one disturbed, one without a stand. No number is given.
- Flicker was measured, not watched by a person.
- FSR 1's own pages were not read, only search results; the passes in the probe were written from the published method.

## 7. Sources, with their dates

Read on 30 December 2026. Pages without a date in their text say so.

- **[C144], [C146], [C149], [C153], [C155], [C157]** Chrome, "What's new in WebGPU": [144](https://developer.chrome.com/blog/new-in-webgpu-144) (7 January 2026), [146](https://developer.chrome.com/blog/new-in-webgpu-146) (25 February), [149-150](https://developer.chrome.com/blog/new-in-webgpu-149-150) (17 June), [153-154](https://developer.chrome.com/blog/new-in-webgpu-153-154) (15 September), [155-156](https://developer.chrome.com/blog/new-in-webgpu-155-156) (no date in the text), [157-160](https://developer.chrome.com/blog/new-in-webgpu-157-160) (15 December)
- **[S1]** Safari 26 and half-size numbers: [WebKit, 15 September 2025](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/); [Apple, WWDC 2025, session 236](https://developer.apple.com/videos/play/wwdc2025/236/)
- **[S2]** Safari 27.3 with subgroups: [WebKit, 14 December 2026](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)
- **[S5]** Canvas into WebGPU slow, repaired: [WebKit bug 294602](https://bugs.webkit.org/show_bug.cgi?id=294602), 9 September 2026
- **[F1]** Who has WebGPU: [the working group's own list](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status) (2 October 2026), [web.dev](https://web.dev/blog/webgpu-supported-major-browsers) (25 November 2025), [web features explorer](https://web-platform-dx.github.io/web-features-explorer/features/webgpu/) (no date)
- **[P1]** [The written proposals](https://github.com/gpuweb/gpuweb/tree/main/proposals), last change 21 December 2026
- **[B1]** Textures without a fixed place: [6 October 2026](https://toji.dev/2026/10/06/webgpu-bindless.html), and [C155]
- **[T1]** The card's clock: [WebGPU Fundamentals](https://webgpufundamentals.org/webgpu/lessons/webgpu-timing.html) (no date)
- **[J1]** [three.js manual, WebGPURenderer](https://threejs.org/manual/pages/webgpurenderer) (no date)
- **[J2]** [three.js releases](https://github.com/mrdoob/three.js/releases): r184 16 April 2026, r185 1 July, r186 24 September, r187 30 October, r188 21 December; [what changes from one to the next](https://github.com/mrdoob/three.js/wiki/Migration-Guide); [`TAAUNode`](https://threejs.org/docs/pages/TAAUNode.html)
- **[J3]** [Slower with many meshes, r183](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904), 29 May 2026
- **[J4]** [240 samples of a plant drawn many times](https://discourse.threejs.org/t/three-js-plant-instancing-benchmark-240-desktop-samples-csv-json-and-a-standalone-harness/95719), 22 October 2026
- **[J5]** [Temporal upscaling](https://discourse.threejs.org/t/temporal-upscaling-webgpu/89989), February to May 2026
- **[J6]** three.js examples, r188: [`webgpu_compute_water`](https://threejs.org/examples/webgpu_compute_water.html), [`webgpu_compute_particles_fluid`](https://threejs.org/examples/webgpu_compute_particles_fluid.html)
- **[W1]** [Fluid simulations with WebGPU](https://tympanus.net/codrops/2025/02/26/webgpu-fluid-simulations-high-performance-real-time-rendering/), 26 February 2025
- **[W2]** [web-ocean](https://github.com/noniv/web-ocean) (its README, no date)
- **[W3]** [The Spark](https://tympanus.net/codrops/2026/12/22/the-spark), 22 December 2026
- **[A1]** FSR 1: [AMD's manual](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-spatial/), [version 1.0.2](https://github.com/GPUOpen-Effects/FidelityFX-FSR/releases/tag/v1.0.2) (November 2021); seen in search results only, the pages were not read

## 8. How to repeat it

The probe pages are plain HTML. `probe/run.mjs` serves them on port 5431 and opens them in a headless Chrome on debug port 5430; it borrows the game's own Chrome helper and its three.js, so tell it where the helper is:

```
CDP=<game>/scripts/browser/cdp.mjs node probe/run.mjs features.html --out=features.json
… run.mjs 'interop.html?w=400&h=510&n=60'      a compute result into a WebGL texture, three ways
… run.mjs 'pieces.html?steps=30&turns=9'       foam-like pieces, WebGL 2 against WebGPU
… run.mjs 'water.html?r=webgl&samples=4'       our kind of water shader; r=webgpu and r=fallback too
… run.mjs 'carry.html?steps=240&turns=60'      the white of the sea carried by one kernel
```

`node probe/count-glsl.mjs <game>/src` makes the counts for way C. `probe/sharper.html` compares two enlargements of saved pictures. `probe/shimmer.py` judges saved pictures: the fine detail, the error on the smoothed edges, and how much that error jumps between three neighbouring pictures. The held pictures came from the built game at the owner's address, with `renderbufferStorageMultisample` replaced in the page so that only the number of samples changes; that script holds local paths and is not in this folder. No process of this review is running.
