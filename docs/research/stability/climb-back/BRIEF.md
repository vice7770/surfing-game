# Round 3.9h: the climb back up the face after a turn (work order)

*Claude coordinator (Opus 5.5), surfer track, 2026-12-11, written from about 16:21 UTC.*
- **Branch:** `claude/climb-back`, from `claude/held-line` 31718979. That is 3.9q's final: his ride build's rider (3f96de53), the benches and tools, and the off-by-default switches `?upTurn` and `?facePicture`.
- **Ride build:** his ride build (`claude/ride-look-legs` c3409c54) has changed only the look since 3f96de53.
- **Dispatch:** after the orchestration's frame-rate run (G10).

## 0. Model, effort and why

Fable at xhigh. Vicente's rule 19 (2026-12-11) puts the hardest surfer work on Fable: balance, stability and turn designs, and root-cause builds. CLAUDE.md asks for xhigh on a hard root-cause investigation, and the causes here are open.

## 1. His words

- **2026-12-04, about 17:14 UTC.** He was asked: "Should the surfer, or the bots' line, climb back up the face after a turn? That is movement, and the main lever." He answered "Yes, work on it (Recommended)", behind an off-by-default switch.
- **2026-12-09, about 00:47 UTC, after riding the new wave:** "The surfer just cannot gain speed after a turn. 1. turn is too slow, lacks agility 2. the wave doesnt provide speed besides the initial catch 3. needs to turn faster in compress, and turn back to the other direction or no wave will be ridable. [...] in realwaves the surfer still can keep surfer the wave if placed the right angle and position the wave will keep him in speed. The pump will increase the surfer speed but the baseline is kept by the wave the surfer stays in the wave."
- **2026-12-11, about 00:38 UTC:** "Yes, after the line". The climb-back follows once the line question is answered.
  - 3.9q's phases 19–22 answered it for today's balance. Neither the ankle's command nor the balance's picture holds a bank on a line across the face (the consult log on `claude/the-record`, a650ccea).
- **His standing objective (2026-11-30):** more stability AND more agility. Every round is judged and reported on both, falls and turn speed, and never trades one for the other silently.
- **His way:** he holds R2 (Compress) from 0.1–0.3 s after standing and trims forward at the stand. Bench drives ride his way too (`hisway`).
- **His three-flow model (2026-11-29):**
  - movement follows the stick;
  - the balance only judges;
  - drawn reactions go on top;
  - the body is physical.
  - So a fix may not take the turn away from the stick, or add a force that no body or water makes.

## 2. The question

After the first turn takes him down to the lower face, can the rider turn back up the face, climb to where the wave drives the board, and keep his speed past 5 s and 8 s? It must not cost more falls or a slower turn.

If he cannot, what stops the climb?
- the rider: the lean, the ankle, the balance;
- the board: the rail's grip, the carve's load;
- or the water: the face's flow and slope near the foot, the weathervane.

## 3. What is known (verify; do not trust)

1. **Where the speed goes** (3.9f, `claude/speed-budget` 083f0c3d; 3.9q phase 7, `claude/held-line` 7ce2a04e):
   - The drag is steady (5–7 km/h each second) and right, by the water-physics advisor.
   - The board's course stays within about 3° of the wave's travel.
   - By tS 2 it is at the foot, below 0.2 of the face. There the push falls from 8–9 to about 3 km/h each second.
   - The speed through the water drops under 6 m/s at about tS 4.8 in every arm.
   - No bench ride stays above 6 m/s for 8 s, and the S-line's up turns never climb.
2. **The first turn up at speed** (3.9q phases 1–5 and 22):
   - Pressed at 10.7 m/s or more, it falls 20 times in 21. The rail lags a fast lean (the ankle's command), not the water.
   - Four tries each traded turn for fewer falls along one line, about 2–3 falls saved per degree of heading lost by 1.2 s:
     - `?upTurn` (phase 2);
     - a higher rail cap (phase 3);
     - the measured rail rows (phase 5);
     - the face's picture P1 and P2 (`?facePicture`, phase 22).
   - None of them holds the ride: the saved rides stall at the foot.
3. **The held line** (3.9j part C; 3.9q phases 8 and 16–22):
   - It is bound by the height on the face, not the speed: at 2 s it rides at 0.04–0.18 of the face.
   - The band 2–6 m ahead of the crest, at 45–53°, may hold 9–11 m/s (phase 8). The band was picked after the rows were seen.
   - With outside hands in the solve, a 20° bank holds a line at about 9.5 m/s to 8 s. But the board climbs to the crest, and every ride falls there (phase 16).
   - The rider's own feet and lean cannot hold the bank (phases 17–22).
   - Leaning into the face turns the board up it: a carve (phase 21).
4. **The up turn's reach** (3.9j's C2b, `claude/turn-round` 285206e0):
   - From a held line, the S-line's full-lock up turn turns the board +24° in 1.2 s on today's water, keeping 0.90 of its ground speed.
   - On the right water (`&flowW=kinematic`) it turns +42° and keeps 0.79.
   - Most lines fall in that 1.2 s turn.
5. **The carve** (the 3.9q phase 10 review; the consult log):
   - The game turns on 9.5–12.5 m, at 30–40° of rail and 8–10 m/s. The measured figure is about 4 m (Shormann and in het Panhuis 2020).
   - It behaves as a level coordinated turn (1.05–1.23 × g·tanφ/v). A real bottom turn's load factor of about 2.1 is missing.
   - Every rail and hull law tried left the turn per degree unchanged (3.2q, 3.2r, 3.2u, 3.6k, 3.8m, 3.8x).
   - A change on the board's side is Vicente's call.
6. **The water turns the nose down** (3.9q phase 12). It acts as a weathervane: the grip sits 0.42 m behind the centre and the feet 0.23 m. The rider holds back 94 % of it.
7. **The right water** (3.9g, `?flowW=kinematic`, `claude/flow-fix` 61dbf43c):
   - It corrects the board's water, which rises 0.5–0.7 m/s too fast on the face.
   - It breaks the catch: 2 of 42 Big waves stand.
   - So use it only from placed or held starts, as a control.
8. **Real surfers** (the movement map on `claude/the-record`, `docs/research/new-rider/3.5/movement-map/`, version 3, 38 clips; clip 41's review on `claude/video-ref-41` 48de07c2):
   - The bottom turn starts low and folded, with the hips at 40–55 % of standing height.
   - The lead arm reaches forward and down toward the face.
   - The legs extend through the load as the board comes round, with the hips at about 85–87 %.
   - The top turn takes about 0.5–1.1 s.
   - A bottom–climb–top chain takes 0.84–1.10 s of video time.

## 4. Read before designing (the prior attempts)

- **How the Surfer Moves** (`docs/research/new-rider/how-the-surfer-moves.html` on `claude/ride-everything`, version 95): the speed section, the options and the 3.9q items.
- **`docs/research/stability/held-line/README.md` (here):**
  - phases 1, 2, 5, 7, 8, 12, 16, 21 and 22;
  - the benches: `sline-probe.ts`, `hisway`, `hisway:sline`, `hisway:sline1`, 1a, hw and rb1;
  - their tools.
- **The turn round** (`claude/turn-round` 285206e0):
  - its README, `docs/research/stability/turn-round/README.md`: part C (C1, the held line; C2, the S-line) and C2b;
  - its work order, `docs/superpowers/handoffs/2026-12-09-work-order-turn-round.md` on `claude/ride-everything` (part C and §6, the lines).
- **Earlier rounds:**
  - 3.9f (`claude/speed-budget` 083f0c3d);
  - 3.9g (`claude/flow-fix` 61dbf43c);
  - 3.9n;
  - 3.9b, the forward stance;
  - 3.9e, the exit (built, not run);
  - A1 (`&reverseDip=sink-pace-compress`, 3.9j).
- **The studies and the log:**
  - `docs/research/*-study.md`, in particular:
    - `bottom-turn-entry-study.md` (2026-09-29). The game's bottom turn came round 113° in 2.1 s and kept 59 % of its speed, against Forsyth et al. 2024's surfers.
    - `lean-in-study.md`, `body-lean-study.md`, `rail-change-study.md` and `carve-drag-study.md`.
  - The November folders:
    - `docs/research/snap-upturn-2026-11-08/`;
    - `docs/research/turn-pair-2026-11-10/`;
    - `docs/research/carve-carry-2026-11-10/`, which is `CARVE_CARRY`. In 3.9f the advisor named it as the kind of fake that simply lowering the drag would be.
  - The consult log on `claude/the-record` (`docs/research/new-rider/3.5/consult-codex-2026-11-18.md`).
- **Before proposing anything,** search them for attempts Vicente already rode and rejected. This has happened before: 3.6j rebuilt 3.2q's felt loop, and 3.6l missed the September lean-in study.

## 5. Scope

### Phase 1: the climb measured and taken apart (probe-only, registered)

- **Drives:**
  - `hisway:sline` and `hisway:sline1` from a real catch. They trigger the up turn below 0.2 of the face, and turn back above 0.6 or after 1.2 s.
  - C2b's held start, on both waters.
  - Add a climb drive only if these never reach a climb's start, and register it first.
- **Arms:**
  - A0: his address, today.
  - P2 (`&facePicture=on`): it removes some first-turn falls, so it may let a climb start.
  - Others only by amendment.
- **Per up turn:**
  - the board's height on the face over time, as the face's share and in metres;
  - the heading change and its radius;
  - the yaw and roll rates;
  - the rail and the bank;
  - the rider's lean, from the vertical and from the force line;
  - the ankle's command and the reserve;
  - the speed through the water and over the ground;
  - the budget by term, as in 3.9f and 3.9j;
  - how it ends.
- **Bins:** the speed at the up turn's start (7–9, 9–11 and 11–13 m/s), and the height there.
- **The decomposition:** name what limits the climb, by term and with rows. The candidates:
  - the rider's lean and balance;
  - the rail's grip and the carve's load;
  - the weathervane;
  - gravity along the slope;
  - the face's flow near the foot.

### Phase 2: the fix or the options

- **If the limit is the rider's own movement,** and a physical change follows, build it behind an off-by-default `src` option.
  - Examples: the bottom turn's compress-then-extend, the lean's timing, the weight along the board.
  - Name the option in an amendment. Use the rider-switch pattern that `?hipLead` and `?frontPump` use:
    - a `devParam` switch in `src/game/PhysicalMode.ts` (`hipLeadSwitch()` at :1607 at 31718979);
    - spread into `surfZoneConfigFor`'s config (:653);
    - carried through `SurfZoneConfig` into `AttachedRiderOptions`.
  - Every default path stays byte-unchanged.
  - No hidden force, no scripted path, and no rule that simply holds him on the face. The stick keeps the turn.
- **Stop after phase 1 and hand back the options** if either:
  - the limit is on the board's or the water's side (the carve's load, the grip law, the weathervane, the face's flow);
  - or the fix needs a design choice.

  Give each option with what it would cost and a picture. These are Vicente's calls.

## 6. Lines

Register these before any row. The registration may tighten them, never loosen them.
- **The order of judging:** stability and agility first, then speed.
- **The setup:** Big waves on `vb` at the Canyon (rule 16), his address, 8 s.
- **Seeds:** 1–5 first. An arm that passes runs again on the held-out seeds 6–7, with the predictions written first.

**Stability**
- **S1:** balance falls by 8 s on 1a, hw and the climb drives are no more than A0's.
- **S2:** falls in the first up turn are no more than A0's.
- **S3:** the stability report (`npm run report:stability`).
  - Run the quick report after each `src` change, and the full report before the hand-back.
  - With the switch off, it equals the baseline exactly.
  - With it on, list and explain every regression by CLAUDE.md's wording:
    - a ride that lasted and now falls;
    - a balance fall 0.25 s or more sooner;
    - a lowest reserve down by more than 0.10.

**Agility**
- **G1:** the first up turn's heading by 1.2 s (every pair, median, as phase 22's L6) drops by at most 2°.
- **G2:** the turn back is not slower. Use 3.9j's G3 measure: the median time from the reversal until the board turns the new way.

**The climb and the speed**
- **C1:** the time above 0.3 of the face over tS 2–8 (paired median) is higher than A0's, and more up turns reach 0.3 of the face.
- **V1:** the paired speed over the ground and through the water, at tS 5 and tS 8, is higher than A0's on the median. Fewer rides stall (balance falls under 6 m/s by 8 s).

**Pass:** S1–S3 and G1–G2 are met, and C1 and V1 are better. A change that passes only by trading one for another is reported as that trade.

## 7. Process and git

- **The worktree:** `<scratch>/wt/climb-back`, made by the coordinator (branch `claude/climb-back` from 31718979).
  - `node_modules` is a symlink to the main checkout's, and it is never staged. `.gitignore`'s `node_modules/` does not match a link.
  - Never write inside `.claude/worktrees/`.
  - Never touch the main checkout's branch, and never switch or reset it.
  - Runs and bundles go under `<scratch>/39h/`.
  - `queue.py` from round 3.9k's parts 4 and 5 (`claude/ocean-states`, `claude/climb-hold`) is a template.
- **Game processes:** at most 2 at a time. Round 3.9k part 5 runs beside you with 3, and the machine total stays at most 8.
  - Your queue reads `<scratch>/39h/caps` ("MINE LIMIT") before each start.
  - It starts nothing while `<scratch>/39h/HOLD` exists; the running job finishes.
  - I may also send HOLD and RESUME by message.
  - Start no server.
- **Registration:** commit `docs/research/stability/climb-back/REGISTRATION.md` before any registered run. It holds:
  - the predictions, with probabilities;
  - the drives and arms;
  - the measures, lines and controls.

  Smoke runs before it are allowed, and must be disclosed. Amendments are dated, and committed before the rows they govern.
- **Controls:**
  - A0 equals 3.9q's A0 runs on the same drives and seeds (the files phase 22 compared against).
  - With the switch off, every row equals A0 byte for byte.
- **Docs:**
  - README, tools and `out/` go in this folder.
  - Committed text has no local paths (write `<scratch>`).
  - The edits needed in How the Surfer Moves (on `claude/ride-everything`) go in the hand-back, as a list anchored on version 95's text.
- **Git:**
  - Never `git add -A`, never commit `node_modules`, never a bare `git stash`. Stage only your paths.
  - Push with `git push origin "HEAD:refs/heads/claude/climb-back"`, and verify with `git ls-remote`.
  - Every commit ends with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
  - No PRs, no merges, no default or baseline change, no serving.
- **Privacy:** before each push, grep the diff and the messages for `/Users/|@gmail|@1global|@1Global`. Vicente's email and personal details never go in a commit.
- **Shell:**
  - Run Python with `-I`.
  - In zsh an unquoted `$var` does not word-split: use `${=var}` or Python.
  - zsh reads `$R:src/...` as a modifier, so write `"${R}:src/..."`.
  - Run `date -u` in its own call before writing any time.
- **Read first:** CLAUDE.md, and the surfer and wave handoff (`docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md`), both on `claude/ride-everything`.

## 8. Hand-back (to the coordinator)

1. **The branch head,** confirmed with `git ls-remote`.
2. **Phase 1:** what limits the climb, by term, with the rows and the code lines. Include the bins, and A0 against P2.
3. **Phase 2:**
   - either the switch: its name, the lines changed and the physical reason, with the lines per bench, the controls, and the quick and full stability tables;
   - or, if you stopped, the options with their costs.
4. **The registration's timing:** each commit's time against the first run of the batch it governs.
5. **The How the Surfer Moves edits,** as a list.
6. **For Vicente:** a picture (PNG) for his question, and four or five plain lines.
