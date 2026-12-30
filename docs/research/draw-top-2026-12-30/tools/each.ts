/** Dev only: how fast each joint turns, picture by picture (rad/s), with `?topBody=on` and today, beside how high the nose is and how far the clip's shape is in. Args: states, from, to (s after the stand); EVERY; ONLY (joints, "shoulder,elbow"). */
import '../../../../scripts/stability-location';
import { lay, statesOf } from './lay';
const [, , file, from, to] = process.argv, every = Number(process.env.EVERY ?? 1), only = (process.env.ONLY ?? 'shoulder,elbow,neck,back').split(',');
const { stand, frames } = statesOf(file), t0 = frames[0].t + stand, a = lay(file, { every }), b = lay(file, { every, switches: { topBody: 'on' } });
const names = Object.keys(b[b.length - 1].fast).filter((k) => only.some((o) => k.startsWith(o)));
console.log('   t  nose steep | ' + names.map((k) => k.padStart(14)).join(' ') + '   (today -> on)');
b.forEach((p, i) => { const t = p.t - t0; if (t < +from || t > +to) return; console.log(`${t.toFixed(2)} ${p.nose.toFixed(0).padStart(4)}  ${p.lip.steep.toFixed(2)} | ` + names.map((k) => `${a[i].fast[k].toFixed(1).padStart(5)} -> ${p.fast[k].toFixed(1).padStart(4)}`.padStart(14)).join(' ')); });
