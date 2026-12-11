/**
 * 3.9q phase 12 (amendment T.3b): the board's own inertia tensor and centre of mass, as `BoardBody` builds them for his
 * address (`deckHollow: 'dry'`, the default flat hull, no payloads), for the yaw ledger's closure against the motion, and
 * the fins' places relative to that centre (m, the board's frame: x left, z forward), and (phase 13) the beam and the
 * arms' boards (U.6: `hull: 'rail'`, `buoyFrame: 'hull'`).
 * Read only: it builds a board and prints; nothing is stepped.
 *
 *     ./node_modules/.bin/rolldown docs/research/stability/held-line/p12-inertia.ts -o <scratch>/39q/bin/p12-inertia.mjs --format esm --platform node
 *     node <scratch>/39q/bin/p12-inertia.mjs
 */
import { BoardBody } from '../../../../src/physics/BoardBody';

const board = new BoardBody({ deckHollow: 'dry' });
const plain = new BoardBody();
const any = board as unknown as { bodyInertia: number[] };
const anyPlain = plain as unknown as { bodyInertia: number[] };
const fins = (board as unknown as { foils: { kind: string; local: { x: number; y: number; z: number }; area: number }[] }).foils.filter((f) => f.kind === 'fin').map((f) => ({ x: f.local.x, y: f.local.y, z: f.local.z, area: f.area }));
process.stdout.write(`${JSON.stringify({ mass: board.mass, inertia: any.bodyInertia, sameAsPlain: JSON.stringify(any.bodyInertia) === JSON.stringify(anyPlain.bodyInertia), centre: board.shape.centerOfMass, length: board.shape.length, maxWidth: board.shape.maxWidth, fins })}\n`);
// 3.9q phase 13 (U.6): arm R's board (`hull: 'rail'`, his `deckHollow: 'dry'`) and arm B's (`buoyFrame: 'hull'`).
for (const [name, opts] of [['rail', { deckHollow: 'dry', hull: 'rail' }], ['buoyHull', { deckHollow: 'dry', buoyFrame: 'hull' }]] as const) {
  const b = new BoardBody(opts as ConstructorParameters<typeof BoardBody>[0]);
  const bf = (b as unknown as { foils: { kind: string; local: { x: number; y: number; z: number } }[] }).foils.filter((f) => f.kind === 'fin').map((f) => ({ x: f.local.x, y: f.local.y, z: f.local.z }));
  process.stdout.write(`${JSON.stringify({ name, mass: b.mass, inertia: (b as unknown as { bodyInertia: number[] }).bodyInertia, centre: b.shape.centerOfMass, length: b.shape.length, maxWidth: b.shape.maxWidth, section: (b.shape as unknown as { section: string }).section, fins: bf })}\n`);
}
