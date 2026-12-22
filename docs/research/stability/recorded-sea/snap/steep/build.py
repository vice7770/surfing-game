"""Build the measurement-only probe. No changes to the game or original probe."""
from pathlib import Path
import subprocess, sys
here = Path(__file__).resolve().parent
sea = here.parents[1]
b = Path('for-codex')
for sub in ['bin','logs','runs','lens','sea']:
    (b/sub).mkdir(parents=True,exist_ok=True)
(b/'arms.json').write_bytes((here.parent/'arms.json').read_bytes())
src = (sea/'sea-probe.ts').read_text()
def patch(old, new):
    global src
    assert src.count(old)==(2 if 'v.only' in old else 1), (old,src.count(old))
    src=src.replace(old,new,1)
patch('  const physical = PhysicalSurfWater.forSimulation(sim, undefined, 1);', '''
  const shaped = PhysicalSurfWater.forSimulation(sim, undefined, 1);
  const plain = PhysicalSurfWater.forSimulation(Object.create(sim,{pocket:{value:undefined}}), undefined, 1);
  const view = (name:string) => name.startsWith('plain/') ? plain : shaped;
  let physical = view(variants[0].name);
  if (!sim.pocket || !(shaped as Any).options.pocket || (plain as Any).options.pocket) throw Error('missing paired views');
''')
patch('      if (v.only && !v.only.includes(script.name)) continue;', '''      if (v.only && !v.only.includes(script.name)) continue;
      physical = view(v.name);''')
patch('  const stepRider = (rider: Rider, t: number, trial: Trial): void => {','''  const stepRider = (rider: Rider, t: number, trial: Trial): void => {
    physical = view(rider.v.name);''')
# A scout's entire paddle and the initial fork observation must use its own water.
patch("      const key = JSON.stringify(v.opts);", "      const key = JSON.stringify([v.name.split('/')[0],v.opts]);")
patch("    for (const g of groups.values()) {", """    for (const g of groups.values()) {
      physical = view(g[0].name);""")
patch("    for (const rider of trial.riders.slice()) {", """    for (const rider of trial.riders.slice()) {
      physical = view(rider.v.name);""")
patch("import { LensLogger, LensReplay }", "import { statfsSync, renameSync } from 'node:fs';\nimport { LensLogger, LensReplay }")
start = '  if (RIDE_SEA) waves = rideRecorded(RIDE_SEA);'
patch(start,(here/'map.ts').read_text()+'\n'+start)
patch('  const recordings: Recording[] = [];','''
  const recordings: Recording[] = [];
  const lensPath = REC_SEA?.replace('/sea/', '/lens/');
  const logger = lensPath ? new LensLogger(sim,lensPath) : undefined;
  let ticks = 0;''')
patch('    const t = sim.solver.time;\n    if (t < end) {','''    const t = sim.solver.time;
    physical = shaped;
    if (logger) {
      logger.frame();
      if (!(ticks++ % 60)) {
        const a = statfsSync(REC_SEA!.replace(/[/][^/]+$/, ''));
        console.log('record', t.toFixed(2), waves, a.bavail*a.bsize/1e9);
        while(statfsSync(lensPath!.replace(/[/][^/]+$/, '')).bavail * a.bsize < Number(process.env.MIN_BYTES ?? 3.2e9))
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,2000);
      }
    }
    if (t < end) {
      if (plain.surfaceAt(startX,probeZ)!==shaped.surfaceAt(startX,probeZ)) throw Error('placement signal differs');''')
patch('    const since = t - trial.placed;\n    const riding', '''    const since = t - trial.placed;
    mapStep(trial.index,rec.frames,t);
    const riding''')
patch('    rec.close(last === undefined', '''    if (logger) {
      writeFileSync(lensPath+'.part',JSON.stringify({nx:sim.solver.nx, frames:(logger as Any).frames}));
      renameSync(lensPath+'.part',lensPath+'.json');
    }
    rec.close(last === undefined''')
patch('  for (const trial of trials) for (const rider of trial.riders) {\n    const slim', '''  logger?.close();
  for (const trial of trials) for (const rider of trial.riders) {
    const slim''')
if (here/'drive.inc.py').exists():
    exec((here/'drive.inc.py').read_text())
bundle='steep'
if '--flow' in sys.argv:
    bundle='flow'
    exec((here/'flow.inc.py').read_text())
if '--snap' in sys.argv:
    assert bundle == 'flow'
    bundle = 'snap'
    # Keep the original exposure columns and add the rider's actual stance,
    # command blend, reversal, bank and support after each attached step.
    patch('press.stick ?? press.side]', '''press.stick ?? press.side,
          rd.snapping, rd.waterBalance.share, Number(rd.rdPace), rd.rdClock,
          press.side*rd.bank.angle*DEG, Math.hypot(f.x,f.y,f.z)/(rd.mass*9.81),
          rd.copTarget.z, rd.contact.centreOfPressure.z,
          f.lengthSq() > 0 ? 1 - rd.contact.frontShare : null]''')
if '--continuity' in sys.argv:
    assert bundle == 'snap'
    bundle = 'continuity'
    exec((here/'continuity.inc.py').read_text())
if '--tail' in sys.argv:
    assert bundle == 'continuity'
    bundle = 'tail'
    exec((here/'tail.inc.py').read_text())
if '--live-snap' in sys.argv:
    assert bundle == 'continuity' and '--lineup' not in sys.argv
    bundle = 'live-snap'
    exec((here/'live_snap.inc.py').read_text())
if '--lineup' in sys.argv:
    # Finish every selected window, even if a later missed wave closes first.
    assert bundle == 'steep' and '--edge' not in sys.argv
    # After the fourth trigger, finish recording but stop sampling for
    # later placements. Only the four selected placements must agree.
    patch('    if (t < end) {', '    if (t < end && waves < 4) {')
    patch('  while (!RIDE_SEA && (sim.solver.time < end',
          '  while (!(waves >= 4 && recordings.length === 0) && !RIDE_SEA && (sim.solver.time < end')
if '--tail-sea' in sys.argv:
    # Preserve the placement clock, but keep just the requested window on disk.
    assert '--lineup' in sys.argv
    bundle = 'tail-sea'
    patch('        if (REC_SEA) recordings.push(', '''        if (REC_SEA && waves === Number(process.env.TAIL_WAVE)) recordings.push(''')
    patch('  const recordings: Recording[] = [];', '''  if (config.spreading !== Number(process.env.EXPECT_SPREAD)) throw Error('unexpected spread');
  const recordings: Recording[] = [];''')
if '--edge' in sys.argv:
    exec((here/'edge.inc.py').read_text())
tmp = sea/'steep-probe-temp.ts'
with tmp.open('x') as out:
    out.write(src)
try:
    with (b/'logs/build.log').open('w') as log:
        subprocess.run(['./node_modules/.bin/rolldown',str(tmp),'--platform','node','-f','esm','-o',str(b/'bin'/(bundle+'.mjs'))],stdout=log,stderr=log,check=True)
finally:
    tmp.unlink()
