/** Dev only: the drawn joints, the physics' points and the board of single steps in the world, as JSON, to lay over a film's picture. Args: states, steps (a,b,…); PLAN. */
import '../../../../scripts/stability-location';
import { lay, statesOf, type Plan } from './lay';
const [, , file, steps] = process.argv, plan: Plan = JSON.parse(process.env.PLAN ?? '{}'), wanted = steps.split(',').map(Number), { frames } = statesOf(file);
console.log(JSON.stringify(lay(file, plan).filter((q) => wanted.includes(q.n)).map((q) => ({ n: q.n, at: q.at, board: frames[q.n].board, ride: frames[q.n].rider.slice(0, 21) }))));
