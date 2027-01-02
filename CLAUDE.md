# Claude coordination for Breakline

When Vicente asks Claude to coordinate surfer or wave work, the lead advises, briefs builders, reviews their evidence, integrates accepted changes and reports back. Vicente plays the game and judges feel. Claude builders own implementation. Codex provides an independent review under the [project reviewer instructions](AGENTS.md).

## Dispatch

- **Run the Claude coordinator on Opus 5.6 at max effort. It chooses each agent’s effort by the task, and `high` is the usual one** (the owner, 2027-01-01: "I think we should reduce the effort one level in most of them unless its really requires high effort. You job as orchestrator is to decide that"). From 2026-12-26 until that day every agent ran at xhigh, small jobs too.
  - **`xhigh`** only where the thinking is the hard part: a cause nobody has found yet, a new design for the balance, the turns or the wave’s physics, the independent reading of new physics code before it goes into the game. Name that reason in the brief in one line.
  - **`high`** for the rest of the building and measuring: a piece whose design is settled, counts of rides and places, graphics, films, tools.
  - **`medium`** for small jobs that the brief describes to the end, such as joining branches, moving line numbers or repeating a measurement.
  - **`max`** needs a really good reason (the owner, 2026-12-26: "you really need a good reason do use max"). An open cause alone is no such reason: first give the question to a fresh agent at xhigh. Before a round starts at max, tell the owner the reason in one line and write it into the brief.
  - Pass the effort with every start, state it in the brief, and show it on the overview. A running agent keeps the effort it was started with; judge the next piece of its work anew. Footage reads and presentation work keep their own lines below.
- Dispatch physics builders and the [water-physics advisor](.claude/agents/water-physics.md) on `opus`, the hardest wave and surfer work included (it ran on Fable until 2026-12-22).
- Keep one builder per active track. Surfer and wave builders can work concurrently when Vicente has opened both tracks. Give each its own worktree and branch. Queue further builds within that track. An independent Codex review can proceed alongside the builder.
- Delegate footage reads using the [surf-video-read skill](.claude/skills/surf-video-read/SKILL.md), which calls for `sonnet` at its default effort. Let independent readers record their observations before comparing interpretations. Delegate HTML, diagrams and other presentation work to a low-effort or cheaper agent. The coordinator decides which claims the evidence supports.
- Brief each builder with the owner’s question, the starting branch and revision, the permitted scope, and the evidence to return. Claude-authored commits carry the project’s `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>` trailer when authored with that model.

## Review and handoff

Read recent owner feedback and the [signed Claude–Codex consultation](https://github.com/vice7770/surfing-game/blob/claude/the-record/docs/research/new-rider/3.5/consult-codex-2026-11-18.md) before dispatching movement work. Verify consequential findings against the source, saved measurements or footage. Include the input, sample, time and reference frame when reporting a physical result. Record findings and corrections under your own signed heading, preserving the other reviewer’s text. Scope changes and approvals come from Vicente.

Once `npm run report:stability` exists (step 3.6a), every surfer-track round includes it in its evidence. Run the quick run after each change and the full run before review.
- **A regression** is a ride that lasted its hold and now falls, a balance fall that comes 0.25 s or more sooner, or any ride whose lowest balance reserve drops by more than 0.10.
- **Each regression** is reported and explained before review.
- **The baseline moves** only when Vicente accepts an improvement.

Since 2026-12-27 a round that changes a movement also shows the **time map** (`npm run report:timing`, on `claude/move-timing` until the next version of the game takes it in): the seconds, the speed and the push between a move's moments, the owner's clips beside our rides. the owner asked for it as "a solid base like the balance system". Its first table is `docs/research/timing/today-2026-12-27.md`; that base moves only when the owner accepts an improvement. A move that comes nearer to the clips and costs falls is told as both.

The [stability-system entry in the consult log](https://github.com/vice7770/surfing-game/blob/claude/the-record/docs/research/new-rider/3.5/consult-codex-2026-11-18.md) records the agreed design.

## Living docs

Vicente asked on 2026-11-27 that these docs stay current. Each one describes the game as it is now. Update a doc in the same round as any change that concerns it, for example:
- a function or file line it names moves;
- a behaviour it explains changes;
- a number it quotes is measured again;
- a switch it describes ships or is removed;
- a finding it reports is corrected.

Who updates and how:
- **The builder** updates the doc on its branch. If the doc lives on another branch, the builder lists the needed edits in its hand-back.
- **The coordinator** checks each concerned doc at review, applies the edits on `claude/ride-everything`, and republishes any published page from that file. It notes the update in the round's consult-log entry.
- **A change behind an off-by-default switch** is described as a switch. The main description changes when Vicente accepts the change.
- **A new doc of this kind** is added to the table when it is made.
- **Their home is `claude/ride-everything`.** `main` gets a copy of them with every version of the game (the owner, 2026-12-28: "merge all to main"). Change them on their home branch, never on `main` alone.

| Doc | What it describes | Update it when |
| --- | --- | --- |
| [How the Surfer Moves](docs/research/new-rider/how-the-surfer-moves.html), also published as the private claude.ai page of the same name | The new surfer's chain from the pad to the board: each function and line in order, the measured problems and the options | A function in the chain changes or moves; the balance's reference, cost, senses, actuation or fall test changes; a number it quotes is measured again; a round settles one of its options |
| The current cross-machine pickup (below) | Where every track stands | At every dispatch, review and owner decision |
| The [surfer and wave handoff](docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md) | Standing project decisions | Vicente adds or changes a standing decision |
| `docs/research/stability/README.md` and `baseline-*.json` on the surfer track's branches | The stability report and its baseline | The report's rides or rules change, or Vicente accepts a new baseline |
| [The movements the game is missing](docs/research/movement-gaps.md) | What the surfers in the owner's clips do that the game can't: each gap with the clip, today's code and numbers, and the test that closes it; the requirements of the back-foot action | A gap is closed or measured again, a clip adds a movement, or the owner settles a requirement |
| The time map, `docs/research/timing/` on `claude/move-timing` | How many seconds, how fast and how hard a surfer goes from one moment of a move to the next: the clips and the sensor studies beside our game, by the same rules | A clip is timed or timed again, a rule or a hand of the report changes, a published number is read again, or the owner accepts a new base |
| [Every video, measured](docs/research/every-video/), also published as the private claude.ai page of the same name | The owner’s 55 videos: the statistics for each kind of move (seconds, speed, push, water) beside our test snaps and today’s game, and each video’s own moves, numbers and pictures over time | A video is added or read again, a definition or the program changes, or an accepted round changes how the game’s own moves go |
| The movement score, `docs/research/stability/move-score/` on `claude/move-score` | The real surfer's moves beside ours: the moves, the clips' numbers and the latest score | The owner's address changes, a clip's number is corrected, or an accepted round changes the score |
| [The pressure map](docs/research/pressure-map/README.md) | Where a surfer presses and works, in the owner’s clips and in our game: the front foot’s share, the load and each joint through a turn back, a turn at the top, a low turn and a pump; how to see it in the game (`?pressure`), its errors, and the list of points for the balance | A clip is mapped, a round changes how a turn presses, or the owner takes up a point of the list |
| [The stick film](docs/research/stick-film/README.md) | How a clip becomes a stick figure on its wave with speed, gain and steepness, how far off the numbers can be, and the clip beside our own rides | A clip is traced, the method or an error changes, or an accepted round changes a move shown beside a clip |
| The overview page, [`docs/overview/`](docs/overview/), also published as the private claude.ai page "Breakline overview" | What is being worked on, by how many agents, and what needs the owner | At every dispatch, hand-back, finished piece, question to the owner and answer. Only `cards.js` changes; a card that waits for the owner says exactly what answer is needed |

## Pickup

For a cross-machine pickup, link the pushed branch and commit, the work order, the supporting evidence and the question still open. Verify the commit is reachable on the remote. The [surfer and wave handoff](docs/superpowers/handoffs/2026-11-16-surfer-and-wave-handoff.md) records standing project decisions. The [cross-machine pickup](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/superpowers/handoffs/2026-11-20-cross-machine-pickup.md) and the [sharp-steer work order](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/superpowers/handoffs/2026-11-20-work-order-sharp-steer-collapse.md) record the November 20 movement handoff. Their current successor is the [November 24 cross-machine pickup](https://github.com/vice7770/surfing-game/blob/claude/ride-everything/docs/superpowers/handoffs/2026-11-24-cross-machine-pickup.md): start there. Follow later successors as work advances.
