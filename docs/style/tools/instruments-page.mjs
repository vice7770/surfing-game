// Packs the game's own instruments (src/ui) for the page of round 3: one file with their styles, their typefaces and their code, for the page's windows.
//   node docs/style/tools/instruments-page.mjs
import { writeFileSync } from 'node:fs';
import { build } from 'vite';
const page = 'docs/style/concepts/round-3-instruments';
const { output } = [await build({
  configFile: false, logLevel: 'error', publicDir: false, define: { 'process.env.NODE_ENV': '"production"' },
  build: { write: false, assetsInlineLimit: 1e6, lib: { entry: `${page}/frame.mjs`, formats: ['iife'], name: 'frame', fileName: 'frame', cssFileName: 'frame' } },
})].flat()[0];
const js = output.find(({ type }) => type === 'chunk').code, css = String(output.find(({ fileName }) => fileName.endsWith('.css')).source);
writeFileSync(`${page}/instruments.js`, `// Made by docs/style/tools/instruments-page.mjs out of src/ui. Do not edit.\nconst INSTRUMENTS = ${JSON.stringify({ css, js }).replaceAll('</script', '<\\/script')};\n`);
console.log(`${page}/instruments.js`, Math.round((js.length + css.length) / 1024), 'KB');
