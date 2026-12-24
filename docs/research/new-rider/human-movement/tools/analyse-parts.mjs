// Every drawn part of the surfer as a number or a place, from the drawn joints of `draw-rides.ts`.
export const sub = (a, b) => a.map((x, i) => x - b[i]);
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
export const len = (a) => Math.hypot(...a);
export const unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
const angle = (a, b) => (Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * 180) / Math.PI;
export const round = (x, d = 1) => (Number.isFinite(x) ? Number(x.toFixed(d)) : null);

/** Every part as a vector (cm or degrees), read from the drawn joints. Regular: the left is the front. */
let at;
export function parts(f, names) {
  at ??= Object.fromEntries(names.map((n, i) => [n.replace(/^.*?(Hips|Spine|Neck|Head|Left|Right)/, '$1'), i]));
  const p = (n) => f.place[at[n]];
  const hips = mid(p('LeftUpLeg'), p('RightUpLeg'));
  const neck = p('Neck');
  const up = unit(sub(neck, hips));
  const across = unit(sub(p('LeftArm'), p('RightArm')));
  const facing = unit(cross(across, up));
  const side = cross(up, facing);
  const out = {};
  out['(the board: roll)'] = [f.board.roll];
  out['(the board: heading)'] = [f.board.heading];
  out['pelvis height'] = [hips[1] * 100];
  out['pelvis along the board'] = [hips[2] * 100];
  out['pelvis turn'] = [f.drawn.pelvisYaw];
  out['chest turn'] = [f.drawn.chestYaw];
  out['head turn'] = [f.drawn.headYaw];
  out['head nod'] = [f.drawn.headPitch];
  out['trunk lean, sideways'] = [f.drawn.trunk[0]];
  out['trunk lean, along'] = [f.drawn.trunk[1]];
  out['spine bend'] = [angle(sub(p('Spine1'), p('Spine')), sub(p('Neck'), p('Spine2')))];
  for (const [who, s] of [['front', 'Left'], ['rear', 'Right']]) {
    const [hip, knee, ankle, toe, shoulder, elbow, wrist] = [`${s}UpLeg`, `${s}Leg`, `${s}Foot`, `${s}ToeBase`, `${s}Arm`, `${s}ForeArm`, `${s}Hand`].map(p);
    out[`${who} hip`] = [angle(sub(neck, hips), sub(knee, hip))];
    out[`${who} knee`] = [angle(sub(hip, knee), sub(ankle, knee))];
    out[`${who} ankle`] = [angle(sub(knee, ankle), sub(toe, ankle))];
    out[`${who} upper arm`] = [angle(sub(elbow, shoulder), up.map((x) => -x))];
    out[`${who} elbow`] = [angle(sub(shoulder, elbow), sub(wrist, elbow))];
    const w = sub(wrist, neck);
    out[`${who} hand against the chest`] = [dot(w, side), dot(w, up), dot(w, facing)].map((x) => x * 100);
    out[`${who} hand against the board`] = wrist.map((x) => x * 100);
    const [fore, hand] = [f.world[at[`${s}ForeArm`]], f.world[at[`${s}Hand`]]];
    out[`${who} wrist`] = [2 * Math.acos(Math.min(1, Math.abs(dot(fore, hand)))) * (180 / Math.PI)];
  }
  return out;
}
