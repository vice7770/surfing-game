You review code in this repository (Breakline, a surfing game in TypeScript and three.js that runs in a browser; `AGENTS.md` holds the rules for reviewers). The working copy stands on `58ff2bbcf`. Change nothing in it. It is a lean copy without `docs/research`; what you need from there you get with `git show 58ff2bbcf:<path>`. Other programs work on this Mac, so: one process of yours at a time, none longer than three minutes; no browser, no whole test suite, no type check of the whole project. Reading, `npx vitest run <one file> --configLoader runner --no-cache` and small scripts of your own in a temporary folder are fine (`node_modules/.bin/rolldown <file.ts> -o <out.mjs> --format esm --platform node` makes one from the game's own modules).

Effort xhigh, because this code decides in every ride how sharp the picture is and how many steps the sea takes for each picture, on computers and screens that nobody here can try.

The change to read: `git diff ea8279bb3 58ff2bbcf -- src index.html scripts`. Three pieces, on for every player:

1. `src/game/pictureGuard.ts` (`pictureGuard=on`): counts the pictures that come late, lets the sea take one step each for ten pictures, then sets the render scale from the card's own time for a picture; grows again later. An older guard, `src/game/seaGuard.ts`, still works beside it; the smaller scale of the two counts. Pictures can also be left out on purpose (`src/game/pictureHold.ts`), and the player can limit them to 30 a second (`src/game/frameLimit.ts`).
2. `src/game/stepClock.ts`, on with the same word: how many steps of the sea a picture takes.
3. `src/main.ts`: the wiring of both, and a sky whose photo failed to load once is asked for again.

Take what the comments and tests claim as claims, not as facts. The question: **should this go into the game as it is?**

Go through these one by one and say for each what happens, with the lines:

- the tab hidden for a second, a minute, an hour, and shown again; the window moved to another screen in the middle of a ride;
- a pause and going on; the menu between two rides; a new ride of another size of wave or at another place; a wipeout and the start again;
- a room with other players (the sea there must not depend on one player's screen);
- slow motion, and the held picture of the Wave Lab;
- the limit of 30 pictures a second, a limit of 60 on a faster screen, no limit; and a player who changes the limit or the graphics level during a ride;
- screens of 50, 59.94, 60, 75, 120 and 144 Hz, and one whose pace changes by itself; a browser that calls the page only 30 times a second;
- timestamps that jitter by a tenth of a millisecond around the edge, come twice the same, or go back; one stall of two seconds;
- a lost graphics context and its return; timer objects or fences that are never freed; what is asked of the card for the timing, and whether that itself can make a picture late;
- both guards at once: can they work against each other, swing up and down, or keep the picture small for the rest of the ride after one bad moment;
- the sea's clock over ten minutes: does it keep real time with `stepClock.ts`, neither losing nor gaining, also when pictures are left out;
- the sky: a file that is missing for good, a request that is still on its way when the next one begins, a change of the hour meanwhile.

Then whatever else you find that a player would notice: a drop, a picture that stays soft or flickers between two sizes, a sea that runs slow or fast, a canvas that turns blank at a change of size.

The tests that came with it: which would still pass if the thing they guard were broken? Name what is not guarded at all.

For each finding: file and line; the state that brings it about, as concrete as you can (a row of timestamps, an order of calls); what the player sees and for how long; how sure you are and why (shown by a run: name the script and its numbers; or read only); the smallest repair. Order them by how bad they are for a player. Keep "wrong" apart from "not as good as it could be", and leave out matters of style. If one of the points above is fine, say so in half a line with what you looked at. End with one line: into the game as it is, into the game after these repairs, or not yet, and what would change your mind. No praise, no summary of the change. At most 1,000 words.
