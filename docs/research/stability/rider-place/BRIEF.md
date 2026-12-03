# 3.8y brief: where the game's surfer stands along the board in a deep turn, measured against the lab's band

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 16:58 UTC. Written under rule 8 and his "continue with
all the work for movement" (relayed, about 11:53 UTC).*

*Builder: Opus at high effort, because this is a measurement with open causes.*

*Branch `claude/rider-place`, from `claude/rail-pull` `08f86a45` (3.8x, with its lab and my review §12). This is a measurement
round: any change is to probes only, and nothing in the game changes.*

## Why

### 3.8x's lab

3.8x's lab (`docs/research/stability/rail-pull/`, README and my review §12; amendment D) towed the board alone with a point rider,
and held the rail.

| Rider's place | 6 m/s, 40–45° rail |
| --- | --- |
| −0.30 m (the registered place) | lost |
| −0.15 m | holds, with a real cutback's pull (G 0.97–1.09, a 39–48° lean) |
| 0.00 m | lost again |

- Lost cells go by the board spinning its nose in and digging its rail, while the pull is near real. The planing pressure's
  into-turn yaw moment, +57 to +61 N·m, outruns the fins and the friction.
- At 5 m/s on 40–45°, no place tried holds.
- On a deep rail the pull sags to G 0.40–0.65 about 0.5 s after the rail is set.

### The questions the lab leaves open

- The water-physics advisor (consult log `49071a59`) read G at 0.28–0.53 at the bench's falls after a turn. The pull's sag in the lab
  is about that size.
- His complaints: "back straight instead of leaning inside to cut the wave"; "the agility turn still an issue".
- **Never measured: where the game's own surfer stands along the board in a deep turn**, on the lab's axis.
  - 3.8i measured his load point at the release of the 2 s turn: 4 cm ahead of the stance's middle.
  - 3.8l read the pitch by source.
  - 3.8i's E-centre found that his trim moves the load point only about 6 cm at most (TRIM_PRESSURE × half the feet's span).

## The question

1. **Where does the game's surfer's load sit along the board,** on 3.8x's lab axis, during deep Compress turns and at the falls after a
   turn?
   - Use the feet's centre of pressure, the body's mass projected on the deck, or the lab's own definition, whichever matches the lab's
     point rider. Say which, and prove the mapping on one frame.
   - Read also the board's pitch and the planing pressure's centre, and how far the load sits from the pressure's centre.
   - The rides:
     - b1, Big seeds 1–3: A0 and P from 3.8u and 3.8v;
     - m8, his way: A0, and U3 = P;
     - one or two of 3.8x's rider places, as a check that the mapping agrees.
   - Reruns are allowed with read-outs added to the probe only. Prove that a rerun equals the saved rows on every saved field.
2. **The band at finer steps,** in 3.8x's lab:
   - the rider's place from −0.35 to +0.05 m in 0.05 m steps;
   - 5, 6 and 7 m/s, at 30°, 40° and 45° of rail;
   - the off arm, and `railWet=on` if time allows.
   - Report how wide the band is, and how it moves with speed and rail.
3. **Does the game's surfer sit inside the band or outside it,** in the deep turns that turn least and on the rides that fall after a
   turn? Is that different from the turns that hold?
4. **If he sits outside it,** name what in the game sets his place: the stance's feet, the Compress posture, or the trim's range. Name one
   or two designs for a later round. Do not build them.
5. **The pull's sag:** read G's course after a deep rail is set on the bench's Compress turns, and compare it with the lab's.

## Lines

Register the mapping, the band's definition (for example "held, with G ≥ 0.9 at 40° and 45°") and the in-or-out rule in
REGISTRATION.md. Push it before you read the rows they judge.

## Rules

- **Processes:** at most 4 game or lab processes, and the machine-wide count at or below 8. Check before each launch. If he plays, I
  pause yours. Do not start or stop any dev server.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38y/`.
  Read other rounds' scratch folders only.
- **zsh:** pass every environment setting as its own word. 3.8x lost two runs when two settings went in as one word.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/rider-place"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.
- **Defaults.** Nothing in the game changes.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the edits How the Surfer Moves needs;
- what is his to decide.

Then reply with:
- the mapping;
- the band's table;
- where the game's surfer sits, in and out;
- what sets his place;
- the pull's sag on the bench;
- the commit hashes;
- anything you could not do.
