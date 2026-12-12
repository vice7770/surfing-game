# 3.9t phase 2, gate A: the board, with test hands. The work order

**Claude (Opus 5.5), coordinator, surfer track. 2026-12-12, 17:00 UTC.**

**Model and effort:** Opus at high, by Vicente's pick ("Two gates (Recommended)": gate A on Opus at high, with no Fable). Every arm is specified, and the probe and its readers exist from 3.9q phase 16.

## His question and his picks

- **His complaint, 2026-12-12:** the rider loses too much speed.
- **The design** ([README.md](README.md), with my review at its end) makes a banked line the balance's own aim. A loop from the rider's height on the face to the bank holds the band 2–6 m ahead of the crest.
- **His picks** are in [REGISTRATION.md](REGISTRATION.md) §10: hold the line with the stick centred; today's take-off; the two gates.
- **This is gate A:** does a bank that follows the height keep the board on the band, with test hands holding it?
  - If both loops fail, the round stops there with the evidence (his rule of November 5).
  - Gate B runs only if gate A passes, and has its own builder.

## Where you start

- **Branch:** `claude/line-design` at the commit that adds this brief (on b3cb078b). The worktree is `<scratch>/wt/line-design`, with `node_modules` linked.
- **Read first:**
  - [REGISTRATION.md](REGISTRATION.md) §1–§3, §7, §8 and §10, including Amendment A1;
  - the README's D1, D4 and D8.
- **Reuse 3.9q phase 16's probe** (`claude/held-line` 31718979, `docs/research/stability/held-line/`):
  - `sline-probe.ts` with its hands inside the solve (`HANDS=`; amendment Y);
  - `tools/build.sh`;
  - the readers `tools/p16hread.py` and `tools/p14falls.py`;
  - `jobs-p16*.txt` for the job lines and the address.
- **Copy what you change** into `docs/research/stability/line-design/` (the probe, tools and jobs). Leave `claude/held-line` alone.

## The arms (REGISTRATION §3; 6 arms × 15 rides = 90)

| arm | the bank hand's target | the yaw hand |
|---|---|---|
| A0 | none (`slip0`) | on |
| A1 | 20° fixed (`bank20`) | on |
| A2 | the holding bank + 2° per metre below the height asked + 6° per m/s away from the crest | on |
| A3 | the holding bank + 4° per metre + 9° per m/s | on |
| A4 | as A3 | off |
| A5 | as A3; the height asked 4 m, 3 m from tS 3 s, 5 m from tS 5.5 s | on |

**The loop's terms:**
- **The holding bank** is the face's slope under the board less 3°, read from the water's normal.
- **The height asked** is 4 m ahead of the crest, unless the arm says otherwise.
- **The target** is kept within 8° under and 10° over the holding bank. It is never over 25°, and it moves at most 25°/s.
- **The height and the speed away from the crest** come from the same wave frame and crest reading the probe already uses for "ahead of the crest". Use them as phase 16's reader computed them, and say exactly how in the README.
- **The bank** is measured as phase 16 measured β: from the face, toward its top. The hand acts inside the solve, as phase 16's did. Never use `applyImpulse`.

## The controls and the gate

- **The controls run first** (§2.1–§2.3, under Amendment A1). If a control fails, stop and report before reading any arm.
- **Gate A passes if A2 or A3 meets all of A.1–A.5** (§3):
  - **A.1** riders on the face: at least 13 of 15 at 4 s, 12 at 6 s and 11 at 8 s;
  - **A.2** p50 ground speed: at least 9.0 m/s at 4 and 6 s, and at least 8.5 m/s at 8 s;
  - **A.3** p50 distance ahead of the crest: within 2–6 m at 2, 3, 4, 6 and 8 s;
  - **A.4** at most 1 crest fall of 15;
  - **A.5** no more falls within 2 s than A1.
- **Read beside the gate:**
  - A4 without the yaw hand: does the banked board keep its heading?
  - A5's steps: does the height follow the height asked?
  - The water's moment by bank and speed: extend D2's table.
  - The hand's moment on each arm (p50 and p25–p75): what gate B's rider must make.
- **Stop rule §8.3** applies: an arm with 3 more falls within 2 s than its control stops at the first seed pair that shows it.

## Scope

**May:**
- Write and run probe code, jobs and readers under `docs/research/stability/line-design/`.
- Build bundles from this worktree's committed state, as `tools/build.sh` does.
- Run node benches only.

**May not:**
- Change anything under `src/` or `scripts/`.
- Use a browser, start a server, or touch port 5193.
- Add an arm. That needs Vicente's word (§8.5).
- Change a pass line after its rows are read.

**The machine:** Vicente may play on 5193 at any time.
- Run every bench process under `nice -n 15`, with at most four at once (one per seed).
- Keep scratch output under `<scratch>/39t/` (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/39t/`).
- Commit the summaries, not raw logs.

## The hand-back

- **The README section** "Phase 2, gate A: the board with test hands", signed "Claude (Opus 5.5), gate A's builder", with the UTC time from `date -u`. In order:
  1. **The verdict:** pass or fail, and on which loop.
  2. **The controls:** both addresses' ride tables beside phase 16's.
  3. **The arms' ride table:** standing and on-the-face counts, p50 ground speed, p50 distance ahead of the crest at 1, 2, 3, 4, 6 and 8 s, and the bank's target against the bank reached.
  4. **Falls:** within 2 s, within 4 s and by 8 s, with where each fell (crest falls by §1's definition).
  5. **The gate's lines,** each met or missed, with the number.
  6. **The reads beside the gate.**
  7. **Stability and agility side by side.**
     - Falls per arm.
     - Turn speed is not measured in gate A, which has no turns; say so.
  8. **Wall time and bench processes used.**
- **The commit:** stage only files under `docs/research/stability/line-design/`. Never `git add -A`, and never `node_modules`. End the message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Push** with `git push origin "HEAD:refs/heads/claude/line-design"`, then check it with `git ls-remote`.
- **The final report:** under 250 words, giving the commit, the verdict, the controls, the gate's lines with their numbers, and A4's heading.

## Rules

- **Privacy:**
  - No local paths in committed text: write `<scratch>`.
  - No emails.
  - Grep the staged text for `/Users/|@gmail|@1global|@1Global` before each commit.
- **Git:** never stash, reset or switch branches. Never write inside `.claude/worktrees/`.
- **Commands:**
  - Run `date -u` before writing any time.
  - Run Python with `-I`.
  - In zsh, quote globs and write `"${T}:path"`.
- **Long runs:** run anything over about 2 minutes in the background, and wait for it without polling in a tight loop.
