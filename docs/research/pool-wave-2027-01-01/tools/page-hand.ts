// Bundle: node_modules/.bin/rolldown docs/research/pool-wave-2027-01-01/tools/page-hand.ts -o <hand.js> --format iife --platform browser
// The bench's surfer in the real page: paddles in when the crest is 36 m behind, sprints two seconds before it, stands up at the game's own sign and then steers by the wave (src/dev/surfDrives.ts), one decision a picture.
import { drive, driveStick } from '../../../../src/dev/surfDrives';
const W = globalThis as any, DEG = 180 / Math.PI;
const COUNTED: Record<string, any> = { nothing: {}, 'plain-low': { hold: 'compress', plain: true }, 'line-l2': { drive: 'line0.8-50-4', hold: 'crouch', from: 0 }, 'surf-l2': { drive: 'surf0.2-60-5', hold: 'crouch', from: 0 }, 'surf-r2': { drive: 'surf0.2-60-5', hold: 'compress', from: 0.2 } };
W.__hand = {
  rides: [] as any[], on: false, names: ['surf-r2'], way: 1, again: 1,
  begin(names: string[], way = 1) { this.names = names; this.way = way; this.on = true; this.take(); },
  take() {
    const mode = W.breaklineDiagnostics.mode, own = mode.advance, me = this; if (mode.__handed) return; mode.__handed = true;
    mode.advance = function (steps: number, input: any, ...rest: any[]) { return own.call(this, steps, me.on ? { ...input, ...me.decide(steps) } : input, ...rest); };
  },
  now: undefined as any,
  decide(steps: number): any {
    const mode = W.breaklineDiagnostics.mode, { snapshot } = mode.host, s = snapshot.status, ride = s.ride, t = s.seaTime, f = ride?.wave, way = this.way; if (!ride || !f) return {};
    const dt = steps / 60, none = { paddle: false, sprint: false, popUp: false, steer: 0, crouch: 0, compress: 0, trim: 0, snap: 0 };
    const N = this.now ??= { hand: this.names[this.rides.length % this.names.length], helm: drive(), seen: false, sprint: false, rows: [], begun: t };
    if (ride.phase === 'fallen' || N.over) { N.over ??= t; if (ride.phase === 'fallen' && N.stand !== undefined) N.fell ??= t; if (t - N.over < this.again) return none; if (N.pop !== undefined || N.stand !== undefined) this.rides.push(N); this.now = undefined; mode.retry(); return none; }
    const nose = way * snapshot.rider[24], course = way * Math.atan2(f.speedAlongCrest, f.speedShoreward), closing = f.crestSpeed - f.speedShoreward;
    if (ride.phase === 'prone') {
      if (f.valid && f.aheadOfCrest > 3 && f.aheadOfCrest < 36 && f.crestSpeed > 2) N.seen = true;
      if (N.pop !== undefined && t - N.pop > 3) { N.over = t; return none; }
      if (N.seen && f.valid && f.aheadOfCrest < -4) { N.missed = (N.missed ?? 0) + 1; N.seen = false; N.sprint = false; }
      const to = N.seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity; if (to <= 2) N.sprint = true;
      if (N.seen && ride.cue && N.pop === undefined) { N.pop = t; return { ...none, popUp: true }; }
      return { ...none, paddle: N.seen, sprint: N.sprint };
    }
    if (ride.phase !== 'standing') return none;
    N.stand ??= t; const since = t - N.stand, its = COUNTED[N.hand];
    if (f.speedOverGround >= 5.4) N.fast = true;
    let steer = 0; if (its.drive) steer = driveStick(its.drive, N.helm, since, nose, course, f.speedOverGround, f, dt);
    N.rows.push([+since.toFixed(3), ...[f.aheadOfCrest, f.faceFraction, f.faceHeight, f.crestSpeed, f.speedOverGround, f.curlDistance, nose * DEG, steer, ride.reserve ?? ride.balance ?? NaN, snapshot.rider[0], snapshot.rider[2]].map((v: number) => (Number.isFinite(v) ? +v.toFixed(2) : null))]);
    if (f.valid && f.aheadOfCrest < -2) { N.lost = t; N.over = t; return none; }
    if (since > 25) { N.over = t; return none; }
    return { ...none, steer: way * steer, ...(its.hold && since >= (its.from ?? 0) ? { [its.hold]: 1 } : {}), trim: N.fast || !its.hold ? 0 : 1 };
  },
};
