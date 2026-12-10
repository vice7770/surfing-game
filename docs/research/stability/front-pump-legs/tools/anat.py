"""3.9p Part 1: per pump, per ride: the legs, the feet's load, the body's rise, the board, the reserve. Lost rides in full;
lasted pump rides summarised for contrast. Read only."""
import sys, statistics as stt; sys.path.insert(0, __import__('os').path.dirname(__file__))
from common import *
CATCH = 9.81 * (73 / 20000) ** 0.5  # projectionCatch at KNEE_STIFFNESS, m/s
def pump_metrics(pr, hr, k, tend=None):
    F, W, B = idx(pr['f']), idx(pr['w']), idx(pr['b'])
    HF, HW, HB = idx(hr['f']), idx(hr['w']), idx(hr['b'])
    n0 = round(PRESS[k] * 60); n1 = n0 + 30
    if tend is not None: n1 = min(n1, round(tend * 60))
    w0 = W.get(n0)
    if not w0: return None
    m = {'lr0': w0['lr']}
    lrs, lfs, lvs, res, pit, dpit, droll, dsy, lim = [], [], [], [], [], [], [], [], []
    for n in range(n0, n1 + 1):
        f, w, b = F.get(n), W.get(n), B.get(n)
        hf, hb = HF.get(n), HB.get(n)
        if not (f and w and b): continue
        c = (n - n0) / 60
        lrs.append((w['lr'], c)); lfs.append((w['lf'] / BW, c)); lvs.append((w['lv'], c, w['lrr']))
        res.append((f['res'], c, f['lim'], (hf or {}).get('res')))
        if hb:
            dpit.append((pitch(b) - pitch(hb), c)); droll.append((rollv(b) - rollv(hb), c)); dsy.append((b['sy'] - hb['sy'], c))
    if not lrs: return None
    m['drop'] = m['lr0'] - min(x for x, _ in lrs)
    up = [x for x in lvs if x[1] >= 0.25]
    m['rrMax'] = max((x[2] for x in up), default=0)
    m['lfMax'], m['lfMaxC'] = max(lfs) if lfs else (0, 0)
    dn = [x for x in lfs if x[1] < 0.25]
    m['lfMinDown'], m['lfMinDownC'] = min(dn) if dn else (0, 0)
    m['lfMin'], m['lfMinC'] = min(lfs)
    m['lvMax'], m['lvMaxC'] = max((x[0], x[1]) for x in lvs)
    m['lvEnd'] = lvs[-1][0]
    r = min(res, key=lambda x: x[0]); m['resMin'], m['resMinC'], m['resLim'] = r[0], r[1], r[2]
    m['dres'] = min((x[0] - x[3]) for x in res if x[3] is not None) if any(x[3] is not None for x in res) else None
    if dpit:
        m['dPitMin'] = min(dpit)[0]; m['dPitMax'] = max(dpit)[0]; m['dRollAbs'] = max(abs(x) for x, _ in droll)
        m['dSyMax'] = max(dsy)[0]; m['dSyMin'] = min(dsy)[0]
    return m
def fall_onset(pr, hr):
    s = pr['summary']; t1 = s['fellAfterStand']
    F = idx(pr['f']); HF = idx(hr['f'])
    nf = round(t1 * 60)
    # first divergence of the reserve (pump below hold by > 0.15) from the first press
    div = None
    for n in range(60, nf + 1):
        f, hf = F.get(n), HF.get(n)
        if f and hf and f.get('res') is not None and hf.get('res') is not None and hf['res'] - f['res'] > 0.15:
            div = (n / 60, f['lim']); break
    # the ending limit's run: last frame with that limit's value >= 0.5 (margin for balance, flight for lost board)
    key = 'mg' if (s['cause'] or '').startswith('bal') else 'fl'
    last = None
    for n in range(60, nf + 1):
        f = F.get(n)
        if f and f.get(key) is not None and f[key] >= (0.5 if key == 'mg' else 0.999): last = n / 60
    return t1, s['cause'], div, key, last
def fmt(m):
    if not m: return '-'
    return (f"drop{m['drop']:.3f} rr{m['rrMax']:+.2f} lfMax{m['lfMax']:.2f}@{m['lfMaxC']:.2f} lfMinDn{m['lfMinDown']:+.2f}@{m['lfMinDownC']:.2f} "
            f"lvMax{m['lvMax']:+.2f}@{m['lvMaxC']:.2f} lvEnd{m['lvEnd']:+.2f} res{m['resMin']:.2f}@{m['resMinC']:.2f}{m['resLim'][:3]} "
            f"dPit[{m.get('dPitMin',0):+.1f},{m.get('dPitMax',0):+.1f}] dRoll{m.get('dRollAbs',0):.1f} dSy[{m.get('dSyMin',0)*100:+.1f},{m.get('dSyMax',0)*100:+.1f}]cm")
if __name__ == '__main__':
    arms = sys.argv[1].split(','); stances = sys.argv[2].split(',')
    for a in arms:
        for st in stances:
            P = pairs(a, st)
            print(f'##### {a} {st}: {len(P)} lasted holds, {sum(fell(p[2]["summary"]) for p in P)} lost')
            lasted = {k: [] for k in range(6)}
            for seed, wave, pr, hr in P:
                s = pr['summary']
                if fell(s):
                    t1, cause, div, key, last = fall_onset(pr, hr)
                    kf, cf = phase(t1)
                    print(f' LOST s{seed} w{wave} fell {t1:.3f} {cause} = pump {kf} at {cf:.3f} s; first diverged {div[0] if div else None} ({phase(div[0]) if div else ""} {div[1] if div else ""}); {key} last ok {last} {phase(last) if last else ""}')
                    for k in range(kf + 1):
                        print(f'   pump {k}: {fmt(pump_metrics(pr, hr, k, t1))}')
                else:
                    for k in range(6):
                        m = pump_metrics(pr, hr, k)
                        if m: lasted[k].append(m)
            for k in (0, 1, 2):
                L = lasted[k]
                if not L: continue
                md = lambda x: stt.median([m[x] for m in L if m.get(x) is not None])
                mx = lambda x: max(m[x] for m in L if m.get(x) is not None)
                print(f'  lasted pump {k} (n {len(L)}) median: drop{md("drop"):.3f} rr{md("rrMax"):+.2f} lfMax{md("lfMax"):.2f} (max {mx("lfMax"):.2f}) lfMinDn{md("lfMinDown"):+.2f} lvMax{md("lvMax"):+.2f} (max {mx("lvMax"):.2f}) lvEnd{md("lvEnd"):+.2f} res{md("resMin"):.2f} dPit[{md("dPitMin"):+.1f},{md("dPitMax"):+.1f}] dSy[{md("dSyMin")*100:+.1f},{md("dSyMax")*100:+.1f}]')
