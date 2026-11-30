#!/usr/bin/env python3
"""3.7a, beside and NOT registered (README §8): a feature-free control for C-B's signal. For each case j, the kept plan of
another wave that lasted on the most cases of other waves than j's (all 34, i.e. C-B's vote with every case a neighbour);
a tie to the earlier plan in the table. Reads la.py's tables. usage: python3 -I explore.py <scratch>"""
import sys
sys.argv = [sys.argv[0], 'control-free', sys.argv[1]]
exec(open(__file__.replace('explore.py', 'la.py')).read().split("# ---------------------------------------------------------------------------------------------------------------\nif MODE == 'control':")[0])
pick = {}
for j in IDS:
    others = [k for k in IDS if wave(k) != wave(j)]
    plans = [i for i in KEPT if wave(i) != wave(j)]
    pick[j] = max(plans, key=lambda i: (sum(1 for k in others if M[(i, k)]['lasts']), -N[i]))
L = lines(pick)
sg = signal(pick, [j for j in IDS if BY[j]['cause'] != 'wave'])
print(f"most-travelled plan (leave one wave out): balance {L['balance']}, median {fm(L['median'])} ({L['pairs']} pairs), lost {len(L['lost'])} {L['lost']}, "
      f"lasts {L['lasts']}; signal {sg['hits']} of 24 (chance {sg['chance']:.2f}, P {sg['p']:.4f}); picks {sorted({N[i] for i in pick.values()})}")
nb = {}
