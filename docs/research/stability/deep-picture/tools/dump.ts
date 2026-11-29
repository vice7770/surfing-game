/**
 * **3.6t's switch-off identity** (README §0.4): every design of the schedule's 408 knots (17 speeds × 4 depths × 6 rails)
 * at his weights, written whole as JSON with its sha256, so the same file built from the base revision's `src`
 * (`claude/robust-balance` `f1f535d8`) and from this branch's can be compared byte for byte. With `deep` as the second
 * argument the weights carry `picture: 'deep'` (the switch on), for the record.
 *
 *   npx rolldown docs/research/stability/deep-picture/tools/dump.ts -o <s>/dump.mjs --format esm --platform node
 *   node <s>/dump.mjs <out.json> [deep]
 */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { DEFAULT_WEIGHTS, SCHEDULE_DEPTHS_DEEP, SCHEDULE_RAILS, SCHEDULE_SPEEDS, scheduledDesign, type DesignWeights } from '../../../../../src/physics/predictiveBalance';

const [out, mode] = process.argv.slice(2);
const HIS: DesignWeights = { ...DEFAULT_WEIGHTS, riderBody: 'two', plantFloor: 6 };
const w = (mode === 'deep' ? { ...HIS, picture: 'deep' } : HIS) as DesignWeights;
const knots: unknown[] = [];
for (const s of SCHEDULE_SPEEDS) for (const d of SCHEDULE_DEPTHS_DEEP) for (const r of SCHEDULE_RAILS) knots.push({ s, d, r, design: scheduledDesign(s, d, r, w) });
const text = JSON.stringify(knots);
writeFileSync(out, text);
console.log(`${knots.length} knots, ${text.length} bytes, sha256 ${createHash('sha256').update(text).digest('hex')}`);
