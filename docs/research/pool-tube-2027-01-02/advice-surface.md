# The physics advisor on the water at the surface (2 January 2027, 05:58 and 06:18 UTC)

Two questions, two answers, kept as they came. **[P]** is computed in a paper, **[W]** is worked out by the advisor for this wave. Nothing here
was measured in a laboratory. The tables are also in `over.json` and `over-back.json` beside this file; the advisor's own programs are not kept.

## First question: is the surface slower in the game than in real water?

> **Surface water on the 2.0 m tube wave, last 6 s.** I found no laboratory values for mid-face or foot, so nothing here is measured.
> **Method [W].** I solved the irrotational flow under your own drawn wave and floor (2D, square to the crest, no peel; lane −45). On a wave with
> a known answer it was within 0.002 m/s. I also ran two real waves of 1.84 m up a 1:16 floor until they overturned: one with a trough, one a lone
> swell over still water. **Your hypothesis holds only in the last second.** Until 2 s before the release the crest is 0.2 to 0.4 m/s short. The
> larger fault is further out, where the game runs shoreward and the water should run seaward.
>
> **1. Is the steady law right?** Not as used. It runs high because it assumes still water ahead: over still water a 1.84 m wave goes 7.1 m/s [W];
> at 6.11 the law is almost at its limit, hence 4.9. On a real wave, with its own speed and trough flow, the law is right to 0.03 c at 6 s, then
> 0.25 c low at the crest at 1 s and 0.5 c low at release [W]. Real waves, water over crest speed, trough wave / lone swell [W]: 6 s: crest
> 0.42/0.46, half height 0.14/0.21, foot −0.09/0.01; 1 s: 0.61/0.64, 0.26/0.36, −0.14/0.02; release: 0.82/0.84, 0.40/0.51, −0.14/0.02. The fastest
> water, just ahead of the crest, reaches 1.0. [Varing et al.](https://par.nsf.gov/servlets/purl/10219137) agree [P]: on 1:15 to 1:20 slopes the
> crest reaches 0.85 to 0.93 at onset and the fastest water 1.00 to 1.07; six seconds earlier about 0.5 to 0.6 (my chart reading, scaled to your depth).
>
> **2. Formula** `u_surface = average + c·X`. The average is yours. X goes by the share of height over the trough, so it follows the face.
> Surface speed in m/s, X in brackets [W]:
>
> | Before release | Crest | 0.9 | 0.75 | 0.5 | 0.25 | 0.1 | Level water ahead |
> |---|---|---|---|---|---|---|---|
> | 6 s | 2.4 (.13) | 2.4 (.15) | 1.9 (.11) | 0.9 (.03) | −0.3 (−.04) | −0.8 (−.05) | −1.0 (0) |
> | 3 s | 2.5 (.11) | 2.5 (.13) | 2.0 (.10) | 0.9 (.03) | −0.4 (−.03) | −1.1 (−.03) | −1.9 (0) |
> | 2 s | 2.6 (.15) | 2.5 (.17) | 1.9 (.13) | 0.7 (.04) | −0.8 (−.03) | −1.7 (−.03) | −2.4 (0) |
> | 1 s | 3.6 (.24) | 3.5 (.26) | 2.8 (.21) | 1.3 (.10) | −0.7 (−.04) | −1.9 (−.04) | −2.5 (0) |
> | 0.3 s | 4.8 (.43) | 4.3 (.38) | 3.6 (.34) | 1.9 (.19) | −0.8 (−.05) | −1.9 (−.06) | −2.5 (0) |
> | 0 s | 5.7 (.48) | 5.0 (.40) | 4.5 (.39) | 2.9 (.26) | −0.3 (−.03) | −1.7 (−.07) | −2.4 (0) |
>
> At your places, game / right: at 6 s, 1.9/2.5 at 1 m, 1.6/2.0 at 2 m, 1.0/0.4 at 4 m; at 1 s, 2.2/2.9, 1.4/0.6, 0.3/−1.9. Behind the crest: fade X
> to 0.03 over 3 m. Other sizes: scale times by √H (inferred). Keep your vertical speed from the surface. Pile and broken wave (my judgement, no
> source): as the void closes, fade X to zero below; let only the white layer, about the top fifth, run at c, and lower the water beneath to keep the
> average.
>
> **3. Fall with depth** With s the depth below the surface and h the whole water depth: `u(s) = average + (u_surface − average)·(e^(−s/δ) − m)/(1 − m)`,
> `m = (δ/h)(1 − e^(−h/δ))`. δ = h/3 from the crest to 0.75 of the height and h/4 from half height down. It keeps the average and matches my solution
> to about 0.1 m/s; at the crest in the last 0.5 s up to 0.6 too fast in the top 0.3 m [W]. The cubic is not a fair stand-in: at 0.3 m under the crest
> 0.15 m/s too fast at 6 s and 1.2 at 0.3 s; lower down it gives −2.5 where the water runs +1.5 [W].
>
> **4. Water in front** It should run seaward, as fast at the surface as the average. Zero there is wrong. But your average is too strong late: −2.4 to
> −2.5 m/s, because a 0.5 m trough slides at full speed over 1.8 m of water; my real trough wave gives −0.7 at 6 s and −1.3 at release [W]. Shallower
> trough: for −1.0 over 1.8 m of water, draw it down 0.25 m [W]. Or almost none:
> [Surf Ranch's wave](https://falk.ucsd.edu/pdf/Feddersen2023JFM_WindEffectsWaveShape.pdf) is described as "an approximate soliton", so a pool wave with
> nearly still water ahead is realistic. Risk: your trials lost the catch when the water ahead was drawn seaward, so this fix alone may make catching
> harder. Ride the shallower trough first. It changes the drawn wave, so it needs Vicente's word. X must then be recomputed.
>
> **5. The Canyon** Yes: a depth-averaged solver gives only the average, so without this added profile it misses the same extra speed near the crest,
> most of all in the last second.
>
> Not opened: Guyenne & Grilli 2006, Kimmoun & Branger 2007, Chang & Liu 1998 (only its jet-tip figure, in a search result).

## Second question: the same table for a wave whose trough lies behind the crest alone

> **First: the water ahead is still for only about 16 m.** Waves come 62 m apart and the drawdown behind reaches 45.6 m. So from about 17 m ahead of the
> crest the surfer floats in the previous wave's trough. From 22 m out it lies 0.24 to 0.34 m low and runs seaward at about 0.6 to 1.4 m/s (c·level/depth,
> worked out from your file's program). That may still spoil the catch from your 18 to 34 m places. Otherwise still water ahead is sound.
>
> All numbers are worked out by me. A finer grid moved X by 0.003 at most on the front.
>
> **1. Front: depth average in m/s / X**
>
> | s before | 1 | 0.9 | 0.75 | 0.5 | 0.25 | 0.1 | 0.03 |
> |---|---|---|---|---|---|---|---|
> | 6 | 1.96 / .17 | 1.84 / .16 | 1.62 / .12 | 1.20 / .03 | 0.67 / −.04 | 0.30 / −.04 | 0.10 / −.02 |
> | 4 | 2.17 / .15 | 2.06 / .14 | 1.84 / .10 | 1.40 / .03 | 0.82 / −.04 | 0.38 / −.04 | 0.13 / −.01 |
> | 3 | 2.24 / .14 | 2.13 / .14 | 1.90 / .10 | 1.44 / .02 | 0.84 / −.04 | 0.37 / −.03 | 0.12 / −.01 |
> | 2 | 2.36 / .14 | 2.21 / .15 | 1.96 / .11 | 1.48 / .03 | 0.86 / −.04 | 0.39 / −.03 | 0.12 / −.01 |
> | 1.5 | 2.60 / .17 | 2.45 / .19 | 2.19 / .15 | 1.67 / .05 | 0.98 / −.04 | 0.44 / −.04 | 0.14 / −.01 |
> | 1 | 2.75 / .20 | 2.59 / .22 | 2.32 / .18 | 1.78 / .07 | 1.05 / −.04 | 0.47 / −.04 | 0.15 / −.02 |
> | 0.5 | 2.67 / .26 | 2.50 / .29 | 2.22 / .23 | 1.67 / .10 | 0.97 / −.05 | 0.45 / −.05 | 0.15 / −.02 |
> | 0.3 | 2.82 / .30 | 2.64 / .32 | 2.36 / .28 | 1.81 / .14 | 1.09 / −.05 | 0.53 / −.06 | 0.20 / −.02 |
> | 0 | 3.21 / .31 | 3.05 / .35 | 2.77 / .33 | 2.18 / .21 | 1.33 / −.04 | 0.62 / −.07 | 0.21 / −.02 |
>
> **2. Behind the crest: X**
>
> | m behind | 6 s | 4 | 3 | 2 | 1.5 | 1 | 0.5 | 0.3 | 0 |
> |---|---|---|---|---|---|---|---|---|---|
> | 1 | .14 | .13 | .11 | .09 | .09 | .09 | .10 | .11 | .12 |
> | 3 | .11 | .10 | .09 | .06 | .06 | .05 | .05 | .05 | .05 |
> | 6 | .04 | .04 | .04 | .04 | .04 | .04 | .03 | .03 | .04 |
> | 10 | −.05 | −.05 | −.08 | −.03 | −.01 | 0 | .01 | .01 | .02 |
> | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
>
> **3. After the release** Your drawn wall stays frozen, so X is the same at all four times: .30 at 0.9 and 0.75, .20 at 0.5, −.05 at 0.25, −.08 at 0.1.
> The crest holds .31 (my judgement). I did not use the overturning run: its wall is much steeper and broke over 1.07 m of water, not 1.78. Its X is about
> .54 at 0.75; at half height .27, .33, .40, .42 for the four times; .05 to .09 at 0.25; −.01 at 0.1. Use it only if the wall is redrawn as steep.
>
> **4. Depth rule** It holds. Until 0.3 s before, it is within 0.06 m/s in the top 0.3 m and 0.14 below. At the release it is within 0.14 and 0.20, and on
> the wall afterwards about 0.2. Directly under the thrown lip's root it is not valid (0.8 off).
