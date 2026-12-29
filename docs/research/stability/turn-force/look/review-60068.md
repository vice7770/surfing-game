# Cross-slope review at 60068f812

Codex, 29 December 2026. Independent bench check for the movement coordinator. No gameplay changes.

The release angle is the body's bank from vertical. The water-relative angle adds the signed rise on the inside. In cross.jsonl, use the last consecutive release with at least two recoveries in three paired starts. The three settle times share a ramp. The rail fixture can still be applying a large couple when released, especially at 4.5 m/s. Check lastMoment in N·m. The last lines from returns.py compare the two frames after excluding large couples as well. The lab copy in this folder differs from the original only in import paths.

The reversal follows section 8 of the turn-force README. Vary entry speed and the first stick, tow down to 4.5 along the nose by 65° of heading change, allow 12, 15 or 18 frames before the opposite stick at 60 Hz. The rider and board are free to roll. Test only the first crossing of each angle during 1.5 s on the new side. Release over 0.1 s. The grid rows branch from shared entries. Compare recoveries within 2.1 s of release. An approach failure precedes all three gaps. A failed held branch can also have earlier releases. Use distinct starts, never a sum across target angles.

The main reversal data are pivot and tall. The plane tracks heading until release. In grid it stops tracking at the throw. In free the straight drag push replaces the tow starting at the throw as well. All use zero flow. Each line in the following block runs separately from the worktree root with the same quiet wrapper. Use a fresh output directory for repeats because the ride tools append.

```sh
Q=<the folder of claude/m1-30fps>/docs/research/m1-30fps-2026-12-25/quiet.mjs
A=docs/research/stability/turn-ceiling/address.txt
L=docs/research/stability/turn-force/look
D=$(mktemp -d)
node "$Q" node_modules/.bin/rolldown "$L/cross.ts" -o "$D/cross.mjs" --format esm --platform node
node "$Q" node_modules/.bin/rolldown "$L/throw.ts" -o "$D/throw.mjs" --format esm --platform node
node "$Q" env ADDRESS="$A" OUT="$D/cross.jsonl" node "$D/cross.mjs"
node "$Q" env ADDRESS="$A" OUT="$D/pivot.jsonl" GAP=12,15,18 LOW=0.5,0.75,1 START=6,7.5 GRID=1 SKIP=1 TOW=1 PIVOT=1 TARGETS=12,16,20,22,24,26,28,30,32,34,36,38,40 node "$D/throw.mjs"
node "$Q" env ADDRESS="$A" OUT="$D/tall.jsonl" GAP=12,15,18 LOW=0.5,0.75,1 START=6.5,7,8,8.5,9 GRID=1 SKIP=1 TOW=1 PIVOT=1 TARGETS=12,16,20,22,24,26,28,30,32,34 STANCE=stand node "$D/throw.mjs"
node "$Q" env ADDRESS="$A" OUT="$D/grid.jsonl" GAP=12,15,18 LOW=0.5,0.75,1 START=6,7.5 GRID=1 SKIP=1 TOW=1 node "$D/throw.mjs"
node "$Q" env ADDRESS="$A" OUT="$D/free.jsonl" GAP=12,15,18 LOW=0.5,0.75,1 START=6,7.5 GRID=1 SKIP=1 STANCE=compress TARGETS=20,24,28,32,34 node "$D/throw.mjs"
node "$Q" python3 "$L/returns.py" "$D/cross.jsonl"
node "$Q" python3 "$L/compare.py" "$D/pivot.jsonl" "$D/tall.jsonl"
node "$Q" python3 "$L/compare.py" "$D/grid.jsonl"
node "$Q" python3 "$L/compare.py" "$D/free.jsonl"
```

## Findings for the builder

Keep body lean measured from plumb. Across 24 tilted cells matched to level at the same stance and speed, mean absolute shifts were 2.67° from plumb and 6.67° from the surface normal. Applied directly to the 840 tilted releases, the 4.5 m circle misclassified 88 from plumb and 144 from the normal. Restricting that comparison to the 407 starts with at most 10 N·m external roll moment left gave 18 and 29. These are paired bench observations. Neither frame eliminates the stance effect.

At 4.5 m/s and fixed cross-slope until release, none of 53 reversals released at 34° recovered. In Compress at 6° down, 14 of 17 recovered at 20° and 3 of 16 at 22°. At 10° down, 13 of 17 recovered at 22° and 2 of 17 at 24°. With the plane fixed in space from the throw instead, 6 of 16 and 17 of 17 recovered at 24°, respectively. The changing slope under a turning board matters. With speed also allowed to change from the throw, 0 of 12 and 2 of 6 recovered at 34°. Both successes share one entry and were travelling at 5.72 to 5.87 m/s at release.

The switch was on. These runs do not establish a safe limit on a wave. Keep the distinction between the requested turn and what the balance can recover. Section 8 of the study concerns changes at the foot of the wave. It cannot establish the top-turn limit.
