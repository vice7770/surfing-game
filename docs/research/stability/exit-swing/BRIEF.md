# 3.8w brief: the swing back after a faster turn — logic or physics?

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 15:49 UTC. Written under rule 8 and his "continue with all
the work for movement" (relayed, about 11:53 UTC).*

*Builder: Opus at high effort, because this is a diagnosis with open causes.*

*Branch `claude/exit-swing`, from `claude/quick-lean` `1c0c0691` (3.8v with my review). This is a read round: no new switch,
and nothing in the game changes.*

## Why

### Every faster turn so far has failed the same way, after the release

- **3.6u's B and 3.6w:** the faster deep turn leans about 40–48° after the release and goes over.
- **3.8d's M:** the lean in metres turns further, then falls after the release. Those falls are decided by the board's state at the
  release, with a moment of 70 N·m or more and a roll of 25° or more.
- **3.8m's grip:** more turn, and extra lean after the release, past the ask.
- **3.8u's U2:** on left turns, a lean of 36–52° after the release.
- **3.8v:**
  - U3's 7 sooner falls on his way on Medium waves start after the release, by the registered rule.
  - The body is not ahead of its pull during the steer.
  - By the release the board has turned 2–7° further, with the same lean.
  - After the release it swings back harder: the force line at tS 2.5 is −18° to −34°, against −12° to −21°.
  - The falls come 1.5–3.0 s later, at 2.2–5.6 m/s.

### What earlier rounds found about the release

- **3.6p** (`claude/after-steer`) found that the release state is set by the swing during the steer, and that a slower or faster
  return of the lean asked is not a lever.
- **3.8i** (`claude/long-exit`, E-pace2 and E-pace4) found that a faster return cuts the run-on and saves no fall.
- **3.8o** asked the same kind of question of the reverse turn: is it logic or physics? It found logic: the lean's pace treats a
  reversal as a release. That answer led to 3.8r's win.

### The question no round has asked

When a faster turn's board swings back after the release, what moves it? It could be the rider's own actuation, or it could be the
water and the hull. Is it logic or physics?

## The question

On the rides where a faster entry falls after the release, and on the same rides at the base, read three things from the release
to the fall:
1. the board's yaw and roll by source, from the probe's ledgers;
2. the rider's commands;
3. the state at the release.

Then answer:

1. **What drives the harder swing back after the release?** Take the ledger terms in turn (`yRails`, `yFins`, `yPress`, `yRider`,
   `yAm`, `yFr`; `rRails`, `rFins`, `rPress`, `rRider`, `rBuoy`), and the rider's commands (the lean asked and its cap, the
   ankle, the hips' twist).
   - Is the swing the water's answer to the board's state at the release (physics)?
   - Or is it the rider's own actuation as he comes up (logic)?
   - Give the terms' shares, signs and timing against the fall.
2. **Does the state at the release predict it?** Use 3.8d's rule (moment ≥ 70 N·m and roll ≥ 25°) or a better single rule, on
   these rides. Give the hits and the misses.
3. **The dry legs' flip.** `big:s3:w6:compress:left` falls under A0 and lasts under P, but lasts under Ad and falls under Pd. In
   the same ledger terms, what differs between the four?
4. **If it is logic,** name the decision in the code that makes it: the function and line, as 3.8o did. Name one or two designs
   that would change it for a later round. Do not build them here.
5. **If it is physics,** say which term, and what the water-physics advisor should be asked. Do not ask it yourself.

## The rows to read (saved; no new runs unless a field is missing)

- **3.8u** (`<scratch>/38u/runs/`): b1 and m8, A0 and U3, braced.
- **3.8v** (`<scratch>/38v/runs/`): b1, Ad and Pd, dry; the held-out `h/b1`, A0 and P; m8, Ad and Pd.
- **Others, if their rows still exist** (their READMEs name them), as a check that the mechanism is the same:
  - 3.8d's M (`claude/lean-metres`);
  - 3.8m's A1 (`claude/rail-wet`);
  - 3.6u's B (`claude/calm-turn`).
- **The ledger's signs and meaning** are defined in `docs/research/stability/board-fit/README.md` (3.6e; on several worktrees,
  for example `.claude/worktrees/after-steer/`) and in the probe's source. Check the signs on one ride before reading many.
- **If a field you need is not in the saved rows,** rerun at most 3 rides per arm with a read-out added to the probe only. That
  change is in the probe, not the game. Prove the rerun equals the saved rows on every saved field.

## Rules

- **Register before you read.** Write the classes, the windows (for example REL to REL + 1.0 s, and REL to the fall) and the
  logic-or-physics decision rule in REGISTRATION.md. Push it before you read any row's ledger for this purpose.
- **Processes:** at most 2 game processes, and the machine-wide count stays at or below 8. If he plays, I pause yours. Do not start
  or stop any dev server.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38w/`.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/exit-swing"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the edits How the Surfer Moves needs;
- what is his to decide.

Then reply with the answer to each question, the commit hashes, and anything you could not do.
