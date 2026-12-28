// Reads the game's own menus and writes every choice, row and word they hold, so that a page of ours can't forget one.
//   node docs/style/tools/real-parts.mjs docs/style/concepts/round-2/parts.js
import { writeFileSync, rmSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { readFileSync } from 'node:fs';
const src = resolve(import.meta.dirname, '../../../src'); const dir = mkdtempSync(join(tmpdir(), 'parts-'));
const entry = `
import { surfModel } from '${src}/ui/SurfScreen.ts'; import { surfForecastFor, SWELLS } from '${src}/game/SurfConditions.ts'; import { describeSurf } from '${src}/ui/surfHeight.ts';
import { settingsModel } from '${src}/ui/settingsModel.ts'; import { defaultSettings } from '${src}/game/Settings.ts'; import { surferModel } from '${src}/ui/SurferCard.ts'; import { surferBody, looksFor } from '${src}/game/SurferChoice.ts';
import { menuTiles } from '${src}/ui/MainMenu.ts'; import { t } from '${src}/ui/strings.ts';
const say = (model) => ({ rows: model.rows.map((r) => ({ id: r.id, label: t(r.label), note: r.note && t(r.note), options: r.options.map((o) => ({ value: o.value, label: t(o.label), swatch: o.swatch })) })) });
const words = { units: 'metric', scale: 'face' };
const at = { swell: 'big', tide: 'mid', wind: 'offshore', time: 'midday', waves: 'training' };
const surf = (spot, waves) => { const m = say(surfModel({ spot, conditions: { ...at, waves } }, { bigWaveLight: true })); const size = m.rows.find((r) => r.id === 'swell');
  size.options = size.options.map((o) => ({ ...o, surf: describeSurf(surfForecastFor(spot, o.value, waves), words), seconds: spot === 'pool' ? undefined : SWELLS[o.value]?.peakPeriod })); return { name: t('spot.' + spot), blurb: t('spot.' + spot + '.blurb'), ...m }; };
const s = defaultSettings(); const context = { devTools: false, detecting: false, steam: 'disconnected', slowBoard: true, bodyMoves: true, bigWaveLight: true, mediumLight: true, boardWater: true, newFoam: true, splash: true }; s.detected = undefined;
export default { menu: menuTiles(true).map((x) => ({ id: x.id, label: t(x.label) })), canyon: surf('canyon', undefined), pool: surf('pool', 'training'), tube: surf('pool', 'peeling'),
  surfer: Object.fromEntries(['female', 'male'].map((sex) => [sex, say(surferModel({ ...s.surfer, body: surferBody(sex, looksFor(sex)[0]) })).rows])), surferDefault: s.surfer,
  settings: ['gameplay', 'graphics', 'controls', 'audio', 'accessibility'].map((tab) => ({ tab, label: t('settings.' + tab), rows: settingsModel(tab, s, context) })) };`;
// the practice swell's seconds stand in a file that needs the whole game, so they are read from its text
const practice = +readFileSync(`${src}/game/PhysicalMode.ts`, 'utf8').match(/PRACTICE_SWELL[^=]*=\s*{[^}]*?peakPeriod:\s*([\d.]+)/)[1];
const file = join(dir, 'entry.mjs'); writeFileSync(file, entry.replace('SWELLS[o.value]?.peakPeriod', `(o.value === 'practice' ? ${practice} : SWELLS[o.value]?.peakPeriod)`));
const bundle = await rolldown({ input: file, platform: 'node', logLevel: 'silent', treeshake: true, resolve: { modules: [resolve(src, '../node_modules')] } }); await bundle.write({ file: join(dir, 'out.mjs'), format: 'esm', codeSplitting: false });
const { default: parts } = await import(pathToFileURL(join(dir, 'out.mjs')).href); rmSync(dir, { recursive: true });
writeFileSync(process.argv[2], `// Written by docs/style/tools/real-parts.mjs from the game's own menus. Don't edit by hand.\nconst PARTS = ${JSON.stringify(parts)};\n`);
for (const x of ['canyon', 'pool', 'tube']) console.log(parts[x].name, parts[x].rows.map((r) => `${r.label}: ${r.options.map((o) => o.label + (o.surf ? ` (${o.surf}, ${o.seconds ?? '-'} s)` : '')).join(' / ')}${r.note ? ' NOTE' : ''}`).join(' | '));
for (const s of parts.settings) console.log(s.label, s.rows.length, s.rows.filter((r) => r.kind !== 'binding').map((r) => `${r.kind[0]}:${r.label}`).join(', '));
for (const [sex, rows] of Object.entries(parts.surfer)) console.log(sex, rows.map((r) => `${r.label}: ${r.options.map((o) => o.label).join(' / ')}`).join(' | '));
