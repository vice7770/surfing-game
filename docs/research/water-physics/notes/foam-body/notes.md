# Working notes for the foam consult (advisor, 2026-12-11 12:29 UTC)

Beside `answer.md`. Not for commit as they stand.

## Files here

- `answer.md`: the answer.
- `calc.mjs`: bore air by the game's formulas; reflectance against layers; layer over water; rise speeds; pixel sizes;
  the water-light estimate.
- `thickness.mjs`: the proposed thickness rule integrated for four bore heights (the table in section 3).
- `memory-cost.mjs`: a stand-in loop for the main-thread memory (0.73 ms per update, 108 661 points, busy machine).
- `crops/`: four enlarged regions of G10's sheet 2, middle column (`foamAlbedo=on`): the paddler's roller, the behind
  view's lace and crest, the side view's roller.

## What I read in the crops

- Paddler: the roller is a grey-green crumpled slab with metre-size smooth lumps and a smooth outline. Pale patches at
  its toe are lighter than its body.
- Behind: the lace is a honeycomb of round holes 0.5 to 1.5 m wide with wide soft walls, close to the water's tone.
- Side: a mottled grey-green slab; no visible relief.

## A check I made and withdrew

- I first thought the roller's front face was graded as old foam (0.18) because its age clock is the air under it.
  The code says otherwise: on the roller band the albedo is the band's own (`waterBandAlbedo`), the cap alone, by the
  band's share of the cover (`rollerGlsl.ts`). So the roller's grey is the 0.50 cap against bright water, not an age
  fault. The claim is not in the answer.

## Numbers computed

- Bore air (game formulas; still depth h1, bore height Hb): Hb 1.5 m: reach 0.45 m, air 9.0 cm (capped at void 0.20),
  e-fold 1.8 s, up-flux 5.0 cm/s. Hb 2.5 m: reach 0.75 m, air 15 cm, e-fold 3.0 s, 5.0 cm/s. Hb 0.25 m: 0.9 cm,
  void 0.12, 0.3 s, 3.1 cm/s. Every bore of 0.8 m or more sits on the 0.20 cap, so the source saturates and a bigger
  wave makes thicker foam only by feeding it longer.
- R(N) = 0.55 (1 − e^(−0.2 N)): half at 3.5 layers, 90 % at 11.5.
- Layer over water, R ceiling 0.50, T = (1 − R) e^(−N/12): see the table in 4.2.
- Fresnel (n 1.34): 0.025 at 40°, 0.061 at 60°, 0.135 at 70°, 0.350 at 80°, 0.585 at 85°. Cameras 0.5 to 2.6 m up
  see water 5 to 25 m away at 75° to 88°.
- Water light on (body gain 4 to 1, exposure 1.05 to 1.6) applied to G10's midday paddler means (flat 0.459, broken
  0.444): ratio 1.76, 2.21, 2.98 if the body is 60 %, 75 %, 90 % of the flat water's light. Not a render.

## Sources not opened (PDF only), cited through others

Reul and Chapron 2003; Whitlock 1982; Koepke 1984; Kokhanovsky 2004; Deane 1997; Callaghan's decay papers; the Benbow
thesis; Vera, Saint-Jalmes and Durian 2001; Bagar's full paper; the Horizon Forbidden West water slides.

## Open items for whoever builds

- Does the current sent to the drawing include the surface drift (`SURFACE_DRIFT`)? The foam field's own transport
  does.
- The count of textures bound in the Rich fragment against the device limit.
- Which term carries the roller's green: the foam colour or the sky light.
- Deike, Melville and Popinet 2016: B's value was not on the page I could read.
