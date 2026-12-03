"""3.8u: the Compress turns split by the steer's side (REGISTRATION.md §4, a supplementary read): per arm against its base,
balance falls, lasting lost and gained, the paired H by tS 2.0 and 2.5, and the paired bank and rail toward the steer at the
release (tS 2.0) and at tS 2.25.
usage: REL=2.0 python3 -I sides.py <bench dir> <base> <arm> [<arm> ...]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bench import H, lasts, load, med, paired, show, toward  # noqa: E402
bench, base, arms = sys.argv[1], sys.argv[2], sys.argv[3:]
bl, bo, _ = load(f'{bench}/{base}')
for a in arms:
    al, ao, _ = load(f'{bench}/{a}')
    for sd in ('left', 'right'):
        ks = [k for k in bl if k.endswith(f'compress:{sd}')]
        fb = sum(1 for k in ks if bl[k].get('fell') and bl[k]['cause'] == 'balance')
        fa = sum(1 for k in ks if al.get(k, {}).get('fell') and al[k]['cause'] == 'balance')
        lost = sum(1 for k in ks if lasts(bl[k]) and not lasts(al.get(k)))
        won = sum(1 for k in ks if bl[k].get('stood') and not lasts(bl[k]) and lasts(al.get(k)))
        print(f'{a} Compress {sd}: balance {fb} -> {fa}; lost {lost}, gained {won}; '
              + show('H 2.0', paired(bo, ao, ks, lambda o, k: H(o, k, 2.0))) + '; ' + show('H 2.5', paired(bo, ao, ks, lambda o, k: H(o, k, 2.5))))
        for t in (2.0, 2.25):
            print(f'    tS {t}: ' + show('bank', paired(bo, ao, ks, lambda o, k, t=t: toward(o, k, t, 'bank'))) + '; '
                  + show('rail', paired(bo, ao, ks, lambda o, k, t=t: toward(o, k, t, 'rail'))) + '; '
                  + show('pM', paired(bo, ao, ks, lambda o, k, t=t: toward(o, k, t, 'pM'))))
