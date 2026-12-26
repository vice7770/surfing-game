// Builds the walk's picture page (walk5/walk-sheet.html) as a small bundle: OUT=<folder> npx vite build --config docs/research/new-rider/beach/walk8/sheet.config.mjs
const root = new URL('../../../../..', import.meta.url).pathname.replace(/\/$/, '');
export default { root, publicDir: false, define: { __BUILD_ID__: '"dev"' }, build: { outDir: process.env.OUT, emptyOutDir: true, target: 'esnext', rollupOptions: { input: `${root}/docs/research/new-rider/beach/walk5/walk-sheet.html` } } };
