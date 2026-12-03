# 3.8z brief: weight forward in a carve

*The coordinator (Claude Opus 5.5), surfer track, 2026-12-03, about 17:41 UTC. Written under rule 8 and his "continue with
all the work for movement" (relayed, about 11:53 UTC).*

*Builder: Opus at high effort, because this is an implementation with open causes.*

*Branch `claude/carve-forward`, from `claude/rider-place` `472bfeeb` (3.8y with my review §13). That branch carries 3.8x's lab, 3.8y's
probes, the `?entryPace` and `?reverseDip` switches, and 3.8v's bench tools.*

## Why

- **His complaints:**
  - "the surfer still keeps his back straight instead of leaning inside to cut the wave";
  - "the agility turn still an issue";
  - his recording: a long Compress turn on a near-flat board, with no inward lean.
- **3.8x** (`claude/rail-pull`, my review §12): on the board alone, a 40–45° rail at 6 m/s holds a real cutback only with the
  rider's weight in a narrow band along the board.
  - At G 0.97–1.09 it supports a 39–48° lean, which matches Shormann & in het Panhuis 2020's 48° at 5.7 m/s.
  - Behind the band the board spins its nose in, or digs its rail, and the pull sags about 0.5 s after the rail is set.
- **3.8y** (`claude/rider-place`, my review §13): in every deep turn the game's surfer stands about 0.21–0.25 m behind the board's
  middle. That is over his feet's middle (`stanceFeet`, −0.274 m), with the trim at 0.
  - The band moves forward with speed: about −0.20 to 0.00 m at 5–6 m/s, about −0.15 to +0.05 m at 7 m/s, about 0 to +0.05 m at
    8–10 m/s (descriptive). At his Compress height it sits about 5 cm further forward.
  - Full forward trim (`TRIM_PRESSURE` 0.2, `AttachedRider.ts:329`) reaches only about 6 cm.
  - At 2–5 m/s on 40–60°, the slow-end roll-over, no place holds. That is the physical slow end.
- **What has not been tried:** no earlier round moved his weight forward during a carve.
  - 3.8i's E-centre centred it at the release of a 2 s turn. The trims there ran backward and changed nothing.
  - The September `rail-change-study.md` used "weight forward" only to keep speed on the old rider.
  - Say how this differs.

## The question

While the board is on a deep rail in a turn, does moving the rider's weight forward toward the band do three things:
- hold the carve;
- lean him in further;
- turn further without more falls, and without slowing the board more?

Report both goals.

## Scope: one switch, `?carveTrim=...`

The switch is off by default, pinned off online, and carried by `stability-ride`. It has at most four values, registered before any row.

- **`f10`:** while the rail toward the steer is past about 25° and the stick is held, move the pitch ankle's pressure target 0.10 m
  forward.
  - It eases in over about 0.2 s.
  - It eases back to today's as the rail comes off or the stick is released.
  - In Compress only, gated as `?reverseDip=sink-pace-compress` is.
- **`f15`:** the same, 0.15 m.
- **`band`:** the target follows the band's centre for the board's speed, from a table registered from 3.8y's `band-off.out`.
  - It stays short of the band's front edge.
  - In Compress only.
- **`f15-all`** (a diagnostic): `f15` in every stance.

**The rules stay:**
- **Rule 2.** The feet's own pressure, between the feet (the front foot is at +0.041 m), and no limit widened. Raising the trim's reach
  for the carve is the design. State it as such.
- **Rule 12.** On the way out his weight comes back to the middle.
- **Rule 13.** The sink is unchanged.
- **Rule 10.** The stick sets the turn.

Whether the shift should act on its own or come from his trim is his call for the ride. The switch tests the automatic form.

## Benches and lines

### Arms

All on his address with the braced legs:
- the base;
- `f10`, `f15`, `band` and `f15-all`;
- also `band` with `&deckHollow=dry`, so that it can sit with the reverse turn later.

### Benches

- b1 and b2 (Canyon Big seeds 1–3);
- m8, his way steered and unsteered;
- the reversal bench (Compress);
- held-out Big seeds 4–5 for any arm that meets rule 9's lines 1–3 on b1;
- the full report for each such arm.

### Rule 9, against braced

1. At most 9 balance falls on the 36 Big Compress turns.
2. Compress H by tS 2.5 ≥ 0, paired, with the run-on counted.
3. No lasting ride lost.
4. No report group worse.

### Also report

- **Rule 5, his call:** on m8, falls 0.25 s or more sooner, with the speed at each.
- **The lean he asked for:** the Compress body's bank at +0.5 and +1.0 s, and at the steer's peak.
- **The rail and the speed through and after the turn:** does the board keep more speed?
- **The pull:** the course of G after the rail passes 27.5°, against today's sag.
- **The place he actually reaches,** with 3.8y's reader.
- **The after-turn roll-over on m8:** how many, when, and at what speed.

### Controls

- The quick report with the switch off equals the braced baseline.
- Each arm equals its base before the rail passes its gate.
- `tsc -b`, the touched suites, and the Canyon byte check.

## Rules

- **Registration.** Write REGISTRATION.md, and push it before any Canyon row.
- **Processes:** at most 6 game processes, and the machine-wide count at or below 8. Check before each launch. If he plays, I pause
  yours. Do not start or stop any dev server.
- **zsh:** pass each environment setting as its own word.
- **Scratch:** `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38z/`.
  Read other rounds' scratch folders only. Reuse earlier rows only where a control proves them equal.
- **Times:** run `date -u` before writing any time, and never write a time ahead of the clock.
- **Git:**
  - End every commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push with `git push origin "HEAD:refs/heads/claude/carve-forward"`, and check it with `git ls-remote`.
  - Stage only your own paths. Never use `git add -A`, and never commit `node_modules`.

## Hand-back

Write a README that marks every claim [M] measured or [I] inferred. Include:
- "For Vicente", in plain short sentences;
- the edits How the Surfer Moves needs;
- what is his to decide.

When an arm meets lines 1–3 on b1, send me one line (SendMessage to "main"), so I can offer it for his ride. Then carry on.
