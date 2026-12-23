"""Raw particles for ../slice/pack.mjs from the spray of a baked liquid.

blender -b --factory-startup -P bits.py -- <cache folder, after read.py> [seed=4] [drops=170] [clumps=190] [mist=45]  ->  <cache>/raw-bits.bin

Only the spray: foam and bubbles lie where the body is white already, and their paths can't be followed.
Blender doesn't number its particles, but its spray flies free, to the letter: v' = v - g dt, x' = x + v' dt. So a particle is the
one that lies within a centimetre of where that puts it, at the speed that puts there.
What flies close together is one clump: a particle that nobody has taken, and all the free ones within its reach (5 to 15 cm) that
go its way. The clump flies as its longest-lived one does and is as big as the others lie around it. What is left over and lives
long and high is mist, in puffs; the rest are single drops.
Head: 8 int32 (0x42495453, 1, frames, rate, most in a frame, 0, 0, 0); a frame: int32 n, then n times 8 float32: id, across, up, ahead,
kind (0 drop, 1 clump, 2 mist), radius, speed, kg (a clump: its pieces as drops of 1 cm radius, which is a guess; 0: not known).
"""
import json, os, struct, sys
import numpy as np
from mathutils.kdtree import KDTree

args = sys.argv[sys.argv.index('--') + 1:]
cache = os.path.abspath(args[0])
O = dict(a.split('=') for a in args[1:])
A = json.load(open(os.path.join(cache, 'about.json')))
WIDE, OVER, REAR, G = 6.0, 0.9, 5.4, 9.81
dt, frames = 1 / A['fps'], A['read']
step = A['walks'] * dt
chance = np.random.default_rng(int(O.get('seed', 4)))
EACH = 4 / 3 * np.pi * 0.01 ** 3 * 1000  # kg a piece of Blender's spray is taken for: a drop of 1 cm radius; Blender gives none
FEW, LONG = 6, 10  # particles that make a clump; frames that make a flight long


def tree(points):
    made = KDTree(len(points))
    for i, p in enumerate(points):
        made.insert(p, i)
    made.balance()
    return made


# 1. Paths: for every particle of every frame its number.
place, speed, names, trees, births, last = [], [], [], [], {}, {}
total = missed = 0
for n in range(frames):
    d = np.load(os.path.join(cache, 'bits', '%04d.npz' % n))
    p = d['spray_place'].astype(float) if 'spray_place' in d else np.zeros((0, 3))
    v = d['spray_speed'].astype(float) if len(p) else p
    ok = (p[:, 0] > -0.3) & (p[:, 0] < WIDE + OVER + 0.3) & (p[:, 1] > 0) & (p[:, 1] < A.get('kept', 8.0))
    p, v = p[ok], v[ok]
    name = np.full(len(p), -1)
    if n and len(p) and len(place[-1]):
        v1 = speed[-1] - [0, 0, G * dt]
        to = place[-1] + v1 * dt - [0, step, 0]
        now = tree(p)
        best = np.full(len(p), 1e9)
        for i in range(len(to)):
            for _, j, far in now.find_range(to[i], 0.012):
                off = far + 0.03 * np.abs(v[j] - v1[i]).max()
                if off < 0.03 and off < best[j]:
                    best[j], name[j] = off, names[-1][i]
        # Two of the new ones can't be the same old one: the nearer keeps the number.
        order = np.argsort(best)
        _, one = np.unique(name[order], return_index=True)
        keep = np.zeros(len(p), bool)
        keep[order[one]] = True
        name[~keep] = -1
    new = np.nonzero(name < 0)[0]
    name[new] = total + np.arange(len(new))
    total += len(new)
    for i in new:
        births[int(name[i])] = n
    for i in name:
        last[int(i)] = n
    place.append(p); speed.append(v); names.append(name)
life = np.array([last[i] - births[i] + 1 for i in range(total)])
born = np.array([births[i] for i in range(total)])
print('%d pieces of spray, %d a frame; frames they last, 10/50/90 %%: %s' % (total, np.mean([len(p) for p in place]), np.percentile(life, [10, 50, 90])), flush=True)

# 2. Who flies with whom, frame by frame, among those born since: the longest flights choose first.
taken = np.zeros(total, bool)
row = [np.full(total, -1, np.int32) for _ in range(frames)]
for n in range(frames):
    row[n][names[n]] = np.arange(len(names[n]))
groups = []  # leader, members, kind
for n in range(frames):
    p, v, name = place[n], speed[n], names[n]
    free = np.nonzero(~taken[name] & (born[name] == n) & (life[name] >= 4))[0] if len(name) else []
    if not len(free):
        continue
    here = np.nonzero(~taken[name])[0]
    now = tree(p[here])
    for i in free[np.argsort(-life[name[free]] * chance.uniform(0.5, 1, len(free)))]:
        if taken[name[i]]:
            continue
        reach = 0.05 + 0.10 * chance.random() ** 2
        near = [here[j] for _, j, _ in now.find_range(p[i], reach)]
        near = [j for j in near if not taken[name[j]] and np.abs(v[j] - v[i]).max() < 0.7]
        if len(near) >= FEW:
            who = name[near]
            taken[who] = True
            groups.append((name[i], who, 1, 0))
# Mist: the long flights nobody took, in puffs of what is within 0.3 m.
for n in range(0, frames, 2):
    p, v, name = place[n], speed[n], names[n]
    free = np.nonzero(~taken[name] & (life[name] >= LONG) & (born[name] >= n - 1) & (born[name] <= n))[0] if len(name) else []
    if not len(free):
        continue
    now = tree(p[free])
    for i in free[chance.permutation(len(free))]:
        if taken[name[i]]:
            continue
        near = [free[j] for _, j, _ in now.find_range(p[i], 0.3)]
        near = [j for j in near if not taken[name[j]] and np.abs(v[j] - v[i]).max() < 1.2]
        if len(near) >= 4 and chance.random() < 0.5:
            who = name[near]
            taken[who] = True
            groups.append((name[i], who, 2, 0))
single = np.nonzero(~taken & (life >= 4))[0]
# A drop of the sea is a few millimetres to two centimetres across; most are small. Blender gives no size.
for i in single:
    groups.append((i, [i], 0, float(np.clip(0.006 * np.exp(0.5 * chance.standard_normal()), 0.003, 0.02))))

# So many at a time on a metre of crest: a third more than the packer has places for. Which ones is chance.
want = [float(O.get(k, v)) for k, v in (('drops', 170), ('clumps', 190), ('mist', 45))]
have = [sum(life[g[0]] for g in groups if g[2] == k) / frames / (WIDE + OVER) for k in range(3)]
share = [min(1, w / max(h, 1e-9)) for w, h in zip(want, have)]
print('there are %.0f drops, %.0f clumps, %.0f puffs at a time on a metre' % tuple(have))

# 3. The slab's ends: each is kept by the weight of the place where it was born, so the two ends together show it once.
frame = [[] for _ in range(frames)]
ease = lambda t: t * t * (3 - 2 * t)
count = [0, 0, 0]
number = 0
for lead, who, kind, radius in groups:
    x0 = place[born[lead]][row[born[lead]][lead]][0]
    weight = 0 if x0 < 0 or x0 >= WIDE + OVER else ease(x0 / OVER) if x0 < OVER else 1 if x0 < WIDE else 1 - ease((x0 - WIDE) / OVER)
    if chance.random() >= weight * share[kind]:
        continue
    number += 1
    count[kind] += 1
    sizes = []
    for n in range(born[lead], born[lead] + life[lead]):
        i = row[n][lead]
        p, v = place[n][i], speed[n][i]
        if kind:
            js = row[n][who]
            js = js[js >= 0]
            around = np.linalg.norm(place[n][js] - p, axis=1)
            sizes.append(np.clip(1.1 * np.sqrt(np.mean(around ** 2)), 0.04, 0.16) if kind == 1 else np.clip(1.2 * np.sqrt(np.mean(around ** 2)), 0.1, 0.31))
        frame[n].append([number, p[0], p[2], p[1], kind, radius, np.linalg.norm(v), len(who) * EACH if kind == 1 else 0])
    if kind:  # evened over a few frames: members come and go
        s = np.convolve(np.pad(sizes, 3, 'edge'), np.ones(7) / 7, 'valid')
        for k, n in enumerate(range(born[lead], born[lead] + life[lead])):
            frame[n][-1][5] = s[k]
with open(os.path.join(cache, 'raw-bits.bin'), 'wb') as f:
    f.write(struct.pack('<8i', 0x42495453, 1, frames, A['fps'], max(map(len, frame)), 0, 0, 0))
    for rows in frame:
        f.write(struct.pack('<i', len(rows)) + np.array(rows, '<f4').reshape(-1, 8).tobytes())
a = np.concatenate([np.array(r).reshape(-1, 8) for r in frame])
print('%d drops, %d clumps, %d puffs of mist; at a time on a metre of crest %s; particles in a clump, median %d' % (*count, ', '.join('%.0f' % ((a[:, 4] == k).sum() / frames / WIDE) for k in range(3)), np.median([len(g[1]) for g in groups if g[2] == 1] or [0])))
