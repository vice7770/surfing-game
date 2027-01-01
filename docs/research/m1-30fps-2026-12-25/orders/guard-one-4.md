# Fourth part, two lines: the pace by the reading of now alone, and the wait for the timed pictures goes on

For the builder of `claude/guard-one`, on 0bf9cc461. Effort xhigh, the rule for every agent here. 1 January 2027, 13:48 UTC.
Your third part is right: the same bits as my own version in 2,712,171 random callbacks inside, and as 1d22423e9 in 6.3 million outside. Codex read it ([the reading](../review-guard-one-3-astra.md)) and asks for two corrections. I tried both on my model of the page, and both are small.

## 1. The pace after a change of screen (your own first finding)

- Now: `whole` comes from `shortest`, so after a move from 120 or 240 to 58 the reading of now doesn't count.
- The rule: the whole number of the screen's pictures comes from the **reading of now**, and it counts where it is **two or more** (within `WHOLE`). Else the shortest and its own whole number, as now. My form, not a must:

```ts
const whole = Math.round(interval / screen), pace = Math.max(interval, whole >= 2 && Math.abs(interval / screen - whole) <= WHOLE ? whole * screen : Math.round(interval / this.shortest) * this.shortest);
```

**Why two or more:** a card that is behind stretches the calls until each of them draws a picture; then a reading gives one, and that is no pace. Two calls to a picture say that the calls come by the screen. That is why "any whole number" failed six of your tests. I expect this one to fail none but those that say `whole` comes from `shortest`; look at each.

On 900 rides of my model (from every one of fifteen screens, 58 to 240 a second, to every one, cards of 10, 24, 33 and 45 ms) the picture of an idle card is whole in all 225; before, it went to half in 4 of them (from 90, 119.88, 120 and 240 to 58). Uneven calls: whole again in all 28 cases, as before.
Codex also names 58 to 144 with a card of 33 ms, where 28.8 pictures a second stay unseen. Today's game gives 28.8 there too, as on every screen of 144. That stays.

## 2. The wait for the next timed pictures

I said that the difference after leaving 30 is chance. It is not. On 3,000 pairs Codex's spell cut the picture 110 times with the branch and 58 with 1d22423e9 (mine, 1,000 each: 35 and 25). Runs are timed only until the calm waits are known, a good second after a change. `played` and `askAt` rest while it stands aside, so on a fresh page the first run always comes 0.78 s
after the change, inside that second; in 1d22423e9 it comes at any moment of 1.5 s, and often too late to matter.

- The rule: while it stands aside, the wait for the next run goes on by the callbacks' own time, and begins anew when it is over, as if it were playing. Nothing is timed meanwhile. My form, in `count`, after the check for a row that broke:

```ts
const wait = this.askAt - this.played - (wallMs - row.asked) / 1000;
this.askAt = this.played + (wait > 0 ? wait : PICTURE_GUARD.askEvery);
```

With it 997 of 1,000 decisions are those of 1d22423e9, and the cuts 24 against 25.

## Words

- The paper and the title of one test say "however they fall". Codex: fifteen gaps of 30 ms and then fifteen of 36.7 are thirty a second too, and 2 s a minute are charged. Say it as it is: the short ones pay as long as half an interval holds what they saved.
- "a card that becomes twice as slow in the middle of a sea has 5 to 16 such seconds, **once**": it has them each time that the load comes back after the picture has grown again. Please correct that, too.
- "What stays" about 58 and 59 goes out of the paper, for it is cured. What the paper says of the clock that has rested changes: the wait for the next timed picture goes on.

## Tests first

- A page moved from 120, and one from 240, to 58 with an idle card: whole, in the page's loop; also with a resize at the very moment of the move (`reset`, while the cap still reads the old screen).
- A reading that gives one picture (34.5 ms on a screen that was 120, or 60) does not become the pace.
- The wait: a guard that has stood aside for some seconds and is then set to 60 times its first run when one that never stood aside would (the same start, `held: false`), for a dozen lengths of the stay; to within a callback or two.
- What is the same as 1d22423e9 before it has stood aside stays so.

The four test files, all of `src/game`, `tsc -b --force`; each new piece undone once. Your table of the six moments must not get worse (one of my 78 moments has 3 slow seconds where it had 2, by another phase). One commit with the trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, nothing pushed.
Stop and say so if something here is wrong. Report in under 250 words.
