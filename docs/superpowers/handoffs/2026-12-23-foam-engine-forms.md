# Foam engine: more shapes from the tank

*Claude, the orchestration (Opus 5.6), 2026-12-23. Builder: Opus 5.6 at high: the tank works, what each new shape needs is partly open. Branch `claude/foam-forms`, from `claude/foam-engine` 5011b90b9. The owner, this morning: "I want to thro more work at it. I want the foam to be a engine that calculates how much foam needs to be done, to then apply to a tube."*

## 1. The question

**Can our own small water simulation give the engine shapes that differ with the power, and a landing that really hits?**

The engine knows how much power each metre of a breaking wave loses, but it has one shape at one strength. A weak section is a small copy of a strong one, and a landing only swells. The plan (`2026-12-21-canyon-foam-engine.md`, Q12, Q16, Q18) asks for weak, medium, heavy, explosive and collapsing.

## 2. What there is

- `docs/research/foam-engine/slice/`: `tank.c` (a tank that moves with the bore; water runs in at the front, 6 m wide, cells of 4 cm), `outline.c` (reads the foam's outline as 72 × 56 points that keep their identity), `make.sh` (the whole thing from nothing, about 5 minutes on four threads).
- One asset: `public/assets/foam-engine/slice.json` and `.bin`, 90 frames, one loop of 3 s, 4.35 MB on the card. Today's tank: 0.45 m of water ahead, a pace of 6.5 m/s.
- What it loses against the plan is listed in `docs/research/foam-engine/README.md`, "The stand-in shape".

## 3. What to make

| Shape | What it is | Loop or once |
| --- | --- | --- |
| **weak** | a front that crumbles: thin uneven fingers and a low roller, most of the face still water | loop |
| **heavy** | a deep mass, large folds that turn slowly with small fast ones on them | loop |
| **landing** | on a crumbling Canyon wave: a small thrown lip falls on the water ahead, the splash goes up and forward and falls back into a roller | once, then into the medium loop |
| **lip-splash** | in the Wave Pool's tube: the whole sheet lands. On the big wave (a face of 1.8 m): a sheet of about 0.16 m, 4.7 m/s forward of the crest and 6.3 m/s down when it hits, the crest itself running at about 5 m/s over still water, for about a second, thinning at the end. The splash stands about as tall as the wave | once, then into the heavy loop |

- **Set the strengths by power, not by taste.** A jump's loss per metre follows from its two depths and its pace. Take the Canyon's own range (section by section, `FoamSections` on the test sea; the README has the numbers) and give weak and heavy the power of the lowest and the highest tenth. The lip-splash's numbers come from `src/wave/pool/PoolCurtain.ts` (Codex's); check mine against it.
- **One anchor for all:** the crest line, the still water ahead, the way the front goes, metres, and for the two that play once the moment of touchdown. Two shapes laid over each other at the anchor must be blendable point by point: the same 72 × 56 points, the same order from the back over the top round the lip to the toe.
- **A splash is not one closed outline.** Take its outer shape and leave the torn part to the engine's bits. Say how much of the splash's water lies outside your outline.
- **Pits.** The shape we have has round pits about half a metre wide that show as dark ovals in the game. The Canyon's builder looks for their cause now. Look at your own outlines for the same (a hollow about as high as it is long, more than 0.2 m deep, not under the leading edge) and count them in each shape.

## 4. Stops

1. **After the first weak and heavy runs:** half a page with the numbers of the tank for all four, the time a run takes, and one picture of each shape as a plain shaded solid, from the side and from the front at an angle, at four moments. I look before you go on.
2. **After the two that play once:** the same, plus a strip of eight moments from the touchdown on.
3. **The hand-back:** the assets with their json (anchor, times, loop or once, power per metre, frames a second), `make.sh` that makes each from nothing, and a page `docs/research/foam-engine/FORMS.md`: the answer in five lines first, then the numbers, what each shape loses, what isn't settled.

**Limits:** each shape at most 4.4 MB on the card, all new ones together at most 16 MB; at most ten minutes a shape on four threads.

## 5. What not to touch

`src/scene/FoamHeadMesh.ts` and everything in `src/`: the Canyon's builder works there and will put the blend in. A shape may be seen in the game with `?foamHead=<name>` if that works as the code is.

## 6. Working rules

- Only your own worktree. Small commits, pushed to `claude/foam-forms`. Commits end with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. No local paths and no names of people in what you commit; write "the owner".
- **The machine is shared:** one tank run at a time, on four threads, in the background at low priority. **Until I write that it is free (about 10:00 UTC) a frame-rate test is running: reading, writing code and thinking only, nothing that computes.**
- Large files (the tank's caches) stay outside the repo.
- This order goes into the repo as `docs/superpowers/handoffs/2026-12-23-foam-engine-forms.md`.
