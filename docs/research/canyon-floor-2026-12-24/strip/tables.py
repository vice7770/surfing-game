"""The strip's two tables (README.md): the front, the height and the white by distance, today's floor against another.
python3 tables.py [other floor]   (reads the .jsonl.gz beside it; one line a wave: at[m out] = [crest m, height m, front degrees, time s, white])"""
import gzip, json, os, statistics as st, sys
here = os.path.dirname(os.path.abspath(__file__))
other = sys.argv[1] if len(sys.argv) > 1 else 'edge195b'
marks = ['215', '206', '195', '185', '171', '150', '110']
# file, what it is, the least height at 215 m out that counts as a wave
for name, what, low in (('held-medium', 'Medium, the white held back, seas 1-9', 1.2), ('start-medium', 'Medium, the start patch open, seas 1-4', 1.2),
                        ('held-practice', 'Practice, held back, seas 1-3', 0.6), ('held-small', 'Small, held back, seas 1-3', 0.8)):
    waves = [json.loads(line) for line in gzip.open(f'{here}/{name}.jsonl.gz', 'rt')]
    pairs = []
    for a in waves:
        if a['name'] != 'today' or a['at']['215'][1] < low: continue
        near = [b for b in waves if b['name'] == other and b['seed'] == a['seed'] and abs(b['t'] - a['t']) <= 2]
        if near: pairs.append((a, min(near, key=lambda b: abs(b['t'] - a['t']))))
    if not pairs: print(f'{what}: no {other}'); continue
    print(f'{what}: {len(pairs)} waves of {low} m or more, today against {other}')
    for m in marks:
        front = [(a['at'][m][2], b['at'][m][2]) for a, b in pairs]
        height = [100 * (b['at'][m][1] / a['at'][m][1] - 1) for a, b in pairs]
        white = [(a['at'][m][4], b['at'][m][4]) for a, b in pairs if len(a['at'][m]) > 4 and len(b['at'][m]) > 4]
        d = [b - a for a, b in front]
        print(f"  {m:>3} m out: front {st.median(a for a, _ in front):.1f} -> {st.median(b for _, b in front):.1f} degrees, by wave {st.mean(d):+.1f} (s.e. {st.stdev(d) / len(d) ** 0.5:.1f}), steeper {sum(x > 0 for x in d)};"
              f" under 16: {sum(a < 16 for a, _ in front)} -> {sum(b < 16 for _, b in front)}; height {st.mean(height):+.1f} % (s.e. {st.stdev(height) / len(height) ** 0.5:.1f})"
              + (f"; white {st.median(a for a, _ in white):.2f} -> {st.median(b for _, b in white):.2f}" if name.startswith('start') else ''))
    if name.startswith('start'): print('  the white starts, m out:', ' '.join(f"{-a['broke']}>{-b['broke']}" for a, b in pairs if a['broke'] and b['broke']))
