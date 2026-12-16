"""CMA-ES over balance settings, judged by rides on recorded seas (SEARCH.md section 4, step 4).

usage: search.py <run folder> <space.json> <seeds> <generations> <control root>/<control arm> <ride command ...>

The space is a list of {name, start, unit, least, most}: a gain by its name in `space.py` (units), or 'from' and 'width' (the mix, deg),
'pace.k', 'pace.after' (s), 'land.above' (deg), 'land.k'. A point is start + x * unit, held inside its ends.
The ride command is run once a sea as `<command> <seed> <out name> <policies.json>`; it rides every policy on that sea and writes
<runs>/<out name>/<policy>/<group>/big_s<seed>.jsonl. A stopped search goes on from <run folder>/state.json.
"""
import json, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import rides, score, space
from cma import CMA


def policy(space_, x):
    """The policy of a point, and its values by name."""
    v = {p['name']: max(p.get('least', -1e9), min(p.get('most', 1e9), p['start'] + a * p['unit'])) for p, a in zip(space_, x)}
    lo = v.get('from', space.FROM)
    out = space.policy({k: u for k, u in v.items() if k in space.NAMES}, lo, lo + v.get('width', space.TO - space.FROM))
    if 'pace.k' in v:
        out['pace'] = {'k': v['pace.k'], 'after': v.get('pace.after', 0.25)}
    if 'land.k' in v:
        out['land'] = {'above': v.get('land.above', 30), 'k': v['land.k']}
    return out, v


def main():
    run, sp, seeds, gens, control, cmd = sys.argv[1], json.load(open(sys.argv[2])), [int(s) for s in sys.argv[3].split(',')], int(sys.argv[4]), sys.argv[5], sys.argv[6:]
    runs = os.path.dirname(control.rstrip('/').rsplit('/', 1)[0])
    name = os.path.basename(run.rstrip('/'))
    os.makedirs(run, exist_ok=True)
    G = ('T1', 'T2', 'C')
    C = rides.load(*control.rstrip('/').rsplit('/', 1), seeds, G)
    state = f'{run}/state.json'
    if os.path.exists(state):
        d = json.load(open(state))
        es, log = CMA.of(d['es']), d['log']
    else:
        es, log = CMA(len(sp), 0.6, 1, lam=max(12, 4 + int(3 * __import__('math').log(len(sp))))), []
    while es.gen < gens:
        g = es.gen
        rng = es.state()['rng']
        xs = es.ask()
        P = {f'c{i}': policy(sp, x)[0] for i, x in enumerate(xs)}
        P['mean'] = policy(sp, es.mean)[0]
        pol, out = f'{run}/g{g}.json', f'{name}/g{g}'
        json.dump(P, open(pol, 'w'))
        procs = [subprocess.Popen([*cmd, str(s), out, pol]) for s in seeds]
        if any(p.wait() for p in procs):
            sys.exit(f'generation {g}: a sea failed; the state is the one before it')
        S = {}
        for a in P:
            A = rides.load(f'{runs}/{out}', a, seeds, G)
            p = score.of(A, C)
            S[a] = [sum(sum(v) for v in p.values())] + [sum(v[i] for v in p.values()) for i in range(3)] + [sum(x.cl == 'balance' for k, x in A.items() if k in C), len(A)]
        es.tell(xs, [S[f'c{i}'][0] for i in range(len(xs))])
        b = max(range(len(xs)), key=lambda i: S[f'c{i}'][0])
        log.append({'gen': g, 'sigma': es.sigma, 'mean': S['mean'], 'best': S[f'c{b}'], 'point': policy(sp, xs[b])[1], 'centre': policy(sp, es.mean)[1]})
        json.dump({'es': es.state(), 'log': log}, open(state + '.new', 'w'))
        os.replace(state + '.new', state)
        for i in range(len(xs)):
            if i != b:
                shutil.rmtree(f'{runs}/{out}/c{i}', ignore_errors=True)
        f = lambda v: f'{v[0]:+.1f} (falls {v[1]:+.1f} turn {v[2]:+.1f} speed {v[3]:+.1f}; balance falls {v[4]}, rides {v[5]})'
        print(f'g{g} sigma {es.sigma:.2f} centre {f(S["mean"])} best {f(S[f"c{b}"])}', flush=True)


if __name__ == '__main__':
    main()
