# Third part: what late pictures cost is the net of all gaps, against the pace that the screen keeps

For the builder of `claude/guard-one`, on 69fc3c452 (your 433e0f9fd and one commit of mine: `drawScale` is gone, as you proposed). Effort xhigh, the rule for every agent here. 1 January 2027, 13:05 UTC.
Your second part is right: my own version of it gave the same bits in 13.4 million random callbacks, and outside the state 1d22423e9 gave them in 6.6 million. This is one small change in `count()`, its tests and the paper. Nothing else of the rule changes.

## Why

Codex read 69fc3c452 ([the reading](../review-guard-one-2-astra.md)). I repeated its cases on my model of the page.

1. **Gaps just under the limits.** 37.9, 31.8, 31.8, 31.8 ms and again: exactly thirty pictures a second. Each 37.9 counts (over 1.1 intervals), the three 31.8 save nothing (not under 0.95). 1.7 s lost in a minute on my model, and the picture of a card of 10 ms at half its width after 30 s. (That is with the pattern from the page's first second. Begun after 20 s of even gaps it falls otherwise on the refreshes, costs 2.9 %, and stays just under the 3 % of the sea's guard: take the first for the test that must fail.)
2. **The other way round.** 30, 36, 36, 40 ms and again are 28.2 a second, and a third of what is missing is counted. A page moved from a screen of 240 to one of 165 with a card of 45 ms: it goes to 72 %, then nearly every gap is 36.4 ms, 27 pictures a second, and nothing more is lost for the rest of the minute.

## The rule

- `over` = the gap less the **pace**. The pace is the interval, or the whole number of the screen's pictures in it where that is longer: `whole = Math.round(interval / shortest)`, pace = `Math.max(interval, whole * time)`.
- `time` is the screen's time **as it reads now** (the sample's `screen`) as long as that still gives the same whole number within `WHOLE` (0.08); else `shortest`. (Amended 13:07 UTC; see below.)
- Unless `over` is above 0 and the page's own work for the picture before took 0.95 of the interval (as now): `lost` grows by what `over` has more than `spare`, and `spare` becomes `spare - over`, between 0 and half an interval.
- `late` and `short` go out of `PICTURE_GUARD.aside`. Every gap counts, by its sign.

**Why the screen's pace and not the bare interval:** Codex proposed the net alone. On a screen of 58 pictures a second every gap is 34.5 ms; with the bare interval that is 3.4 % lost for good, and the picture of an idle card goes to half its width. On 59 and 118 it is 1.7 %, and the picture never grows again
(`good` of the sea's guard is 0.995). With the screen's own pace all of them stay whole.

**Why the reading of now and not `shortest` alone** (found after the order went out): readings scatter. On screens of 58, 59 and 118 whose calls come unevenly the shortest reading is up to 0.8 % too short, so up to 12 ms a second count as lost for good, and after a heavy spell of 20 s the picture stays at 50 or 52 %
in 8 of the 16 cases in which one guard decides (58, 59, 118, 238 a second; five kinds of calls). With the reading of now it is whole again in all 16, and an idle card is charged 4.2 ms a second at most. A card that is too slow can't hide in it: its calls come whole refreshes late, and those the reading leaves out,
or they give another whole number.

**What it does on real rides:** in 134 stored rides at 30 on this M1 (856,377 pictures) 657.3 s are lost as it is and 656.1 s by the net, in no two seconds more than 4.7 ms apart, and the sea's guard would call the same pictures behind, every one of them.

## What stays as it is

- `shortest`, the shortest reading of the screen's time since the last new settings. Codex found a start where the first reading, out of eight calls, was 2 % too short, so the guard never stood aside. In the page that can't be: the cap has counted from the page's first frame, through the menu and the
  loading card, and reads 61 calls. In the record of a screen of 120 (`frameLimit.fixture.json`) 61 calls read 8.302 to 8.364 ms everywhere, 8 calls as little as 8.10. One sentence for the paper, no code.
- The timed pictures after standing aside. `played` and `askAt` rest while it stands aside, as on a pause, so after a change to 60 the next timed picture comes at another moment than it would have. Codex met a heavy spell of 0.18 s that was cut in the one and not in the other. Over 200 random moments the cut comes
  in 9 with the rule and in 3 without; 6 are expected of each, for only a spell that begins within a tenth of a second of the first timed run is cut. No code. *(Wrong, and put right in [the fourth part](guard-one-4.md): over 3,000 pairs Codex counted 110 cuts with the rule and 58 without.)* But the paper says "Everywhere else it is the guard it was, to the last bit": make that exact (until it has stood aside once; after that it goes on as after a pause).
- All else: the ten seconds, the hand-over, `goOnFrom`, `main.ts`.

## Tests first, each failing before the change

- The gaps of 1. for a minute: next to nothing lost (the first long gap at most); in the page's loop the picture of a card of 10 ms stays whole.
- The gaps of 2.: what is counted is what is missing (8.7 ms in 142), to within 2 % over a minute. In the page's loop a card of 45 ms moved from 240 to 165 comes back to over 29 pictures a second (mine: 29.2 at 61 %).
- Screens of 58, 59, 59.94 and 118 with a card of 10 ms, two minutes in the page's loop: whole, and under 0.2 s lost (the bare interval fails this).
- A steady gap of 35 ms on a screen of 60 counts 1.67 each time.
- A screen of 59 whose calls come unevenly (all off by up to 2 ms by chance, a fixed seed): after 20 s of a card of 55 ms and 120 s of one of 10 the picture is whole again. With `shortest` alone it stays at half.
- A reading that no longer gives the whole number (60 a second before, the calls at 45 now) does not become the pace.
- The tests that held `late` and `short` change with the rule. The page's own work, a pause, another sea, a stall: as now.

## What I check, and what you report

Your table of the six moments (it must not get worse), the four test files, all of `src/game`, `tsc -b --force`; each new piece undone once. Not the whole suite, no browser, no ride. Update "What it tells the sea's guard" in the paper (shorter, if the rule is). One commit with the trailer
`Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`, nothing pushed. Stop and say so if something here is wrong. Keep the report under 300 words.
