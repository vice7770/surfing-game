# Reviews of the style

The owner's word, 28 December 2026: "use codex also to bounce style reviews".

Two assistants with different eyes look at every round before the owner does. The style keeper draws; Codex looks at the result without having drawn it.

## How a round goes

1. **The keeper finishes the pictures,** looks at each one at full size and mends it.
2. **Codex looks.** It gets the pictures and the owner's words, and the question is always the same one ([question.md](question.md)). It doesn't get the keeper's opinion, so that its own stays free.

   ```bash
   node docs/style/reviews/ask-codex.mjs docs/style/reviews/<date>-round-<n>-codex.md <picture> <picture> …
   ```

3. **Its answer is kept word for word.** Nobody edits it.
4. **The keeper answers every point** in `<date>-round-<n>-keeper.md` with one of three words: *taken* (and what changed), *not taken* (and why), or *for the owner* (a matter of taste that only the owner can settle).
5. **Codex looks once more** at the mended pictures, with `--earlier=<file with both>`. Two looks for a round are enough.
6. **The owner sees** the pictures, what both agree on, and the one thing they don't agree on.

## What a review may do

- It may advise and warn. It can't approve, and it can't settle a matter of taste: only the owner can.
- What can be checked (a contrast, a size, a misspelled word) is checked before it is taken.
- Codex runs with reading rights only and changes no file.
- The pictures go to OpenAI under the owner's own sign-in. So they show the game and nothing private.
