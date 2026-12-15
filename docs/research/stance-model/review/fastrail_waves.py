# Which waves' Compress and crouch turns does fastRail change on the stability bench (the 1 s turn)?
# usage: python3 -I fastrail_waves.py <full-off dir> <full-on dir>
# Falls are counted by the separation's raw cause, so take-off and whitewater falls are in (21 and 15 for Compress). The
# stability report's own classes give 9 and 3. The rides that differ are the same either way.
import sys, json, glob, os, collections
def load(d):
    out, vw = {}, {}
    for p in sorted(glob.glob(os.path.join(d, 'big_s*.jsonl'))):
        seed = int(os.path.basename(p)[5:-6])
        for l in open(p):
            r = json.loads(l)
            if r.get('kind') == 'summary': out[(r['seed'], r['wave'], r['script'])] = r
            elif r.get('kind') == 'f' and r.get('tS') is not None and r['tS'] >= 0 and r.get('vW') is not None:
                k = (seed, r['wave'], r['script']); vw[k] = max(vw.get(k, 0), r['vW']) if 1.0 <= r['tS'] <= 2.5 else vw.get(k, 0)
    return out, vw
off, vo = load(sys.argv[1]); on, vn = load(sys.argv[2])
for st in ('none', 'compress', 'crouch', 'snap'):
    rows = [k for k in off if k[2].split(':')[0] == st and k[2].split(':')[-1] in ('left', 'right') and off[k].get('stand')]
    f0 = [k for k in rows if off[k]['fell'] and off[k]['cause'] == 'balance']; f1 = [k for k in rows if on[k]['fell'] and on[k]['cause'] == 'balance']
    print(f'== {st}: {len(rows)} turns, balance falls off {len(f0)} on {len(f1)}')
    if st in ('compress', 'crouch'):
        t = lambda R, k: f"{R[k]['fellAfterStand']:.2f}" if R[k]['fell'] else 'lasts'
        for k in sorted(set(f0) | set(f1)): print(f'   s{k[0]} w{k[1]} {k[2]:15s} off {t(off,k):>6} on {t(on,k):>6} | fastest through the water, tS 1.0-2.5: {vo.get(k,0):.1f} m/s')
