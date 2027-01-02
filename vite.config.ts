import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { fileBytes } from './fileBytes.ts';
import { filmsVersion, menuFilms } from './menuFilms.ts';
import packageJson from './package.json' with { type: 'json' };

/** The build's id (spec N1): a room only takes players on the build that created it. */
function buildId(command: 'build' | 'serve'): string {
  if (process.env.BUILD_ID) return process.env.BUILD_ID;
  if (command === 'serve') return 'dev';
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8', cwd: new URL('.', import.meta.url) }).trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}

/** The licences that must travel with the game: the typefaces' and the libraries'. */
const LICENCES = {
  'barlow-condensed-OFL.txt': 'src/ui/magazine/fonts/barlow-condensed-OFL.txt', 'source-serif-4-OFL.txt': 'src/ui/magazine/fonts/source-serif-4-OFL.txt',
  'three-LICENSE.txt': 'node_modules/three/LICENSE', 'meshoptimizer-LICENSE.txt': 'node_modules/meshoptimizer/LICENSE.md', 'mp4-muxer-LICENSE.txt': 'node_modules/mp4-muxer/LICENSE',
};

/** Writes `build.json`, which the room server reads, and the licences beside the built game. */
function buildManifest(build: string): Plugin {
  return {
    name: 'breakline-build-id',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'build.json', source: JSON.stringify({ build }) });
      for (const [name, path] of Object.entries(LICENCES)) this.emitFile({ type: 'asset', fileName: `licences/${name}`, source: readFileSync(new URL(path, import.meta.url)) });
    },
  };
}

/**
 * The page itself (index.html): its version, the films there are, and the menus' style sheet put after the main menu. A sheet in the head holds the whole
 * page back until it has come; the main menu has its own few rules inside the page (`src/ui/page/page.css`) and needs none of it.
 */
function menuFirst(): Plugin {
  return {
    name: 'breakline-menu-first',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const sheets = html.match(/<link rel="stylesheet"[^>]*>/g) ?? [];
        const without = sheets.reduce((page, sheet) => page.replace(sheet, ''), html);
        const { stills, films, sharp } = menuFilms();
        return without.replaceAll('%VERSION%', packageJson.version).replace('%STILLS%', stills.join(' ')).replace('%FILMS%', films.join(' ')).replace('%SHARP%', sharp.join(' ')).replace('%FILMS_VERSION%', filmsVersion()).replace('</body>', () => `${sheets.join('')}</body>`);
      },
    },
  };
}

export default defineConfig(({ command }) => {
  const build = buildId(command);
  return {
    define: { __BUILD_ID__: JSON.stringify(build), __FILE_BYTES__: JSON.stringify(fileBytes()) },
    plugins: [buildManifest(build), menuFirst()],
    // `npm run dev` beside `npm run server:dev`: the page's rooms go to the room server.
    server: { proxy: { '/ws': { target: 'ws://localhost:8787', ws: true } } },
  };
});
