# clock.py <run without ending> <index of the ride, or part of its name> [from] [to] [step]: one ride on one clock, 0 = the highest nose the beach sees; angles deg, + toward the beach for body and deck, shoulders + thrown to the beach, - wound up the wave
import json, sys, warnings
import numpy as np
warnings.simplefilter('ignore')
def read(p):
    L = [json.loads(l) for l in open(p + '.jsonl') if l.strip()]; cols = next(d['columns'] for d in L if d.get('columns')); m = np.memmap(p + '.f32', dtype=np.float32, mode='r').reshape(-1, len(cols))
    return {k: i for i, k in enumerate(cols)}, [(d, np.asarray(m[d['at']:d['at'] + d['count']], float)) for d in L if d.get('kind') == 'ride' and d.get('count')]
def clock(c, d, x):
    g = lambda k: x[:, c[k]]; t = g('t'); f = d.get('fell'); e = len(t) if f is None else min(len(t), int(np.searchsorted(t, f)))
    q = [g(u) for u in ('qx', 'qy', 'qz', 'qw')]; nx = 2 * (q[0] * q[2] + q[3] * q[1]); ny = 2 * (q[1] * q[2] - q[3] * q[0]); nz = 1 - 2 * (q[0] ** 2 + q[1] ** 2)
    se = np.degrees(np.arctan2(ny, -nx)); av = np.degrees(np.unwrap(np.arctan2(-nz, -nx))); vis = np.hypot(nx, ny); b = int(np.where(g('snap') > .5)[0][0])
    al = [i for i in range(max(0, b - 6), e) if vis[i] >= .35 and av[i] > -30]; top = al[int(np.argmax(se[al]))]
    r = dict(t=t, seen=se, above=av, top=top, end=e, button=b, sp=np.sqrt(sum((g(a) - g(u)) ** 2 for a, u in (('vx', 'flowx'), ('vy', 'flowy'), ('vz', 'flowz')))), body=np.degrees(np.arctan2(g('hz') - g('z'), g('hy') - g('y'))), behind=g('ahead') + g('hz') - g('z'), up=np.gradient(g('hy'), t), over=np.hypot(g('hy') - g('y'), g('hz') - g('z')), water=np.degrees(np.arctan(np.hypot(g('slopeX'), g('slopeZ')))))
    for k in ('face', 'load', 'roll', 'twist', 'swing', 'cap', 'ext', 'copx', 'copz', 'stick', 'snap', 'wallPhase', 'tailUnder', 'faceHeight', 'wetted', 'hy', 'y', 'spin'): r[k] = g(k)
    return r
if __name__ == '__main__':
    c, R = read(sys.argv[1]); w = sys.argv[2]; d, x = R[int(w)] if w.lstrip('-').isdigit() else next(r for r in R if w in r[0]['name']); lo, hi, st = (float(v) for v in (sys.argv[3:6] + ['-0.9', '0.6', '0.1'][len(sys.argv) - 3:])); r = clock(c, d, x); T, t = r['top'], r['t']; dt = np.median(np.diff(t))
    print(f"{d['name']}: highest nose {r['seen'][T]:.0f} at {t[T]:.2f} s after the stand, fell {d.get('fell')} ({d.get('cause')}), the wave {r['faceHeight'][T]:.2f} m high; the button {t[r['button']] - t[T]:+.2f} s")
    print('   s | nose beach above | deck body | crest behind the body m | height | water | load | m/s through | hips up m/s, over the deck m | shoulders trunk | legs m | feet across, along cm | tail under cm | act')
    for o in np.arange(lo, hi + 1e-6, st):
        i = T + int(round(o / dt))
        if 0 <= i < len(t): print(f"{o:5.2f}{'*' if i >= r['end'] else ' '}| {r['seen'][i]:4.0f} {r['above'][i]:5.0f} | {r['roll'][i]:4.0f} {r['body'][i]:4.0f} | {r['behind'][i]:4.1f} | {r['face'][i]:4.2f} | {r['water'][i]:3.0f} | {r['load'][i]:4.2f} | {r['sp'][i]:4.1f} | {r['up'][i]:4.1f} {r['over'][i]:4.2f} | {r['twist'][i]:4.0f} {r['swing'][i]:4.0f} | {r['ext'][i]:5.2f} | {100 * r['copx'][i]:4.0f} {100 * r['copz'][i]:4.0f} | {100 * r['tailUnder'][i]:4.0f} | {r['wallPhase'][i]:.0f}")
