# 3.8q brief: the dip's order and depth (rule 13, second round)

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 03:21 UTC, under rule 8, his rule 13 and his "continue with all
the work dont wait for my feedback". Builder: Opus at high effort (an implementation with open causes). Branch
`claude/dip-order`, from `claude/turn-dip` `d9a46108` (3.8n's code, probe, readers and review).*

## Why

- **His rule 13:** the surfer sinks into each turn on his own. His clip has the board on its rail at the rider's lowest point
  (video read 31).
- **3.8n's answer** (README §0 and §15, reviewed):
  - **The sink (D2)** has the clip's timing, with the low at +0.38–0.48 s. But it slows the turn: Compress −7.0° by tS 2.5. The
    tuck's moment on the board is 16–25 N·m lower at the same lean, under 3.8c's 55–60 N·m step, so the board stays nearly flat
    at the low (rail about 3°).
  - **D3's extra lean** helps standing tall only.
  - **D1, 3.8d's let-go-then-press,** is the one design that helps both goals: 5 Compress falls of 36 against 9, and +2.0°. It
    misses line 3 by one slow ride in the foam, inside the stance change. On his way it also brings falls sooner, three of them
    at a crawl (rule 5).

## The question

Does a dip whose low comes with the board on its rail, or a shallower one, keep the clip's rhythm while it turns at least as
far as braced and falls no more? And can D1's gains be kept without its slow-ride losses?

## Scope: at most three designs, new values of `?turnDip`, registered before any row

- **E1, the sink once the rail is set:** the sink starts when the board's rail toward the turn passes a threshold you justify,
  with a time cap, rather than at the stick's onset. The low then comes on the rail. The return is as D2's.
- **E2, a shallower sink:** half a rung (tall to about 0.15 m, Compress to about 0.375 m), timed as D2. It keeps more of the moment
  that tips the board.
- **E3, D1 with a speed gate:** no dip below a board speed you justify from 3.8n's slow losses (rule 5). It aims at D1's one lost
  ride and its sooner falls at a crawl.
- **The rules stay:**
  - Rule 2: the legs' own motors, no added force or bound.
  - Rule 12: the dip never stands him up above his held stance.
  - Snap and straight rides are untouched, and Crouch is as 3.8n left it.

## Benches and lines

- **Benches, as 3.8n ran them:**
  - b1 and b2, Canyon Big seeds 1–3;
  - m8 with his way steered (`hisway:left|right`) and unsteered;
  - the full report for every arm that meets rule 9's lines 1 and 2 on b1.
  - **The base** is braced (3.8n's braced rows may stand in once your control shows them equal), and 3.8n's D1 and D2 rows are
    the references.
- **Measures:** as 3.8n's, plus the rail and the moment on the board at the dip's low.
- **Rule 9 against braced:**
  1. at most 9 balance falls on the 36 Big Compress turns;
  2. the paired H by tS 2.5, median ≥ 0;
  3. no ride that lasts with braced falls;
  4. no report group worse.
- **Rule 5:** no sooner falls at low speed on his way, steered.

## Controls

- The switch off: the quick report 26 of 26 identical to the braced baseline (`claude/braced-baseline` `d5331fba`).
- The Canyon byte check at the reference.
- `tsc -b` clean, and the touched suites by path.
- D1 and D2 reproduce 3.8n's rows.

## Logistics

- **Worktree:** `.claude/worktrees/dip-order`, with `node_modules` symlinked to the main checkout's.
- **Registration:** write `REGISTRATION.md` and push it before any Canyon row.
- **Processes:**
  - The surfer track keeps to 6 game processes machine-wide, counting yours (`.../scratchpad/38q/`) with 3.8p's (`.../38p/`).
  - Start none while those reach 6, or while 8 or more run machine-wide. The wave track has 2.
  - At most 3 of your own.
- **Git:**
  - Stage only your own paths; never `git add -A`.
  - Push with `git push origin "HEAD:refs/heads/claude/dip-order"` and check it with `git ls-remote`.
  - No pull request, no merge.
  - Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Never edit a script that is running (3.8n's §8 incident).
- **README:** carries a "For Vicente" section in plain, short sentences, and the edits How the Surfer Moves needs.

## Hand-back (at most 40 lines)

- The branch and the head; the registration's time.
- Each design against braced: falls, turn, run-on, the dip's timeline, and the rail and moment at the low.
- Rule 9, and rule 5 on his way.
- The controls.
- What is not done.
