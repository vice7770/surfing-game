"""3.9v's own reader of the raw rows (3.9u's T1, T2 and this round's arms): one ride = one list of steps.

A step merges the probe's rows of the same script, wave and tS (60 Hz): f (frameRow), o (onsetRow), w (wobbleRow),
b (budgetRow), lc (the contact force, world, N), p (the pitch ledger's feet load). Only the fields in KEEP are kept.
Usage as a module: rides = load(root, variant) -> {(variant, seed, wave, script): {'sum': summary, 'steps': [step, ...]}}
A cache (pickle) is written beside the scratch runs, never in the repository:  <root>/../cache/<variant>_s<seed>.pkl
Run with python3 -I.
"""
import json, os, pickle, sys

KEEP = {
    'f': ('t', 'ph', 'at', 'vW', 'vG', 'crs', 'yaw', 'st', 'tr', 'sc', 'res', 'mg', 'gr', 'kn', 'lim', 'm1', 'm2', 'm3', 'mf', 'ps', 'fl', 'ft'),
    'o': ('hdg', 'roll', 'rail', 'bank', 'bankRate', 'ask', 'cap', 'want', 'aRaw', 'aRest', 'aRoom', 'aBite', 'sw', 'swT', 'hip', 'aSat',
          'dep', 'yd', 'rRider', 'rPress', 'rBuoy', 'rFins', 'rRails', 'rTot', 'yPress', 'yRider', 'yFins', 'yTot', 'pM', 'uA', 'uT', 'pRoll', 'pBank', 'pYaw',
          'rRoll', 'rBank', 'rYaw', 'sRail', 'tw', 'twA', 'twAct', 'vS', 'pl'),
    'w': ('lr', 'le', 'lv', 'lf', 'lL', 'lk', 'lh', 'lLen', 'aT', 'ank', 'cA', 'cPA', 'cSA', 'cTA', 'cOA', 'cFA', 'cH', 'cW', 'cR', 'cM', 'cT',
          'cHalf', 'cPast', 'cAl', 'bey', 'wp', 'fz', 'hd', 'kt', 'kn', 'vx', 'vz', 'copX', 'p', 'om', 'uy', 'pfX', 'pfY', 'pfZ', 'ffin', 'twT', 'lrr'),
    'b': ('fv', 'aoc', 'cs', 'fh', 'ff', 'cb', 'vSh', 'vAl', 'dX', 'dZ', 'vb', 'vr', 'w', 'sl', 'sy', 'brk', 'vfr', 'bf', 'bu', 'wet',
          'Fb', 'Fp', 'Fam', 'Ffr', 'Ffin', 'Frl', 'Frw', 'kSp', 'kDep', 'kLean', 'kRail', 'kP'),
    'lc': ('cf',),
    'p': ('N', 'Nz', 'S', 'L', 'Lz', 'at', 'ap', 'pit', 'hC'),
    # 3.9v's own rows (the arms' probe): the knees' tap.
    'kv': None,
}
RENAME = {('w', 'kn'): 'hk', ('w', 'p'): 'wp_roll', ('b', 'w'): 'flow', ('p', 'at'): 'attack', ('w', 'yd'): 'wyd', ('f', 't'): 't'}


def parse(path, variant, seed):
    rides = {}
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"'):
                continue
            k = line[9:line.index('"', 9)]
            if k == 'summary':
                d = json.loads(line)
                rides.setdefault((variant, seed, d.get('wave'), d.get('script')), {'sum': None, 'steps': {}})['sum'] = d
                continue
            if k not in KEEP:
                continue
            d = json.loads(line)
            tS = d.get('tS')
            if tS is None:
                continue
            rd = rides.setdefault((variant, seed, d.get('wave'), d.get('script')), {'sum': None, 'steps': {}})
            st = rd['steps'].setdefault(round(tS * 60), {'tS': tS})
            keep = KEEP[k]
            if keep is None:
                for key, val in d.items():
                    if key not in ('kind', 'script', 'wave', 'tS'):
                        st['kv_' + key] = val
                continue
            for key in keep:
                if key in d:
                    st[RENAME.get((k, key), key)] = d[key]
    out = {}
    for key, rd in rides.items():
        out[key] = {'sum': rd['sum'], 'steps': [rd['steps'][n] for n in sorted(rd['steps'])]}
        for n, s in zip(sorted(rd['steps']), out[key]['steps']):
            s['n'] = n
    return out


def load(root, variant, seeds=(1, 2, 3, 4, 5), swell='big', cache=None):
    cache = cache or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(root))), 'cache') if False else (cache or os.environ.get('CACHE'))
    rides = {}
    for s in seeds:
        path = f'{root}/{variant}/{swell}_s{s}.jsonl'
        if not os.path.exists(path):
            continue
        cp = None
        if cache:
            tag = os.path.abspath(root).replace('/', '_')[-60:]
            cp = os.path.join(cache, f'{tag}_{variant}_s{s}.pkl')
            if os.path.exists(cp) and os.path.getmtime(cp) >= os.path.getmtime(path) and os.path.getmtime(cp) >= os.path.getmtime(__file__):
                with open(cp, 'rb') as fh:
                    rides.update(pickle.load(fh))
                continue
        part = parse(path, variant, s)
        if cp:
            with open(cp, 'wb') as fh:
                pickle.dump(part, fh, protocol=pickle.HIGHEST_PROTOCOL)
        rides.update(part)
    return rides


if __name__ == '__main__':
    root, variant = sys.argv[1], sys.argv[2]
    seeds = tuple(int(x) for x in sys.argv[3].split(',')) if len(sys.argv) > 3 else (1, 2, 3, 4, 5)
    r = load(root, variant, seeds)
    print(variant, len(r), 'rides', sum(len(v['steps']) for v in r.values()), 'steps')
