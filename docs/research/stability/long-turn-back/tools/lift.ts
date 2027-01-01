/**
 * The limits of the turn back, lifted one by one on one surfer alone, from outside (never in the game's code): `set.lift` of a plan (`wall-glide/tools/settings.ts`). All of it only once the stick has gone over (`TurnForce.back`) and not in a Snap.
 * `lean`: the lean asked in place of the rule's, deg (the full stick; less of the stick, as much less); `least`: no less than that, else the rule's own; `pace`: the lean asked goes over so many times as fast; `rail`: the plan isn't slowed by the
 * board's rail; `press`: nor by the feet near the sole's edge; `spare`: nor by the capture point's margin; `cost`: being late with the lean costs the plan up to so many shares of `QUICK_COST` more (0 to 1, as quick hands);
 * `fall`: the fall tests don't end the ride; `on`: the plan goes on from the ride's own place no more (`ON_FROM`), `quick`: the plan's quick gains on all the way; `after`: all of it from so many s after the stick went over;
 * `its`: the parts of the long turn back (`LONG` in `turnForce.ts`, `deepest` in deg), with `turnBack=long` alone.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
export interface Lift { lean?: number; least?: number; pace?: number; rail?: boolean; press?: boolean; spare?: boolean; cost?: number; fall?: boolean; quick?: boolean; after?: number; its?: Any }
export function lift(rider: Any, set: Lift): void {
  const force = rider.turnForce, control = rider.waterBalance, planner = control?.planner;
  if (!force || !planner) throw new Error('lift: a surfer without the turning rule or the planned balance');
  if (set.its) force.its = { ...force.its, ...set.its, ...(set.its.deepest ? { deepest: set.its.deepest / DEG } : {}) };
  let way = 0, since = 0;
  const on = (): boolean => force.back && !force.snapped && way !== 0 && since >= (set.after ?? 0);
  const ask = force.lean.bind(force), feel = force.feel.bind(force), softly = force.softly.bind(force);
  force.feel = (tilt: number, lean: number, rail: number, speed: number, h: number, pair?: number) => { feel(tilt, lean, rail, speed, h, pair); since += h; };
  force.lean = (stick: number, speed: number, length: number, asked?: number, today?: number) => {
    const own = ask(stick, speed, length, asked, today), to = Math.abs(stick) > 0.05 ? Math.sign(stick) : 0;
    if (to !== way) { way = to; since = 0; }
    if (own === undefined || !on()) return own;
    const wants = set.lean ?? set.least;
    if (wants === undefined) return own;
    const goes = (Math.min(1, Math.abs(stick)) * wants) / DEG, side = Math.sign(stick), lean = set.lean !== undefined ? goes : Math.max(goes, side * own);
    force.most = Math.max(force.most ?? 0, lean);
    return side * lean;
  };
  if (set.pace) force.softly = (pace: number, left: number) => (on() ? softly(pace * set.pace!, left) : softly(pace, left));
  if (set.rail) { let now: number | undefined; Object.defineProperty(planner, 'railNow', { get: () => (now !== undefined && on() ? Math.sign(now) * Math.min(0.5, Math.abs(now)) : now), set: (x) => { now = x; } }); }
  if (set.press || set.spare) { const pressed = planner.pressed.bind(planner); planner.pressed = (place: number, push: number, left: number) => pressed(set.press && on() ? 0 : place, push, set.spare && on() ? 1 : left); }
  if (set.cost) { const hurried = planner.hurried.bind(planner); planner.hurried = (share: number) => hurried(on() ? Math.max(share, set.cost!) : share); }
  if (set.quick) { let least = 0; Object.defineProperty(planner, 'quickLeast', { get: () => (on() ? 1 : least), set: (x) => { least = x; } }); }
  if (set.fall) rider.fallCounts = () => false;
}
