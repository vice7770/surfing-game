// The ride bench on the built tube, its numbers changed from outside: env TUBE_RUN=<json laid over the object of that name>, FACES=<json laid over the pool's two faces, m>.
import { TUBE_RUN } from 'TREE/src/wave/pool/PoolWave';
import { POOL_BARREL_FACES } from 'TREE/src/wave/poolSizes';
Object.assign(TUBE_RUN, JSON.parse(process.env.TUBE_RUN ?? '{}'));
Object.assign(POOL_BARREL_FACES, JSON.parse(process.env.FACES ?? '{}'));
// What is really ridden, for the eye: a bundle made from another entry file takes no notice of TUBE_RUN (it happened on 2 January, 06:39).
const T = TUBE_RUN as Record<string, unknown>;
console.log('ridden:', JSON.stringify(Object.fromEntries(['angle', 'lag', 'width', 'shoulder', 'end', 'behind', 'deep', 'sections'].map((k) => [k, T[k]]))), 'faces', JSON.stringify(POOL_BARREL_FACES), 'law', process.env.TOP ?? 'game');
await import('BENCH/scripts/pool-wave');
