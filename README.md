# Breakline: test rides on a second computer

This branch is not the game. It holds the test rides for one night and a small program that rides them here and sends the results back. The rides run without the game's window, and at a low priority, so the computer stays usable.

## Start

Open a terminal in the game's folder on this computer, then:

```
git fetch origin claude/night-rides
git worktree add --detach ../breakline-night FETCH_HEAD
node ../breakline-night/night.mjs
```

The last line keeps running. Leave the terminal open, the computer plugged in and the lid open. It prints one line for every ride set it starts, finishes and sends. The first results come after about 15 to 30 minutes.

If the second line says that the folder already exists, leave it out and run only the last one.

It needs git and node 20 or newer (`node --version`), and the right to push to this repository. Nothing has to be installed.

## Stop

Ctrl+C. Finished sets are already sent, and the unfinished ones are sent as far as they are. It stops by itself at nine in the morning. For fewer rides at once or another end: `node ../breakline-night/night.mjs 3 08:30` (three at once, until half past eight).

## What it does

- Every two minutes it fetches this branch. New rides can be added to `jobs.json` during the night, and it starts them by itself.
- It starts only the ride programs in `bundles/`, with the settings in `jobs.json`.
- It pushes each result to `claude/night-results`, and touches no other branch and no other folder.
- The first set, `control`, has been ridden on the first computer too. If its result is not the same to the letter, the program says so, and the rides of both computers are then not mixed.

## Clean up

```
git worktree remove --force ../breakline-night
```

## For an assistant on this computer

If the owner asks you to start this: run the three lines above in a terminal that stays open, check after a minute that it says `started`, and change nothing in the files. Report what it prints if it says `FAILED` or `sending failed`.
