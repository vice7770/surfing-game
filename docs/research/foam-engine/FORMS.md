# The foam engine's shapes by power

*The builder (Claude Opus 5.6), 23 December 2026, on `claude/foam-forms`. Orders: [the shapes](../../superpowers/handoffs/2026-12-23-foam-engine-forms.md), then
[from Blender's particles](../../superpowers/handoffs/2026-12-23-foam-from-blender.md). Landing and lip splash were not begun in the tank: they come from Blender.*

- **The tank gives two new loops, weak and heavy,** set by the lowest and the highest tenth of the power the Canyon's rolling crests lose. They stand in until Blender's are there.
- **Weak looks different in kind:** a crumbling line at the top of a face that stays clean. **Heavy** is a deep, high, slower mass with few overhangs.
- **Today's `slice` is relatively the strongest of the three.** Sizes aside its strength is 0.34, heavy 0.18, weak 0.08.
- A jump of the weak tenth's depths does not break by itself in the tank; its crest has to be pushed.
- Pits are in all of them, most in heavy (3.6 a frame over 6 m of crest). `settle.mjs` of part 3a has not been run on them.

**Later the same day:** the owner wants single particles moved by the engine and no baked body, from Blender or the tank ([why](blender/README.md)). The powers below still hold.

## How strong the Canyon's crests are

`slice/strengths.ts`: Big Canyon B, seed 4, solver time 28 to 60 s, on crests a head is drawn on (over 0.52 m). 104,295 metre-samples of rolling crest:

| Tenth of power | 10 % | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kW a metre | 0.74 | 1.20 | 1.70 | 2.17 | 2.65 | 3.18 | 3.82 | 4.70 | 6.09 |

| Round the | Still water ahead | Rise | Breaking strength | A jump of these depths runs at | Its Froude number |
| --- | --- | --- | --- | --- | --- |
| lowest tenth | 1.13 m | 0.63 m | 0.42 | 4.69 m/s | 1.41 |
| middle | 1.60 m | 1.02 m | 0.45 | 5.82 m/s | 1.47 |
| highest tenth | 1.64 m | 1.16 m | 0.76 | 6.09 m/s | 1.52 |

**Strength** = power / (1025 · g^1.5 · rise^2.5) is the same at any size. The Canyon's own tenths of it are 0.04, 0.09 (middle) and 0.20.
Landings (3,672 samples) lose 0.32, 1.59 and 4.96 kW a metre at the same tenths.

## The shapes

| | weak | heavy | slice (today's) |
| --- | --- | --- | --- |
| Water ahead, pace | 1.13 m, 4.69 m/s | 1.64 m, 5.88 m/s | 0.45 m, 6.5 m/s |
| Rise | 0.63 m | 1.04 m | 1.31 m |
| Power, kW a metre | 0.75 (measured, pushed) | 6.2 (by its pace) | 20.8 (by its pace) |
| Strength | 0.08 | 0.18 | 0.34 |
| Cells, frames | 3 cm, 72 (2.4 s) | 4 cm, 90 (3 s) | 4 cm, 90 (3 s) |
| Tank run | 6.5 min | 6.8 min | 4.1 min |
| On the card | 3.48 MB | 4.35 MB | 4.35 MB |
| White water outside the outline | 21 to 35 % | 10 to 12 % | 13 % (one moment) |
| Pits a frame over 6 m (`pits.mjs`) | 1.7 | 3.6 | 1.6 |

![Weak at four moments](pictures/forms-weak.jpg)
![Heavy at four moments](pictures/forms-heavy.jpg)

- **Power by pace, not by depth.** From the depth that really stood behind heavy (2.58 m, where its pace asks for 2.68) it comes out at 10.9 kW. Ten
  centimetres there are 5 kW, so that figure can't carry the shape's power.
- **Weak's push.** Patches of the crest's top 12 cm are driven 1 m/s ahead of the crest, as many as put 0.74 kW a metre into the water, counted against the still water ahead.
- **What is white.** Unbroken water does not turn. Water near the air that turns faster than 1.2 · √(g / rise) becomes white and clears in 1.5 s; where the line's water is under 12 % white it dips under the
  surface, over 40 % it is whole. Set once on today's shape, where these thresholds pull down 0.3 % of the points that stand out, and left so.

## What isn't settled

- None of these has been seen in the game or beside `settle.mjs`.
- The air is still a swelling by hand: 45 % for all three, too much for weak.
- `slice` comes out byte for byte only with the tank of 5011b90b9; `make.sh slice` takes that one.
