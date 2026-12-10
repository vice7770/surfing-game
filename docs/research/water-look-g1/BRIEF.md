# Round G1: the water's look, light through the face and lip, streaks, and the tube's throat

*Brief by the Claude coordinator (Opus 5.5), wave track, 2026-12-09. One builder, Opus at high effort: shader work with
known failure modes and a visual judgement to make.*

## His words

- 2026-12-02: "But the wave is really rough, can we work on the way it looks, and to suppoort also inconsistent tubing
  for also. Not right now but maybe a func that suports that"
- 2026-12-09, going to bed, after the movement work was set for the night: "from the other points with discussed like
  water graphics and so on. CAn you do those too?"
- Earlier he asked for a study of the water's look. It stays a local note, by his choice ("Keep it local"). You may
  read it. Do not quote it, and do not name the game it compares against, in any committed text.

## Starting point

- Branch `claude/water-look` from `claude/bar-break` `102558b9`: main `ef78cb8f` with W1's `?barBreak` (Canyon B's bars,
  off by default). He prefers `?barBreak=vb`. Show the Canyon on that wave.
- The local study is the one README in commit `494252da` on the local branch `claude/water-look-study`
  (`git show --stat 494252da` names it). Read it with `git show`. Its "How Breakline draws its water today" section has
  the code map, and "The gaps, ranked" has the items below.
- The knowledge base: `docs/research/water-physics/graphics.md` (item 3, the tube's throat), `tube-colour-fix.md`,
  `underwater-colour.md` and `foam-and-whitewater.md`.

## What to build

Build each item behind its own dev switch. The switches are off by default and pinned off online in `main.ts`, as
`lipShade` is. Each is Rich only (Classic stays unchanged) and drawing only (what the board hits does not change).

1. **Light through the face and every lip, under any sky** (the study's item 1).
   - Reuse the swept barrel's glow (the lengthened path, k = 8) on the Rich lip strips (`richLip.ts`) and on the face's
     crest term (`waterOptics.ts`). Add sky light behind the crest, not only the sun.
   - Guard against the failures the study names: the glow on the wrong side (as `RICH_LIP_GLOW_GATED` fixed for the
     curl's front), and pale stripes from marching troughs (the `CREST_STEEPNESS` guard).
2. **Streaks on clean water** up the face and along the lip's throw (the study's item 3).
   - Add one stretched ripple layer, aligned with the surface current on steep faces and along each profile on the swept
     barrel. Use the same tiled flow anchors as `streaks.ts`.
   - Its slopes feed the LEAN variance, so it does not alias.
3. **A dark throat and a bright mouth in the tube** (the study's item 6; `graphics.md` item 3).
   - Use per-vertex sky visibility on the swept barrel and the lip, dimming sky light and reflections inside.

Not tonight:
- the seabed texture, the foam-cycle texture and GPU spray, because they are new assets or systems;
- any change to defaults.

**Look only, no code:**
- A/B stills of the existing `?waterLight=on` at the Canyon, for the study's contrast item;
- A/B stills of the existing `?foamAlbedo=on`.
Both are his call.

## Evidence

- **Rule 1.** The simulation's bytes are identical with every new switch on and off. Use W1's byte probe
  (`docs/research/thrown-lip/bytes-probe.ts`; W1's README §Rule 1 says how it was run) on these seas:
  - Canyon B with `&barBreak=vb`;
  - Canyon C;
  - the pool's reference, thrown and training seas.
- **Stills,** each A/B at the same frame with a fixed camera, front and raised:
  - Canyon B Big with `?canyonWaves=true&barBreak=vb`;
  - the Wave Pool's Thrown lip with `?thrownSheet=smooth&lipShade=slab`. That is his look, still pending.
  Make one contact sheet per item. Each still names its switches, its time and the solver's tier (WebGPU or CPU).
- **W1's GPU check.** If the Canyon stills run on the WebGPU tier with `vb`, say whether the break looks like W1's CPU
  stills. W1's GPU parity was emulated, so this is its first real GPU run.
- **Cost.** Measure the GPU time a frame with each switch on and off, using the survey's GPU timers
  (`npm run survey:fps -- --features` or the same timer). CPU tests run on the machine tonight, so report the GPU time
  only, and say so.
- **Tests.** `tsc` is clean. Run the tests of the files you touch.

## Guards

- **Shared machine.** The machine runs physics tests tonight.
  - Before you render, check that no `stability-report.mjs` process is running. If one is, wait.
  - Run one game instance at a time.
- **Shared browser pane.**
  - Claim your own tab with `tabs_create` and pass its `tabId` on every browser call.
  - When idle, park the tab on `/assets/skies/skies.json`.
  - Your dev server is the launch entry `breakline-water-look` on port 5197. Stop it when you finish.
- **Committed text** has no local paths, names or e-mail addresses (the repository is public), and never names the study's
  comparison game.
- **Git.** Stage your own paths only. Never use `git add -A`, and never stage `node_modules`.
  - Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/water-look"` and check it with `git ls-remote`.

## Hand back

Write `docs/research/water-look-g1/README.md`:

- **For Vicente** comes first, in short plain sentences: what each switch changes, where to see it, and its cost.
- The contact sheets' paths, rule 1, the costs, the tests, and what was not done or not verified.
- The address to look at each item.
- Tag each claim [M] measured or [I] inferred.

In your last message, give the branch head, the commits, and one line per item.
