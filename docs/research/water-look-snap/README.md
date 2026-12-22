# Snap ocean lighting

The [reference clip](https://www.reddit.com/r/accelerate/comments/1yqlevu/i_asked_opus_56_to_build_me_a_big_wave_surfing/) shows a blue trough and a turquoise crest around 0:16, then a broken path of sunlight and soft spray around 0:30. The images here are game captures. Both columns use the same cameras, light and simulation times. The left column is [7b88df1c](https://github.com/vice7770/surfing-game/commit/7b88df1cf5138a94cac28ab1a40f83950ff9f6dd).

![Before and after at the shoulder, breaking lip and board rail](canyon-water.jpg)

## In the game

Use **Rich** water, the default on Medium, High and Ultra. The existing [Snap play link](../stability/recorded-sea/snap/steep/TAIL.md#play-the-comparison) opens Big Canyon. No new URL options are needed.

- The broad wave slope and light direction control the turquoise on the face. The blue tint fades in shallow water so the bottom stays visible. Reef retains more green over its bright sand. The pool and Classic water keep their existing colours.
- Finer ripples break up sun reflections. They reuse the existing texture reads. Canyon's falling lip uses foam measured along the curl, with a soft edge where it meets the water.
- The board spray uses a bright centre and a feathered halo on each existing bundle. This shared spray change also applies outside Rich water. The number of drops and their paths stay the same.

## Checks

The production build passed, along with 1,217 tests across 141 files in the scene, board fan and surf conditions suites. WebGL captures covered all six spots.

Two Canyon runs sampled the game every 1/30 second. The first held the seed 12 Snap settings with 64 wave components, starting at sea time 93.595 s. The second started a standing rider on the seed 2 ride test wave at 62.533 s. The 100 big-wave samples and 70 standing samples matched the baseline byte for byte for surface, flow, aeration, rollers, roller appearance, rider, board and spray. The comparison also matched ride phase and board position at each sample.

## Rendering cost

Median GPU milliseconds for a held Canyon frame on an Apple M5 Pro, Chrome with Metal, High at 1280 × 720. Each build drew 120 timed frames per view in alternating batches of 15, after warm-up. These measurements exclude simulation, input and frame pacing. M4 gameplay performance remains unmeasured.

| View | Before | After |
| --- | ---: | ---: |
| Looking down the break | 4.953 | 4.815 |
| At water level | 4.868 | 4.881 |
| Above the beach | 5.318 | 5.268 |
| Facing the shoulder | 4.731 | 4.712 |
