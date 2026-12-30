// Builds the picture page (sheet.html) as a small bundle: OUT=<folder> node_modules/.bin/vite build --config docs/research/beach-sit-2026-12-30/sheet.config.mjs
const root = new URL('../../..', import.meta.url).pathname.replace(/\/$/, '');
export default { root, publicDir: false, define: { __BUILD_ID__: '"dev"' }, build: { outDir: process.env.OUT, emptyOutDir: true, target: 'esnext', minify: false, rollupOptions: { input: `${root}/docs/research/beach-sit-2026-12-30/sheet.html` } } };
