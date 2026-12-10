# 3.9p: the leg-driven front pump. The coordinator's brief

Written 2026-12-10, by 00:40 UTC. Starts from `claude/front-pump` 770b174b: the push alone behind `?frontPump=on`, which he rode tonight. Branch: `claude/front-pump-legs`.

## His words (verbatim)

- 2026-12-09, about 19:26 (relayed): "It should be a action, like button pressing X and derives that power from the current stance. Example if in compress the suffer wont be able to generate as much forward pump and the normal stance." He also said: "pump while surfing is a passive event... this is front pumping [...] it is not related to pumping mechanics its a fast move up and down on straight line and can be maped to a button".
- 2026-12-10, 00:06 (relayed), after riding the push alone: "Looks like the the L3 works but the surfer doesnt push the board down like surfer. The surfer just moves his torso back and forth doesnt even push the board down."
- 00:12 (relayed): "one more point for the front pump, it should be driven by legs you have the video but i can provide more info if you need. But right now its completely off. do you need guiding?"
- By 00:40, in the coordinator's session, choosing the next surfer round: "Pump press-down".
- **Still to come:** his answers to four questions. How deep do the knees bend: a small bounce or a deep squat? How fast: about two a second, or faster? What does the board do: the nose goes down, or the whole board sinks? Does it work right after the stand, or only once settled? The coordinator forwards them verbatim. Until then, D and T stay parameters.

## What 3.9o measured (`docs/research/stability/front-pump/REGISTRATION.md` §1–§10)

The bench: Canyon, Big `vb`, his address, his way through the stand, seeds 1–3. Early presses: from tS 1.0, six pumps. Each row is the normal stance on the 15 rides that last their hold.

| Drop (a square step) | Lost | Lowest reserve, change | Net vW at tS 5.0 |
| --- | --- | --- | --- |
| 0.15 m | 8 | −0.42 | −0.83 m/s |
| 0.08 m | 8 | −0.41 | −0.28 m/s |
| 0.05 m | 2 | −0.21 | −0.39 m/s |
| 0, the push alone | 0 | 0 | +0.21 m/s (+0.19 at tS 4.0) |

- Presses from tS 3.0 with a drop of 0.15 m lose none, and the net at tS 5.0 is +0.87 m/s.
- The falls come 1.2–2.2 s after the stand, in the first or second pump. Most begin 0.21–0.46 s into the pump, around the turn from the drop to the extension.
- The square step asks for the whole depth for 0.25 s, then none. The legs' follower (`AttachedRider.ts` near `LEG_FREQUENCY` = 12) goes down at most 6 m/s² (`CROUCH_ACCELERATION`, "so the feet stay loaded") and 1.5 m/s. It extends at most 15 m/s² (`EXTEND_ACCELERATION`) and 2.5 m/s.
- The legs alone (knob `frontPumpPush` 0) reproduce every loss. The push alone (knob `frontPumpDrop` 0) loses none.

## Clip 30 (`claude/video-ref-30` 36d11e73, `docs/research/new-rider/3.5/video-ref-30-perfect-wave-prone-to-turn.md`)

- From 7.9 to 13.0 s, about 7–9 dips in 4.7 s, the arms alternating.
- From 10 to 12 s he pumps rail to rail about every half second, out of the turn at 9–9.5 s.
- The read refused the knees and slow motion. It doesn't place the depth: earlier in the ride a tall-to-deep swing was about 15 points of stature in 0.4 s.

## The question

Make the press move the legs and press the board down where he can see it. The forward drive comes from that press. It must not add falls.

## Part 1: the falls taken apart. No game change; read-only until the coordinator clears the machine.

- **The rides:** tonight's lost rides at 0.05 m and 0.15 m. The rows are in `<scratch>/39o/runs/P` and `<scratch>/39o-fix/runs/F05`; the coordinator names the full paths.
- **What to read:** the pump's phase at the onset of each fall; the legs' acceleration and the feet's load through the extension; the board's pitch and roll; the reserve's path.
- **From the rows first.** A probe run only if the rows don't carry what's needed, and only after the coordinator clears the machine.
- **[I] to test:** the square step's snap back up, at the 15 m/s² limit, loads the feet at up to about 2.5 g and tips him.
- **The same bench with a smooth profile:** a raised cosine at the same depth and period.

## Part 2: the leg-driven press

It sits behind a new value, `?frontPump=legs`. `on` stays the push alone, for comparison. The new value is pinned off online, and the Controls row shows with either value.

- **The legs** follow a smooth down-up profile: depth D × the stance's share (the room left above the tuck), over period T.
  - D and T come from his answers.
  - **The bound check:** at T = 0.5 s, a raised cosine needs about 79·D m/s² at its turning points. Within the 6 m/s² limit it reaches about 7–8 cm.
  - If his answers need more, for example a deep squat at two a second, STOP and report. Widening a leg bound or adding a motor is his call.
- **The drive comes from the press.** The forward push acts while the legs extend and press the board, scaled by the press itself: the feet's load above body weight, or the extension's work. It is still faded by speed, and the stance's room still makes Compress weaker.
- **The board's response.** Measure, per pump, the sink (draft) and the nose-down pitch. His answer on the board says which one counts.

## Pass lines

Write them into `REGISTRATION.md` and commit before any row.

- **S1:** with early presses from tS 1.0, at most 1 of the 15 lasted rides is lost in the normal stance, and at most 1 in crouch72. Compress and the tuck lose none. Late presses lose none.
- **Speed:** in the normal stance, the net vW at tS 4.0 and at 5.0 is at least the push alone's medians, +0.19 and +0.21. Compress gives less than normal.
- **The press:** the hips drop at least 0.8 × D × share in each pump. The board's sink and nose-down are reported, with no line until his eye.
- **Controls:** C1–C4. A1: switch on and no presses, rows identical. T1: the step's cost.
- **The stability report:** the quick run after each change, the full run before review. Every regression is listed and explained, by CLAUDE.md's rule.

## Evidence to return

- Per-stance tables beside 3.9o's.
- The falls' anatomy, and the press's size.
- A short film for his eye. It needs his word to start a server, which goes through the coordinator.
- In each hand-back, three plain lines for Vicente first. Mark anything not final.

## Dispatch

Effort: high, because this is an implementation with an open cause, the falls. Model: opus. This is the only builder on the surfer track. 3.9o's builder holds only its closing reports' queue.

**The machine:**
- No game process until the coordinator writes the caps file `<scratch>/39p/caps`, which reads "0 8" until then.
- Read the caps file before every start. The surfer track runs at most 4 game processes, and the machine at most 8.
- He is testing graphics on 5193 now.

**Git:**
- Stage only your own paths. Never `git add -A`. Never commit `node_modules`. Never a bare `git stash`.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Push with `git push origin "HEAD:refs/heads/claude/front-pump-legs"`, then check with `git ls-remote`.

**Files:** committed text carries no local paths or emails; write `<scratch>`. Run Python with `-I`. Never write inside `.claude/worktrees/`.

**Hand-backs:** while your background work runs, send interim reports with SendMessage.
