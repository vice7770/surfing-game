"""Why a ride's slow seconds are slow: python3 causes.py <from> <to> <ride.json ...> [--full=229-234,242-247,270-272]
For each ride: real FPS, the two waits for the sea's water a pair of steps (ms) in the seconds where the wave breaks (`--full`, Big waves' own by default) and in the others, and how many
seconds are under 26 real FPS: `bodies` where the processor's two bodies take 17 ms a pair or more, `waits` where they don't. Reads what bysecond.py prints."""
import os, subprocess, sys
args = [a for a in sys.argv[1:] if not a.startswith('--')]
full = next((a.split('=')[1] for a in sys.argv[1:] if a.startswith('--full=')), '229-234,242-247,270-272')
spans = [tuple(map(float, s.split('-'))) for s in full.split(',')]
begin, end, *files = args
mean = lambda v: sum(v) / len(v) if v else float('nan')
print(f'{"ride":26s} real  9 in 10 |  waits a pair, breaking / else |  9 in 10 of the breaking | bodies, middle | under 26: bodies waits')
for file in files:
    rows = []
    out = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bysecond.py'), begin, end, file], capture_output=True, text=True).stdout
    for line in out.splitlines():
        p = line.replace('|', ' ').split()
        if len(p) >= 12 and p[0].isdigit(): rows.append([float(x) for x in p])
    if not rows: print(f'{os.path.basename(file)}: no seconds'); continue
    breaking = lambda r: any(a <= r[0] <= b for a, b in spans)
    wait = lambda r: r[2] + r[4]
    low = [r for r in rows if r[-1] < 26]; bodies = sum(r[3] + r[5] >= 17 for r in low)
    real = sorted(r[-1] for r in rows); hard = sorted(wait(r) for r in rows if breaking(r)); body = sorted(r[3] + r[5] for r in rows)
    print(f'{os.path.basename(file)[:-5]:26s} {mean(real):4.1f}  {real[len(real) // 10]:6.1f}  | {mean(hard):10.1f} / {mean([wait(r) for r in rows if not breaking(r)]):4.1f}            | {hard[int(.9 * len(hard))] if hard else float("nan"):10.1f}               | {body[len(body) // 2]:8.1f}       | {bodies:8d} {len(low) - bodies:5d}')
