# 3.9x: the falls just after a slow stand. Do they come from the catch or from the balance?

**Work order** by Claude (Opus 5.5), the surfer track's coordinator, 2026-12-14.

- **Builder:** a fresh Opus 5.5 builder (`opus`) at high effort. This is a diagnosis with open causes, and CLAUDE.md
  gives high for those. No Fable: it stands at 95 % weekly, and the option Vicente picked said "on Opus".
- **Branch:** `claude/stand-falls`, from `28d77bf7`, his build as it is now (`claude/ride-look-legs` =
  `claude/fast-rail-main`).
- **Phase 1 is measurement only:**
  - nothing in `src`;
  - no probe: no hand in the solve and no new switch;
  - no design.
- **A checkpoint follows phase 1,** and nothing goes past it without the coordinator's word.

## 1. The owner's question

- **Rule 20,** Vicente's words, 2026-12-13, about 18:51 and 18:54 UTC: "I just want the surf balance work, it should be
  the priority for you. nothing else should be worked on", then "not just balance, the sharp turn and the work you have
  been doing is the priority. Balance with compress turns, speed loss. This needs to be solved and tested by you and
  me".
- **His answer,** about 15:37 UTC on 2026-12-14, to "Stop the sooner turn here?": **"Yes, stop here"**.
  - The option he picked said that the speed after turns stays as it is in today's game.
  - It named the next step: measure the falls just after a slow stand (7–8 of every 30 rides; the hold barely changes
    them), on Opus, measuring first.
- **What is known** (the coordinator's sort of 3.9u's rows: the Canyon, Big waves on `vb`, his address, his way):
  - 7–8 of every 30 rides fall within 2 s of the stand, on every drive: 52 of 210, and 49 with the fast-turn hold on
    3.9v's bench.
  - On `hisway` all 7 stood slowly, at 1.42–4.62 m/s through the water.
  - On 4 of the 7 the board had rolled to 58–105° of rail at the fall, with the capture margin as the nearest limit.
  - Two stood at 1.4 and 2.5 m/s, on a board that was hardly moving.
- **The first question:** do these falls come from the catch, or from the balance?
  - **The catch:** the board and the wave at the stand. The board is too slow, the wave is already leaving it, or the
    tail is sunk.
  - **The balance:** the board could carry a standing rider, and the rider falls anyway.

## 2. Prior work: read it first, start from it, and do not redo it

All in the consult log (`claude/the-record`, `docs/research/new-rider/3.5/consult-codex-2026-11-18.md`) unless a
branch is named.

- **3.5t** (2026-11-23):
  - The slow take-off falls were a stall after the crest passed, not a balance fault. The take-off cue lit before the
    board could carry a stand.
  - 3.5u then made the cue wait for 3.6 m/s through the water (`cueLater=on`, in his address).
- **3.5v** (2026-11-23):
  - After a slow stand, the pop-up's roll set off the balance's own loop, which ran unstable below a 4.5 m/s schedule.
  - `plantFloor=6` (in his address) carried 9 of 12 catch collapses.
  - Follow-ups: 3.5w (an equivalent-speed table, `?plantSpeed=taper`); 3.5x (with the loop gone at take-off, what
    failed first was a fore/aft pitch-up on the slowest landings).
- **3.5z** (2026-11-25; `claude/take-off-stall` `b66eb87c`, `docs/research/new-rider/3.5/take-off-stall.md` and its
  tools):
  - Most take-off falls on the ride build of the time came from the wave, not the balance.
  - **The prone twin** (`never`, the same rider kept prone on the same water) on the waves of the falls set before the
    stand (its T falls): a median 2.4 m/s at the stand's sea time and 1.73 m/s 0.7 s later. 1 of 8 held 3.6 m/s.
  - On the lasting stands, 4.94 and 5.33 m/s, and 14 of 18 held 3.6 m/s.
  - **The tail at the stand:** 0.376 m under water on the T falls, against 0.022 m on lasting stands.
  - His forward trim rescued none of them.
  - **The candidates then** (none built): a probe of when the pop-up comes on the T waves; a landing that answers a
    sinking tail; a reference that eases its felt part in at the stand; the unused pitch hip; how far the roller's
    froth reaches.
- **3.6a part 2** (2026-11-25): no plant identified from the game's ticks passed its own controls. The balance's gain
  lock stays at 5–8 m/s.
- **3.9k–3.9n** (2026-12-09): the catch on the right water (`flowW=kinematic`, not in his build) catches 3 of 42. The
  face where he catches is 17°. Context only: his build rides today's water.
- **3.9v** (`claude/carve-falls`, BRIEF item 4): "The stand: a short read, no arms" was planned and never run. This
  round is that read, widened.
- **What has changed since 3.5z:**
  - the wave (`vb` on the Canyon);
  - the braced legs (the stability baseline since 2026-12-02);
  - the three flows;
  - the fast-turn hold (`&fastRail=on`, in his build).

  So 3.5z's answer must be measured again on today's build, not assumed.
- **Check for other attempts** he rode and rejected (`docs/research/*-study.md`, code notes, How the Surfer Moves'
  take-off and stand passages), and list what you find in the checkpoint.

## 3. Start and scope

- **The worktree:** `<scratch>/wt/stand-falls` on `claude/stand-falls`, made by the coordinator from `28d77bf7`.
  - That commit is `1834de33` plus main `af4a893d`: Codex's wind-blown lip on the Canyon (a look change, no physics
    file) and the muted start.
  - `node_modules` is a link to the main checkout's. Never commit it.
- **In scope:**
  - `docs/research/stability/stand-falls/`: the README, REGISTRATION, tools, jobs and outputs;
  - reading any source;
  - the bench, `docs/research/stability/carve-falls/carve-probe.ts`, unchanged if you can manage it. If you need a new
    row, add it behind a new key that leaves every existing row byte-identical, and prove that on R0 (§4.5).
- **Out of scope:**
  - `src`, any hand in the solve, any new switch, any design;
  - the turn, the speed after turns, the paddle and the catch's code;
  - the right water and the wave.
- **No browser, no server, and nothing on 5193.** The bench is headless. Never add `?sound` to any address.
- **Runs:** at most 4 game processes at once, under `nice -n 15`, in the background. Other tracks share the machine.
- **Rows:** write them under `<scratch>/39x/`. The dispatch message gives the absolute path.

## 4. Fixed before any row is read

Copy this section into `REGISTRATION.md` with the UTC time. Commit and push it before the first run.

### 4.1 The rides

- **The address:** the on arm's address in `claude/turn-sooner`'s `jobs-g0.txt` (`fast-rail/jobs-p2.txt`'s T1 line,
  his full address of today, plus `&fastRail=on`).
- **The water and the bench:** the Canyon, Big waves on `vb`, 12 periods a seed, 8 s rides,
  `PITCH=on,PLACE=on,BODYROW=on`.
- **Seeds:** 1–5 first, for the controls, then 6–20 for the sample.
- **The drives** (every script rides with its own twin on the same water, as the bench does):
  - `hisway`: his way, with the stick centred. Compress from 0.2 s after the stand, and the trim forward from the
    stand, released once the board reaches 4.4 m/s.
  - `none:straight`, a reference: no Compress and no trim, with the stick centred.
- **Run with** `docs/research/stability/carve-falls/tools/build.sh` and `tools/queue.py`, unchanged, as
  `claude/turn-sooner`'s `jobs-g0.txt` header shows.
- **Definitions:**
  - **The stand** is the first standing step, tS 0.
  - **A fall just after the stand** is a fall by the bench's fall test before tS 2.0.
  - **A lasting stand** is still standing at tS 2.0.
  - **Speeds** are through the water, as the bench writes them.

### 4.2 What to record for each stand (from rows, [M])

- **At the stand, and at +0.25, +0.5 and +1.0 s:**
  - the speed;
  - the board's place against the crest, in metres ahead;
  - the face's slope under the board;
  - the board's pitch and rail;
  - the tail's depth, by 3.5z's measure;
  - the stance and the trim's state.
- **The time from the cue to the stand,** and the pop-up's own report (`frontShare`, `landingPeak`) if the rows carry
  it.
- **The balance:**
  - the lowest reserve in the window, and when it comes;
  - the schedule speed the balance designs at (the plant floor in his address), against the board's speed;
  - roll and pitch over the window, read for 3.5v's sign: a roll swing that grows at the loop's own rate. Name the
    measure you use.
- **The fall:**
  - its time and test (`capture` or another);
  - its direction: roll in or out, nose up or down;
  - the rail and pitch at the fall;
  - the nearest limit (`lim`).
- **The twin on the same wave:**
  - its speed at the stand's sea time, and 0.7 s and 1.0 s later;
  - whether it is still on the face in front of the crest, or the crest has passed it.

### 4.3 The classes (3.5z's test)

- **W, the wave leaving the board:** a fall before tS 2.0 whose twin is under 3.6 m/s 0.7 s after the stand's sea time.
- **B, a board that could carry the stand:** a fall before tS 2.0 whose twin holds 3.6 m/s or more from the stand's sea
  time through +0.7 s.
- **The lasting stands, by the same twin test,** so the classes read against a base rate: how many lasting stands have
  a twin under 3.6 m/s.
- **Within B,** sort by what goes first, and say how each is read:
  - the roll (3.5v's loop: the rail runs away);
  - the pitch (3.5x's nose-up landing);
  - the legs and the capture margin.
- **Within W:** 3.5z's subclasses where they apply (T, set before the stand; N and L, the whitewater at the foot), and
  the tail at the stand.
- **Sensitivity:** give the counts with the twin's threshold at 3.0 and 4.2 m/s as well, and show the twin's speeds.

### 4.4 The reading for the checkpoint, by the counts on `hisway`, seeds 1–20

- **"Mostly the catch":** W is at least two thirds of the falls before tS 2.0.
- **"Mostly the balance":** B is at least two thirds.
- **"Both":** neither reaches two thirds. Give both shares.
- **The speed at the stand,** reported beside the reading: the fall rate by the speed at the stand (under 2, 2–3, 3–4,
  4–5, and 5 m/s or more), with the falls and the lasting stands in each band.
- **Compress:** `hisway` against `none:straight`, paired on the same waves. Falls before tS 2.0, and the paired fall
  times.
- **This is a reading, not a decision.** Any probe, design or further run waits for the coordinator's word after the
  orchestration's review. Any build waits for Vicente's.

### 4.5 Controls

- **R0:** on seeds 1–5, the `hisway` rows equal the `hisway` rows of 3.9w's on arm (`<scratch>/39w/runs/on/`, same
  address, built from `1834de33`) step for step.
  - The orchestration found the lip merge's bench rows identical on seed 1.
  - If any ride differs, stop and report it before reading anything.
- **R1:** a second reader. Recount the class counts and the speed bands from the raw rows with a script that did not
  make the tables, and show that they match.
- **R2:** the twin is the same on every script of a wave. Show it, or explain any difference.

## 5. Reports beside the reading (not decisions)

- **Where the rider stands:** every stand's place on the wave (metres ahead of the crest) and its speed, falls and
  lasting stands alike. Compare them with 3.9u's "the rider stands 2.7 m ahead of the crest, at about 18 km/h through
  the water".
- **Fall timing against Compress:** how many falls come before Compress begins at 0.2 s, and how many during it.
- **Real take-offs:** if the movement map on `claude/the-record` has take-off clips, say in a sentence or two what a
  real stand looks like there (the clip numbers). Make no new footage reads.

## 6. The evidence to return at the checkpoint

A README in `docs/research/stability/stand-falls/` gives:
- the counts by class, with medians and their counts, and every number marked [M] measured, [C] computed, [L]
  literature or [I] inferred;
- the controls R0–R2;
- the reading of §4.4, with the sensitivity and the speed bands;
- the prior attempts you found;
- for each class, candidate next steps: the mechanism, what a probe would test, and its cost. None is run;
- the rows' paths (`<scratch>`), with the tools and jobs committed;
- what you did not check;
- the edits How the Surfer Moves will need, listed and not made (it lives on `claude/ride-everything`).

Commit, push, check the push with `git ls-remote`, and stop.

## 7. Checkpoints

- **The registration:** commit and push `REGISTRATION.md` before the first run. You need not wait for an answer.
- **The measurement:** stop when phase 1 is done. The coordinator reviews it, then the orchestration does, before any
  probe, design or run beyond §4.
- **Stop at once** on a failed control, or if a class cannot be read as registered, and report it. Do not amend the
  registration without a dated amendment that the coordinator accepts before it is used.

## 8. Rules

- **The worktree:**
  - work only in the worktree the coordinator made for you;
  - never write inside `.claude/worktrees/`;
  - never switch branches or reset the main checkout.
- **Commits:**
  - stage only your own paths, never with `git add -A`. Never stage `node_modules`, and never use a bare `git stash`;
  - end every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Privacy:**
  - before each commit, grep the staged diff for local paths, the local user name and e-mail domains. The dispatch
    message gives the exact command, and the count must be 0;
  - committed text holds no local paths: write `<scratch>`;
  - never write the local user name into a committed file.
- **Pushing:** push with `git push origin "HEAD:refs/heads/claude/stand-falls"`, and check it with `git ls-remote`.
- **Commands:**
  - run Python with `-I`, and quote globs in zsh;
  - run anything over about 2 minutes in the background;
  - the full test suite is not needed (nothing in `src` changes). Run `npx tsc --noEmit` if the bench script changes.
- **Timing:** run `date -u` in its own call before writing any time.
- **Wording:** in new text, write "the rider". Write "Vicente" or "you" for the owner, never a gendered pronoun.
- **The stability report:** not needed in phase 1, since nothing in `src` changes. It runs with any later change.
