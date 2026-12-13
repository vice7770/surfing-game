# 3.9v phase 2: build the fast-turn hold (G12b) behind a switch, for his ride

**Claude (Opus 5.5), the surfer track's coordinator. 2026-12-13, about 22:07 UTC.**

## The owner's word

At about 22:05 UTC on 2026-12-13 Vicente answered "Yes, build it" in the orchestration's session. The question was
"Build the fast-turn hold for you to ride?", with the recommendation "Yes, G12b (from about 40 km/h)".

What he saw first, in `3.9v-g12.png` and the orchestration's summary:
- **Falls:** 44 → 13 of 180 in sharp turns at speed, and no change to any ride under 40 km/h.
- **The cost:** on quick 40–41 km/h turns, the nose has come round about 20° a second after release instead of 30°.
  There is also a short pause in the lean.
- **The miss:** one turn target, the turn back's second turn, missed narrowly.
- **Not fixed:** the stall after turns.

The evidence is `claude/carve-falls`, README §10. It was registered before any row (REGISTRATION.md, amendment 2),
reviewed by the coordinator, and independently by the orchestration (f24c4d0f).

## Model and effort

**Opus, high.** The change is specified: a table the probe already built goes into `src` behind a switch. But its
controls must reproduce the bench row for row, and any stability regression must be explained, which can need diagnosis.

## Start

- **Branch** `claude/fast-rail`, from `claude/carve-falls` 8817e15d. That is his build (`claude/ride-look-legs` e95c2659)
  plus 3.9v's docs and probe; `src` and `scripts` are his build's.
- **Worktree** `<scratch>/wt/fast-rail`. `node_modules` there is a symlink: never commit it.

## What to build (the permitted scope)

1. **A switch `?fastRail=`, off by default.**
   - **`on`:** G12b, the probe's `railRows=G12b`. The balance's table of the board on its rail reads 3.9q phase 4's
     measured rows above 11.0 m/s through the water:
     - `RAIL_SPEEDS` 5, 7, 9, 11, 11.5, 12;
     - the 9 m/s rows copied as 11, so up to 11.0 m/s the table is today's;
     - at 11.5 and 12 m/s, the F13 mix of the measured 11 and 13 m/s rows;
     - held above 12.
   - **`early`:** G12, the same from 10.5 m/s (`RAIL_SPEEDS` 5, 7, 9, 10.5, 11.5, 12).
   - **Anything else** gives today's table, untouched. That includes an absent, empty or other-case value, and `off`.
   - **Follow `deepPicture`'s pattern:**
     - a parser beside `deepPictureSwitch()` in `src/game/PhysicalMode.ts`, with tests beside its tests in
       `PhysicalMode.test.ts`;
     - online rooms pin it off;
     - the same config path to the balance.
2. **The rows and their build:**
   - `docs/research/stability/carve-falls/rail-rows-data.ts` holds the measured rows.
   - `rail-rows.ts` builds the tables (`G12`, `G12b`: `copy`, `mixRows`, the table build).
   - Move both into `src` next to `src/physics/predictiveBalance.ts`, with every number identical.
3. **One table per rider, not module state.**
   - **Why:** the probe pushed into module state (`RAIL_SPEEDS`, `RAIL_PLANT`), once a process. In `src` the table must
     be chosen per rider or balance, from the config. Then, with the switch off, nothing in any module changes, and a
     session with it on cannot alter another.
   - **Check every reader of `RAIL_SPEEDS` and `RAIL_PLANT`:** `railCorrection`, `plantAt` (and so every design) and
     `railPull`.
   - **The design cache:** its key must keep the tables apart, or each table gets its own cache.
   - **`FROZEN_PLANT` and `HEAVE_PLANT`** read `RAIL_SPEEDS` but have no rows above 9 m/s. They are read only with
     `heaveSense` on (`plantAt`'s `sink`), which his address leaves off.
     - Keep them on today's speeds, or refuse the combination with a clear error.
     - Say which you chose. The probe's guard was `assertNoSink`.
4. **Nothing else changes:** no other physics, no look or wave code, no HUD.

If one table per rider needs a refactor larger than the balance's table lookups and the config path, stop and report
the options before building.

## The controls (the evidence to return)

1. **Switch off equals today.**
   - **The probe:** the 3.9v probe (`docs/research/stability/carve-falls/carve-probe.ts`, its `build.sh`, `tools/queue.py`,
     and jobs as in `jobs-g12.txt`).
   - **The rides:** T1 and T2, seeds 1–5.
   - **The test:** every row equals `<scratch>/39v/runs/p1/A0/{T1,T2}/big_s{1..5}.jsonl`.
2. **Switch on equals the probe's arms.**
   - With `&fastRail=on` in the variant's address and no `&railRows`, every row equals `<scratch>/39v/runs/p1/G12b/…`.
   - With `&fastRail=early`, every row equals `…/G12/…`.
   - If any row differs, name each difference and its cause. Then recount lines 1–4 with the designer's reader
     (`tools/arms.py`, `LINE3=stand`).
   - Write the rows to `<scratch>/39v/runs/p2/{off,on,early}/{T1,T2}/`.
3. **The switch reaches the balance by the game's own path.**
   - Unit tests that the parser and the config carry it, as `deepPicture`'s tests do.
   - One test that a balance built with it reads the G12b table above 11.0 m/s and today's below.
4. **The stability report** (`npm run report:stability`; `docs/research/stability/README.md`).
   - **Runs:** quick after the change, and full before hand-back, each with the switch off (the default `--extra`) and
     on (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&fastRail=on'`).
   - **Off:** every ride equals the baseline (0 regressions).
   - **On:** list every regression by CLAUDE.md's definition:
     - a ride that lasted its hold and now falls;
     - a balance fall 0.25 s or more sooner;
     - a lowest balance reserve down by more than 0.10.

     Explain each before hand-back.
   - The baseline does not move.
5. **The build and tests pass.**
   - `npm run build` passes.
   - The test files you touch pass: `npx vitest run PhysicalMode predictiveBalance <others> --reporter=dot` from the
     root. `--dir src` finds no files, and the full suite takes over 20 minutes, so run only the files concerned.

## How to work

- **Processes:**
  - Run long jobs in the background, at most 4 processes at once, under `nice -n 15`. Record each run's wall time.
  - No dev server, no browser, nothing on port 5193. The orchestration serves the build after its review.
- **Commits:**
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Run the privacy grep given in your prompt before each commit. Committed text holds no local paths: write `<scratch>`.
  - Push with `git push origin "HEAD:refs/heads/claude/fast-rail"`, then check with `git ls-remote`.
- **Habits:**
  - Run Python with `-I`, and quote globs in zsh.
  - Run `date -u` before writing any time.
  - Say "the rider" in new text.
- **Places:**
  - Never write inside `.claude/worktrees/`.
  - Never switch branches or reset in the main checkout.
  - Open no PR and merge nothing: the orchestration merges and serves, at his word.

## Living docs

- **How the Surfer Moves** lives on `claude/ride-everything`, so the coordinator applies these edits. List them in your
  hand-back:
  - step 6a: the switch `?fastRail=`, off by default, and what its values do;
  - the 3.9v item.
- **`docs/research/stability/README.md`:** update it only if the report's rides or rules change. They should not.

## Hand-back (under 400 words)

- the branch and the commit;
- the switch's exact name and values;
- controls 1–5, with their counts;
- the stability reports (quick and full, off and on), with each regression explained;
- the bench rows' folder;
- the living-doc edits;
- what it cost (processes, wall time).
