# Reader 2: paddling, the change to the push up, lying on the board

23 December 2026. Every frame used carries a requested/reached time stamp; all matched.
M = measured (read off a frame or a pixel fit), I = inferred. All angles are pixel estimates, about +-15 deg for joints.

## Sources
| Key | Clip | What it gives |
|---|---|---|
| A | youtube 0V59PgACN0s (clip 32), nose camera, 1800x1440, 30 fps | paddling 0-8.7, 8.7-11.4, 19.5-22.3; take-off 11.4-12.9; whitewater 3.0-7.5 |
| B | youtube bwFBojLeUt8, a paddling lesson, 720p | side view at water level (228.6-237.8), pool side view under water (365-371) |
| C | youtube XYZ46bGfZ08, slow-motion wave-pool take-offs | side/front view, 4 surfers read (106-114, 166-178, 226-239, 258-268) |
| D | youtube W0LGQT0Ki-w, a sitting lesson | sitting only, 1 person |

## Table (one row per point)
| # | Number | Spread / count | Clip, time | M/I |
|---|---|---|---|---|
| 1 cycle, cruising | 1.3-1.4 s per arm (about 45 /min) | A about 4 cycles; B 5 gaps of 1.2-1.6 s | A 0-3.2, 19.5-22.3; B 228.6-236.6 | M |
| 1 cycle, sprint before the wave | 0.70-0.73 s per arm | 4 hand exits | A 9.42, 9.82, 10.15, 10.52 | M (playback speed assumed normal) |
| 1 shares | in water about 60 %, over water about 40 %, no real glide | A sprint 0.3/0.72; A cruise about 0.5/1.3; B under water 63/37 (1 cycle) | A; B 365.3-367.35 | M, coarse |
| 1 arms apart | half a cycle | exits alternate 0.40, 0.33, 0.37 s | A 9.4-10.5 | M |
| 2 hand path | in far ahead of the head, arm nearly straight; drops to a bent catch with the elbow high; passes under the rail, forearm vertical, deep below the board; out by ribs-hip | 1 full cycle under water, side view | B 365.3-366.6 | M shape, I depth (about 0.4-0.5 m) |
| 2 elbow | entry 160-170; mid pull 100-120; exit 90-140; over water 90-110 (high elbow, B) or 130-170 (wide arm, A) | 2 styles | B, A | M +-20 |
| 2 wrist | loose, hand hangs from the wrist on the way forward | seen at least 2 times | A 9.92, 10.55 | M |
| 3 chest | trunk 15-25 deg above the deck paddling side-on; higher when relaxed and looking; chin almost on the board in the sprint | B 1 surfer; A 3 segments | B 228-233; A 10.8-11.5; A 19.9-21.2 | M +-10 |
| 3 shoulder roll on the board | recovering shoulder up, about 10-15 deg each side | rough | A 9.62, 9.92 | I |
| 4 board roll, sprint | rolls TOWARD the side of the arm that is over the water; -10 to +8/+10 deg against the horizon, about 16-18 deg peak to peak | 6 half-cycles, one outlier -15 dropped | A 8.75-10.75 | M (horizon line fit), +-3 |
| 4 board roll, cruising | about +-10 deg, noisier; a swell alone rolled it 20 deg over about 0.5 s | 2 cycles; 1 swell | A 1.2-3.0; 20.0-20.8 | M, weak |
| 4 board pitch | nose bobs once per arm (twice per cycle), a few degrees (about 3-8) | 4 dips | A 9.48, 9.88, 10.15, 10.55 | M timing, I size |
| 4 yaw, surge, nose height | yaw and surge not readable; nose a few cm out in side view | - | B | - |
| 5 head | still; chin low; eyes forward or down the line; follows the board's roll rather than staying level; no look back in the last 4 s of 5 take-offs | 5 take-offs | A, C | M |
| 6 legs cruising | straight, together, lower legs or feet just raised at the tail, no kick | 1 surfer, about 10 s, 0 kicks | B 228.6-237.8 | M |
| 6 legs at take-off | knees bend about 60-90, heels and feet up in the air, often one higher | 4 of 4 surfers | C 107-109, 169-173, 228-233, 258-261 | M |
| 7 speed-up | cycle 1.3 to 0.7 s; chin down to the board, mouth open, more splash; legs up (C); last recovery with both arms at once | double arm: A 1 of 1, C 3 of 4 | A 11.20-11.33; C 108.2-108.5, 172.0-172.5, 260.5-261 | M; the change 1.3 to 0.7 compares different segments, I |
| 8 last stroke to push | both hands reach the rails together by the lower ribs/chest about 0.25-0.3 s after the last pull | 1 timed (A) | A 11.20-11.50 | M |
| 8 pop-up time | hands down 11.45; arms straight 11.8; rear leg under 12.1; front foot 12.3; hands off 12.45; crouch 12.6 = 1.0 s to hands off, 1.15 s to crouch | 1 real-time + 4 slow-motion | A | M |
| 9 white water | stroking stops, hands to rails, eyes on it, chest and head lift as the arms press (about 0.35 s), hips stay, foam goes between chest and deck; stroke resumes about 0.6 s after coming up | 1 event | A 3.0-7.5 | M |
| 10 waiting | sits astride, trunk upright, legs hang each side below the rails, feet sweep slowly, hands on rails or thighs, looks over shoulder | 1 lesson, not natural waiting | D 20-130 | M, weak |

## Notes

### Cycle and arms (A)
- Full-frame-rate sprint, surfer's right arm: hand in about 9.40 and 10.09; out 9.82 and 10.52. Left arm out 9.42 and 10.15.
- The surfer in A carries the arm wide and nearly straight, low over the water, out at shoulder height. The surfer in B lifts the elbow above the back with the forearm hanging and the hand just above the water. Both exist; the builder should pick one, not average.
- In the flume study the hand's most forward point is 0 % of the cycle.

### Board roll (A)
- Method: in paddling frames the sea horizon is visible behind the surfer (the earlier read found none in riding frames). Camera is fixed to the board, so horizon tilt = board roll. Line fit on the sky/sea edge, 15 Hz, 900 px wide copy.
- Sprint values (s:deg): 8.82 -8, 9.28 +8, 9.62 -10, 9.88 +8, 10.55 +10, 10.75 -6. Positive = surfer's right rail down.
- Right arm over the water goes with the right rail going down (9.28, 9.92, 10.55); left arm with the left rail down (9.62). The arm held out to the side loads that side.
- A shore-break skyline and pier make 0.3-1.0 s unreadable.

### Side view (B) and legs
- 228.6-237.8 is one surfer paddling in real time, side on, whole body. Head barely moves while both arms cycle. Hips flat on the board. Legs never move.
- Under water (365-367): arm enters beyond the nose line, catches with the elbow near the surface, forearm vertical at 366.2-366.4 with the hand far under the board, gone behind the board at 366.6. Far arm is mid-pull half a cycle later (367.0-367.4). Playback speed of this shot unknown: use shares, not seconds.

### Take-off (C, slow motion; factor unknown, about 3-4 against A and the study, I)
| surfer | hands down | arms straight | feet down | hands off | push share |
|---|---|---|---|---|---|
| 1 | 108.9 | 111.5 | 112.1 | 113.3 | 59 % |
| 2 | 233.7 | 236.45 | 237.3 | 238.4 | 59 % |
| 3 | 173.2 | 175.5 | 176.2 | 177.7 | 51 % |
| 4 | 261.4 | 263.5 | 265.6 | 266.8 | 39 % |
(+-0.5 s each.) Order in all 4: legs up while the last strokes go; hands to the deck; chest and head up, eyes down the line, hips still on the board; arms straighten and hips leave; legs swing under; hands STAY on the deck while the feet land in a low crouch; hands leave; rise.

## Published numbers (studies, not clips)
| Number | Sample | Who, year, link |
|---|---|---|
| Cadence 36 /min per arm at 0.6 m/s to 54 /min at 2.0 m/s (stroke 1.67 to 1.1 s), linear | 12 recreational surfers, swim flume, short board | Nessler and others 2019, J Strength Cond Res, https://www.csusm.edu/surfresearch/documents/nessler-2019.pdf |
| Board roll range per stroke 27 deg at 0.6 m/s to 45 deg at 1.9 m/s; board pitch 12 deg average, unaffected by speed; yaw acceleration rises exponentially with speed | same | same |
| Latissimus (the pull) peaks near 60-65 % of the cycle from hand-forward, earlier when sprinting | same | same (fig. 4 and 6) |
| Typical paddling 0.8-1.1 m/s; sprint maxima 1.6-1.9 m/s (cited there) | competitive surfers | same, introduction |
| Stroke length 0.97 m; shoulder range 137 deg fore-aft, 90 deg across; cadence set at 25 bpm by metronome | 12 male recreational, swim bench | Nessler and others 2015, PLoS ONE, https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0142325 |
| Elite paddlers: more upper-back yaw, roll, pitch, with stiller hips and board (no degrees readable) | 13 elite, 9 sub-elite, 15 m sprint | Gosney and others 2025, Sports Engineering 28:44, https://link.springer.com/article/10.1007/s12283-025-00524-5 |
| Pop-up 1.20 +-0.19 s: push 0.71 s, reach 0.48 s; hands 0.46 m apart, feet 0.63 m; elbow 70 deg at push start, about 110 at peak force; knees about 100 deg at landing; front foot takes 72 % | 23 male surfers, dry force plates | Borgonovo-Santos and others 2021, Sensors 21:1783, https://www.mdpi.com/1424-8220/21/5/1783 |
| Heat time: paddling 54 %, still 28 %; most paddle bouts 1-10 s | 32 videos, nationally ranked | Farley, Harris, Kilding 2012, https://pubmed.ncbi.nlm.nih.gov/21986691/ |
| Heat time: paddling 44 %, still 42 % | 41 male professionals | Farley and others 2018, https://pubmed.ncbi.nlm.nih.gov/29912078/ (from a search summary) |
The clip sprint (0.72 s, about 83 /min) is much faster than the flume's 54 /min; a short take-off burst is not what the flume measured.
A search summary (not the paper) gave upper-back rotation of 40-45 deg elite, 30-40 sub-elite per stroke; unverified.

## Timing table, one typical cruising stroke (1.3 s; 0.108 s per step)
Built from B (side and under water) and A (roll, time). Angles are estimates (I) fitted to those frames, not measured per step.
Shoulder = upper arm seen from the side: 180 points at the nose, 90 straight down, 0 back along the hip. Elbow 180 = straight.
The left arm at step k does what the right arm does at step k+6. For the sprint, play the same shape in 0.72 s.
Shoulder roll is against the board (+ = right shoulder up). Board roll + = right rail down.

| step | right arm: shoulder / elbow / hand | left arm: shoulder / elbow / hand | shoulders roll | chest | head | board roll |
|---|---|---|---|---|---|---|
| 0 | 170 / 165 / goes in ahead of head | 35 / 140 / finishing by hip | 0 | 20 up | still, eyes ahead | 0 |
| 1 | 165 / 150 / 10-15 cm under | 20 / 100 / out, elbow leads | -6 | 20 | still | -4 |
| 2 | 145 / 125 / catch, elbow near surface | 30 / 100 / beside waist, just above water | -11 | 20 | still | -8 |
| 3 | 115 / 105 / under rail, 40 cm deep | 90 / 110 / out to side at shoulder level, wrist loose | -13 | 20 | still | -10 |
| 4 | 90 / 105 / deepest, forearm vertical | 140 / 130 / reaching forward | -11 | 20 | still | -8 |
| 5 | 60 / 125 / passing ribs | 165 / 150 / ahead of head, just above water | -6 | 20 | still | -4 |
| 6 | 35 / 140 / finishing by hip | 170 / 165 / goes in | 0 | 20 | still | 0 |
| 7 | 20 / 100 / out, elbow leads | 165 / 150 / under | +6 | 20 | still | +4 |
| 8 | 30 / 100 / beside waist | 145 / 125 / catch | +11 | 20 | still | +8 |
| 9 | 90 / 110 / out at shoulder level | 115 / 105 / under rail | +13 | 20 | still | +10 |
| 10 | 140 / 130 / reaching forward | 90 / 105 / deepest | +11 | 20 | still | +8 |
| 11 | 165 / 150 / ahead, about to enter | 60 / 125 / passing ribs | +6 | 20 | still | +4 |
Nose pitch: one small dip per arm, near each entry/exit (steps 0 and 6).

## What I could not read
- Palm facing and finger spread: hands are too small or blurred.
- Surge per pull, board yaw: no fixed reference.
- Chest bobbing per stroke: nothing visible above about +-5 deg; not measured.
- Which hand reaches the rail first: together within one or two frames in A; slow-motion clips too coarse.
- Which foot lands first: A suggests the rear; C cannot tell.
- A look back at the wave with its timing: no paddling clip showed one.
- Natural waiting: only a lesson (D). Lying still: not seen.
- A small bump under a lying surfer: only a swell roll (A 20.0-20.8) and one white water.
- The sprint seconds assume normal playback in A.

Stills: stills/
