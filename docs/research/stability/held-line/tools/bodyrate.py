"""3.9q 1c, the coordinator's amendments 2 and 2b (REGISTRATION.md 2.3): lean rates as a camera behind the surfer sees them.

usage: python3 -I bodyrate.py <runs dir> <seeds csv> [--rows] [--run p2/sl/<arm>]  (phase 2: that run and its body rows)
files: <runs dir>/body/b2/A0/big_s<seed>_w<wave>.jsonl (the body tap's `k` rows) and <runs dir>/b2/A0/big_s<seed>.jsonl (the
ride's rows: `s` for the stick, `o` for the physics' bank, `summary` for the fall), `hisway:sline`.
Per turn (the k rows' turn index; up = phase 1, down = 2), + toward the turn (the tap's angles are + toward the toes: x +1
on a toes-side turn, -1 on a heels-side one; `o.bank` x the stick's sign at the press, as upturn.py), at 60 Hz, 30 fps
(every second frame from the press) and 25 fps (linear interpolation at the press + k/25 s):
- the onset on the body lean `bL` (2b): the smoothing (a centred running median, 5 samples at 60 Hz, 3 at 30 and 25 fps)
  locates the peak and the start of the rise only; the peak: the largest smoothed value from the press to the turn's end
  + 0.5 s or the last standing sample, its value the unsmoothed one there, cut if the fall comes within the turn or within
  0.5 s of its end; the start: the last local minimum of the smoothed series before the peak (no higher than 2 samples
  either side at 60 Hz, 1 at 30/25), from the press - 1.0 s, at least 5 deg below the peak; the baseline: the median of the
  unsmoothed series over the 0.3 s ending at the start; the onset: the first crossing after the start of the baseline +
  5 deg, interpolated; the time to the peak from the onset and from the press; the 10-90 % rise time and the mean rate
  over it, 0.8 (peak - baseline) / the rise time;
- for each measure (bL body lean, tL trunk lean, bR board roll; beside them pL the physics' line, bank the physics' bank,
  lean and tT the gauge's): the steepest rise over 0.1 / 0.2 / 0.3 / 0.5 s (n = the nearest whole number of samples), from
  the press - 0.5 s to its own peak; its peak and cut mark; the time to its peak from the press and from bL's onset;
- the body line's fore-aft angle `bF` (+ toward the nose) at the press and at bL's peak.
"""
import json
import os
import statistics as stt
import sys

MEASURES = ('bL', 'tL', 'bR', 'pL', 'bank', 'lean', 'tT')
WINDOWS = (0.1, 0.2, 0.3, 0.5)
RATES = (60, 30, 25)


def q(v, p):
    v = sorted(x for x in v if x is not None)
    if not v:
        return None
    a = p * (len(v) - 1)
    lo = int(a)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (a - lo)


def fm(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def dist(v, n=1):
    v = [x for x in v if x is not None]
    if not v:
        return '-'
    return f'{fm(q(v, .5), n)} ({fm(q(v, .1), n)}..{fm(q(v, .9), n)})'


def ride_rows(path):
    S, O, fell = {}, {}, {}
    for line in open(path):
        r = json.loads(line)
        if r.get('script') != 'hisway:sline':
            continue
        if r['kind'] == 'summary':
            fell[r['wave']] = r.get('fellAfterStand')
        elif r['kind'] in ('s', 'o') and 'tS' in r:
            (S if r['kind'] == 's' else O).setdefault(r['wave'], {})[round(r['tS'] * 60)] = r
    return S, O, fell


def median_smooth(x, k):
    h = k // 2
    return [stt.median([x[j] for j in range(max(0, i - h), min(len(x), i + h + 1))]) for i in range(len(x))]


def resample(t60, x60, fps, t_press):
    """Samples at the rate: 60 as recorded; 30 every second frame from the press; 25 interpolated at the press + k/25."""
    if fps == 60:
        return t60, x60
    if fps == 30:
        i0 = t60.index(t_press)
        idx = [i for i in range(len(t60)) if (i - i0) % 2 == 0]
        return [t60[i] for i in idx], [x60[i] for i in idx]
    out_t, out_x = [], []
    k = int((t60[0] - t_press) * fps) - 1
    while True:
        t = t_press + k / fps
        k += 1
        if t < t60[0] - 1e-9:
            continue
        if t > t60[-1] + 1e-9:
            break
        # The standing frames are consecutive at 1/60 s.
        j = max(0, min(len(t60) - 2, int((t - t60[0]) * 60 + 1e-9))) if len(t60) > 1 else 0
        a, b = t60[j], t60[min(j + 1, len(t60) - 1)]
        f = 0.0 if b == a else (t - a) / (b - a)
        xa, xb = x60[j], x60[min(j + 1, len(t60) - 1)]
        out_t.append(t)
        out_x.append(None if xa is None or xb is None else xa + f * (xb - xa))
    return out_t, out_x


def crossing(t, x, i0, thr):
    for j in range(i0, len(x)):
        if x[j] is None:
            continue
        if x[j] >= thr:
            if j == i0 or x[j - 1] is None:
                return t[j]
            return t[j - 1] + (thr - x[j - 1]) / (x[j] - x[j - 1]) * (t[j] - t[j - 1])
    return None


def analyse(t, x, fps, t_press, t_end, onset_rule):
    """One measure at one rate. Returns the peak (index, time, value), the steepest rises and, with onset_rule, the onset."""
    k = 5 if fps == 60 else 3
    ok = [i for i, v in enumerate(x) if v is not None]
    if not ok:
        return None
    xs = median_smooth([x[i] if x[i] is not None else x[ok[0]] for i in range(len(x))], k)
    span = [i for i in range(len(t)) if t_press - 1e-9 <= t[i] <= t_end + 1e-9 and x[i] is not None]
    if not span:
        return None
    ip = max(span, key=lambda i: xs[i])
    out = {'ip': ip, 'tPeak': t[ip], 'peak': x[ip], 'fromPress': t[ip] - t_press}
    lo = next((i for i in range(len(t)) if t[i] >= t_press - 0.5 - 1e-9), 0)
    for w in WINDOWS:
        n = max(1, round(w * fps))
        best = None
        for i in range(lo, ip - n + 1):
            if x[i] is None or x[i + n] is None:
                continue
            r = (x[i + n] - x[i]) / (n / fps)
            best = r if best is None or r > best else best
        out[f'r{w}'] = best
        out[f'w{w}'] = n / fps
    if onset_rule:
        h = 2 if fps == 60 else 1
        lo1 = next((i for i in range(len(t)) if t[i] >= t_press - 1.0 - 1e-9), 0)
        start = None
        for i in range(ip - 1, lo1 - 1, -1):
            nb = [xs[j] for j in range(i - h, i + h + 1) if 0 <= j < len(xs) and j != i]
            if nb and all(xs[i] <= v for v in nb) and xs[i] <= xs[ip] - 5:
                start = i
                break
        if start is None:
            out['onset'] = None
            return out
        base_pts = [x[j] for j in range(len(t)) if t[start] - 0.3 - 1e-9 <= t[j] <= t[start] + 1e-9 and x[j] is not None]
        base = stt.median(base_pts)
        peak = x[ip]
        out['base'] = base
        out['onset'] = crossing(t, x, start, base + 5)
        out['t10'] = crossing(t, x, start, base + 0.1 * (peak - base))
        out['t90'] = crossing(t, x, start, base + 0.9 * (peak - base))
        if out['t10'] is not None and out['t90'] is not None and out['t90'] > out['t10']:
            out['rise'] = out['t90'] - out['t10']
            out['riseRate'] = 0.8 * (peak - base) / out['rise']
        out['fromOnset'] = None if out['onset'] is None else t[ip] - out['onset']
    return out


RUN, BODY = 'b2/A0', 'body/b2/A0'


def main():
    root, seeds = sys.argv[1], [int(s) for s in sys.argv[2].split(',')]
    show = '--rows' in sys.argv
    # 3.9q phase 2: `--run p2/sl/R` reads that run (its body rows under p2/body/sl/R); default phase 1's b2/A0.
    global RUN, BODY
    if '--run' in sys.argv:
        RUN = sys.argv[sys.argv.index('--run') + 1]
        head, tail = RUN.split('/', 1) if RUN.startswith('p2/') else ('', RUN)
        BODY = f'{head}/body/{tail}' if head else f'body/{tail}'
    turns = []
    for seed in seeds:
        S, O, fell = ride_rows(os.path.join(root, *RUN.split('/'), f'big_s{seed}.jsonl'))
        d = os.path.join(root, *BODY.split('/'))
        for name in sorted(os.listdir(d)):
            if not name.startswith(f'big_s{seed}_w'):
                continue
            rows = [json.loads(line) for line in open(os.path.join(d, name))]
            meta = rows[0]
            wave = meta['wave']
            k = {round(r['tS'] * 60): r for r in rows if r['kind'] == 'k'}
            frames = sorted(k)
            if not frames:
                continue
            last = frames[-1]
            by = {}
            for f in frames:
                if k[f]['ph'] in (1, 2) and k[f]['turn']:
                    by.setdefault(k[f]['turn'], []).append(f)
            fall_t = fell.get(wave)
            for n, fs in sorted(by.items()):
                f0, f1 = fs[0], fs[-1]
                st = S.get(wave, {}).get(f0, {}).get('st') or 0
                sg = 1 if st > 0 else -1
                toes = 1 if (k[f0].get('steer') or 0) * (1 if meta.get('stance') == 'regular' else -1) <= 0 else -1
                end_f = min(f1 + 30, last)
                falls = fall_t is not None and fall_t <= f1 / 60 + 0.5 + 1e-9
                lo_f = max(frames[0], f0 - 60)
                span = [f for f in range(lo_f, end_f + 1) if f in k]
                t60 = [f / 60 for f in span]
                series = {}
                for m in MEASURES:
                    if m == 'bank':
                        series[m] = [sg * O[wave][f]['bank'] if f in O.get(wave, {}) else None for f in span]
                    else:
                        series[m] = [None if k[f].get(m) is None else toes * k[f][m] for f in span]
                series['bF'] = [k[f].get('bF') for f in span]
                res = {}
                for fps in RATES:
                    tp = f0 / 60
                    for m in MEASURES:
                        t, x = resample(t60, series[m], fps, tp)
                        res[(fps, m)] = analyse(t, x, fps, tp, end_f / 60, m == 'bL')
                    b = res[(fps, 'bL')]
                    for m in MEASURES:
                        a = res[(fps, m)]
                        if a and b and b.get('onset') is not None:
                            a['fromBodyOnset'] = a['tPeak'] - b['onset']
                bl = res[(60, 'bL')]
                bf_press = series['bF'][span.index(f0)] if f0 in span else None
                bf_peak = None
                if bl:
                    fpk = round(bl['tPeak'] * 60)
                    bf_peak = series['bF'][span.index(fpk)] if fpk in span else None
                turns.append({'seed': seed, 'wave': wave, 'turn': n, 'ph': ph_of(k[f0]), 'side': 'toes' if toes > 0 else 'heels',
                              'end': 'fall' if falls else 'held', 'len': (f1 - f0) / 60, 'res': res, 'bF': (bf_press, bf_peak)})
    report(turns, seeds, show)


def ph_of(r):
    return r['ph']


def report(turns, seeds, show):
    print(f'### {RUN}, `hisway:sline`, seeds {",".join(map(str, seeds))}: {len(turns)} turns; angles + toward the turn, deg; rates deg/s; times s')
    for ph, label in ((1, 'up'), (2, 'down')):
        for end in ('fall', 'held'):
            ts = [t for t in turns if t['ph'] == ph and t['end'] == end]
            if not ts:
                continue
            print(f"\n#### {label} turns that {'fall (the peak cut: the lean at the fall)' if end == 'fall' else 'hold'}: {len(ts)}")
            print('\n**The onset rule on the body lean (feet to shoulders)**, p50 (p10..p90):\n')
            print('| rate | onset found | baseline | peak | time to peak from the onset | from the press | 10-90 % rise time | mean rate over it | the body line fore-aft at the press / at the peak |')
            print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
            for fps in RATES:
                b = [t['res'][(fps, 'bL')] for t in ts if t['res'][(fps, 'bL')]]
                found = [x for x in b if x.get('onset') is not None]
                fa = ' / '.join(dist([t['bF'][i] for t in ts]) for i in (0, 1)) if fps == 60 else ''
                print(f"| {fps} | {len(found)} of {len(ts)} | {dist([x.get('base') for x in found])} | {dist([x['peak'] for x in b])} | {dist([x.get('fromOnset') for x in found], 2)} | {dist([x['fromPress'] for x in b], 2)} | {dist([x.get('rise') for x in found], 2)} | {dist([x.get('riseRate') for x in found], 0)} | {fa} |")
            print('\n**Each measure**: the steepest rise over 0.1 / 0.2 / 0.3 / 0.5 s (the actual windows at 25 fps are 0.08 / 0.2 / 0.32 / 0.52 s); its peak; the time to its peak from the press and from the body lean\'s onset, p50 (p10..p90):\n')
            print('| measure | rate | 0.1 s | 0.2 s | 0.3 s | 0.5 s | peak | to the peak from the press | from the body lean\'s onset |')
            print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
            names = {'bL': 'body lean (feet to shoulders)', 'tL': 'trunk lean (hips to shoulders)', 'bR': 'board roll', 'pL': 'physics line (feet to torso)', 'bank': 'physics bank (o.bank)', 'lean': "gauge's lean", 'tT': "gauge's trunkTilt"}
            for m in MEASURES:
                for fps in RATES:
                    a = [t['res'][(fps, m)] for t in ts if t['res'][(fps, m)]]
                    print(f"| {names[m] if fps == 60 else ''} | {fps} | {dist([x.get('r0.1') for x in a], 0)} | {dist([x.get('r0.2') for x in a], 0)} | {dist([x.get('r0.3') for x in a], 0)} | {dist([x.get('r0.5') for x in a], 0)} | {dist([x['peak'] for x in a])} | {dist([x['fromPress'] for x in a], 2)} | {dist([x.get('fromBodyOnset') for x in a], 2)} |")
    if show:
        print('\n#### Every turn, 60 Hz: body lean onset, baseline, peak, time to peak from the onset / the press, the 10-90 % rate; the steepest 0.2 s rise of body lean / trunk lean / board roll / physics bank')
        print('\n| seed | wave | turn | type | side | end | length | onset | baseline | peak | to peak (onset / press) | 10-90 rate | 0.2 s rises bL / tL / bR / bank |')
        print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
        for t in turns:
            b = t['res'][(60, 'bL')] or {}
            rr = ' / '.join(fm((t['res'][(60, m)] or {}).get('r0.2'), 0) for m in ('bL', 'tL', 'bR', 'bank'))
            print(f"| {t['seed']} | {t['wave']} | {t['turn']} | {'up' if t['ph'] == 1 else 'down'} | {t['side']} | {t['end']} | {t['len']:.2f} | {fm(b.get('onset'), 2)} | {fm(b.get('base'))} | {fm(b.get('peak'))} | {fm(b.get('fromOnset'), 2)} / {fm(b.get('fromPress'), 2)} | {fm(b.get('riseRate'), 0)} | {rr} |")


if __name__ == '__main__':
    main()
