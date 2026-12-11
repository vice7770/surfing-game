/**
 * 3.9q phase 12 (amendment T.3b): the board's own inertia tensor and centre of mass, as `BoardBody` builds them for his
 * address (`deckHollow: 'dry'`, the default flat hull, no payloads), for the yaw ledger's closure against the motion, and
 * the fins' places relative to that centre (m, the board's frame: x left, z forward).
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
process.stdout.write(`${JSON.stringify({ mass: board.mass, inertia: any.bodyInertia, sameAsPlain: JSON.stringify(any.bodyInertia) === JSON.stringify(anyPlain.bodyInertia), centre: board.shape.centerOfMass, length: board.shape.length, fins })}\n`);
