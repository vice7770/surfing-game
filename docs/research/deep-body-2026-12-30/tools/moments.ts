/** Dev only: one ride with a switch, moment by moment: s after the stand, lean, how far each hand and knee was moved (cm), the arms' bend and how far behind the chest (deg), the joints' speeds (rad/s) with it and without, the hips over the water (cm). Args: states file, from, to; EVERY, BODY, SWITCH. */
import '../../../../scripts/stability-location';
import { lay, statesOf } from '../../draw-top-2026-12-30/tools/lay';
const [file, from, to] = process.argv.slice(2), every = Number(process.env.EVERY ?? 1), body = `public/assets/surfers/new/${process.env.BODY ?? 'surfer1'}.glb`, [key, value] = (process.env.SWITCH ?? 'deepBody=on').split('=');
const { stand, frames } = statesOf(file), t0 = frames[0].t + stand, A = lay(file, { every, body }), B = lay(file, { every, body, switches: { [key]: value } }), f = (x: number, d = 0) => x.toFixed(d).padStart(4 + d), S = ['left', 'right'] as const;
const go = (i: number, k: string) => S.map((s) => f(Math.hypot(...A[i].at[`${k} ${s}`].map((x: number, j: number) => x - B[i].at[`${k} ${s}`][j])) * 100, 1)).join('');
console.log('s, lean | hand moved L R | knee moved L R | bend L R: without -> with | behind L R | elbow speed without L R, with L R | shoulder speed with L R | palm under L R: without, with | hips | knee speed without, with');
for (let i = 0; i < A.length; i += Number(process.env.ROW ?? 1)) {
  const t = A[i].t - t0; if (t < +from || t > +to) continue;
  const quick = (P: any) => S.map((s) => f(P.fast[`knee ${s}`], 1)).join('');
  const two = (P: any, k: string) => S.map((s) => f(P.fast[`${k} ${s}`], 1)).join(''), deep = (P: any) => S.map((s) => f((P.under?.[`palm ${s}`] ?? NaN) * 100)).join('');
  console.log(`${t.toFixed(2)} ${f(A[i].legs)} |${go(i, 'hand')} |${go(i, 'knee')} |${f(A[i].arm[0].bend)}${f(A[i].arm[1].bend)} ->${f(B[i].arm[0].bend)}${f(B[i].arm[1].bend)} |${f(B[i].arm[0].behind)}${f(B[i].arm[1].behind)} |${two(A[i], 'elbow')},${two(B[i], 'elbow')} |${two(B[i], 'shoulder')} |${deep(A[i])},${deep(B[i])} |${f(-Math.max(A[i].under?.['hip left'] ?? NaN, A[i].under?.['hip right'] ?? NaN) * 100)} |${quick(A[i])},${quick(B[i])}`);
}
