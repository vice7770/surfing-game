# The clip registry — every surf video submitted, by URL

**Purpose: the owner asked for duplicates to be tracked by URL so the queue sorts itself.** This is the one place to
check before any clip is read. **The key is the YouTube ID**, because the same clip arrives with different query
strings (`?feature=share`, `?t=2`), so comparing full URLs misses duplicates that comparing IDs catches.

**Check a new submission in one command, from the repo root:**

```
grep -c "<THE_ID>" docs/research/new-rider/CLIP-REGISTRY.md
```

A non-zero count means it has already been submitted. **Add every new submission here when it is queued, not when it
is read** — the whole point is to catch a duplicate before a round is spent on it.

## Read

| # | ID | URL | document | state |
| --- | --- | --- | --- | --- |
| 1 | `3nfW6OLiyYw` | https://www.youtube.com/watch?v=3nfW6OLiyYw | `3.4/kirra-reference.md`, `3.4/kirra-reference-50-196s.md` | read (two passes) |
| 2 | `JBgWB825c-g` | https://www.youtube.com/watch?v=JBgWB825c-g | `3.4/video-ref-2.md` | read |
| 3 | `GD8vS7_faSo` | https://www.youtube.com/watch?v=GD8vS7_faSo | `3.4/video-ref-3.md` | read |
| 4 | — | — | **no document found** | ⚠️ the series numbering skips 4 in the files on `main`; recorded as a gap rather than invented |
| 5 | `rNDI0GcDDYU` | https://www.youtube.com/watch?v=rNDI0GcDDYU | `3.5/video-ref-5-dave-rasta.md` | read |
| 6 | `sjYBGrL1Q_U` | https://www.youtube.com/watch?v=sjYBGrL1Q_U | `3.5/video-ref-6-mason-ho.md` | read |
| 7 | `oCelSQ2iteU` | https://www.youtube.com/watch?v=oCelSQ2iteU | `3.5/video-ref-7-ripcurl-tube-and-trim.md` | read |
| 8 | `Th2TMrOUx1E` | https://www.youtube.com/watch?v=Th2TMrOUx1E | `3.5/video-ref-8-malibu-montage.md` | read |
| 9 | `qUm3eO2EFBc` | https://www.youtube.com/watch?v=qUm3eO2EFBc | `3.5/video-ref-9-ponta-preta.md` | read |
| 10 | `oRL0q5rDZWc` | https://www.youtube.com/watch?v=oRL0q5rDZWc | `3.5/video-ref-10-mentawai-drone.md` | read |
| 11 | `Ew5j1uqExVA` | https://www.youtube.com/shorts/Ew5j1uqExVA | `3.5/video-ref-11-one-ride-60fps.md` | read |
| 12 | `HhJo76wwkZc` | https://www.youtube.com/shorts/HhJo76wwkZc | `3.5/video-ref-12-maldives-montage.md` | read ⚠️ **headline withdrawn** — see its §CORRECTIONS |
| 13 | `9k-MU6Q5Lhc` | https://www.youtube.com/shorts/9k-MU6Q5Lhc | `3.5/video-ref-13-kandui-one-ride.md` | read — **PR #410, not merged** |
| 14 | `8d_lrXoiRa4` | https://www.youtube.com/shorts/8d_lrXoiRa4 | `3.5/video-ref-14-erin-brooks-last-wave.md` | read — **PR #412, not merged** |
| 15 | `3yxY-F_AEds` | https://www.youtube.com/shorts/3yxY-F_AEds | `3.5/video-ref-15-mikey-february-shortyhead.md` | read — **PR #414, not merged** |
| 16 | `NQ6dkvD2gHU` | https://www.youtube.com/shorts/NQ6dkvD2gHU | `3.5/video-ref-16-mid-length-trim-run.md` | read — **PR #415, not merged** |

## Queue

| # | ID | URL | state |
| --- | --- | --- | --- |
| 17 | `nyABF8GNwrU` | https://www.youtube.com/shorts/nyABF8GNwrU | **read — PR #417, not merged.** Row 17's first reproduced *absolute* foot position; **no foot slid in the whole clip** |
| 18 | `2Z_wZFjKAOU` | https://www.youtube.com/shorts/2Z_wZFjKAOU?t=2 | **read — PR #420, not merged.** ⛔ **No take-off in it** — the `?t=2` marker lands on the first turn. Fastest chaining measured (1.583 s) |
| 19 | `V8SCdpuYnKM` | https://www.youtube.com/shorts/V8SCdpuYnKM | **read — PR #422, not merged.** ⭐ **The first clip in nineteen that ENDS IN A WIPEOUT**, and its mechanism is the owner's own complaint |
| 20 | `G1qplJLdOJM` | https://www.youtube.com/shorts/G1qplJLdOJM | **read — PR #423, not merged.** ⭐ **The first RECOVERY from a lost stance in twenty clips** |
| 21 | `JyuQD2apZHQ` | https://www.youtube.com/shorts/JyuQD2apZHQ | **read — PR #428, not merged.** ⭐ **The second recovery**, and it **refutes** the arms rule clips 19+20 suggested |
| 22 | `YybXum0o4YI` | https://www.youtube.com/shorts/YybXum0o4YI | **read — PR #430, not merged.** ⭐ One unbroken ride, and a **deliberate layback snap recovers FASTER than either involuntary save** |
| 23 | `4cd6S0rD9pE` | https://www.youtube.com/shorts/4cd6S0rD9pE | **read — PR #432, not merged.** ⚠️ **SAME RIDER AND FILM AS CLIP 15, re-uploaded by a second channel (@cisurfboards)** — an ID grep cannot catch that. Three content tests say a **different ride**. **Registry rows should carry rider + film + channel, not just the ID** |
| 24 | `jPOoZnxF3Sw` | https://www.youtube.com/shorts/jPOoZnxF3Sw | **read — PR #433, not merged.** ⭐⭐ **The counterexample clip 19 needed**; rider Kelly Slater (uploader's title only), channel `@danscotttt`, a fifth poster, no overlap with any earlier clip |
| 25 | `wHMEeY29v9I` | https://www.youtube.com/shorts/wHMEeY29v9I | **read — PR #434, not merged.** ⛔ **HEADLINE STRUCK 2026-11-19: no separation is established**, so this is NOT clip 20's control and it kills nothing. The board's identity is unresolved (two boards in play 4.3–5.57 s; the loose board ENTERS lower-left at 7.084–7.267; a leash at 7.3008 with no attachment back to him) and foam makes *hidden* and *gone* identical. **Both halves of clip 19's rule are untested again.** What stands: a folded trunk and low arms through **40 consecutive frames** of heavy broken water. Channel `@hunterjoness` — **a FOURTH clip from one poster** |
| **26** | `uMfa7xmy53o` | https://www.youtube.com/shorts/uMfa7xmy53o | — | ⏳ **BEING READ 2026-11-19** — submitted as `?feature=share` |
| **27** | `OhZwR1dW_RQ` | https://www.youtube.com/shorts/OhZwR1dW_RQ | — | ⏳ **QUEUED 2026-11-19** — `?feature=share`; waits behind 26 (one video at a time) |
| **28** | `g3fe9BRoeaI` | https://www.youtube.com/shorts/g3fe9BRoeaI | — | ⭐⭐ **PRIORITY — the owner bypassed the queue for it.** He says it has **a take-off filmed before the feet are on the board**, a readable **sideways body speed relative to the board**, **filmed from the FRONT**, **long and unbroken with one rider**, and **slow motion** — five of the six things the series has been asking for. Read NEXT, ahead of 27. |
| **29** | `tqEm0RSmz6I` | https://www.youtube.com/shorts/tqEm0RSmz6I | — | **read — PRs #453 (mine) and #452 (Codex), neither merged.** ⛔ **CORRECTED 2026-11-20: the 0.6900 "first foot" is a HAND** — wrist band, long dark sleeve, traced to the shoulder; both hands down across the verified 0.59–0.757 grid. **First bare leg/foot ≈1.2–1.3, staggered feet ≈1.4.** The 0.300 s and 0.667 s pop-up timings built on 0.6900 are **void**, and **0.69 is invalid as a setup target**. ⭐ The two independent reads disagreed and the correction settles it against mine — holding them apart is what caught it. What stands: a genuine loss in which **the board leaves first and the rider never reaches for it**; gaze up and along travel (3rd witness); asymmetric arms inside turns. ⚠️ A **wave pool** (Stab High air contest), so not evidence about ocean waves. |
| 30 | `ctK2roYj0sE` | https://www.youtube.com/shorts/ctK2roYj0sE | **read** (first 15 s) — `claude/video-ref-30`, no PR; reviewed 2026-12-09: the staged pop-up confirmed; turns at about 6.4–7.0 s and 9–10 s |
| 31 | `J3H1-blOIu0` | https://www.youtube.com/shorts/J3H1-blOIu0 | **read** — `3.8/video-ref-31-setup.md` on `claude/video-ref-setup`, no PR; the set-up he called "the agility im looking for" |
| 32 | `0V59PgACN0s` | https://www.youtube.com/watch?v=0V59PgACN0s | **read** — a Durban nose cam, `3.9/clip-search-2026-12-10/video-ref-32-nose-cam-pov.md`; refuses lean speed and leg depth |
| 33 | `bNFUsZJYxFs` | https://www.youtube.com/watch?v=bNFUsZJYxFs | **read** — a North Shore nose cam (the clip search's second list); the wave covers the horizon in every standing turn, so no roll rate |
| **34** | `7_2cuckjs1M` | https://www.youtube.com/watch?v=7_2cuckjs1M | **read 2026-12-11** — `3.9/video-ref-34-high-noon.md` on `claude/video-ref-34` (dcc8e252, reviewed 86f56039), no PR. "High Noon" (Ho & Pringle; Kelly Slater's Surf Ranch, a **wave pool**); windows 05:45.5–05:50.5 and 17:25.3–17:27.8. Turns chained with no tall rest; a held asymmetric tube crouch (rear leg deep, front leg long); slow-motion factor and native frame rate unresolved. Clips 34–40 are Codex's shortlist (`codex/clip-candidates` 9e37f876), queued at Vicente's word; Codex's own observations are withheld from every brief |
| **35** | `0la1gOO-jws` | https://www.youtube.com/watch?v=0la1gOO-jws | **read 2026-12-11** — `3.9/video-ref-35-summer-paradise.md` on `claude/video-ref-35` (d6c0f135, reviewed dcdb2568), no PR. "Summer Paradise" (Noz, the uploader's title; ocean beach break, Sydney); window 01:09.25–01:11.25, whole ride 65.9–73.5 read. True 60 fps grid; arms an independent channel (8 carriages in 5 s); the trunk hinges at the hips while the legs extend (72.2 → 72.6); pop-up about 0.55–0.6 s; leg chain and roll refused; slow-motion factor unverified. |
| **36** | `1t-CGLUCFKk` | https://www.youtube.com/watch?v=1t-CGLUCFKk | **read 2026-12-11** — `3.9/video-ref-36-maui-follow.md` on `claude/video-ref-36` (c05e741b, reviewed 5943bc4e), no PR. "RAW POV: Surfing Follow Cams with Maui Pros!" (Ridge Lenny; a GoPro follow cam shared between riders, Lahaina, Maui; ocean); window 04:20.0–04:21.25, whole ride 257.2–266.6 read. True 60 fps at 1080p (no 1440p); rear three-quarter, rolling, close wide lens. An air (about 0.7 s, an arm overhead, folded landing); a pivot whose parts go in order (board and front leg, trunk, shoulders and head, arms last); two legs at different extensions; leg-depth percentages withdrawn (rear view, close wide lens); roll refused. |
| **37** | `Uv1O5KyWm60` | https://www.youtube.com/watch?v=Uv1O5KyWm60 | **read 2026-12-11** — `3.9/video-ref-37-mason-indonesia.md` on `claude/video-ref-37` (440aabe1, reviewed 2ef1ae6e), no PR. "Mason Ho Slow Motion Water Footage Indonesia" (Ho & Pringle; ocean reef; **slow motion**, factor unknown, 30 pictures a second); window 03:07.0–03:17.8, one continuous shot from the water in front of the rider. A hand dragged on the wave side; the board thrown vertical with the back arm overhead; **a recovery, not a fall** (the reader's fall corrected): the trunk past horizontal, hands down, feet kept on the deck, a deep crouch, then up. No depth or knee figure. |
| **38** | `DvZbM1ptY6M` | https://www.youtube.com/watch?v=DvZbM1ptY6M | **read 2026-12-11** — `3.9/video-ref-38-session.md` on `claude/video-ref-38` (78cb8ae7, reviewed 33b0e6ae), no PR. "Surfing With My Sister Coco Ho" (Ho & Pringle; ocean reef; the rider is not identified); window 00:23.8–00:27.8, one water-level handheld shot, ride 23.8–26.5. 720p ceiling, 30 pictures a second, no slow motion found. A fold from behind (hips high and back) opening to arms wide in about 0.2 s as the board turns broadside; **a recovery from very low**: hips at about deck level (foam hides whether she sits), front leg long, one arm thrown overhead while the other hand reaches to the water, then the legs drive her back to a crouch in about 0.4 s. No depth or knee figure. |
| **39** | `JHr1po6CPMo` | https://www.youtube.com/watch?v=JHr1po6CPMo | **read 2026-12-11** — `3.9/video-ref-39-noz-follow.md` on `claude/video-ref-39` (db69a294, reviewed 4624dd59), no PR. "POV SURFING FOLLOW CAMS | MASSIVE AIRS & TURNS!" (Surfing With Noz; Northern Beaches of Sydney; ocean); not clip 35's film (an older upload, a beach under a green headland). Window 04:59.8–05:01.05, ride about 297.1–307.5. True 60 fps at 1440p; a close follow cam from a surfer behind. A vertical re-entry built in order (the trunk folds, one arm thrown up and back, the board near vertical about 0.65 s later with both feet on the deck, a landing with the arms wide), then a crouch in foam and a 0.3 s rise; the leg chain at 300.80 withdrawn (rear three-quarter view, the rear leg's thigh foreshortened). No depth or angle. |
| **40** | `JjQJVnAJYxU` | https://www.youtube.com/watch?v=JjQJVnAJYxU | **read 2026-12-11** — `3.9/video-ref-40-palm-springs.md` on `claude/video-ref-40` (db5fa500, reviewed 70320dde), no PR. "Mick Fanning, Stephanie Gilmore & Mason Ho Surfing Palm Springs | Snapt" (Ho & Pringle; a wave pool; the rider is not identified); window 04:13.0–04:20.3, one long-lens shot from the pool's side that pans and zooms. True 24 fps at 1440p, no slow motion found. Spray hides the rider 255.8–257.4. A held deep crouch with both hands together in front of the chest; asymmetric legs (front shin upright, rear thigh trailing); **a recovery from a 60° fold** with the knees still bent (the trunk rises first, about 0.35–0.4 s); a low pivot turn with one arm up and the other hand down to the water (about 0.4 s); a forward pitch-in ends the ride. The read's one depth figure names no rung (1.8–2.9 head-lengths spans Crouch to the dip band); turn 1's upper-body lead withdrawn (inside the swing the board turns before the chest). |
| **41** | `vDfdu7qnqSA` | https://www.youtube.com/shorts/vDfdu7qnqSA | **read 2026-12-11** — `3.9/video-ref-41-slater-kirra-short.md` on `claude/video-ref-41` (60e36b5f, reviewed 48de07c2), no PR. "Kelly slater surfing Kirra - March 2024 #surfing" (the uploader's title; rider named by the title only; channel Dan Scott, the poster of clip 24). 21.6 s, 1080p ceiling, true 24 pictures a second, slow motion unknown. Re-upload check against clip 24 (same channel): different content (clip 24 is one ride that opens standing and lays out twice; this one has a take-off, a ride with no lay-out, and a snap that ends in a fall; its 10.8–15 s are unread). His question "can you analyze this video if it doesnt work already": the gaps against his ride build `c3409c54` are a tail-slide snap of about a quarter turn in about half a second, a hand down on the board, arms wide on purpose, a pop-up of about 0.7 s (the game about 2.0 s) and shoulders first |
| **42** | `n9_3SR8bXEg` | https://www.youtube.com/shorts/n9_3SR8bXEg | **read 2026-12-12** — `3.9/video-ref-42-turn-and-snap.md` on `claude/video-ref-42` (74d9139a, reviewed c2d58cae), no PR. A coach's narrated Short on the turn and the snap (the pro named by the uploader's title only); the owner sent it at 00:19:56 UTC. The narration (auto-generated captions) teaches: front-foot weight catches the rail; lean back and the board pivots. The frames show postures, not pressures: the bottom turn is a forward fold with the leading hand at the rail (a second sighting after clip 41), and the lean back is in the top turn. 30 fps; about 3.5 s of freeze-frames under overlays; no slow motion found |
| **43** | `AOn516uOrTY` | https://www.youtube.com/shorts/AOn516uOrTY | **read 2026-12-15** — `3.9/video-ref-43-riku-small-wave-tips.md` on `claude/video-ref-43` (cc64d001, reviewed 3461db7a), no PR. A small-wave coaching Short; 32 movements in order; the snap runs about 1.5–2.5 s, its quick parts about 0.4 s each. Submitted 14:48 UTC as `?feature=share`. The owner's words: "the game should be able to map all movement to replicate this surfing" |
| **44** | `sGwokounfBQ` | https://www.youtube.com/shorts/sGwokounfBQ | **read 2026-12-15** — `3.9/video-ref-44-backside-cutback-tutorial.md` on `claude/video-ref-44` (c2ad4bc0, reviewed 6620735e), no PR. "Surf tip: How to backside cutback with Tom Morat" (channel Gosurfbasis). 19.7 s, 1080p; six held frames with captions, the moving parts slowed by an unknown amount. One backside cutback in order: look back at the foam, fold, lie over the inside rail (about 60° from feet to head, ±15°, hand at the water), push the legs out so the board comes round, then swing the arm and shoulders for a turn back off the foam. No pumping. Sent as `?feature=share` at 16:47 UTC |
| **45** | `tAGgONcHE80` | https://www.youtube.com/shorts/tAGgONcHE80 | **read 2026-12-15** — `3.9/video-ref-45-popup-explainer.md` on `claude/video-ref-45` (45d4262b, reviewed 0a36a995), no PR. "Are You Copying Kelly Slaters Pop-Up?" 63.5 s, 1080p, about 24 pictures a second; a pro on a pool wave (speed unknown, probably slowed) and three takes on a mat (real time). The pop-up in order: hands press, chest and head up, hips up over straight arms, front foot through to between the hands, hands leave last. Not compared with the game's pop-up yet: the take-off isn't being worked on now. Sent as `?feature=share` at 16:49 UTC |

**Dispatch rule: the owner's standing instruction is ONE VIDEO AT A TIME**, so the queue is dispatched in order as
each read reports. **Every brief is written blind** — an independent reviewer reads several of the same clips, and
its observations are withheld from our reader until that reader has published, because two blind reads that agree
are evidence and two reads that compared notes first are one read.

## Independently reviewed as well

A reviewer has published its own blind reads of clips **11–16** at `codex/surf-motion-11-13` and
`codex/surf-motion-14-16`. **Those are not substitutes for our reads and are not to be quoted into a brief.**

## Photos: every still the owner sent, by number

**The owner asked on 2026-12-15 for his photos to be recorded the way the clips are, so no image is read twice.** Photos are numbered P1, P2, and so on, apart from the clips.
- **Key:** a still has no URL. Its key is the first 12 hex digits of the file's SHA-256, plus the caption burned into the image. A re-encoded copy changes the hash, so check the caption as well.
- **Storage:** the images are third-party and stay out of the repo. The coordinator keeps the originals locally, named by number.
- **Same rules as the clips:** a row is added when the photo is queued, and every read is written blind.

| # | key | what it is | sent | document | state |
| --- | --- | --- | --- | --- | --- |
| P1 | `7b4bea2cc186` | one frame, a frontside bottom turn; no caption (1024×683) | 2026-12-15 12:48 UTC | `3.9/photo-refs/photo-ref-P1.md` on `claude/photo-refs` | read 2026-12-15 (85a9705d), reviewed 99e042c9 (`REVIEW.md`) |
| P2 | `3aaf3b40875a` | one frame, a backside bottom turn under a breaking lip; no caption (600×397) | 2026-12-15 13:03 UTC | `3.9/photo-refs/photo-ref-P2.md` on `claude/photo-refs` | read 2026-12-15 (85a9705d), reviewed 99e042c9 (`REVIEW.md`) |
| P3 | `7dae5da7aaf6` | four frames with a coach's arrows, captioned "Mick fanning / The bottom turn" (495×619) | 2026-12-15 14:18 UTC | `3.9/photo-refs/photo-ref-P3.md` on `claude/photo-refs` | read 2026-12-15 (85a9705d), reviewed 99e042c9 (`REVIEW.md`) |
| P4 | — | four frames with a coach's arrows, captioned "Mikey february / The top turn" | 2026-12-15 about 14:19 UTC | — | waiting: the file did not save, so the owner was asked to send it again |
