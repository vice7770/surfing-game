"""3.8s: his way reversed, the symmetric read (README §4): balance falls 0.25 s or more sooner AND later in the arm than in the
base, and, among sooner ones, those at the arm's last standing frame slower than 5 m/s but not crawling (>= 3 m/s, rule 5's
2026-12-02 'Physics decides' below about 2-3 m/s). usage: python3 -I hisway_sym.py <base dir> <arm dir> <TURN_FOR> <big|med>"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

b_dir, a_dir, tf, g = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]


def read(d):
    out = {}
    for k, r in R.load(d, g, (1, 2, 3), lambda s: s.startswith('hisway:rev')).items():
        if not (r.label and r.label.get('stood')):
            continue
        st = [f for f in R.ordered(r) if 'res' in f]
        out[k] = (r.label, st[-1].get('vS') if st else None)
    return out


b, a = read(b_dir), read(a_dir)
ks = sorted(set(a) & set(b))
bal = lambda l: l.get('fell') and l.get('cause') == 'balance'  # noqa: E731
T = lambda l: l['fellAt'] if l.get('fell') else 99.0  # noqa: E731
sooner = [k for k in ks if bal(a[k][0]) and T(a[k][0]) <= T(b[k][0]) - 0.25]
later = [k for k in ks if bal(b[k][0]) and T(b[k][0]) <= T(a[k][0]) - 0.25]
mid = [k for k in sooner if a[k][1] is not None and 3.0 <= a[k][1] < 5.0]
crawl = [k for k in sooner if a[k][1] is not None and a[k][1] < 3.0]
print(f'{a_dir.split("/runs/")[-1]} vs {b_dir.split("/runs/")[-1]} {g}: balance falls 0.25 s+ sooner in the arm {len(sooner)}, later {len(later)}; '
      f'sooner at the arm\'s 3-5 m/s {len(mid)} {mid}, below 3 m/s {len(crawl)}')
