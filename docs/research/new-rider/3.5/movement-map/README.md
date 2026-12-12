# The movement map (2026-12-10)

Vicente asked "do you have the movement for me to see?" and then "Yes, make the page". This folder holds the answer:

- `moves.json` and `movement-map.md`: nine moves from 29 of his clips, extracted from the clip reads by a Sonnet reader. Every step is linked to its clip moment and tagged M (measured) or I (inferred).
- `page.html`: the page drawn from them, published privately on claude.ai as "How Real Surfers Move – from your clips". The drawings are sketches, not traced from the video; the page holds no video frames.

## Coordinator's check (Claude Opus 5.5), 2026-12-10, about 20:05 UTC

- **Spot-checked against the reads:** pumping (clip 8: about 4 trunk half-cycles in 2.9 s, about 0.6 s each; clip 14: a leg pump at 0.22 s a half-cycle), the bottom turn's low at entry (clip 5), and the pop-up's hands on the rails (clip 28, 1.60–2.27 media s). Each matches its read. The reader's 0.55 s for the trunk pump is the published 0.55–0.60 s.
- **Rendered** headlessly: the header, the move index and the first move's sketches and links display correctly. 104 timestamped clip links.
- **The game column** is How the Surfer Moves at version 76. It does not describe the pop-up's shape, the top turn, the cutback, recovery or the foam wipeout, and the page says so.
- **The reader's own least-sure points** are on the page as "Unsure" lines: the pumping disagreement, the arm lead's timing, clip 29's first foot, the pop-up timing (one clip) and clip 30a's cutback.

## Version 2 (the coordinator, Claude Opus 5.5), 2026-12-10, about 20:13 UTC

- **What it adds:** the Kirra session (clips 1 and 4, which he chose as "the movement target") and clip 31 (the set-up he called "the agility im looking for"). The coordinator's first brief left them out.
  - **A new move 2, "Setting up the wave (low, tall, low, tall)":** from clip 31 alone, with his words at the top.
  - **Kirra's evidence** is added to trim, the bottom turn, the top turn and the snap.
  - **Where these clips disagree with the others, the page says so in "Unsure" lines.** Clip 31's rider is prone at 2.9 s and standing at 3.0 s. Clip 28's pop-up takes 0.44–0.97 s. Clip 31 has no known slow-motion factor. Kirra's rider is almost always low, while clip 31's cycles low and tall.
- **Size:** 10 moves, 31 clips (32 table rows, because clip 30 has two parts), 166 clip links.
- **Only `page.html` changed.** `moves.json` and `movement-map.md` stay at version 1 (29 clips).
- **Corrected:** version 1's clip note said clips 1, 4 and 31 were not read. They were read. The note was fixed in the live page at 20:06, before version 2.
- **Checked against the reads:** clip 31's times (prone at 2.9 s, up at 3.0 s) and Kirra's vertical hit (43.7–46 s) match. The new section renders, no label sits on a figure, and the page holds no paths.

## Version 3 (drafted by a Sonnet agent for the coordinator), 2026-12-11

**Coordinator's check (Claude Opus 5.5), 2026-12-11, about 03:11 UTC:**
- **Every added claim** was checked against the coordinator's reviews of clips 34–40 (the last section of each clip's document). Each matches its review, and no withdrawn figure is used.
- **Corrected on top of the draft:**
  - **Move 1:** clip 35 gives only the pop-up's whole length, not the head's pause, so that step stays "Seen: 1 clip".
  - **Move 8:** the summary said no hand goes overhead. Clip 40 now has one arm up in a swing and in a low pivot. The gap box notes the three new pivots, two of them board-first.
  - **Move 10:** the summary and an "Unsure" line still said only one wipeout was read (clip 19). Clip 40 is a second, and the gap box says the game describes neither.
  - **Move 3's gap box:** the appended sentence now has its lead-in.
  - **The clip 38 sketch:** its torso is now upright, as the review says (25.3–25.533 s). The draft leaned it about 37°.
  - **Pronouns:** the new text says "the rider" instead of "he" or "him", since these riders are not identified.
  - **Labels:** the new step labels now use the page's "… leads" form.
- **Rendered:** both new sketches were drawn and checked by eye; each reads clearly, and its label sits clear of the figure. The HTML parses with no unclosed tags.
- **Links:** 210 clip links, and each new one points at its clip's video.

- **What it adds:** clips 34-40, from a search by Codex and read blind by Sonnet readers. Where the coordinator's review corrected a read, the page uses the review.
  - **The header list:** the feet, overhead-arm, two-arm and head items are extended or replaced. Three new items: lows in a row, legs that bend differently, a trunk that folds on its own.
  - **Move 1 (pop-up):** clip 35's pop-up of about 0.55-0.6 s.
  - **Move 2 (setting up the wave):** one new step, the same rhythm in clips 34, 35, 36, 38 and 40.
  - **Move 3 (trim and drive):** clip 34's held tube crouch, clip 40's held crouch with both hands together, the hip hinge (clips 35 and 36) and the arms as their own channel (clip 35). Two sketches added (move 3 and move 9).
  - **Move 5 (bottom turn):** clip 37's hand in the water.
  - **Move 6 (top turn and re-entry):** clip 39's vertical re-entry, clip 37's arm and board, clip 34's two lip hits, clip 36's air, and the overhead arm going up before the board is vertical.
  - **Move 8 (cutback and roundhouse):** clip 36's pivot in order, clip 40's 180-degree swing and low pivot.
  - **Move 9 (recovering from a wobble):** three saves (clips 37, 38 and 40).
  - **Move 10 (wipeout):** clip 40's forward fold and fall.
  - **"What the clips can't measure":** the leg depth and slow-motion cards name clips 34-40.
- **Size:** 10 moves, 38 clips (39 table rows, because clip 30 has two parts), 210 clip links.
- **Only `page.html` changed.** `moves.json` and `movement-map.md` stay at version 1 (29 clips).

## Version 4 (drafted by a Sonnet agent for the coordinator), 2026-12-11

**Coordinator's check (Claude Opus 5.5), 2026-12-11, about 16:51 UTC:**
- **Every added claim** was checked against the coordinator's review of clip 41 (the last section of its document on `claude/video-ref-41`). Each matches the review. The withdrawn clause is not used, and the arms are "partly" in the game, as the review says.
- **Corrected on top of the draft:**
  - **Move 10:**
    - The summary and an "Unsure" line still said two wipeouts were read. Clip 41's fall after the snap is a third, with its feet still near the board at 17.8 s and off by 18.0 s.
    - The gap box now names it too.
  - **Move 9:** the "Unsure" line saying arms up is a turn sign, not a fall sign, now notes clip 41's arm up inside a fall.
  - **Move 7:** the summary described a snap only with the board near vertical. Clip 41's snap keeps the board near flat while the tail slides round.
  - **The clip table:** row 41 gives only the video's title, as the other rows do. The draft also named the uploader.
- **Rendered:** the tail-slide sketch was drawn and checked by eye. It reads clearly, and its label sits clear of the figure. The HTML parses with no unclosed tags.
- **Links:** 229 clip links. The 19 new ones point at clip 41's video.

- **What it adds:** clip 41, a Short the owner sent on 2026-12-11, read by a Sonnet reader and checked by the coordinator. Where the coordinator's review corrected the read, the page uses the review. Every clip 41 claim is tagged inferred (I): the read measured no angle or depth.
  - **The header list:** the arms item now includes the bottom turn's load and the snap's wind-up and exit. The overhead-arm item says clip 41 has one arm up just before a fall. The lows item adds clip 41.
  - **Move 1 (pop-up):** about 0.7 video seconds from prone to the crouch.
  - **Move 2 (setting up the wave):** at least five deep lows between 2.4 and 8.7 s, each followed by a rise. The count is a lower bound.
  - **Move 3 (trim and drive):** the held deep crouch (at least 1.2 video seconds), the arms apart from the trunk, and a light rear foot.
  - **Move 5 (bottom turn):** four beats at 4.2-4.8 s, and a hand to the board at 8.7 s.
  - **Move 7 (snap and layback):** a snap as a tail slide, with one new sketch.
  - **Move 10 (wipeout):** the fall after the snap, frame by frame.
  - **"What the clips can't measure":** the leg depth and slow-motion cards name clip 41.
  - **The clip table:** row 41 and its note.
- **Size:** 10 moves, 39 clips (40 table rows, because clip 30 has two parts), 229 clip links.
- **Only `page.html` changed.** `moves.json` and `movement-map.md` stay at version 1 (29 clips).

## Version 5 (drafted by a Sonnet agent for the coordinator), 2026-12-12

**Coordinator's check** (Claude Opus 5.5, 2026-12-12, about 01:25 UTC): every added claim matches my review of clip 42 (`claude/video-ref-42` c2d58cae). All five new links use `n9_3SR8bXEg` at the right whole second, and the page parses. My fixes:
- Move 5's "In the game today": the added arms sentence is removed. The box already says the game draws the lead hand down toward the inside rail, and that it is drawing only.
- Move 5's "Not in the game yet": the hand on the board is now its own sentence (clips 41 and 42), so clip 41's other additions read as clip 41's alone.
- Row 41: its poster, "(Dan Scott; Kirra, ocean)", is added. Version 4's brief asked for it and the row lacked it, which my version 4 check missed. Every row from 34 on now names its poster.

- **What it adds:** clip 42, a narrated Short the owner sent on 2026-12-12, read by a Sonnet reader and checked by the coordinator. Where the coordinator's review corrected the read, the page uses the review. Every clip 42 claim is tagged inferred (I): the read measured no angle or depth.
  - **The header list:** the overhead-arm, two-arms and trunk-fold items each add what clip 42 shows.
  - **Move 5 (bottom turn):** the trunk fold with the legs (14.0-14.5 s) and the leading hand at the rail (14.2-14.5 s), two "Unsure" lines (the narrator's lean back, and the rise before the drop), and the "In the game today" and "Not in the game yet" boxes.
  - **Move 7 (snap and layback):** a layback top turn (15.2-15.8 s and 20.9 s), one "Unsure" line (the narrator's front foot) and the "Not in the game yet" box.
  - **"What the clips can't measure":** the leg depth, slow-motion, and touch-and-force cards name clip 42.
  - **The clip table:** row 42 and its note.
  - **No new sketch.**
- **Size:** 10 moves, 40 clips (41 table rows, because clip 30 has two parts), 234 clip links.
- **Only `page.html` changed.** `moves.json` and `movement-map.md` stay at version 1 (29 clips).
