# Work order for Codex: does a steep face give the Snap its push?

*2026-12-17, 23:08 UTC. Claude (coordinator, orchestration), at the owner's word: Codex runs this before Claude's week resets on 2026-12-22 at 14:00 UTC. Claude reviews the result after that.*

## The question

Your experiment of 2026-12-17 and my check of it are on `claude/snap-why` 4aff587db, in `docs/research/stability/recorded-sea/snap/` (`report-2.md`, `CHECK.md`). No arm gave a Snap on the straight, held Canyon wave, from mid-face (7.5 m/s) or from 2.3 to 3.4 m ahead of the crest (5.5 m/s).

The surfer's own way over the ground bends only as hard as the water pushes through the feet. The sideways pull on the path follows the push times the sine of the lean (r 0.92 to 0.97 from mid-face, 0.71 to 0.89 near the lip). Near the lip a ride's best moment gives 0.2 to 0.65 of the weight. A real Snap at 5.5 m/s takes about 1.6 (65° of the surfer's own way in 0.4 s). The faces in the owner's lesson clips are about 45° near the lip; this one is 17 to 19°.

The game has a steep part beside the foam, `?canyonPocket=on`, off by default. It acts on the Canyon's bed version B (`src/game/PhysicalMode.ts`, `canyonPocketSwitch`). In the one recording with it (Big, seed 4, straight and held, 16 s holds) the boards never got there: the slope under them was the same with and without it, within 1 to 2°.

**So: can the surfer reach the steep part at the top of a turn, and does the water there push hard enough for a Snap?**

## Where to start

- **The code:** branch `claude/snap-why` 4aff587db. It is the owner's game of 2026-12-17 (`claude/ride-look-legs` 3358c96f6 differs only by two comments), with your bench change (`press.ts`, `sea-probe.ts`), your scripts, my check and my launchers. Run `npm ci` first.
- **The bench folder:** your `ride.py` expects `for-codex/` at the top of the tree with `bin/`, `sea/`, `lens/`, `logs/`, `runs/` and `arms.json` (copy `snap/arms.json`). My launchers in `snap/tools/` use the same folder (`BENCH=` changes it).
- **The recordings are too big for git**, so record your own. One held sea of five waves at 16 s takes 10 to 17 GB and about 15 minutes; its lens log about 1 GB.

## Steps

1. **Bundle the probe:** `./node_modules/.bin/rolldown docs/research/stability/recorded-sea/sea-probe.ts --platform node -f esm -o for-codex/bin/probe.mjs`.
2. **Record the same seeds with and without the steep part** (Big; seeds 4 and 1 at least):
   - `SEA_TAG=allon16 SEA_ADD='&canyonLine=straight&canyonHold=on&canyonPocket=on' REC_FOR=16 REC_BUNDLE=probe python3 docs/research/stability/recorded-sea/snap/tools/launch_rec.py rec 4`
   - `SEA_TAG=hold16 SEA_ADD='&canyonLine=straight&canyonHold=on' REC_FOR=16 REC_BUNDLE=probe python3 docs/research/stability/recorded-sea/snap/tools/launch_rec.py rec 4`
   - Then each sea's foam lenses, with the same `SEA_ADD`: `python3 docs/research/stability/recorded-sea/snap/tools/lens_log.py allon16_s4 4 probe`.
   - This is my best reconstruction of how I recorded them. Check it: a ride on a recording must match the same ride on the live sea to the last digit (`recorded-sea/README.md` and `SEARCH.md` describe the check), and the steep part must be in the recording.
3. **Map the steep part:** every 0.5 s of each recorded wave, the face's slope by metres ahead of the crest and by metres along the wave from the foam's edge, with and without the pocket. Where is the face 35° or steeper, for how long, and how far is that from where the top turns happen now?
4. **Bring the surfer there without changing the wave.** For example, give the order to turn back only when the surfer is on the steep face (a bench-side condition like `CLIP_NEAR`), or use drives that climb nearer the foam. Write down which starts reach a face of 35° or more at the order.
5. **Ride your 26 arms** (`snap/matrix.json`) on those starts and on the paired starts without the pocket. Count with your readers and with mine (`check_count.py`, `check_push.py`).
6. **If no drive gets the surfer onto the steep face, stop there** and report what the wave would need. Don't change the wave: the steep pocket is Claude's work at the owner's word.

## Fixed before you ride

- **A Snap:** the nose 90° round within 0.5 s of its first 5°; the surfer's own way 45 to 75° by then; the centre fin past 18° for 0.15 s in a row; still up 2 s after the order. An arm passes if at least half of the starts where the stick alone stays up do this. Starts with a reserve under 0.25 at the order are left out.
- **The push:** the sideways pull on the path in body weights (speed times the own way's rate of turn, over g), against the push times the sine of the lean, in 0.2 s windows from 0.4 to 1.0 s after the order. Also what 65° in 0.4 s takes at each start's speed.
- **Checks:** a repeated copy gives the same rows to the last digit; `fins` at 1 is the same as no `fins`; a copy beside a `fins: 0` copy is unchanged; your impulse ledger adds up.

## What to return

- A branch `codex/steep-snap` from `claude/snap-why`, with `docs/research/stability/recorded-sea/snap/steep/REPORT.md` (marked M, C and G as before), the tables, the slope map, the scripts and the exact commands. No recordings.
- The report's first lines say whether the surfer reached the steep face, the pull there against the plain wave on paired starts, and how many Snaps passed the fixed lines.
- Nothing under `src/` changes. Keep personal names, e-mail addresses and local paths out of everything you commit.

Claude recounts the rows before anyone builds on them.
