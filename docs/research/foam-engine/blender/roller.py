"""A breaking bore as a liquid in Blender (Mantaflow, FLIP) with the spray, foam and bubbles that leave it.

blender -b --factory-startup -t 4 -P roller.py -- <cache folder> [name=value ...]

Shallow water runs in at the front (+y, the beach side) and meets deep water that stands before a wall: the bore this makes walks
forward at its own even pace, with the roller on it, and the depth behind it sets itself. (With a sill for the water to leave
over, the roller's place drifted by metres.) The box is seen from the water behind; from the still water ahead the bore runs at
`pace`. x runs along the crest, z is up, metres and seconds (at 30
frames a second Blender's liquid falls and flies in true metres and seconds; measured with a thrown ball of water).
Afterwards the cache folder holds the liquid, its surface and its particles, frame by frame, `scene.blend` and `about.json`.
"""
import json, math, os, sys, time
import bpy

O = dict(cell=0.07, wide=6.9, high=3.0, deep=0.45, pace=6.5, toe=4.6, surge=2.0, sill=0.0, settle=2.0, keep=3.7, fps=30, chop=0.2, rough=0.0, stir=0.0, seed=4,
         threads=4, mesh=2, narrow=4, steps=6, cfl=1.5, flip=0.97,
         crest0=2.0, crest1=8.0, air0=5.0, air1=20.0, energy0=1.0, energy1=5.0, crests=40, airs=8, rises=3.0, life0=20, life1=60, particles=1, start=1, waves=1)
args = sys.argv[sys.argv.index('--') + 1:]
cache = os.path.abspath(args[0])
for a in args[1:]:
    k, v = a.split('=')
    O[k] = type(O[k])(float(v))
P = type('P', (), O)
G = 9.81
GAP = 0.5
froude = P.pace / math.sqrt(G * P.deep)
behind = P.deep / 2 * (math.sqrt(1 + 8 * froude ** 2) - 1)
if P.sill:
    P.surge = O['surge'] = 0.0
walks = 0.0 if P.sill else P.pace * P.deep / behind  # the bore's pace in the box; the water ahead comes at the rest of it
frames = round((P.settle + P.keep) * P.fps)
# In its first second the front runs `surge` m ahead of that pace, and then keeps to it.
LONG = P.long = O['long'] = math.ceil((P.toe + P.surge + 1.2 + 1.5 * (P.sill > 0) + walks * (P.settle + P.keep) + 1.3 + GAP) / P.cell) * P.cell

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.fps, S.frame_start, S.frame_end = P.fps, 1, frames
S.render.threads_mode, S.render.threads = 'FIXED', P.threads


def solid(name, top, x0, x1, y0, y1, z0, nx=1, ny=1):
    """A closed block whose top is `top(x, y)`."""
    verts, faces, row = [], [], nx + 1
    for level in (0, 1):
        for j in range(ny + 1):
            for i in range(nx + 1):
                x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny
                verts.append((x, y, top(x, y) if level else z0))
    size = row * (ny + 1)
    for j in range(ny):
        for i in range(nx):
            a = j * row + i
            faces += [(a, a + row, a + row + 1, a + 1), (a + size, a + 1 + size, a + row + 1 + size, a + row + size)]
    for i in range(nx):
        b = ny * row + i
        faces += [(i, i + 1, i + 1 + size, i + size), (b + 1, b, b + size, b + 1 + size)]
    for j in range(ny):
        a, b = j * row, j * row + nx
        faces += [(a + row, a, a + size, a + row + size), (b, b + row, b + row + size, b + size)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    made = bpy.data.objects.new(name, mesh)
    S.collection.objects.link(made)
    return made


def fluid(made, kind):
    m = made.modifiers.new('fluid', 'FLUID')
    m.fluid_type = kind
    return {'DOMAIN': m.domain_settings, 'FLOW': m.flow_settings, 'EFFECTOR': m.effector_settings}[kind]


def flow(made, behaviour, speed=None):
    f = fluid(made, 'FLOW')
    f.flow_type, f.flow_behavior = 'LIQUID', behaviour
    f.surface_distance = 0
    if speed is not None:
        f.use_initial_velocity, f.velocity_factor, f.velocity_coord = True, 0, (0, speed, 0)
    return f


domain = solid('domain', lambda x, y: P.high, 0, P.wide, 0, P.long, 0)
D = fluid(domain, 'DOMAIN')
D.domain_type = 'LIQUID'
D.resolution_max = round(P.long / P.cell)
D.cache_directory, D.cache_type, D.cache_frame_start, D.cache_frame_end = cache, 'ALL', 1, frames
D.use_adaptive_timesteps, D.timesteps_max, D.timesteps_min, D.cfl_condition = True, P.steps, 1, P.cfl
D.simulation_method, D.flip_ratio = 'FLIP', P.flip
D.particle_band_width = P.narrow
D.use_collision_border_top = D.use_collision_border_back = False
D.use_mesh, D.mesh_scale, D.mesh_particle_radius = P.mesh > 0, max(1, P.mesh), 1.6
if P.particles:
    D.use_spray_particles = D.use_foam_particles = D.use_bubble_particles = True
    D.sndparticle_combined_export = 'OFF'
    D.sndparticle_potential_min_wavecrest, D.sndparticle_potential_max_wavecrest = P.crest0, P.crest1
    D.sndparticle_potential_min_trappedair, D.sndparticle_potential_max_trappedair = P.air0, P.air1
    D.sndparticle_potential_min_energy, D.sndparticle_potential_max_energy = P.energy0, P.energy1
    D.sndparticle_sampling_wavecrest, D.sndparticle_sampling_trappedair = P.crests, P.airs
    D.sndparticle_bubble_buoyancy = P.rises  # bubbles that stay down are never let go, and they were nine in ten of all
    D.sndparticle_life_min, D.sndparticle_life_max = P.life0, P.life1

# The water at the start: shallow and fast ahead, deep and slow behind, each at its own speed.
edge = P.toe - 0.8
top = lambda x, y: P.deep + (behind - P.deep) * 0.5 * (1 - math.tanh((y - edge) / 0.5)) + 0.05 * math.sin(6.2831853 * 3 * x / P.wide + y)
at, step = 2.0 if P.sill else 0, 0.5
cuts = [at] + [edge - 1.0 + step * k for k in range(6)] + [P.long - GAP - 0.35 - 2 * P.cell]  # clear of the inflow, or both fill the same cells and a hump runs ahead
for a, b in zip(cuts, cuts[1:]) if P.start else ():
    mid = sum(top(P.wide * q / 9, (a + b) / 2) for q in range(10)) / 10
    flow(solid('water %.1f' % a, top, 0, P.wide, a, b, 0, 36, max(1, round((b - a) / 0.1))), 'GEOMETRY', walks - P.pace * P.deep / mid)

# With a sill the box itself moves with the bore, and the water behind leaves over it. For a bore in deep water, whose walk is long.
if P.sill:
    ramp = solid('sill', lambda x, y: P.sill * min(1, max(0.02, (2.0 - y) / 0.9)), -0.3, P.wide + 0.3, 0.7, 2.0, -0.3, 1, 13)
    fluid(ramp, 'EFFECTOR').effector_type = 'COLLISION'
    away = fluid(solid('away', lambda x, y: P.high - 0.1, 0.02, P.wide - 0.02, 0.1, 0.6, 0.02), 'FLOW')
    away.flow_type, away.flow_behavior = 'LIQUID', 'OUTFLOW'

if P.stir:  # an uneven push, everywhere
    push = bpy.data.objects.new('push', None)
    S.collection.objects.link(push)
    bpy.context.view_layer.objects.active = push
    push.select_set(True)
    bpy.ops.object.forcefield_toggle()
    push.select_set(False)
    f = push.field
    f.type, f.strength, f.size, f.noise, f.seed, f.flow = 'TURBULENCE', P.stir, 0.45, 0.3, P.seed, 0

# The water running in: waves across the front, so the bore is not the same along its crest. Pairs of shapes, a quarter apart,
# make them run.
ACROSS = 48 if not P.rough else 160
# It needs air behind it: against the wall the liquid's own incompressibility would hold it still.
run = solid('running in', lambda x, y: P.deep + 0.5 * P.cell, 0, P.wide, P.long - GAP - 0.35, P.long - GAP, 0, ACROSS, 2)
flow(run, 'INFLOW', walks - P.pace)
run.shape_key_add(name='still')
size = (ACROSS + 1) * 3
ripples = [(2, 5.1, .5 * P.chop, 0), (-3, 8.3, .4 * P.chop, 1.3), (5, 12.7, .35 * P.chop, 4), (-1, 3.1, .3 * P.chop, 2)] if P.waves else []
if P.rough:  # and short ones, 0.35 to 1.2 m along the crest, `rough` of the depth in all, so that no lip is one sheet
    import random
    dice = random.Random(P.seed)
    for q in range(10):
        length = 0.35 * (1.2 / 0.35) ** (q / 9)
        ripples.append((dice.choice((-1, 1)) * round(P.wide / length), dice.uniform(6, 16), P.rough * dice.uniform(.6, 1.2) / 10 ** .5, dice.uniform(0, 6.28)))
for n, (k, rate, share, phase) in enumerate(ripples):
    for part in (0, 1):
        key = run.shape_key_add(name='wave %d %d' % (n, part), from_mix=False)
        key.slider_min, key.slider_max = -1, 1
        for v in range(size, 2 * size):
            x = key.data[v].co.x
            key.data[v].co.z += P.deep * share * (math.cos if part else math.sin)(6.2831853 / P.wide * k * x + phase + P.seed)
        for t in range(frames + 1):
            key.value = (math.sin if part else math.cos)(rate * t / P.fps)
            key.keyframe_insert('value', frame=t + 1)

os.makedirs(cache, exist_ok=True)
about = dict(O, walks=walks, froude=froude, behind=behind, rise=behind - P.deep, frames=frames, blender=bpy.app.version_string)
json.dump(about, open(os.path.join(cache, 'about.json'), 'w'), indent=1)
bpy.context.view_layer.objects.active = domain
domain.select_set(True)
print('Froude %.2f, %.2f m behind, cells of %.3f m, %d frames' % (froude, behind, P.long / D.resolution_max, frames), flush=True)
began = time.time()
bpy.ops.fluid.bake_all()
about['seconds'] = round(time.time() - began)
json.dump(about, open(os.path.join(cache, 'about.json'), 'w'), indent=1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(cache, 'scene.blend'))
print('baked in %d s' % about['seconds'], flush=True)
