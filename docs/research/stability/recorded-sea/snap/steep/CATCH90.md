# Canyon 90° catch · First matched screen

22 December 2026 · `codex/snap` · tested gameplay `11bc58b5c` · [Existing shoulder lead and controls](TAIL.md)

**Checkpoint before the usage reset.** Two ordinary control sequences reached 90° and stood to +5.1 s on the same recorded steep entry. Both ran down to zero total reserve, so first check which limit was reached, how long the nose held the angle and whether the exit survives nearby inputs. No new gameplay change yet. These are exploratory results on one wave. Neither met the full speed and slip score.

Seed 12, spread 600, placement 4, climb 0.2 s R45 with `snapFace=coil`, 60 Hz. The later RB tap at ticks 37–51 with steering centred at 80 crossed 90° at tick 106.64. The rider's lateral capture margin went negative by tick 116 before the load fell away. By tick 142 fore–aft margin was also low. Separation at +2.383 s was a capture fall.

- `centre25at85` held RT, tapped RB on ticks 25–39, centred steering at 85. The board peaked at 90.44° at tick 116 with rider course change 58.88° at crossing. The rider retained 44.00° and 6.33 m/s over ground at +5 s.
- `trim80by1` held RT, tapped RB on ticks 37–51, centred steering on 80 and applied forward trim on 80–109. Peak 92.30° on 116, direction change 57.70° at crossing. At +5 s the rider retained 35.67° and 5.70 m/s.

[77 rows](catch90-pilot.csv) include three repeated controls per screen. All three matched the 60 Hz archive in each run. After reset try neighbouring timings, especially forward trim at the steering release, and test the saved exits on R44 and R48. Compare steering alone with forward trim on the same tap. Keep contact and fall limits unchanged. Check the duration of the knee limit and the lateral and fore–aft margins separately. The 90° crossing and standing exit are a separate question from the registered Snap score.

To reproduce from the branch root in a fresh checkout with dependencies, run the following. With completed scratch runs, use `catch90.py --reuse` for the table.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/build.py" --lineup --tail-sea
python3 -B "$T/tail.py" record 12
python3 -B "$T/build.py" --flow --snap --continuity --tail
python3 -B "$T/catch90.py"
```
