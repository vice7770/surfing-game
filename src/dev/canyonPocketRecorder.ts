import { PerspectiveCamera } from 'three';
import { LocalSurfZone } from '../game/SurfZoneHost';
import { PhysicalSurfWater } from '../physics/PhysicalSurfWater';
import { createWaterSample } from '../physics/SurfWater';
import { breathe } from './devStepping';
import { Clip, type RecordingHooks } from './rideRecorder';

/** Dev only. Two distinct shots: paddle on the first set and a lesson-style
 * standing start on the moving shoulder. No placements during either ride. */
export async function filmPocket(hooks: RecordingHooks, receiver: string): Promise<void> {
  const { mode, canvas } = hooks;
  const host = mode.host;
  if (!(host instanceof LocalSurfZone)) throw new Error('Film with inpage and CPU water');
  const { runner } = host;
  const { simulation: sim, session, water } = runner;
  const pocket = sim.pocket;
  const params = new URLSearchParams(location.search);
  const replay = params.get('pocketStart')?.split(',').map(Number);
  if (!session || (!pocket && !replay)) throw new Error('Use Canyon B, canyonPocket=on and a rider');
  const post = async (path: string, body: BodyInit) => {
    const response = await fetch(receiver + path, { method: 'POST', body });
    if (!response.ok) throw new Error('Film receiver unavailable');
  };
  const still = async (name: string, source = canvas) => {
    const blob = await new Promise<Blob | null>(resolve => source.toBlob(resolve, 'image/jpeg', 0.94));
    if (blob) await post('/upload?name=' + name + '.jpg', blob);
  };
  const log = (line: object) => post('/log', JSON.stringify(line));
  const sample = createWaterSample();
  const picture = document.createElement('canvas');
  picture.width = 1280;
  picture.height = 720;
  const ctx = picture.getContext('2d')!;
  const step = 1 / 60;
  const raw = new PhysicalSurfWater(sim.solver, { peakPeriod: sim.config.peakPeriod, roller: sim.roller });
  const control = createWaterSample();
  const profile = async (x: number, z: number, shot: number) => {
    const heights = [];
    for (let i = -150; i <= 150; i++) {
      const q = z + i / 10;
      heights.push([q, raw.surfaceAt(x, q), water.surfaceAt(x, q)]);
    }
    await post('/upload?name=profile-' + shot + '.json', JSON.stringify({ x, z, time: sim.solver.time, heights }));
  };
  const idle = { paddle: false, popUp: false, steer: 0 };
  const side = new PerspectiveCamera(38, 16 / 9, 0.1, 2000);
  const ride = async (placed: boolean, start: number) => {
    const clip = new Clip();
    let up = -1, pop = false, sprint = false, fell = -1;
    const trace = [];
    mode.setRideView('front');
    for (let frame = 0; frame < (placed ? 420 : 930); frame++) {
      const t = frame * step;
      const wave = runner.waveFrame;
      if (wave?.valid && wave.aheadOfCrest > 0 && wave.crestSpeed - wave.speedShoreward > 0.5
        && wave.aheadOfCrest / (wave.crestSpeed - wave.speedShoreward) < 2) sprint = true;
      const popUp: boolean = !placed && !pop && runner.cue;
      pop ||= popUp;
      const paddling = !placed && !pop;
      const since = up < 0 ? -1 : (frame - up) * step;
      mode.advance(1, { paddle: paddling, sprint: paddling && sprint, popUp,
        steer: placed ? 0 : since >= 0.1 && since < 1.65 ? -1 : 0,
        compress: since >= 0.2 && since < 2.4 ? 1 : 0, trim: since >= 0 && since < 0.15 ? 1 : 0 });
      if (session.phase === 'standing' && up < 0) up = frame;
      if (session.phase === 'fallen' && fell < 0) fell = frame;
      if (frame % 2 === 0 && (placed || t >= 4)) {
        const { position: p, velocity: v } = session.board;
        const row = pocket?.read(p.x, p.z);
        water.sampleAt(p.x, p.y, p.z, sample);
        const speed = Math.hypot(v.x, v.z) * 3.6;
        const slope = Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * 180 / Math.PI;
        raw.sampleAt(p.x, p.y, p.z, control);
        const original = Math.atan(Math.hypot(control.slopeX, control.slopeZ)) * 180 / Math.PI;
        if (placed && frame === 0) await profile(p.x, p.z, start);
        trace.push({ t, phase: session.phase, cause: session.separation, speed, slope, original, x: p.x, z: p.z, row });
        hooks.render(1 / 30);
        ctx.drawImage(canvas, 0, 0);
        ctx.fillStyle = 'rgba(5,24,34,0.78)';
        ctx.fillRect(30, 30, 386, 68);
        ctx.fillStyle = '#b6f9e9';
        ctx.font = 'bold 15px system-ui';
        ctx.fillText('CANYON     /     PRACTICE     •     ' + (placed ? 'STANDING START' : 'PADDLE IN'), 47, 55);
        ctx.fillStyle = 'white';
        ctx.font = '500 18px system-ui';
        ctx.fillText(speed.toFixed(1) + ' km/h    ·    ' + slope.toFixed(1) + '° at board    ·    ' + session.phase, 47, 83);
        const snapshot = frame === (placed ? 4 : 510) || frame === (placed ? 60 : 600);
        if (snapshot) await still('front-' + start + '-' + frame, picture);
        await clip.add(picture);
        if (snapshot) {
          side.position.set(p.x - 11, p.y + 1.4, p.z + 0.5);
          side.lookAt(p.x, p.y + 0.5, p.z);
          hooks.render(0, side);
          await still('side-' + start + '-' + frame);
        }
        if (frame % 60 === 0) await log(trace[trace.length - 1]);
      }
      if (fell >= 0 && frame - fell > 50) break;
      if (frame % 12 === 0) await breathe();
    }
    await post('/upload?name=' + start + '.mp4', await clip.finish());
    clip.drop();
    await post('/upload?name=' + start + '.json', JSON.stringify(trace));
    await log({ start, placed, frames: clip.frames, up, fell });
    return up >= 0 && (fell < 0 || fell > 150);
  };
  await log({ ready: sim.solver.time, config: sim.config });
  const wait = async (steps: number) => {
    mode.advance(steps, idle);
    await breathe();
  };
  if (replay) {
    const [tick, x, z] = replay;
    if (!Number.isInteger(tick) || replay.length !== 3 || !replay.every(Number.isFinite) || tick < sim.solver.time / step || tick > 12000) {
      throw new Error('pocketStart requires a solver tick and two world coordinates');
    }
    while (Math.round(sim.solver.time / step) < tick) await wait(Math.min(12, tick - Math.round(sim.solver.time / step)));
    mode.place({ x, z, heading: -Math.PI / 4, speed: 5.6, phase: 'standing', followSurface: true });
    await ride(true, 1);
    await log({ finished: true, tick, x, z });
    return;
  }
  if (!pocket) return;
  // A fixed comparison through the right arm, including the paddle-in.
  // Leave the sea running between shots. Every start uses a normal lesson
  // placement or a lineup retry. Nothing steers or resets a board mid-shot.
  const sequence = params.get('pocketRide') === 'sequence';
  if (sequence) {
    while (Math.round(sim.solver.time / step) < 1494) await wait(1);
    const x = -133;
    const crest = pocket.read(x, -118)?.crestZ ?? -118;
    let z = crest, steepest = 0;
    for (let j = 0; j < 20; j++) {
      const at = crest + 0.25 * j;
      water.sampleAt(x, 0, at, sample);
      if (sample.surfaceY > 0.1 && sample.surfaceY < 0.8 && -sample.slopeZ > steepest) {
        z = at;
        steepest = -sample.slopeZ;
      }
    }
    await log({ tick: Math.round(sim.solver.time / step), x, z, steepest });
    mode.place({ x, z, heading: -Math.PI / 4, speed: 5.6, phase: 'standing', followSurface: true });
    const held = await ride(true, 1);
    if (!held && sim.solver.time < 27.5) {
      // The first crest can outrun the tracking window. Try its shoulder
      // lower on the face, still in the live sea, as a separate shot.
      const placeX = Math.round(x - 8 * (sim.solver.time - 24.9));
      const row = pocket.read(placeX, -110);
      if (row) {
        const placeZ = row.crestZ + 3;
        await log({ tick: Math.round(sim.solver.time / step), x: placeX, z: placeZ, row });
        mode.place({ x: placeX, z: placeZ, heading: -Math.PI / 4, speed: 5.6, phase: 'standing', followSurface: true });
        await ride(true, 2);
      }
    }
    // If the previous shot ran long, put the next paddle-in on the following wave.
    const launch = sim.solver.time > 29.5 ? 40.68 : 28.68;
    while (sim.solver.time < launch) await wait(4);
    mode.retry();
    await ride(false, 0);
    await log({ finished: true, sequence: true });
    return;
  }
  if (params.get('pocketRide') !== 'standing') {
    while (sim.solver.time < 28.68) await wait(1);
    mode.retry();
    await ride(false, 0);
  }
  let attempt = 0;
  const end = sim.solver.time + 80;
  while (sim.solver.time < end && attempt < 3) {
    await wait(4);
    let found = false;
    for (let x = -125; x >= -170; x--) {
      const row = pocket.read(x, -110);
      if (!row || row.group !== 1 || row.strength < 0.68 || row.ahead < 1.5 || row.ahead > 5.5 || row.crestZ > -45) continue;
      for (let j = 0; j <= 16; j++) {
        const z = row.crestZ + 0.25 * j;
        water.sampleAt(x, 0, z, sample);
        if (!(sample.slopeZ < -0.55 && sample.surfaceY > 0.2 && sample.surfaceY < 1.2)) continue;
        await log({ placedAt: sim.solver.time, tick: Math.round(sim.solver.time / step), x, z, row, slope: sample.slopeZ });
        mode.place({ x, z, heading: -Math.PI / 4, speed: 5.6, phase: 'standing', followSurface: true });
        found = true;
        break;
      }
      if (found) break;
    }
    if (found && await ride(true, ++attempt)) break;
    if (Math.round(sim.solver.time * 60) % 120 < 4) await log({ seeking: sim.solver.time });
  }
  await log({ finished: true, attempt });
}
